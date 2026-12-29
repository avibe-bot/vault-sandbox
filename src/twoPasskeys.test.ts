import { createHash, createHmac, hkdfSync } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { unlockVmkFromPasskeyPrfAssertion } from "./approvalUnlock"
import { stableJson } from "./operationContext"
import {
  PASSKEY_PROVIDER_REGISTRY,
  ZERO_AAGUID,
  assertIndependentPasskeyStore,
  classifyPasskeyProvider,
  extractAaguidFromAttestationObject,
  inspectAttestationRegistration,
  type PasskeyProviderId,
} from "./passkeyProvider"
import {
  EMPTY_REWRAPPED_RECORDS_DIGEST,
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  PasskeyRotateConcurrentCreateError,
  PasskeyRotateLegacyAppleUnconfirmedError,
  PasskeyRotateUnknownStoreUnconfirmedError,
  assertReplacementPasskeyCreationAllowed,
  beginAuthorizedRotationSession,
  beginPasskeyRotateCreateAttempt,
  cancelPasskeyRotateSession,
  completeReplacementPasskeyCreation,
  completeRevokePasskeyRotation,
  computeRewrappedRecordsDigest,
  confirmPendingLegacyApplePasskeyCreation,
  getActivePasskeyRotatePrfSalt,
  getActivePasskeyRotateRejectedCredentialIds,
  getActivePasskeyRotateSessionSignal,
  hasActivePasskeyRotateSession,
  parsePasskeyRotateAuthorizePayload,
  parsePasskeyRotateCreatePayload,
  parsePasskeyRotateRevokePayload,
  parsePasskeyRotateVerifyPayload,
  releasePasskeyRotateCreateAttemptForRefusal,
  releasePasskeyRotateCreateForRevoke,
  rootWrapMetaSha256,
  verifyReplacementPasskeyProof,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateRecordInput,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import { HD_PROFILE, deriveHdAccounts, encodeHdSeedOnlyPayload } from "./protectedHd"
import { RpcError } from "./rpc"
import {
  SIGNING_POLICY_PURPOSE,
  parsePolicyDowngradeRpcPayload,
  policyChallenge,
  requestPolicyAssertionWithProbe,
  type PolicyDowngradeContext,
} from "./signingPolicyDowngrade"
import {
  STANDARD_REVEAL_PURPOSE,
  parseStandardRevealRpcPayload,
  requestStandardRevealAssertionWithProbe,
  standardRevealChallenge,
  type StandardRevealContext,
} from "./standardReveal"
import * as vault from "./vaultCrypto"
import { resetVaultSessionForTests } from "./vaultLifecycle"
import {
  PasskeyPrfUnavailableError,
  createPasskeyCredentialWithPrf,
  passkeyPrfAssertionOptions,
  type AuthzRegistration,
  type SerializedCredential,
} from "./webauthn"

const location = { hostname: "sandbox.avibe.bot", origin: "https://sandbox.avibe.bot" }
const utf8 = new TextEncoder()
const bytes = (n: number, length = 32) => new Uint8Array(length).fill(n)
const b64 = vault.bytesToBase64
const url = (s: string) => Buffer.from(s, "base64").toString("base64url")
const sha = (data: string | Uint8Array) => createHash("sha256").update(data).digest()

const rotationId = "rotation_two_passkeys_test_1234"
const serverNonce = "server_nonce_two_passkeys_123456"
const handle1 = b64(bytes(0x11))
const handle2 = b64(bytes(0x22))
const handle3 = b64(bytes(0x33))
const cred0 = { factorId: "vaf_key0", credentialId: b64(bytes(0xa1, 16)) }
const cred1 = { factorId: "vaf_key1", credentialId: b64(bytes(0xb2, 16)) }
const cred2 = { factorId: "vaf_key2", credentialId: b64(bytes(0xc3, 16)) }
const sharedSalt = bytes(0x44, 32)
const freshSalt = bytes(0x55, 32)
const prf0 = bytes(0x61, 32)
const prf1 = bytes(0x72, 32)
const prf2 = bytes(0x83, 32)
const daemonPriv = bytes(0x29, 32)
const daemonKeyId = "daemon-key-two-pk"
const daemonRootMeta: vault.VaultRootMetadata = {
  daemon: {
    verificationKeys: [{ keyId: daemonKeyId, alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }],
  },
}

/** Build a real definite-length CBOR attestationObject `{ fmt: "none", attStmt: {}, authData }`. */
function buildCborAttestationObject(input: {
  rpId?: string
  flags?: number
  aaguidHex?: string
  credentialIdBytes?: Uint8Array
  omitAtFlag?: boolean
}): Uint8Array {
  const rpHash = sha(input.rpId ?? location.hostname)
  const flags = input.flags ?? (input.omitAtFlag ? 0x05 : 0x5d) // UP|UV|BE|BS|AT
  const aaguidBytes = hexToBytes((input.aaguidHex ?? ZERO_AAGUID).replace(/-/g, ""))
  const credBytes = input.credentialIdBytes ?? bytes(0xbb, 16)
  const authData = new Uint8Array(37 + 16 + 2 + credBytes.length)
  authData.set(rpHash, 0)
  authData[32] = flags
  authData.set(aaguidBytes, 37)
  authData[53] = (credBytes.length >>> 8) & 0xff
  authData[54] = credBytes.length & 0xff
  authData.set(credBytes, 55)

  const encodeText = (s: string) => {
    const raw = utf8.encode(s)
    if (raw.length >= 24) throw new Error("helper expects short keys")
    return Uint8Array.from([0x60 | raw.length, ...raw])
  }
  const encodeBytes = (raw: Uint8Array) => {
    if (raw.length < 24) return Uint8Array.from([0x40 | raw.length, ...raw])
    if (raw.length < 256) return Uint8Array.from([0x58, raw.length, ...raw])
    return Uint8Array.from([0x59, (raw.length >>> 8) & 0xff, raw.length & 0xff, ...raw])
  }
  const parts = [
    Uint8Array.from([0xa3]), // map(3)
    encodeText("fmt"), encodeText("none"),
    encodeText("attStmt"), Uint8Array.from([0xa0]), // map(0)
    encodeText("authData"), encodeBytes(authData),
  ]
  const total = parts.reduce((sum, p) => sum + p.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

function makeRegistration(input: {
  credentialId: string
  aaguidHex: string
  flags?: number
  transports?: string[]
  challengeId?: string
}): AuthzRegistration {
  const rawIdBytes = vault.base64ToBytes(input.credentialId)
  const attObj = buildCborAttestationObject({
    aaguidHex: input.aaguidHex,
    flags: input.flags,
    credentialIdBytes: rawIdBytes,
  })
  const credential: SerializedCredential = {
    id: url(input.credentialId),
    rawId: input.credentialId,
    type: "public-key",
    response: {
      clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: location.origin, challenge: "AQID" }))),
      attestationObject: b64(attObj),
      transports: input.transports ?? ["internal", "hybrid"],
    },
  }
  return input.challengeId ? { challenge_id: input.challengeId, credential } : credential
}

function unsigned(context: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext) {
  const { daemonSignature: _sig, ...rest } = context
  return stableJson(rest)
}

function signRotateContext(context: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext) {
  const msg = "avibe:vault:passkey-rotate-context:v1\n" + unsigned(context)
  context.daemonSignature = {
    alg: "ed25519",
    keyId: daemonKeyId,
    value: b64(ed25519.sign(utf8.encode(msg), daemonPriv)),
  }
}

function makeRotateAssertion(
  context: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext,
  credentialId: string,
  userHandle: string | null = handle1,
): SerializedCredential {
  const isAuth = context.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE
  const domain = isAuth ? "avibe:vault:passkey-rotate:v1\n" : "avibe:vault:passkey-rotate-verify:v1\n"
  const client = {
    type: "webauthn.get",
    origin: location.origin,
    challenge: sha(domain + unsigned(context)).toString("base64url"),
  }
  const auth = new Uint8Array(37)
  auth.set(sha(location.hostname), 0)
  auth[32] = 0x05 // UP | UV
  return {
    id: url(credentialId),
    rawId: credentialId,
    type: "public-key",
    response: {
      clientDataJSON: b64(utf8.encode(JSON.stringify(client))),
      authenticatorData: b64(auth),
      signature: b64(bytes(0x99, 64)),
      userHandle,
    },
  }
}

afterEach(() => {
  cancelPasskeyRotateSession()
  resetVaultSessionForTests()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("2-copy unwrapVmk, unwrapVmkWithMatch, read resilience, and shared prf_salt invariants", () => {
  it("tries matched copy first then all other copies (swapped labels open cleanly), and classifies errors by matched copy only when every copy fails", async () => {
    const vmk = vault.newVmk()
    const wrapMeta = await vault.buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
      { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId },
    ])

    // 1. unwrapVmkWithMatch identifies exact copy index, credentialId, and otherCopyCorrupt=false for both keys
    const m0 = await vault.unwrapVmkWithMatch(wrapMeta, {
      kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId, uv: true,
    })
    expect(m0).toEqual({ vmk, copyIndex: 0, credentialId: cred0.credentialId, otherCopyCorrupt: false })
    const m1 = await vault.unwrapVmkWithMatch(wrapMeta, {
      kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId, uv: true,
    })
    expect(m1).toEqual({ vmk, copyIndex: 1, credentialId: cred1.credentialId, otherCopyCorrupt: false })

    // 2. PRF drift on copy[0] (fits NO copy) -> passkey_prf_mismatch (copy_index: 0), NEVER passkey_wrong_credential!
    const authFlags = { up: true, uv: true, be: true, bs: true }
    await expect(
      vault.unwrapVmk(wrapMeta, {
        kind: "passkey", prfOutput: bytes(0xff), prfSalt: sharedSalt, credentialId: cred0.credentialId, authFlags,
      }),
    ).rejects.toMatchObject({
      code: "passkey_prf_mismatch",
      diagnostics: { auth_flags: authFlags, factor_match: "matched", copy_index: 0 },
    })

    // 3. Key tried first, checks only name the error: a key that cryptographically fits copy[1]
    //    (e.g. swapped credential_id labels) MUST open cleanly via AES-GCM tag verification!
    const crossFit = await vault.unwrapVmkWithMatch(wrapMeta, {
      kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred0.credentialId, authFlags,
    })
    expect(crossFit).toEqual({ vmk, copyIndex: 1, credentialId: cred1.credentialId, otherCopyCorrupt: false })

    const swapped = JSON.parse(wrapMeta)
    ;[swapped.copies[0].credential_id, swapped.copies[1].credential_id] = [
      swapped.copies[1].credential_id,
      swapped.copies[0].credential_id,
    ]
    const swappedJson = JSON.stringify(swapped)
    expect(
      await vault.unwrapVmkWithMatch(swappedJson, {
        kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId,
      }),
    ).toEqual({ vmk, copyIndex: 0, credentialId: cred1.credentialId, otherCopyCorrupt: false })
    expect(
      await vault.unwrapVmkWithMatch(swappedJson, {
        kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId,
      }),
    ).toEqual({ vmk, copyIndex: 1, credentialId: cred0.credentialId, otherCopyCorrupt: false })

    // 4. UV=0 on copy[1] (fits NO copy) -> passkey_uv_missing (copy_index: 1)
    const noUvFlags = { up: true, uv: false, be: true, bs: true }
    await expect(
      vault.unwrapVmk(wrapMeta, {
        kind: "passkey", prfOutput: bytes(0xff), prfSalt: sharedSalt, credentialId: cred1.credentialId, authFlags: noUvFlags,
      }),
    ).rejects.toMatchObject({
      code: "passkey_uv_missing",
      diagnostics: { auth_flags: noUvFlags, factor_match: "matched", copy_index: 1 },
    })

    // 5. Unmatched credential + wrong PRF -> passkey_wrong_credential (factor_match: "unmatched")
    await expect(
      vault.unwrapVmk(wrapMeta, {
        kind: "passkey", prfOutput: bytes(0xff), prfSalt: sharedSalt, credentialId: cred2.credentialId, authFlags,
      }),
    ).rejects.toMatchObject({
      code: "passkey_wrong_credential",
      diagnostics: { auth_flags: authFlags, factor_match: "unmatched" },
    })
  })

  it("keeps strict multi-copy validation on write/mutation paths while staying resilient across all 5 sibling corruption modes on read/unlock", async () => {
    const vmk = vault.newVmk()
    // Strict WRITE path (buildWrapMeta): mixed salt, duplicate cred_id, > 2 copies fail closed
    await expect(
      vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
        { kind: "passkey", prfOutput: prf1, prfSalt: freshSalt, credentialId: cred1.credentialId },
      ]),
    ).rejects.toThrow(/mismatched passkey PRF salt/)

    await expect(
      vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred0.credentialId },
      ]),
    ).rejects.toThrow(/duplicate passkey credential_id/)

    await expect(
      vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId },
        { kind: "passkey", prfOutput: prf2, prfSalt: sharedSalt, credentialId: cred2.credentialId },
      ]),
    ).rejects.toThrow(/too many/)

    const valid2 = JSON.parse(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId },
      ]),
    )

    // Strict MUTATION path (parsePasskeyRotateAuthorizePayload / baseRoot): rejects all malformed 2-copy mutations
    // Strict multi-copy validation STILL rejects 3-copy roots and corrupt AUTHORIZING copies on mutation paths!
    for (const badMeta of [
      // 3 copies -> always rejected on authorize
      JSON.stringify({
        ...valid2,
        rp_id: location.hostname,
        copies: [valid2.copies[0], valid2.copies[1], { ...valid2.copies[1], credential_id: cred2.credentialId, nonce: b64(bytes(0xee, 12)) }],
      }),
      // Corrupt authorizing copy (copy[0], matching cred0) -> rejected even though copy[1] is healthy
      JSON.stringify({
        ...valid2,
        rp_id: location.hostname,
        copies: [{ ...valid2.copies[0], nonce: b64(bytes(0x11, 11)) }, valid2.copies[1]],
      }),
      // Corrupt authorizing copy with missing prf_salt -> rejected
      JSON.stringify({
        ...valid2,
        rp_id: location.hostname,
        copies: [(({ prf_salt: _s, ...rest }) => rest)(valid2.copies[0]), valid2.copies[1]],
      }),
    ]) {
      expect(() =>
        parsePasskeyRotateAuthorizePayload(
          {
            context: {
              v: 1,
              mode: "replace",
              purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
              rotationId,
              challengeId: "chg_strict_mut",
              nonce: b64(bytes(0x70, 32)),
              expiresAt: new Date(Date.now() + 90_000).toISOString(),
              rpId: location.hostname,
              origin: location.origin,
              vaultHost: "test-host",
              protectedCount: 0,
              oldRootSha256: rootWrapMetaSha256(badMeta),
              factors: [cred0],
            },
            wrapMeta: badMeta,
          },
          location,
        ),
      ).toThrow()
    }

    // Resilient READ/UNLOCK path: ALL 5 corruption modes on sibling copy[1] still let healthy copy[0]
    // produce assertion options AND unlock with otherCopyCorrupt === true!
    const corruptionModes: Array<[string, Record<string, unknown>]> = [
      ["short nonce", { ...valid2.copies[1], nonce: b64(bytes(0x11, 4)) }],
      ["missing nonce", (({ nonce: _n, ...rest }) => rest)(valid2.copies[1])],
      ["mismatched prf_salt", { ...valid2.copies[1], prf_salt: b64(freshSalt) }],
      ["duplicate nonce", { ...valid2.copies[1], nonce: valid2.copies[0].nonce }],
      ["empty credential_id", { ...valid2.copies[1], credential_id: "" }],
    ]

    for (const [_label, corruptCopy1] of corruptionModes) {
      const corruptMeta = JSON.stringify({ ...valid2, copies: [valid2.copies[0], corruptCopy1] })
      expect(() => vault.parseWrapMeta(corruptMeta)).not.toThrow()
      const entries = vault.passkeyPrfSaltEntries(corruptMeta)
      expect(entries.length).toBeGreaterThanOrEqual(1)

      const opts = passkeyPrfAssertionOptions(entries, location.hostname)
      const ext = (opts.extensions as { prf: { eval: { first: ArrayBuffer }; evalByCredential?: unknown } }).prf
      expect(new Uint8Array(ext.eval.first)).toEqual(sharedSalt)
      expect(ext.evalByCredential).toBeUndefined()
      expect(opts.allowCredentials!.some((d) => b64(new Uint8Array(d.id as ArrayBuffer)) === cred0.credentialId)).toBe(true)

      const unlocked = await vault.unwrapVmkWithMatch(corruptMeta, {
        kind: "passkey",
        prfOutput: prf0,
        prfSalt: sharedSalt,
        credentialId: cred0.credentialId,
      })
      expect(unlocked).toEqual({
        vmk,
        copyIndex: 0,
        credentialId: cred0.credentialId,
        otherCopyCorrupt: true,
      })
    }

    // Mismatched-salt copy[1] is STILL targetable via preferredCredentialId when healthy copy[1] is chosen!
    const mismatchedSaltEntries = [
      { credentialId: cred0.credentialId, prfSalt: sharedSalt },
      { credentialId: cred1.credentialId, prfSalt: freshSalt },
    ]
    const defaultMixedOpts = passkeyPrfAssertionOptions(mismatchedSaltEntries, location.hostname)
    expect(defaultMixedOpts.allowCredentials).toHaveLength(1)
    expect(b64(new Uint8Array(defaultMixedOpts.allowCredentials![0].id as ArrayBuffer))).toBe(cred0.credentialId)
    expect(new Uint8Array((defaultMixedOpts.extensions as { prf: { eval: { first: ArrayBuffer } } }).prf.eval.first)).toEqual(sharedSalt)

    const prefMixedOpts = passkeyPrfAssertionOptions(mismatchedSaltEntries, location.hostname, undefined, cred1.credentialId)
    expect(prefMixedOpts.allowCredentials).toHaveLength(1)
    expect(b64(new Uint8Array(prefMixedOpts.allowCredentials![0].id as ArrayBuffer))).toBe(cred1.credentialId)
    expect(new Uint8Array((prefMixedOpts.extensions as { prf: { eval: { first: ArrayBuffer } } }).prf.eval.first)).toEqual(freshSalt)

    // Healthy copy[1] also survives when copy[0] is structurally corrupt!
    const corruptCopy0Meta = JSON.stringify({ ...valid2, copies: [{ ...valid2.copies[0], nonce: b64(bytes(1, 4)) }, valid2.copies[1]] })
    const optsCopy1 = passkeyPrfAssertionOptions(vault.passkeyPrfSaltEntries(corruptCopy0Meta), location.hostname)
    expect(optsCopy1.allowCredentials).toHaveLength(1)
    expect(b64(new Uint8Array(optsCopy1.allowCredentials![0].id as ArrayBuffer))).toBe(cred1.credentialId)
    expect(
      await vault.unwrapVmkWithMatch(corruptCopy0Meta, {
        kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId,
      }),
    ).toEqual({ vmk, copyIndex: 1, credentialId: cred1.credentialId, otherCopyCorrupt: true })

    // Healthy 2-copy passkeyPrfAssertionOptions: both allowCredentials, single eval.first, zero evalByCredential
    const entries = [
      { credentialId: cred0.credentialId, prfSalt: sharedSalt },
      { credentialId: cred1.credentialId, prfSalt: sharedSalt },
    ]
    const allOpts = passkeyPrfAssertionOptions(entries, location.hostname)
    expect(allOpts.allowCredentials).toHaveLength(2)
    const prfExt = (allOpts.extensions as { prf: { eval: { first: ArrayBuffer }; evalByCredential?: unknown } }).prf
    expect(new Uint8Array(prfExt.eval.first)).toEqual(sharedSalt)
    expect(prfExt.evalByCredential).toBeUndefined()

    // preferredCredentialId narrows allowCredentials to strictly 1 credential
    const prefOpts = passkeyPrfAssertionOptions(entries, location.hostname, undefined, cred1.credentialId)
    expect(prefOpts.allowCredentials).toHaveLength(1)
    expect(b64(new Uint8Array(prefOpts.allowCredentials![0].id as ArrayBuffer))).toBe(cred1.credentialId)

    // Unknown preferredCredentialId fails closed
    expect(() => passkeyPrfAssertionOptions(entries, location.hostname, undefined, cred2.credentialId)).toThrow(
      /passkey-preferred-credential-not-found/,
    )

    // Plain JS Array support in copyBytes() (1Password Chrome extension compatibility)
    expect(vault.copyBytes([1, 2, 3, 4])).toEqual(Uint8Array.from([1, 2, 3, 4]))
  })
})

describe("AAGUID extraction, closed provider registry, Apple-beside-Apple refusal, and InvalidStateError", () => {
  it("extracts AAGUID from CBOR attestationObject and maps all 9 closed registry entries", () => {
    for (const [aaguid, meta] of Object.entries(PASSKEY_PROVIDER_REGISTRY)) {
      const reg = makeRegistration({ credentialId: cred1.credentialId, aaguidHex: aaguid })
      const inspected = inspectAttestationRegistration(reg)
      expect(inspected.aaguid).toBe(aaguid)
      expect(inspected.providerId).toBe(meta.providerId)
      expect(inspected.synced).toBe(meta.synced)
      expect(inspected.independence).toBe("verified")
    }
  })

  it("refuses Apple-beside-Apple across both Apple AAGUIDs (fbfc3007 & dd4ec289) and refuses duplicate synced cloud stores", () => {
    const apple1 = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred0.credentialId, aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd" }),
    )
    const appleManaged = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "dd4ec289-e01d-41c9-bb89-70fa845d4bf2" }),
    )
    expect(apple1.providerId).toBe("apple_passwords")
    expect(appleManaged.providerId).toBe("apple_passwords")

    expect(() => assertIndependentPasskeyStore("apple_passwords", apple1)).toThrow(
      expect.objectContaining({ code: "passkey_same_store_apple" }),
    )
    expect(() => assertIndependentPasskeyStore("apple_passwords", appleManaged)).toThrow(
      expect.objectContaining({ code: "passkey_same_store_apple" }),
    )

    for (const [aaguid, expectedProvider] of [
      ["bada5566-a7aa-401f-bd96-45619a55120d", "1password"],
      ["d548826e-79b4-db40-a3d8-11116f7e8349", "bitwarden"],
      ["531126d6-e717-415c-9320-3d9aa6981239", "dashlane"],
      ["50726f74-6f6e-5061-7373-50726f746f6e", "proton_pass"],
      ["ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4", "google_password_manager"],
    ] as [string, PasskeyProviderId][]) {
      const classified = inspectAttestationRegistration(
        makeRegistration({ credentialId: cred1.credentialId, aaguidHex: aaguid }),
      )
      expect(classified.providerId).toBe(expectedProvider)
      expect(() => assertIndependentPasskeyStore(expectedProvider, classified)).toThrow(
        expect.objectContaining({ code: "passkey_same_store" }),
      )
      // Cross-provider (e.g. Apple Passwords + 1Password) is accepted
      expect(assertIndependentPasskeyStore("apple_passwords", classified).independence).toBe("verified")
    }

    // Non-synced local stores (KeePassXC, Chrome Mac) are not refused as same synced cloud store
    const keepass = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "fdb141b2-5d84-443e-8a35-4698c205a502" }),
    )
    expect(assertIndependentPasskeyStore("keepassxc", keepass).providerId).toBe("keepassxc")
  })

  it("requires explicit confirmation for all-zero / unknown AAGUID (Layer 3), classifies hardware security_key, and rejects malformed CBOR", () => {
    const zeroReg = makeRegistration({ credentialId: cred1.credentialId, aaguidHex: ZERO_AAGUID, transports: ["internal"] })
    const zeroInfo = inspectAttestationRegistration(zeroReg)
    expect(zeroInfo).toMatchObject({ aaguid: ZERO_AAGUID, providerId: "unknown", independence: "unverified" })
    expect(() => assertIndependentPasskeyStore("apple_passwords", zeroInfo)).toThrow(
      expect.objectContaining({ code: "passkey_unknown_store_unconfirmed" }),
    )
    expect(
      assertIndependentPasskeyStore("apple_passwords", zeroInfo, { allowUnverifiedStoreConfirm: true }).independence,
    ).toBe("unverified")

    // Hardware security key heuristic: unlisted/zero AAGUID + BE=false + usb/nfc/ble without internal
    expect(
      classifyPasskeyProvider({ aaguid: ZERO_AAGUID, be: false, transports: ["usb", "nfc"] }),
    ).toMatchObject({ providerId: "security_key", independence: "verified" })
    // With "internal" transport or BE=true -> stays unknown / unverified
    expect(
      classifyPasskeyProvider({ aaguid: ZERO_AAGUID, be: false, transports: ["usb", "internal"] }),
    ).toMatchObject({ providerId: "unknown", independence: "unverified" })
    expect(
      classifyPasskeyProvider({ aaguid: ZERO_AAGUID, be: true, transports: ["usb"] }),
    ).toMatchObject({ providerId: "unknown", independence: "unverified" })

    // Missing AT flag or malformed CBOR fails closed
    expect(() => extractAaguidFromAttestationObject(buildCborAttestationObject({ omitAtFlag: true }))).toThrow(/AT flag/)
    expect(() => extractAaguidFromAttestationObject(new Uint8Array([0x01, 0x02]))).toThrow()
  })

  it("maps WebAuthn InvalidStateError during createPasskeyCredentialWithPrf to RpcError(passkey_same_store_blocked) with no credentialId", async () => {
    const create = vi.fn().mockRejectedValueOnce(new DOMException("already registered", "InvalidStateError"))
    vi.stubGlobal("navigator", { credentials: { create } })
    await expect(
      createPasskeyCredentialWithPrf({
        rpId: location.hostname,
        vaultUserHandle: handle2,
        displayName: "Avibe Vault",
        authzCreationOptions: {
          webauthn: {
            rp: { id: location.hostname, name: "Avibe Vault" },
            user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
            challenge: "AQIDBA==",
            excludeCredentials: [{ type: "public-key", id: cred0.credentialId }],
          },
        },
        prfSalt: sharedSalt,
      }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof RpcError &&
        err.code === "passkey_same_store_blocked" &&
        (err as { createdCredentialId?: unknown }).createdCredentialId === undefined,
    )
  })
})

describe("Standard UV probe_fp via eval.first and UV=0 guard", () => {
  it("matches independent domain-separated SHA-256 vectors, rejects VMK salt collision, and wipes prfProbeOut", () => {
    const probeSalt = bytes(0x2a, 32)
    const evalProbe = vault.computePasskeyProbeSalt(probeSalt, sharedSalt)
    const expectedEval = new Uint8Array(sha(Buffer.concat([Buffer.from("avault:passkey-probe-salt:v1\0"), probeSalt])))
    expect(evalProbe).toEqual(expectedEval)

    // Salt collision with VMK PRF salt fails closed
    expect(() => vault.computePasskeyProbeSalt(sharedSalt, sharedSalt)).toThrow(/collides/)

    const credRaw = vault.base64ToBytes(cred0.credentialId)
    const prfProbeOut = bytes(0x7c, 32)
    const fp = vault.computePasskeyProbeFingerprint(cred0.credentialId, evalProbe, prfProbeOut)
    const lenBuf = Buffer.alloc(4)
    lenBuf.writeUInt32BE(credRaw.length, 0)
    const expectedFp = sha(
      Buffer.concat([Buffer.from("avault:passkey-probe-fp:v1\0"), lenBuf, credRaw, evalProbe, prfProbeOut]),
    ).toString("hex")
    expect(fp).toBe(expectedFp)

    // Constant-time verify wipes prfProbeOut in finally on both match and mismatch
    const bufMatch = new Uint8Array(prfProbeOut)
    expect(vault.verifyPasskeyProbeFingerprint(fp, cred0.credentialId, evalProbe, bufMatch)).toBe(true)
    expect(bufMatch).toEqual(new Uint8Array(32))

    const bufDrift = bytes(0x99, 32)
    expect(vault.verifyPasskeyProbeFingerprint(fp, cred0.credentialId, evalProbe, bufDrift)).toBe(false)
    expect(bufDrift).toEqual(new Uint8Array(32))
  })

  it("enforces UV=0 guard BEFORE drift declaration and tolerates absent PRF on Standard-only keys in StandardReveal & PolicyDowngrade", async () => {
    const probeSalt = bytes(0x3b, 32)
    const evalProbe = vault.computePasskeyProbeSalt(probeSalt, sharedSalt)
    const prfGood = bytes(0x5d, 32)
    const prfDrifted = bytes(0xee, 32)
    const expectedFp = vault.computePasskeyProbeFingerprint(cred0.credentialId, evalProbe, prfGood)

    const revealContext: StandardRevealContext = {
      v: 1,
      purpose: STANDARD_REVEAL_PURPOSE,
      challengeId: "chg_probe_1",
      nonce: b64(bytes(0x12, 32)),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      target: { secretId: "sec_1", name: "API_KEY", fields: ["value"] },
      recipientPublicKeySha256: "a".repeat(64),
      factors: [cred0, cred1],
    }
    const prfProbe = {
      probeSalt: b64(probeSalt),
      vmkPrfSalt: b64(sharedSalt),
      expectedByCredential: { [cred0.credentialId]: expectedFp },
    }
    const parsedReveal = parseStandardRevealRpcPayload({ context: revealContext, prfProbe }, location)
    expect(parsedReveal.prfProbe).toEqual(prfProbe)

    const buildAssertionCred = (challengeBytes: Uint8Array, credentialId: string, flags: number, prfResult?: Uint8Array) => {
      const client = {
        type: "webauthn.get",
        origin: location.origin,
        challenge: Buffer.from(challengeBytes).toString("base64url"),
      }
      const auth = new Uint8Array(37)
      auth.set(sha(location.hostname), 0)
      auth[32] = flags
      return {
        id: url(credentialId),
        rawId: vault.base64ToBytes(credentialId).buffer,
        type: "public-key",
        response: {
          clientDataJSON: utf8.encode(JSON.stringify(client)).buffer,
          authenticatorData: auth.buffer,
          signature: bytes(0x11, 64).buffer,
          userHandle: null,
        },
        getClientExtensionResults: () => (prfResult ? { prf: { results: { first: Array.from(prfResult) } } } : {}),
      }
    }

    const challenge = standardRevealChallenge(revealContext)
    const get = vi.fn()
    vi.stubGlobal("navigator", { credentials: { get } })
    const ac = new AbortController()

    // 1. UV=1 + matching PRF -> matched, and eval.first === evalProbe (NOT raw probeSalt!)
    get.mockResolvedValueOnce(buildAssertionCred(challenge, cred0.credentialId, 0x05, prfGood))
    const okRes = await requestStandardRevealAssertionWithProbe(revealContext, ac.signal, prfProbe)
    expect(okRes.prfProbe).toEqual({ status: "matched", credentialId: cred0.credentialId })
    const sentEval = new Uint8Array(
      (get.mock.calls[0][0].publicKey.extensions as { prf: { eval: { first: ArrayBuffer } } }).prf.eval.first,
    )
    expect(sentEval).toEqual(evalProbe)

    // 2. UV=1 + drifted PRF -> drifted
    get.mockResolvedValueOnce(buildAssertionCred(challenge, cred0.credentialId, 0x05, prfDrifted))
    const driftRes = await requestStandardRevealAssertionWithProbe(revealContext, ac.signal, prfProbe)
    expect(driftRes.prfProbe).toEqual({ status: "drifted", credentialId: cred0.credentialId })

    // 3. UV=0 + drifted PRF -> passkey_uv_missing (NEVER false drift!)
    get.mockResolvedValueOnce(buildAssertionCred(challenge, cred0.credentialId, 0x01, prfDrifted))
    await expect(
      requestStandardRevealAssertionWithProbe(revealContext, ac.signal, prfProbe),
    ).rejects.toMatchObject({ code: "passkey_uv_missing" })

    // 4. Legacy Standard-only key without prf.results.first -> unavailable (tolerated!)
    get.mockResolvedValueOnce(buildAssertionCred(challenge, cred0.credentialId, 0x05, undefined))
    const legacyRes = await requestStandardRevealAssertionWithProbe(revealContext, ac.signal, prfProbe)
    expect(legacyRes.prfProbe).toEqual({ status: "unavailable", credentialId: cred0.credentialId })

    // 5. Key 1 without enrolled probe_fp -> skipped
    get.mockResolvedValueOnce(buildAssertionCred(challenge, cred1.credentialId, 0x05, prfGood))
    const skippedRes = await requestStandardRevealAssertionWithProbe(revealContext, ac.signal, prfProbe)
    expect(skippedRes.prfProbe).toEqual({ status: "skipped", credentialId: cred1.credentialId })

    // 6. SigningPolicyDowngrade also supports prfProbe + UV=0 guard
    const policyContext: PolicyDowngradeContext = {
      v: 1,
      purpose: SIGNING_POLICY_PURPOSE,
      challengeId: "chg_pol_1",
      nonce: b64(bytes(0x13, 32)),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      target: {
        secretId: "sec_sol",
        name: "SOL_KEY",
        protection: "standard",
        signerKind: "local",
        account: null,
        accountName: null,
        addresses: {
          eth: null,
          btc_legacy: null,
          btc_segwit: null,
          btc_taproot: null,
          solana: "11111111111111111111111111111111",
        },
        identitySha256: "b".repeat(64),
      },
      change: { field: "always_ask", from: true, to: false, revision: "legacy" },
      factors: [cred0, cred1],
    }
    expect(parsePolicyDowngradeRpcPayload({ context: policyContext, prfProbe }, location).prfProbe).toEqual(prfProbe)
    const polChallenge = policyChallenge(policyContext)
    get.mockResolvedValueOnce(buildAssertionCred(polChallenge, cred0.credentialId, 0x01, prfDrifted))
    await expect(
      requestPolicyAssertionWithProbe(policyContext, ac.signal, prfProbe),
    ).rejects.toMatchObject({ code: "passkey_uv_missing" })
  })
})

describe("passkeyRotate state machine: add (1->2), VMK-renewing replace (1->1 & 2->2), revoke (2->1), and 300-record scale", () => {
  async function make1KeyRoot(vmk: Uint8Array, handle = handle1, modern = true) {
    let wrapMeta = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId }]),
      { rpId: location.hostname, vaultUserHandle: handle },
    )
    if (modern) {
      wrapMeta = vault.withRootMetadata(wrapMeta, await vault.protectRootMetadata(vmk, daemonRootMeta, wrapMeta))
    }
    return wrapMeta
  }

  async function make2KeyRoot(vmk: Uint8Array, handle = handle1, modern = true) {
    let wrapMeta = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId },
      ]),
      { rpId: location.hostname, vaultUserHandle: handle },
    )
    if (modern) {
      wrapMeta = vault.withRootMetadata(wrapMeta, await vault.protectRootMetadata(vmk, daemonRootMeta, wrapMeta))
    }
    return wrapMeta
  }

  it("mode=add (1->2): keeps VMK & copies[0] byte-identical, retains legacy text handle, supports protectedCount=0, enforces provider rules, and verifies Tap 3", async () => {
    const vmk = vault.newVmk()
    const oldWrapMeta = await make1KeyRoot(vmk, "avibe-vault") // legacy non-base64 text handle!
    const oldParsed = vault.parseWrapMeta(oldWrapMeta)

    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_add_1",
      nonce: b64(bytes(0x01, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      factors: [cred0],
    }
    signRotateContext(authCtx)

    // Tap 1
    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, null),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    expect(getActivePasskeyRotatePrfSalt(rotationId)).toBe(b64(sharedSalt))

    // Reject Apple-beside-Apple (even dd4ec289 iCloud Managed beside fbfc3007!)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "dd4ec289-e01d-41c9-bb89-70fa845d4bf2",
        }),
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store_apple" })
    // Step-2 retryable refusal keeps the session alive on Step 2 (up to 5 tries)
    // and appends the rejected credential ID so retries exclude it.
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(getActivePasskeyRotateRejectedCredentialIds(rotationId)).toEqual([vault.base64ToBytes(cred1.credentialId)])

    // Re-authorize and reject identical PRF output (constant-time !equalBytes)
    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, null),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
        }),
        prfOutput: new Uint8Array(prf0), // IDENTICAL to key 0!
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store" })

    // Re-authorize and confirm all-zero AAGUID via Layer 3 parked candidate (confirmUnverifiedStore: true)
    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, null),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    let unknownAttemptId = 0
    try {
      await completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({ credentialId: cred1.credentialId, aaguidHex: ZERO_AAGUID }),
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      })
      throw new Error("expected PasskeyRotateUnknownStoreUnconfirmedError")
    } catch (error) {
      expect(error).toBeInstanceOf(PasskeyRotateUnknownStoreUnconfirmedError)
      unknownAttemptId = (error as PasskeyRotateUnknownStoreUnconfirmedError).attemptId
    }
    const createRes = (await confirmPendingLegacyApplePasskeyCreation({
      rotationId,
      attemptId: unknownAttemptId,
      confirmedInTopLevelWindow: true,
    }))!
    expect(createRes.confirmUnverifiedStore).toBe(true)
    expect(createRes.confirmLegacyNotApple).toBeUndefined()
    expect(createRes.provider).toMatchObject({ providerId: "unknown", independence: "unverified" })
    const newParsed = vault.parseWrapMeta(createRes.newWrapMeta)
    expect(newParsed.copies).toHaveLength(2)
    // copies[0] MUST be byte-identical to original!
    expect(newParsed.copies[0]).toEqual(oldParsed.copies[0])
    expect(newParsed.copies[1].credential_id).toBe(cred1.credentialId)
    expect(newParsed.copies[1].prf_salt).toBe(b64(sharedSalt))
    // Legacy text vault_user_handle retained!
    expect(newParsed.vault_user_handle).toBe("avibe-vault")
    // Both copies unwrap the SAME VMK and open re-sealed root_meta
    expect(await vault.unwrapVmk(createRes.newWrapMeta, { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId })).toEqual(vmk)
    expect(await vault.unwrapVmk(createRes.newWrapMeta, { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId })).toEqual(vmk)
    expect(await vault.openRootMetadata(createRes.newWrapMeta, vmk)).toEqual(daemonRootMeta)

    // Tap 3 in cold sandbox with protectedCount === 0 and sampleRecord: null
    const verifyCtx: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "chg_add_3",
      nonce: b64(bytes(0x02, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      newRootSha256: rootWrapMetaSha256(createRes.newWrapMeta),
      serverNonce,
      factor: cred1,
    }
    signRotateContext(verifyCtx)
    const verifyRes = await verifyReplacementPasskeyProof({
      context: verifyCtx,
      stagedNewWrapMeta: createRes.newWrapMeta,
      sampleRecord: null,
      assertion: makeRotateAssertion(verifyCtx, cred1.credentialId, handle2),
      prfOutput: new Uint8Array(prf1),
      prfSalt: sharedSalt,
    })
    expect(verifyRes.tag2).toBe(createRes.tag1)
  })

  it("mode=replace (2->2, VMK-renewing): authorizes with surviving key only, renews VMK, re-wraps DEKs (incl. extra fields), proves old key CANNOT unwrap VMK_new or DEKs, and allows replacing broken Apple key when surviving is 1Password", async () => {
    const oldVmk = vault.newVmk()
    const oldWrapMeta = await make2KeyRoot(oldVmk, handle1)
    const oldParsed = vault.parseWrapMeta(oldWrapMeta)

    // Seal 3 records: static default, static extra field, and ed25519 keypair
    const staticCtx: vault.ProtectedRecordContext = { name: "OPENAI", kind: "static" }
    const extraCtx: vault.ProtectedRecordContext = { name: "OPENAI.org_id", kind: "static" }
    const edPriv = bytes(0x3a, 32)
    const kpCtx: vault.ProtectedRecordContext = { name: "SOL_SIGNER", kind: "keypair", curve: "ed25519", publicKey: bytesToHex(ed25519.getPublicKey(edPriv)) }

    const s1 = await vault.sealProtected(utf8.encode("sk-secret-1"), oldVmk, staticCtx)
    const s2 = await vault.sealProtected(utf8.encode("org-extra-2"), oldVmk, extraCtx)
    const s3 = await vault.sealProtected(edPriv, oldVmk, kpCtx)

    const records: PasskeyRotateRecordInput[] = [
      { record_key: "sec_1:", name: "OPENAI", field: null, dek_nonce: s1.dek_nonce, wrapped_dek: s1.wrapped_dek, record_meta: { kind: "static" } },
      { record_key: "sec_1:org_id", name: "OPENAI", field: "org_id", dek_nonce: s2.dek_nonce, wrapped_dek: s2.wrapped_dek, record_meta: { kind: "static" } },
      { record_key: "sec_2:", name: "SOL_SIGNER", field: null, dek_nonce: s3.dek_nonce, wrapped_dek: s3.wrapped_dek, record_meta: { kind: "keypair", curve: "ed25519", public_key: kpCtx.publicKey! } },
    ]

    // Surviving key is cred1 (1Password); target (broken/lost) key is cred0 (Apple Passwords)
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rep2_1",
      nonce: b64(bytes(0x10, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 2, // 2 protected secrets, 3 records with extra field!
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      factors: [cred1], // strictly surviving factor ONLY
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      existingProviderId: "1password",
      assertion: makeRotateAssertion(authCtx, cred1.credentialId, handle1),
      prfOutput: new Uint8Array(prf1),
      prfSalt: sharedSalt,
    })

    // Replacing broken Apple Passwords key with a fresh Apple Passwords key while surviving is 1Password SUCCEEDS!
    // (excludeCredentials on server contains ONLY [cred1], not cred0.)
    const createPayload = parsePasskeyRotateCreatePayload({
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: {
        webauthn: {
          user: { id: handle3 },
          excludeCredentials: [{ type: "public-key", id: cred1.credentialId }],
        },
      },
      records,
      existingProviderId: "1password",
    })
    assertReplacementPasskeyCreationAllowed(createPayload)

    const createRes = await completeReplacementPasskeyCreation({
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      rpId: location.hostname,
      createdCredential: cred2,
      createdRegistration: makeRegistration({
        credentialId: cred2.credentialId,
        aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd", // Apple Passwords!
      }),
      records,
      existingProviderId: "1password",
      prfOutput: new Uint8Array(prf2),
      prfSalt: sharedSalt,
    })
    expect(createRes.provider).toMatchObject({ providerId: "apple_passwords", independence: "verified" })
    expect(createRes.rewrappedRecords).toHaveLength(3)
    expect(createRes.rewrappedDigest).toBe(computeRewrappedRecordsDigest(createRes.rewrappedRecords!))

    // Verify newWrapMeta structure & surviving copy nonce changed while S_old kept
    const newParsed = vault.parseWrapMeta(createRes.newWrapMeta)
    expect(newParsed.copies).toHaveLength(2)
    expect(newParsed.copies[0].credential_id).toBe(cred1.credentialId)
    expect(newParsed.copies[0].prf_salt).toBe(b64(sharedSalt))
    expect(newParsed.copies[0].nonce).not.toBe(oldParsed.copies[1].nonce)
    expect(newParsed.copies[1].credential_id).toBe(cred2.credentialId)
    expect(newParsed.copies[1].prf_salt).toBe(b64(sharedSalt))
    expect(newParsed.vault_user_handle).toBe(handle1) // retained on 2-key replace!

    // Unwrap VMK_new with surviving Key 1 and new Key 2; verify VMK_new !== oldVmk
    const vmkNewFromKey1 = await vault.unwrapVmk(createRes.newWrapMeta, {
      kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId,
    })
    const vmkNewFromKey2 = await vault.unwrapVmk(createRes.newWrapMeta, {
      kind: "passkey", prfOutput: prf2, prfSalt: sharedSalt, credentialId: cred2.credentialId,
    })
    expect(vmkNewFromKey1).toEqual(vmkNewFromKey2)
    expect(vmkNewFromKey1).not.toEqual(oldVmk)

    // CRITICAL SECURITY INVARIANT: replaced old key (cred0 / prf0) CANNOT unwrap VMK_new OR any rewrapped DEK!
    await expect(
      vault.unwrapVmk(createRes.newWrapMeta, {
        kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId,
      }),
    ).rejects.toMatchObject({ code: "passkey_wrong_credential" })
    const rw1 = createRes.rewrappedRecords!.find((r) => r.record_key === "sec_1:")!
    expect(rw1.dek_nonce).not.toBe(s1.dek_nonce)
    await expect(
      vault.unwrapProtectedDek({ ...s1, dek_nonce: rw1.dek_nonce, wrapped_dek: rw1.wrapped_dek }, oldVmk, staticCtx),
    ).rejects.toThrow()

    // New VMK decrypts all 3 original ciphertexts cleanly!
    expect(new TextDecoder().decode(await vault.openProtected({ ...s1, dek_nonce: rw1.dek_nonce, wrapped_dek: rw1.wrapped_dek }, vmkNewFromKey2, staticCtx))).toBe("sk-secret-1")
    const rw2 = createRes.rewrappedRecords!.find((r) => r.record_key === "sec_1:org_id")!
    expect(new TextDecoder().decode(await vault.openProtected({ ...s2, dek_nonce: rw2.dek_nonce, wrapped_dek: rw2.wrapped_dek }, vmkNewFromKey2, extraCtx))).toBe("org-extra-2")
    const rw3 = createRes.rewrappedRecords!.find((r) => r.record_key === "sec_2:")!
    expect(await vault.openProtected({ ...s3, dek_nonce: rw3.dek_nonce, wrapped_dek: rw3.wrapped_dek }, vmkNewFromKey2, kpCtx)).toEqual(edPriv)

    // Verify independent v2 proof tag formula
    const expectedV2Msg = stableJson({
      domain: "avibe:vault:passkey-rotate-proof:v2",
      mode: "replace",
      rotationId,
      serverNonce,
      newWrapMeta: JSON.parse(createRes.newWrapMeta),
      rewrappedDigest: createRes.rewrappedDigest,
    })
    const proofKey = hkdfSync("sha256", vmkNewFromKey2, new Uint8Array(0), "avibe:vault:passkey-rotate-proof-key:v1", 32)
    expect(createRes.tag1).toBe(createHmac("sha256", new Uint8Array(proofKey)).update(expectedV2Msg).digest("hex"))

    // Tap 3 in cold sandbox verifies real ciphertext decryption under VMK_new + staged rewrapped DEK!
    const stagedSample = {
      name: "OPENAI",
      ...vault.packProtectedRecord(
        { ciphertext: s1.ciphertext, nonce: s1.nonce, dek_nonce: rw1.dek_nonce, wrapped_dek: rw1.wrapped_dek },
        createRes.newWrapMeta,
        staticCtx,
      ),
    }
    const verifyCtx: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "chg_rep2_3",
      nonce: b64(bytes(0x11, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 2,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      newRootSha256: rootWrapMetaSha256(createRes.newWrapMeta),
      rewrappedDigest: createRes.rewrappedDigest,
      serverNonce,
      factor: cred2,
    }
    signRotateContext(verifyCtx)
    const verifyRes = await verifyReplacementPasskeyProof({
      context: verifyCtx,
      stagedNewWrapMeta: createRes.newWrapMeta,
      sampleRecord: stagedSample,
      assertion: makeRotateAssertion(verifyCtx, cred2.credentialId, handle3),
      prfOutput: new Uint8Array(prf2),
      prfSalt: sharedSalt,
    })
    expect(verifyRes.tag2).toBe(createRes.tag1)

    // Corrupted ciphertext MUST fail Tap 3 in VMK-renewing replace mode (proving real plaintext decryption check!)
    await expect(
      verifyReplacementPasskeyProof({
        context: verifyCtx,
        stagedNewWrapMeta: createRes.newWrapMeta,
        sampleRecord: { ...stagedSample, ciphertext: b64(bytes(0xee, 48)) },
        assertion: makeRotateAssertion(verifyCtx, cred2.credentialId, handle3),
        prfOutput: new Uint8Array(prf2),
        prfSalt: sharedSalt,
      }),
    ).rejects.toThrow()
  })

  it("mode=replace (1->1, VMK-renewing): generates fresh S_new & VMK_new, updates vault_user_handle, and old key cannot unwrap", async () => {
    const oldVmk = vault.newVmk()
    const oldWrapMeta = await make1KeyRoot(oldVmk, handle1)
    const ctx: vault.ProtectedRecordContext = { name: "SECRET_A", kind: "static" }
    const sealed = await vault.sealProtected(utf8.encode("top-secret-1to1"), oldVmk, ctx)
    const records: PasskeyRotateRecordInput[] = [
      { record_key: "sec_a:", name: "SECRET_A", field: null, dek_nonce: sealed.dek_nonce, wrapped_dek: sealed.wrapped_dek, record_meta: { kind: "static" } },
    ]

    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rep1_1",
      nonce: b64(bytes(0x21, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      factors: [cred0],
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    // 1-key replace gets undefined prfSalt so popup generates fresh S_new
    expect(getActivePasskeyRotatePrfSalt(rotationId)).toBeUndefined()

    const createRes = await completeReplacementPasskeyCreation({
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      rpId: location.hostname,
      createdCredential: cred1,
      createdRegistration: makeRegistration({
        credentialId: cred1.credentialId,
        aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
      }),
      records,
      prfOutput: new Uint8Array(prf1),
      prfSalt: freshSalt,
    })
    const newParsed = vault.parseWrapMeta(createRes.newWrapMeta)
    expect(newParsed.copies).toHaveLength(1)
    expect(newParsed.copies[0].prf_salt).toBe(b64(freshSalt))
    expect(newParsed.vault_user_handle).toBe(handle2) // updated on 1-key replace!

    const vmkNew = await vault.unwrapVmk(createRes.newWrapMeta, {
      kind: "passkey", prfOutput: prf1, prfSalt: freshSalt, credentialId: cred1.credentialId,
    })
    expect(vmkNew).not.toEqual(oldVmk)
    await expect(
      vault.unwrapVmk(createRes.newWrapMeta, { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId }),
    ).rejects.toThrow()
    const rw = createRes.rewrappedRecords![0]
    expect(new TextDecoder().decode(await vault.openProtected({ ...sealed, dek_nonce: rw.dek_nonce, wrapped_dek: rw.wrapped_dek }, vmkNew, ctx))).toBe("top-secret-1to1")
  })

  it("halfway revoke (2->1, VMK-renewing, zero extra tap): returns exact 4-key payload, renews VMK, self-tests sampleRecord, and rejects non-2-key-replace sessions", async () => {
    const oldVmk = vault.newVmk()
    const oldWrapMeta = await make2KeyRoot(oldVmk, handle1)
    const oldParsed = vault.parseWrapMeta(oldWrapMeta)
    const ctx: vault.ProtectedRecordContext = { name: "TREASURY", kind: "static" }
    const sealed = await vault.sealProtected(utf8.encode("revoke-test-plaintext"), oldVmk, ctx)
    const sampleEnvelope = { name: "TREASURY", record_key: "sec_t:", ...vault.packProtectedRecord(sealed, oldWrapMeta, ctx) }
    const records: PasskeyRotateRecordInput[] = [
      { record_key: "sec_t:", name: "TREASURY", field: null, dek_nonce: sealed.dek_nonce, wrapped_dek: sealed.wrapped_dek, record_meta: { kind: "static" } },
    ]

    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rev_1",
      nonce: b64(bytes(0x31, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      factors: [cred0], // surviving key is cred0; revoking cred1
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    const revokeRes = await completeRevokePasskeyRotation(
      parsePasskeyRotateRevokePayload({
        rotationId,
        records,
        sampleRecord: sampleEnvelope,
      }),
    )
    expect(hasActivePasskeyRotateSession()).toBe(false)
    // Exact 6 keys when oldWrapMeta had root_meta per CONTRACT-TWO-PASSKEYS.md §7.3 (Option 1)
    expect(Object.keys(revokeRes).sort()).toEqual([
      "new_wrap_meta",
      "rewrapped_digest",
      "rewrapped_records",
      "rollback_clear_commitment",
      "rollback_root_meta",
      "rotation_id",
    ])
    expect(revokeRes.rotation_id).toBe(rotationId)
    expect(revokeRes.rewrapped_digest).toBe(computeRewrappedRecordsDigest(revokeRes.rewrapped_records))
    expect(revokeRes.rollback_clear_commitment).toMatch(/^[0-9a-f]{64}$/)
    expect(revokeRes.rollback_root_meta).toBeDefined()

    const newParsed = vault.parseWrapMeta(revokeRes.new_wrap_meta)
    expect(newParsed.copies).toHaveLength(1)
    expect(newParsed.copies[0].credential_id).toBe(cred0.credentialId)
    expect(newParsed.copies[0].prf_salt).toBe(b64(sharedSalt))
    expect(newParsed.copies[0].nonce).not.toBe(oldParsed.copies[0].nonce)
    expect(newParsed.vault_user_handle).toBe(handle1)

    const vmkNew = await vault.unwrapVmk(revokeRes.new_wrap_meta, {
      kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId,
    })
    expect(vmkNew).not.toEqual(oldVmk)
    expect(await vault.openRootMetadata(revokeRes.new_wrap_meta, vmkNew)).toEqual(daemonRootMeta)

    // Revoked key (cred1 / prf1) CANNOT unwrap VMK_new or rewrapped DEK!
    await expect(
      vault.unwrapVmk(revokeRes.new_wrap_meta, {
        kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1.credentialId,
      }),
    ).rejects.toMatchObject({ code: "passkey_wrong_credential" })
    const rw = revokeRes.rewrapped_records[0]
    await expect(vault.unwrapProtectedDek({ ...sealed, dek_nonce: rw.dek_nonce, wrapped_dek: rw.wrapped_dek }, oldVmk, ctx)).rejects.toThrow()
    expect(new TextDecoder().decode(await vault.openProtected({ ...sealed, dek_nonce: rw.dek_nonce, wrapped_dek: rw.wrapped_dek }, vmkNew, ctx))).toBe("revoke-test-plaintext")

    // Revoke MUST fail closed if called on a 1-key add session!
    const oneKeyWrap = await make1KeyRoot(oldVmk, handle1)
    const addCtx: PasskeyRotateAuthorizeContext = {
      ...authCtx,
      mode: "add",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(oneKeyWrap),
      factors: [cred0],
    }
    signRotateContext(addCtx)
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: oneKeyWrap,
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    await expect(
      completeRevokePasskeyRotation({ rotationId, records: [], sampleRecord: null }),
    ).rejects.toMatchObject({ code: "rotation_session_invalid" })
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("handles 300-record scale DEK re-wrap (static, extra fields, secp256k1/ed25519 keypairs, HD seed) without plaintext exposure", async () => {
    const oldVmk = vault.newVmk()
    const oldWrapMeta = await make2KeyRoot(oldVmk, handle1)
    const seed = bytes(0x71, 64)
    const hdMeta: vault.ProtectedRecordMetadata = { kind: "hd-seed", profile: HD_PROFILE, accounts: deriveHdAccounts(seed) }
    const secpPriv = bytes(0x19, 32)
    const secpPub = bytesToHex(secp256k1.getPublicKey(secpPriv))

    const records: PasskeyRotateRecordInput[] = []
    const sealedSamples: Array<{ record_key: string; ctx: vault.ProtectedRecordContext; sealed: vault.ProtectedSealed; plain: Uint8Array }> = []

    for (let i = 0; i < 300; i++) {
      let ctx: vault.ProtectedRecordContext
      let plain: Uint8Array
      let record_key: string
      let name: string
      let field: string | null = null
      let record_meta: vault.ProtectedRecordMetadata

      if (i === 0) {
        name = "WALLET_HD"
        record_key = `sec_${String(i).padStart(3, "0")}:`
        ctx = { name, kind: "hd-seed", hd: hdMeta }
        plain = encodeHdSeedOnlyPayload(seed)
        record_meta = hdMeta
      } else if (i === 1) {
        name = "ETH_KEY"
        record_key = `sec_${String(i).padStart(3, "0")}:`
        ctx = { name, kind: "keypair", publicKey: secpPub }
        plain = secpPriv
        record_meta = { kind: "keypair", public_key: secpPub }
      } else if (i % 3 === 0) {
        name = `SECRET_${i}`
        field = "token"
        record_key = `sec_${String(i).padStart(3, "0")}:token`
        ctx = { name: `${name}.${field}`, kind: "static" }
        plain = utf8.encode(`extra-val-${i}`)
        record_meta = { kind: "static" }
      } else {
        name = `SECRET_${i}`
        record_key = `sec_${String(i).padStart(3, "0")}:`
        ctx = { name, kind: "static" }
        plain = utf8.encode(`val-${i}`)
        record_meta = { kind: "static" }
      }

      const sealed = await vault.sealProtected(plain, oldVmk, ctx)
      records.push({ record_key, name, field, dek_nonce: sealed.dek_nonce, wrapped_dek: sealed.wrapped_dek, record_meta })
      if (i < 5 || i === 299) {
        sealedSamples.push({ record_key, ctx, sealed, plain })
      }
    }

    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_scale_1",
      nonce: b64(bytes(0x41, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 300,
      oldRootSha256: rootWrapMetaSha256(oldWrapMeta),
      factors: [cred0],
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapMeta,
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    // Assert parsePasskeyRotateCreatePayload handles 300 records (> 64KB) cleanly!
    const parsedCreate = parsePasskeyRotateCreatePayload({
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: {
        webauthn: {
          user: { id: handle3 },
          excludeCredentials: [{ type: "public-key", id: cred0.credentialId }],
        },
      },
      records,
    })
    assertReplacementPasskeyCreationAllowed(parsedCreate)
    expect(parsedCreate.records).toHaveLength(300)

    const openSpy = vi.spyOn(vault, "openProtected")
    const createRes = await completeReplacementPasskeyCreation({
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      rpId: location.hostname,
      createdCredential: cred2,
      createdRegistration: makeRegistration({
        credentialId: cred2.credentialId,
        aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
      }),
      records: parsedCreate.records,
      prfOutput: new Uint8Array(prf2),
      prfSalt: sharedSalt,
    })
    // Zero plaintext decryption during DEK re-wrap!
    expect(openSpy).not.toHaveBeenCalled()
    expect(createRes.rewrappedRecords).toHaveLength(300)

    const vmkNew = await vault.unwrapVmk(createRes.newWrapMeta, {
      kind: "passkey", prfOutput: prf2, prfSalt: sharedSalt, credentialId: cred2.credentialId,
    })
    for (let i = 0; i < 300; i++) {
      const rw = createRes.rewrappedRecords![i]
      const orig = records.find((r) => r.record_key === rw.record_key)!
      expect(rw.dek_nonce).not.toBe(orig.dek_nonce)
      expect(rw.wrapped_dek).not.toBe(orig.wrapped_dek)
    }
    for (const sample of sealedSamples) {
      const rw = createRes.rewrappedRecords!.find((r) => r.record_key === sample.record_key)!
      const decrypted = await vault.openProtected(
        { ciphertext: sample.sealed.ciphertext, nonce: sample.sealed.nonce, dek_nonce: rw.dek_nonce, wrapped_dek: rw.wrapped_dek },
        vmkNew,
        sample.ctx,
      )
      expect(decrypted).toEqual(sample.plain)
    }
  })

  it("rejects empty replace with wrong rewrappedDigest, non-null sampleRecord when protectedCount=0, and unknown fields", async () => {
    const vmk = vault.newVmk()
    const w1 = await make1KeyRoot(vmk, handle1)
    const w2 = await make2KeyRoot(vmk, handle1)

    const baseVerify: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "chg_neg_1",
      nonce: b64(bytes(0x77, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      newRootSha256: rootWrapMetaSha256(w2),
      rewrappedDigest: EMPTY_REWRAPPED_RECORDS_DIGEST,
      serverNonce,
      factor: cred1,
    }
    // Valid empty replace parses cleanly
    expect(parsePasskeyRotateVerifyPayload({ context: baseVerify, stagedNewWrapMeta: w2, sampleRecord: null }, location).sampleRecord).toBeNull()
    // Wrong empty digest rejected
    expect(() =>
      parsePasskeyRotateVerifyPayload(
        { context: { ...baseVerify, rewrappedDigest: "0".repeat(64) }, stagedNewWrapMeta: w2, sampleRecord: null },
        location,
      ),
    ).toThrow()
    // Missing rewrappedDigest in replace mode rejected
    const { rewrappedDigest: _omit, ...missingDigest } = baseVerify
    expect(() =>
      parsePasskeyRotateVerifyPayload({ context: missingDigest, stagedNewWrapMeta: w2, sampleRecord: null }, location),
    ).toThrow()
    // 2-key replace authorize context with 2 factors instead of 1 surviving factor rejected
    expect(() =>
      parsePasskeyRotateAuthorizePayload(
        {
          context: {
            v: 1,
            mode: "replace",
            purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
            rotationId,
            challengeId: "chg_neg_2",
            nonce: b64(bytes(0x78, 32)),
            expiresAt: new Date(Date.now() + 90_000).toISOString(),
            rpId: location.hostname,
            origin: location.origin,
            vaultHost: "test-host",
            protectedCount: 0,
            oldRootSha256: rootWrapMetaSha256(w2),
            factors: [cred0, cred1],
          },
          wrapMeta: w2,
        },
        location,
      ),
    ).toThrow()
  })

  it("enforces excludeCredentials fail-closed across add, 2-key replace, and 1-key replace, and rejects existingProviderId: null downgrade on Tap 2", async () => {
    const vmk = vault.newVmk()
    const w1 = await make1KeyRoot(vmk, handle1)
    const w2 = await make2KeyRoot(vmk, handle1)

    // 1. mode="add": requires excludeCredentials = [cred0] strictly; accepts base64 & base64url; rejects omitted/empty/wrong/2-element
    const addAuthCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_excl_add",
      nonce: b64(bytes(0x81, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(addAuthCtx)
    await beginAuthorizedRotationSession({
      context: addAuthCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(addAuthCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    for (const badExclude of [
      undefined,
      [],
      [{ type: "public-key", id: cred1.credentialId }],
      [{ type: "public-key", id: cred0.credentialId }, { type: "public-key", id: cred1.credentialId }],
      [{ type: "wrong", id: cred0.credentialId }],
    ]) {
      const badPayload = parsePasskeyRotateCreatePayload({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        authzRegistrationOptions: {
          webauthn: { user: { id: handle2 }, ...(badExclude !== undefined ? { excludeCredentials: badExclude } : {}) },
        },
      })
      expect(() => assertReplacementPasskeyCreationAllowed(badPayload)).toThrow(
        expect.objectContaining({ code: "invalid_payload" }),
      )
    }

    // Valid [cred0] in base64 and base64url passes
    for (const goodId of [cred0.credentialId, url(cred0.credentialId)]) {
      const okPayload = parsePasskeyRotateCreatePayload({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        authzRegistrationOptions: { webauthn: { user: { id: handle2 }, excludeCredentials: [{ type: "public-key", id: goodId }] } },
      })
      expect(() => assertReplacementPasskeyCreationAllowed(okPayload)).not.toThrow()
    }

    // existingProviderId: null downgrade on Tap 2 MUST be rejected (both before create AND in completeReplacementPasskeyCreation)
    const downgradePayload = parsePasskeyRotateCreatePayload({
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      authzRegistrationOptions: { webauthn: { user: { id: handle2 }, excludeCredentials: [{ type: "public-key", id: cred0.credentialId }] } },
      existingProviderId: null,
    })
    expect(() => assertReplacementPasskeyCreationAllowed(downgradePayload)).toThrow(/existingProviderId mismatch/)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd" }),
        existingProviderId: null,
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "invalid_payload" })

    // 2. 2-key mode="replace": requires excludeCredentials = [cred_surviving] ONLY (never cred_target or both!)
    const rep2Ctx: PasskeyRotateAuthorizeContext = {
      ...addAuthCtx,
      mode: "replace",
      challengeId: "chg_excl_rep2",
      oldRootSha256: rootWrapMetaSha256(w2),
      factors: [cred1], // surviving=cred1, target=cred0
    }
    signRotateContext(rep2Ctx)
    await beginAuthorizedRotationSession({
      context: rep2Ctx,
      wrapMeta: w2,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(rep2Ctx, cred1.credentialId, handle1),
      prfOutput: new Uint8Array(prf1),
      prfSalt: sharedSalt,
    })
    for (const badExclude of [
      undefined,
      [],
      [{ type: "public-key", id: cred0.credentialId }], // cred_target MUST be rejected!
      [{ type: "public-key", id: cred1.credentialId }, { type: "public-key", id: cred0.credentialId }],
    ]) {
      const p = parsePasskeyRotateCreatePayload({
        rotationId,
        serverNonce,
        vaultUserHandle: handle3,
        authzRegistrationOptions: {
          webauthn: { user: { id: handle3 }, ...(badExclude !== undefined ? { excludeCredentials: badExclude } : {}) },
        },
        records: [],
      })
      expect(() => assertReplacementPasskeyCreationAllowed(p)).toThrow(expect.objectContaining({ code: "invalid_payload" }))
    }
    const okRep2 = parsePasskeyRotateCreatePayload({
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: { webauthn: { user: { id: handle3 }, excludeCredentials: [{ type: "public-key", id: cred1.credentialId }] } },
      records: [],
    })
    expect(() => assertReplacementPasskeyCreationAllowed(okRep2)).not.toThrow()
    cancelPasskeyRotateSession()

    // 3. 1-key mode="replace": requires excludeCredentials to be undefined or [] (rejects non-empty)
    const rep1Ctx: PasskeyRotateAuthorizeContext = {
      ...addAuthCtx,
      mode: "replace",
      challengeId: "chg_excl_rep1",
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(rep1Ctx)
    await beginAuthorizedRotationSession({
      context: rep1Ctx,
      wrapMeta: w1,
      assertion: makeRotateAssertion(rep1Ctx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    for (const okExclude of [undefined, []]) {
      const p = parsePasskeyRotateCreatePayload({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        authzRegistrationOptions: {
          webauthn: { user: { id: handle2 }, ...(okExclude !== undefined ? { excludeCredentials: okExclude } : {}) },
        },
        records: [],
      })
      expect(() => assertReplacementPasskeyCreationAllowed(p)).not.toThrow()
    }
    const badRep1 = parsePasskeyRotateCreatePayload({
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      authzRegistrationOptions: { webauthn: { user: { id: handle2 }, excludeCredentials: [{ type: "public-key", id: cred0.credentialId }] } },
      records: [],
    })
    expect(() => assertReplacementPasskeyCreationAllowed(badRep1)).toThrow(expect.objectContaining({ code: "invalid_payload" }))
  })

  it("rejects indefinite-length CBOR, non-text/duplicate top-level map keys, trailing bytes, excessive depth, and short authData (< 53B)", async () => {
    const validAuthData = new Uint8Array(55)
    validAuthData.set(sha(location.hostname), 0)
    validAuthData[32] = 0x5d // UP|UV|BE|BS|AT
    const encT = (s: string) => Uint8Array.from([0x60 | s.length, ...utf8.encode(s)])
    const encB = (b: Uint8Array) => Uint8Array.from([0x58, b.length, ...b])
    const concat = (...parts: Uint8Array[]) => {
      const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0))
      let off = 0
      for (const p of parts) { out.set(p, off); off += p.length }
      return out
    }

    // 1. Indefinite-length top-level map (0xbf ... 0xff)
    const indefMap = concat(Uint8Array.from([0xbf]), encT("authData"), encB(validAuthData), Uint8Array.from([0xff]))
    expect(() => extractAaguidFromAttestationObject(indefMap)).toThrow(/indefinite-length/)

    // 2. Indefinite-length text string value (0x7f 0x64 "none" 0xff)
    const indefText = concat(
      Uint8Array.from([0xa2]),
      encT("fmt"), Uint8Array.from([0x7f]), encT("none"), Uint8Array.from([0xff]),
      encT("authData"), encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(indefText)).toThrow(/indefinite-length/)

    // 3. Indefinite-length byte string value (0x5f ... 0xff)
    const indefBytes = concat(
      Uint8Array.from([0xa1]),
      encT("authData"), Uint8Array.from([0x5f]), encB(validAuthData), Uint8Array.from([0xff]),
    )
    expect(() => extractAaguidFromAttestationObject(indefBytes)).toThrow(/indefinite-length/)

    // 4. Indefinite-length map key
    const indefKey = concat(
      Uint8Array.from([0xa1]),
      Uint8Array.from([0x7f]), encT("authData"), Uint8Array.from([0xff]),
      encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(indefKey)).toThrow(/indefinite-length/)

    // 5. Non-text top-level map key (integer 1)
    const nonTextKey = concat(
      Uint8Array.from([0xa2]),
      Uint8Array.from([0x01, 0x02]),
      encT("authData"), encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(nonTextKey)).toThrow(/UTF-8 text string/)

    // 6. Duplicate top-level key "fmt"
    const dupFmt = concat(
      Uint8Array.from([0xa3]),
      encT("fmt"), encT("none"),
      encT("fmt"), encT("packed"),
      encT("authData"), encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(dupFmt)).toThrow(/duplicate key/)

    // 7. Duplicate top-level key "authData"
    const dupAuthData = concat(
      Uint8Array.from([0xa2]),
      encT("authData"), encB(validAuthData),
      encT("authData"), encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(dupAuthData)).toThrow(/duplicate key/)

    // 8. Trailing bytes after valid CBOR map
    const trailing = concat(buildCborAttestationObject({ aaguidHex: ZERO_AAGUID }), Uint8Array.from([0x00]))
    expect(() => extractAaguidFromAttestationObject(trailing)).toThrow(/trailing bytes/)

    // 9. Nesting depth > 16 inside attStmt
    const deepNested = concat(
      Uint8Array.from([0xa2]),
      encT("attStmt"),
      new Uint8Array(18).fill(0x81), // 18 nested 1-element arrays
      Uint8Array.from([0x00]),
      encT("authData"), encB(validAuthData),
    )
    expect(() => extractAaguidFromAttestationObject(deepNested)).toThrow(/nesting exceeds bound/)

    // 10. authData shorter than 53 bytes with AT flag set (52 bytes)
    const shortAuth = new Uint8Array(52)
    shortAuth.set(sha(location.hostname), 0)
    shortAuth[32] = 0x5d
    const shortAtt = concat(Uint8Array.from([0xa1]), encT("authData"), encB(shortAuth))
    expect(() => extractAaguidFromAttestationObject(shortAtt)).toThrow(/truncated/)

    // 11. buildPasskeyCopy and rewrapProtectedDek reject invalid inputs cleanly after try/finally wipe refactor
    const vmk = vault.newVmk()
    await expect(
      vault.buildPasskeyCopy(vmk, { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt }, { forbiddenNonces: [null as unknown as Uint8Array] }),
    ).rejects.toThrow(/must be bytes/)
    await expect(
      vault.rewrapProtectedDek({ dek_nonce: b64(bytes(1, 12)), wrapped_dek: b64(bytes(2, 48)) }, vmk, null as unknown as Uint8Array, { name: "A", kind: "static" }),
    ).rejects.toThrow(/must be bytes/)
  })

  it("enforces legacy Key 1 (existingProviderId=null) + Apple Passwords fail-closed guard (§2b) without weakening hard Apple-beside-Apple refusal", async () => {
    const appleClassified = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd" }),
    )
    // Unit level: null/undefined + apple_passwords refuses by default, succeeds only with allowLegacyAppleConfirm: true
    expect(() => assertIndependentPasskeyStore(null, appleClassified)).toThrow(
      expect.objectContaining({ code: "passkey_legacy_apple_unconfirmed" }),
    )
    expect(() => assertIndependentPasskeyStore(undefined, appleClassified)).toThrow(
      expect.objectContaining({ code: "passkey_legacy_apple_unconfirmed" }),
    )
    expect(assertIndependentPasskeyStore(null, appleClassified, { allowLegacyAppleConfirm: true }).providerId).toBe(
      "apple_passwords",
    )
    // Hard Apple-beside-Apple refusal is NEVER overridable by allowLegacyAppleConfirm: true!
    expect(() =>
      assertIndependentPasskeyStore("apple_passwords", appleClassified, { allowLegacyAppleConfirm: true }),
    ).toThrow(expect.objectContaining({ code: "passkey_same_store_apple" }))

    // Flow level (mode="add"): legacy Key 1 (existingProviderId=null) + Apple Passwords
    const vmk = vault.newVmk()
    const w1 = await make1KeyRoot(vmk, handle1)
    const addCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_legacy_apple",
      nonce: b64(bytes(0x91, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(addCtx)

    // 1. Host sending allowLegacyAppleConfirm in createReplacementPasskey payload is ALWAYS refused (Condition #7 / Test e)
    for (const flag of [true, false] as const) {
      expect(() =>
        parsePasskeyRotateCreatePayload({
          rotationId,
          serverNonce,
          vaultUserHandle: handle2,
          authzRegistrationOptions: {
            webauthn: {
              rp: { id: location.hostname, name: "Avibe Vault" },
              user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
              challenge: "AQIDBA==",
              excludeCredentials: [{ type: "public-key", id: cred0.credentialId }],
            },
          },
          allowLegacyAppleConfirm: flag,
        }),
      ).toThrow(/missing or unexpected/)
    }

    // 2. Identical PRF is ALWAYS refused as passkey_same_store (never parks pendingCandidate)
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: null,
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        }),
        prfOutput: new Uint8Array(prf0), // identical PRF still blocked!
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store" })

    // 3. Distinct cred & PRF -> parks pendingCandidate and throws PasskeyRotateLegacyAppleUnconfirmedError;
    //    explicit top-level confirmation consumes & wipes pendingCandidate and returns confirmLegacyNotApple: true!
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: null,
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    const parkedPrf = new Uint8Array(prf1)
    let caughtErr: unknown
    try {
      await completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        }),
        prfOutput: parkedPrf,
        prfSalt: sharedSalt,
      })
    } catch (e) {
      caughtErr = e
    }
    expect(caughtErr).toBeInstanceOf(PasskeyRotateLegacyAppleUnconfirmedError)
    const attemptId = (caughtErr as PasskeyRotateLegacyAppleUnconfirmedError).attemptId
    const okAdd = await confirmPendingLegacyApplePasskeyCreation({
      rotationId,
      attemptId,
      confirmedInTopLevelWindow: true,
    })
    expect(okAdd?.provider?.providerId).toBe("apple_passwords")
    expect(okAdd?.confirmLegacyNotApple).toBe(true)
    expect(Array.from(parkedPrf)).toEqual(new Array(32).fill(0))
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // 4. Known existingProviderId="apple_passwords" -> STILL hard-refused (never parks pendingCandidate!)
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "dd4ec289-e01d-41c9-bb89-70fa845d4bf2",
        }),
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store_apple" })
    // Confirming when no pendingCandidate was parked is a no-op
    expect(
      await confirmPendingLegacyApplePasskeyCreation({
        rotationId,
        attemptId: 1,
        confirmedInTopLevelWindow: true,
      }),
    ).toBeNull()
  })

  it("requires createdRegistration fail-closed in explicit mode=add and mode=replace (1-key & 2-key)", async () => {
    const vmk = vault.newVmk()
    const w1 = await make1KeyRoot(vmk, handle1)
    const w2 = await make2KeyRoot(vmk, handle1)

    const cases: Array<{
      label: string
      mode: "add" | "replace"
      wrapMeta: string
      authFactor: typeof cred0
      authPrf: Uint8Array
      createdCred: typeof cred1
      createdPrf: Uint8Array
      createdSalt: Uint8Array
      records?: PasskeyRotateRecordInput[]
    }> = [
      {
        label: "mode=add",
        mode: "add",
        wrapMeta: w1,
        authFactor: cred0,
        authPrf: prf0,
        createdCred: cred1,
        createdPrf: prf1,
        createdSalt: sharedSalt,
      },
      {
        label: "1-key mode=replace",
        mode: "replace",
        wrapMeta: w1,
        authFactor: cred0,
        authPrf: prf0,
        createdCred: cred1,
        createdPrf: prf1,
        createdSalt: freshSalt,
        records: [],
      },
      {
        label: "2-key mode=replace",
        mode: "replace",
        wrapMeta: w2,
        authFactor: cred0,
        authPrf: prf0,
        createdCred: cred2,
        createdPrf: prf2,
        createdSalt: sharedSalt,
        records: [],
      },
    ]

    for (const c of cases) {
      const ctx: PasskeyRotateAuthorizeContext = {
        v: 1,
        mode: c.mode,
        purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
        rotationId,
        challengeId: `chg_req_reg_${c.label.replace(/\W+/g, "_")}`,
        nonce: b64(bytes(0x95, 32)),
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
        rpId: location.hostname,
        origin: location.origin,
        vaultHost: "test-host",
        protectedCount: 0,
        oldRootSha256: rootWrapMetaSha256(c.wrapMeta),
        factors: [c.authFactor],
      }
      signRotateContext(ctx)
      await beginAuthorizedRotationSession({
        context: ctx,
        wrapMeta: c.wrapMeta,
        existingProviderId: "apple_passwords",
        assertion: makeRotateAssertion(ctx, c.authFactor.credentialId, handle1),
        prfOutput: new Uint8Array(c.authPrf),
        prfSalt: sharedSalt,
      })
      await expect(
        completeReplacementPasskeyCreation({
          rotationId,
          serverNonce,
          vaultUserHandle: handle3,
          rpId: location.hostname,
          createdCredential: c.createdCred,
          ...(c.records !== undefined ? { records: c.records } : {}),
          prfOutput: new Uint8Array(c.createdPrf),
          prfSalt: c.createdSalt,
        }),
      ).rejects.toMatchObject({ code: "authorization_result_invalid" })
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }
  })

  it("repairs corrupt target copies in 2-key replace and revoke across all 15 deputy damage cases while keeping output 100% strict", async () => {
    const oldVmk = vault.newVmk()
    const baseWrap2 = await make2KeyRoot(oldVmk, handle1)
    const baseParsed = vault.parseWrapMeta(baseWrap2)

    const damageCases: Array<[string, (copies: unknown[]) => void]> = [
      ["nothing", () => {}],
      ["id empty", (cs) => { (cs[1] as Record<string, unknown>).credential_id = "" }],
      ["id null", (cs) => { (cs[1] as Record<string, unknown>).credential_id = null }],
      ["id gone", (cs) => { delete (cs[1] as Record<string, unknown>).credential_id }],
      ["id invalid base64", (cs) => { (cs[1] as Record<string, unknown>).credential_id = "%%%" }],
      ["id duplicate", (cs) => { (cs[1] as Record<string, unknown>).credential_id = (cs[0] as Record<string, unknown>).credential_id }],
      ["salt mismatched", (cs) => { (cs[1] as Record<string, unknown>).prf_salt = b64(freshSalt) }],
      ["salt short", (cs) => { (cs[1] as Record<string, unknown>).prf_salt = b64(bytes(0x31, 31)) }],
      ["salt gone", (cs) => { delete (cs[1] as Record<string, unknown>).prf_salt }],
      ["nonce short", (cs) => { (cs[1] as Record<string, unknown>).nonce = b64(bytes(0x11, 11)) }],
      ["nonce duplicate", (cs) => { (cs[1] as Record<string, unknown>).nonce = (cs[0] as Record<string, unknown>).nonce }],
      ["wrapped other", (cs) => { (cs[1] as Record<string, unknown>).wrapped = b64(bytes(0x99, 48)) }],
      ["wrapped gone", (cs) => { delete (cs[1] as Record<string, unknown>).wrapped }],
      ["null copy", (cs) => { cs[1] = null }],
      ["extra field + wrong kind", (cs) => {
        (cs[1] as Record<string, unknown>).kind = "corrupt"
        ;(cs[1] as Record<string, unknown>).extra_poison = "must-not-leak"
      }],
    ]

    for (const [label, hurt] of damageCases) {
      const damagedObj = JSON.parse(baseWrap2) as Record<string, unknown> & { copies: unknown[] }
      delete damagedObj.root_meta
      hurt(damagedObj.copies)
      let damagedWrapMeta = JSON.stringify(damagedObj)
      damagedWrapMeta = vault.withRootMetadata(
        damagedWrapMeta,
        await vault.protectRootMetadata(oldVmk, daemonRootMeta, damagedWrapMeta),
      )

      const ctx = { name: "REPAIR_SECRET", kind: "static" as const }
      const sealed = await vault.sealProtected(new TextEncoder().encode(`repair-${label}`), oldVmk, ctx)
      const records: PasskeyRotateRecordInput[] = [{
        record_key: "sec_repair:",
        name: "REPAIR_SECRET",
        field: null,
        dek_nonce: sealed.dek_nonce,
        wrapped_dek: sealed.wrapped_dek,
        record_meta: { kind: "static" },
      }]

      // 1) 2-key replace repairs the corrupt target copy completely (zero target fields copied)
      const authCtx: PasskeyRotateAuthorizeContext = {
        v: 1,
        mode: "replace",
        purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
        rotationId,
        challengeId: `chg_repair_rep_${label.replace(/\W+/g, "_")}`,
        nonce: b64(bytes(0xa1, 32)),
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
        rpId: location.hostname,
        origin: location.origin,
        vaultHost: "test-host",
        protectedCount: 1,
        oldRootSha256: rootWrapMetaSha256(damagedWrapMeta),
        factors: [cred0],
      }
      signRotateContext(authCtx)

      const parsedAuth = parsePasskeyRotateAuthorizePayload(
        { context: authCtx, wrapMeta: damagedWrapMeta, existingProviderId: "1password" },
        location,
      )
      expect(parsedAuth.wrapMeta).toBe(damagedWrapMeta)

      await beginAuthorizedRotationSession({
        context: authCtx,
        wrapMeta: damagedWrapMeta,
        existingProviderId: "1password",
        assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
      })

      const created = await completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle3,
        rpId: location.hostname,
        createdCredential: cred2,
        createdRegistration: makeRegistration({
          credentialId: cred2.credentialId,
          aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        }),
        records,
        prfOutput: new Uint8Array(prf2),
        prfSalt: sharedSalt,
      })
      expect(created.newWrapMeta).not.toContain("extra_poison")
      expect(created.newWrapMeta).not.toContain("must-not-leak")
      const newParsed = vault.parseWrapMeta(created.newWrapMeta)
      expect(newParsed.copies).toHaveLength(2)
      expect(newParsed.copies[0].credential_id).toBe(cred0.credentialId)
      expect(newParsed.copies[1].credential_id).toBe(cred2.credentialId)
      expect(newParsed.copies[0].prf_salt).toBe(b64(sharedSalt))
      expect(newParsed.copies[1].prf_salt).toBe(b64(sharedSalt))
      expect(newParsed.copies[0].nonce).not.toBe(baseParsed.copies[0].nonce)
      expect(newParsed.copies[0].nonce).not.toBe(newParsed.copies[1].nonce)

      // Tap 3 verifies strictly against staged new_wrap_meta
      const stagedSample = {
        name: "REPAIR_SECRET",
        ...vault.packProtectedRecord(
          { ...sealed, dek_nonce: created.rewrappedRecords![0].dek_nonce, wrapped_dek: created.rewrappedRecords![0].wrapped_dek },
          created.newWrapMeta,
          ctx,
        ),
      }
      const verCtx: PasskeyRotateVerifyContext = {
        v: 1,
        mode: "replace",
        purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
        rotationId,
        challengeId: `chg_repair_ver_${label.replace(/\W+/g, "_")}`,
        nonce: b64(bytes(0xa2, 32)),
        serverNonce,
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
        rpId: location.hostname,
        origin: location.origin,
        vaultHost: "test-host",
        protectedCount: 1,
        oldRootSha256: rootWrapMetaSha256(damagedWrapMeta),
        newRootSha256: rootWrapMetaSha256(created.newWrapMeta),
        rewrappedDigest: created.rewrappedDigest!,
        factor: cred2,
      }
      signRotateContext(verCtx)
      const verified = await verifyReplacementPasskeyProof({
        context: verCtx,
        stagedNewWrapMeta: created.newWrapMeta,
        sampleRecord: stagedSample,
        assertion: makeRotateAssertion(verCtx, cred2.credentialId, handle3),
        prfOutput: new Uint8Array(prf2),
        prfSalt: sharedSalt,
      })
      expect(verified.tag2).toBe(created.tag1)

      // 2) Halfway revoke also repairs the corrupt target copy with zero target fields in new_wrap_meta or rollback_root_meta
      await beginAuthorizedRotationSession({
        context: authCtx,
        wrapMeta: damagedWrapMeta,
        assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
      })
      const sampleEnv = {
        name: "REPAIR_SECRET",
        record_key: "sec_repair:",
        ...vault.packProtectedRecord(sealed, damagedWrapMeta, ctx),
      }
      const revoked = await completeRevokePasskeyRotation(
        parsePasskeyRotateRevokePayload({ rotationId, records, sampleRecord: sampleEnv }),
      )
      expect(revoked.new_wrap_meta).not.toContain("extra_poison")
      expect(vault.parseWrapMeta(revoked.new_wrap_meta).copies).toHaveLength(1)
      expect(revoked.rollback_root_meta).toBeDefined()
    }
  })

  it("treats empty or null credential_id as absent/legacy on read/unlock while reporting otherCopyCorrupt=true beside a second copy", async () => {
    const vmk = vault.newVmk()
    const base1 = JSON.parse(await make1KeyRoot(vmk, handle1)) as Record<string, unknown> & { copies: Array<Record<string, unknown>> }

    // 1-copy roots with credential_id = "", null, or omitted all open cleanly with otherCopyCorrupt=false
    for (const emptyVariant of ["", null, undefined] as const) {
      const copy = { ...base1.copies[0] }
      if (emptyVariant === undefined) delete copy.credential_id
      else copy.credential_id = emptyVariant
      const meta = JSON.stringify({ ...base1, copies: [copy] })

      const entries = vault.passkeyPrfSaltEntries(meta)
      expect(entries).toHaveLength(1)
      expect(entries[0].credentialId).toBeUndefined()
      expect(entries[0].prfSalt).toEqual(sharedSalt)

      const opts = passkeyPrfAssertionOptions(entries, location.hostname)
      expect(opts.allowCredentials).toBeUndefined()

      const matched = await vault.unwrapVmkWithMatch(meta, {
        kind: "passkey",
        prfOutput: prf0,
        prfSalt: sharedSalt,
        credentialId: cred0.credentialId,
        uv: true,
      })
      expect(matched.vmk).toEqual(vmk)
      expect(matched.copyIndex).toBe(0)
      expect(matched.credentialId).toBeUndefined()
      expect(matched.otherCopyCorrupt).toBe(false)

      // Wrong PRF on a legacy empty/null credential_id copy still classifies passkey_prf_mismatch (not generic error)
      await expect(
        vault.unwrapVmkWithMatch(meta, {
          kind: "passkey",
          prfOutput: prf1,
          prfSalt: sharedSalt,
          credentialId: cred0.credentialId,
          uv: true,
        }),
      ).rejects.toMatchObject({ code: "passkey_prf_mismatch" })
    }

    // 2-copy root where either slot has credential_id = "" or null: healthy sibling opens both by default and via preferredCredentialId, with otherCopyCorrupt=true
    const base2 = JSON.parse(await make2KeyRoot(vmk, handle1)) as Record<string, unknown> & { copies: Array<Record<string, unknown>> }
    for (const slot of [0, 1] as const) {
      const soundSlot = 1 - slot
      const soundCred = soundSlot === 0 ? cred0 : cred1
      const soundPrf = soundSlot === 0 ? prf0 : prf1
      for (const emptyVariant of ["", null] as const) {
        const copies = base2.copies.map((c) => ({ ...c }))
        copies[slot].credential_id = emptyVariant
        const meta = JSON.stringify({ ...base2, copies })

        const entries = vault.passkeyPrfSaltEntries(meta)
        expect(entries).toHaveLength(2)
        expect(entries[slot].credentialId).toBeUndefined()
        expect(entries[soundSlot].credentialId).toBe(soundCred.credentialId)

        // Default options include the healthy copy's credentialId
        const defaultOpts = passkeyPrfAssertionOptions(entries, location.hostname)
        expect(defaultOpts.allowCredentials).toHaveLength(1)
        expect(b64(new Uint8Array(defaultOpts.allowCredentials![0].id as ArrayBuffer))).toBe(soundCred.credentialId)

        // Preferred credentialId also targets the healthy copy
        const preferredOpts = passkeyPrfAssertionOptions(entries, location.hostname, undefined, soundCred.credentialId)
        expect(preferredOpts.allowCredentials).toHaveLength(1)
        expect(b64(new Uint8Array(preferredOpts.allowCredentials![0].id as ArrayBuffer))).toBe(soundCred.credentialId)

        const unlocked = await vault.unwrapVmkWithMatch(meta, {
          kind: "passkey",
          prfOutput: soundPrf,
          prfSalt: sharedSalt,
          credentialId: soundCred.credentialId,
          uv: true,
        })
        expect(unlocked.vmk).toEqual(vmk)
        expect(unlocked.copyIndex).toBe(soundSlot)
        expect(unlocked.credentialId).toBe(soundCred.credentialId)
        expect(unlocked.otherCopyCorrupt).toBe(true)
      }
    }
  })

  it("revoke rollback Option 1 cryptographic round-trip: restores survivor-only root + pinned daemon pubkey + old DEK, and unlock rootUnlockProof matches rollback_clear_commitment (with and without root_meta)", async () => {
    const oldVmk = vault.newVmk()
    const oldWrapWithRootMeta = await make2KeyRoot(oldVmk, handle1)
    const oldParsed = vault.parseWrapMeta(oldWrapWithRootMeta)
    const ctx = { name: "ROLLBACK_SECRET", kind: "static" as const }
    const sealed = await vault.sealProtected(new TextEncoder().encode("survivor-only-recovery-plaintext"), oldVmk, ctx)
    const records: PasskeyRotateRecordInput[] = [{
      record_key: "sec_rb:",
      name: "ROLLBACK_SECRET",
      field: null,
      dek_nonce: sealed.dek_nonce,
      wrapped_dek: sealed.wrapped_dek,
      record_meta: { kind: "static" },
    }]
    const sampleEnv = {
      name: "ROLLBACK_SECRET",
      record_key: "sec_rb:",
      ...vault.packProtectedRecord(sealed, oldWrapWithRootMeta, ctx),
    }

    // --- Case A: oldWrapMeta HAS root_meta (Option 1) ---
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rb_roundtrip_1",
      nonce: b64(bytes(0xb1, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(oldWrapWithRootMeta),
      factors: [cred0], // surviving is cred0; target cred1 is revoked
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: oldWrapWithRootMeta,
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    const revokeRes = await completeRevokePasskeyRotation(
      parsePasskeyRotateRevokePayload({ rotationId, records, sampleRecord: sampleEnv }),
    )
    expect(revokeRes.rollback_root_meta).toBeDefined()
    const newParsed = vault.parseWrapMeta(revokeRes.new_wrap_meta)
    const rbBox = revokeRes.rollback_root_meta!

    // Fresh rollback_root_meta nonce distinct from old.root_meta.nonce, new.root_meta.nonce, and old DEK nonce
    expect(rbBox.nonce).not.toBe(oldParsed.root_meta!.nonce)
    expect(rbBox.nonce).not.toBe(newParsed.root_meta!.nonce)
    expect(rbBox.nonce).not.toBe(sealed.dek_nonce)
    expect(newParsed.root_meta!.nonce).not.toBe(oldParsed.root_meta!.nonce)

    // Construct survivor-only restored root (NO target copy!) matching avibe#6802 surviving_base + rollback_root_meta
    const oldSurvivorBase = {
      v: 1 as const,
      copies: [oldParsed.copies[0]],
      rp_id: oldParsed.rp_id,
      vault_user_handle: oldParsed.vault_user_handle,
    }
    const restoredWrapMeta = vault.withRootMetadata(JSON.stringify(oldSurvivorBase), rbBox)
    expect(restoredWrapMeta).not.toContain(cred1.credentialId)
    expect(restoredWrapMeta).not.toContain(oldParsed.copies[1].wrapped)

    // 1) Restored survivor-only root unwraps oldVmk
    const recoveredVmk = await vault.unwrapVmk(restoredWrapMeta, {
      kind: "passkey",
      prfOutput: prf0,
      prfSalt: sharedSalt,
      credentialId: cred0.credentialId,
    })
    expect(recoveredVmk).toEqual(oldVmk)

    // 2) Opens rollback_root_meta with daemon pubkey pinned (and FAILS against 2-copy oldWrapMeta or new_wrap_meta AAD!)
    expect(await vault.openRootMetadata(restoredWrapMeta, recoveredVmk)).toEqual(daemonRootMeta)
    await expect(
      vault.openRootMetadata(vault.withRootMetadata(oldWrapWithRootMeta, rbBox), recoveredVmk),
    ).rejects.toThrow()
    await expect(
      vault.openRootMetadata(vault.withRootMetadata(revokeRes.new_wrap_meta, rbBox), recoveredVmk),
    ).rejects.toThrow()

    // 3) Decrypts old ciphertext using old DEK + recovered oldVmk
    const recoveredPlaintext = await vault.openProtected(sealed, recoveredVmk, ctx)
    expect(new TextDecoder().decode(recoveredPlaintext)).toBe("survivor-only-recovery-plaintext")

    // 4) Real unlock of new_wrap_meta emits rootUnlockProof matching SHA-256(proofBytes) === rollback_clear_commitment
    const unlockedNew = await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta: revokeRes.new_wrap_meta,
      currentRpId: location.hostname,
      assertion: {
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
        credentialId: cred0.credentialId,
        uv: true,
      },
    })
    const expectedNewRootSha = rootWrapMetaSha256(revokeRes.new_wrap_meta)
    expect(unlockedNew.rootSha256).toBe(expectedNewRootSha)
    expect(unlockedNew.rootUnlockProof).toMatch(/^[0-9a-f]{64}$/)
    expect(unlockedNew.rootUnlockProof).not.toBe(revokeRes.rollback_clear_commitment)

    // Independent Node crypto cross-check matching avibe#6802 tests/test_vault_two_passkeys.py clear_token()
    const vmkNew = await vault.unwrapVmk(revokeRes.new_wrap_meta, {
      kind: "passkey",
      prfOutput: prf0,
      prfSalt: sharedSalt,
      credentialId: cred0.credentialId,
    })
    const expectedHmacKey = new Uint8Array(
      hkdfSync("sha256", vmkNew, new Uint8Array(0), Buffer.from("avibe:vault:root-unlock-proof-key:v1"), 32),
    )
    const expectedProofBytes = createHmac("sha256", expectedHmacKey)
      .update(`avibe:vault:root-unlock-proof:v1\n${expectedNewRootSha}`)
      .digest()
    expect(unlockedNew.rootUnlockProof).toBe(expectedProofBytes.toString("hex"))
    const proofCommitment = createHash("sha256").update(hexToBytes(unlockedNew.rootUnlockProof!)).digest("hex")
    expect(proofCommitment).toBe(revokeRes.rollback_clear_commitment)

    // Unlocking the OLD root yields a different rootUnlockProof that does NOT clear the commitment
    const unlockedOld = await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta: oldWrapWithRootMeta,
      currentRpId: location.hostname,
      assertion: {
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
        credentialId: cred0.credentialId,
        uv: true,
      },
    })
    expect(unlockedOld.rootUnlockProof).toBeDefined()
    expect(unlockedOld.rootUnlockProof).not.toBe(unlockedNew.rootUnlockProof)
    expect(createHash("sha256").update(hexToBytes(unlockedOld.rootUnlockProof!)).digest("hex")).not.toBe(
      revokeRes.rollback_clear_commitment,
    )

    // --- Case B: oldWrapMeta has NO root_meta (rollback_root_meta MUST be omitted) ---
    const oldNoRootObj = JSON.parse(oldWrapWithRootMeta) as Record<string, unknown>
    delete oldNoRootObj.root_meta
    const oldWrapNoRootMeta = JSON.stringify(oldNoRootObj)
    const sampleNoRoot = {
      name: "ROLLBACK_SECRET",
      record_key: "sec_rb:",
      ...vault.packProtectedRecord(sealed, oldWrapNoRootMeta, ctx),
    }
    const authCtxNoRoot: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rb_roundtrip_noroot",
      nonce: b64(bytes(0xb2, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(oldWrapNoRootMeta),
      factors: [cred0],
    }
    await beginAuthorizedRotationSession({
      context: authCtxNoRoot,
      wrapMeta: oldWrapNoRootMeta,
      assertion: makeRotateAssertion(authCtxNoRoot, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    const revokeNoRootRes = await completeRevokePasskeyRotation(
      parsePasskeyRotateRevokePayload({ rotationId, records, sampleRecord: sampleNoRoot }),
    )
    expect(Object.keys(revokeNoRootRes).sort()).toEqual([
      "new_wrap_meta",
      "rewrapped_digest",
      "rewrapped_records",
      "rollback_clear_commitment",
      "rotation_id",
    ])
    expect("rollback_root_meta" in revokeNoRootRes).toBe(false)
    const unlockedNoRoot = await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta: revokeNoRootRes.new_wrap_meta,
      currentRpId: location.hostname,
      assertion: {
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
        credentialId: cred0.credentialId,
        uv: true,
      },
    })
    expect(unlockedNoRoot.rootUnlockProof).toBeDefined()
    expect(createHash("sha256").update(hexToBytes(unlockedNoRoot.rootUnlockProof!)).digest("hex")).toBe(
      revokeNoRootRes.rollback_clear_commitment,
    )
  })

  it("Gate Deputy zz_unlock: failing computeRootUnlockProof (e.g. stack overflow on deep root) NEVER keeps a vault shut and omits rootSha256/rootUnlockProof", async () => {
    const vmk = vault.newVmk()
    const baseWrap = JSON.parse(await make1KeyRoot(vmk, handle1)) as Record<string, unknown>
    let deep: unknown = 1
    for (let i = 0; i < 3000; i++) deep = [deep]
    baseWrap.more = deep
    const deepWrapMeta = JSON.stringify(baseWrap)

    // Even when computeRootUnlockProof throws (e.g. pathological deep root / stack overflow),
    // unlockVmkFromPasskeyPrfAssertion MUST STILL OPEN cleanly with proof fields omitted!
    const proofSpy = vi
      .spyOn(vault, "computeRootUnlockProof")
      .mockRejectedValueOnce(new RangeError("Maximum call stack size exceeded"))
    try {
      const unlocked = await unlockVmkFromPasskeyPrfAssertion({
        wrapMeta: deepWrapMeta,
        currentRpId: location.hostname,
        assertion: {
          prfOutput: new Uint8Array(prf0),
          prfSalt: sharedSalt,
          credentialId: cred0.credentialId,
          uv: true,
        },
      })
      expect(proofSpy).toHaveBeenCalledTimes(1)
      expect(unlocked.state).toBe("unlocked")
      expect(unlocked.copyIndex).toBe(0)
      expect(unlocked.rootSha256).toBeUndefined()
      expect(unlocked.rootUnlockProof).toBeUndefined()
      expect("rootSha256" in unlocked).toBe(false)
      expect("rootUnlockProof" in unlocked).toBe(false)
    } finally {
      proofSpy.mockRestore()
    }
  })

  it("(a) Step-2 retryable refusal allowlist: tries 1..4 across every refusal code + excludeCredentials append (incl. prf_unavailable), then try 5 succeeds with 2 exact copies and byte-identical copy 0; 5th refusal exhausts cap", async () => {
    const oldVmk = vault.newVmk()
    const w1 = await make1KeyRoot(oldVmk, handle1)
    const oldParsed = vault.parseWrapMeta(w1)
    const addCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_retry_a_1",
      nonce: b64(bytes(0xc1, 32)),
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(addCtx)

    const createPayloadBase = {
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      authzRegistrationOptions: {
        webauthn: {
          rp: { id: location.hostname, name: "Avibe Vault" },
          user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQIDBA==",
          excludeCredentials: [{ type: "public-key", id: cred0.credentialId }],
        },
      },
      existingProviderId: "apple_passwords" as const,
    }

    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    // Try 1: passkey_same_store_blocked (InvalidStateError BEFORE creation -> NO credentialId, NOT appended to rejectedCredentialIds)
    const c1 = beginPasskeyRotateCreateAttempt(createPayloadBase)
    expect(c1.attemptId).toBe(1)
    const r1 = releasePasskeyRotateCreateAttemptForRefusal({
      rotationId,
      attemptId: c1.attemptId,
      code: "passkey_same_store_blocked",
      fromInvalidState: true,
    })
    expect(r1.keptAlive).toBe(true)
    expect(r1.retriesRemaining).toBe(4)
    expect(r1.rejectedCredentialIds).toEqual([])
    expect(hasActivePasskeyRotateSession()).toBe(true)

    // Try 2: passkey_prf_unavailable from createPasskeyCredentialWithPrf -> carries createdCredentialId and appends to rejectedCredentialIds!
    const noPrfCredRaw = bytes(0xd1, 16)
    const noPrfCredId = b64(noPrfCredRaw)
    const createMock = vi.fn().mockResolvedValueOnce({
      id: "no-prf-cred",
      rawId: noPrfCredRaw.buffer,
      type: "public-key",
      response: { clientDataJSON: new Uint8Array([1]).buffer, attestationObject: new Uint8Array([2]).buffer },
      getClientExtensionResults: () => ({ prf: { enabled: false } }),
    })
    vi.stubGlobal("navigator", { credentials: { create: createMock } })
    let prfUnavailErr: unknown
    try {
      await createPasskeyCredentialWithPrf({
        rpId: location.hostname,
        vaultUserHandle: handle2,
        displayName: "Avibe Vault",
        authzCreationOptions: createPayloadBase.authzRegistrationOptions,
        prfSalt: sharedSalt,
      })
    } catch (e) {
      prfUnavailErr = e
    }
    expect(prfUnavailErr).toBeInstanceOf(PasskeyPrfUnavailableError)
    expect((prfUnavailErr as PasskeyPrfUnavailableError).createdCredentialId).toBe(noPrfCredId)

    const c2 = beginPasskeyRotateCreateAttempt(createPayloadBase)
    expect(c2.attemptId).toBe(2)
    const r2 = releasePasskeyRotateCreateAttemptForRefusal({
      rotationId,
      attemptId: c2.attemptId,
      code: "passkey_prf_unavailable",
      rejectedCredentialId: noPrfCredId,
    })
    expect(r2.keptAlive).toBe(true)
    expect(r2.retriesRemaining).toBe(3)
    expect(r2.rejectedCredentialIds.map((b) => b64(b))).toEqual([noPrfCredId])

    // Verify sandbox appends rejectedCredentialIds (including noPrfCredId!) to WebAuthn create() excludeCredentials on retry!
    const captureCreate = vi.fn().mockRejectedValueOnce(new DOMException("already registered", "InvalidStateError"))
    vi.stubGlobal("navigator", { credentials: { create: captureCreate } })
    await expect(
      createPasskeyCredentialWithPrf({
        rpId: location.hostname,
        vaultUserHandle: handle2,
        displayName: "Avibe Vault",
        authzCreationOptions: createPayloadBase.authzRegistrationOptions,
        prfSalt: sharedSalt,
        extraExcludeCredentialIds: r2.rejectedCredentialIds,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store_blocked" })
    const sentExclude = (captureCreate.mock.calls[0][0] as CredentialCreationOptions).publicKey!.excludeCredentials!
    expect(sentExclude.map((d) => b64(new Uint8Array(d.id as ArrayBuffer)))).toEqual([cred0.credentialId, noPrfCredId])

    // Try 3: passkey_same_store (identical PRF output) -> carries credentialId, appends to rejectedCredentialIds, wipes prfOut
    const samePrfCredId = b64(bytes(0xd2, 16))
    const samePrfBuf = new Uint8Array(prf0)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: { credentialId: samePrfCredId },
        createdRegistration: makeRegistration({
          credentialId: samePrfCredId,
          aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
        }),
        existingProviderId: "apple_passwords",
        prfOutput: samePrfBuf,
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store" })
    expect(Array.from(samePrfBuf)).toEqual(new Array(32).fill(0))
    expect(getActivePasskeyRotateRejectedCredentialIds(rotationId).map((b) => b64(b))).toEqual([noPrfCredId, samePrfCredId])

    // Try 4: passkey_same_store_apple -> carries credentialId, appends to rejectedCredentialIds, wipes prfOut
    const appleCredId = b64(bytes(0xd3, 16))
    const applePrfBuf = new Uint8Array(prf1)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: { credentialId: appleCredId },
        createdRegistration: makeRegistration({
          credentialId: appleCredId,
          aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        }),
        existingProviderId: "apple_passwords",
        prfOutput: applePrfBuf,
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store_apple" })
    expect(Array.from(applePrfBuf)).toEqual(new Array(32).fill(0))
    expect(getActivePasskeyRotateRejectedCredentialIds(rotationId).map((b) => b64(b))).toEqual([
      noPrfCredId,
      samePrfCredId,
      appleCredId,
    ])

    // Try 5 (final allowed try): good 1Password key -> succeeds with 2 exact copies, copy 0 byte-identical, each opens alone!
    const goodPrfBuf = new Uint8Array(prf2)
    const okRes = await completeReplacementPasskeyCreation({
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      rpId: location.hostname,
      createdCredential: cred2,
      createdRegistration: makeRegistration({
        credentialId: cred2.credentialId,
        aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
      }),
      existingProviderId: "apple_passwords",
      prfOutput: goodPrfBuf,
      prfSalt: sharedSalt,
    })
    expect(Array.from(goodPrfBuf)).toEqual(new Array(32).fill(0))
    expect(hasActivePasskeyRotateSession()).toBe(false)
    const parsedNew = vault.parseWrapMeta(okRes.newWrapMeta)
    expect(parsedNew.copies).toHaveLength(2)
    expect(parsedNew.copies[0]).toEqual(oldParsed.copies[0]) // copy 0 byte-for-byte unchanged!
    expect(parsedNew.copies[1].credential_id).toBe(cred2.credentialId)
    expect(await vault.unwrapVmk(okRes.newWrapMeta, { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0.credentialId })).toEqual(oldVmk)
    expect(await vault.unwrapVmk(okRes.newWrapMeta, { kind: "passkey", prfOutput: prf2, prfSalt: sharedSalt, credentialId: cred2.credentialId })).toEqual(oldVmk)

    // Verify 5 consecutive retryable refusals exhaust the 5-try cap and destroy the session!
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    for (let i = 1; i <= 5; i++) {
      const claim = beginPasskeyRotateCreateAttempt(createPayloadBase)
      const rel = releasePasskeyRotateCreateAttemptForRefusal({
        rotationId,
        attemptId: claim.attemptId,
        code: "passkey_cancelled",
      })
      expect(rel.keptAlive).toBe(i < 5)
    }
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("(b) concurrent create calls: claim-first phase='creating' allows exactly one to proceed and refuses the second without destroying the first", async () => {
    const oldVmk = vault.newVmk()
    const w1 = await make1KeyRoot(oldVmk, handle1)
    const addCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_concurrent_b",
      nonce: b64(bytes(0xc2, 32)),
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(addCtx)
    await beginAuthorizedRotationSession({
      context: addCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(addCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    // Slow down subtle.deriveBits so Call 1 is parked mid-await while Call 2 arrives!
    const origDeriveBits = crypto.subtle.deriveBits.bind(crypto.subtle)
    let releaseFirst!: () => void
    const firstGate = new Promise<void>((resolve) => { releaseFirst = resolve })
    let gatedOnce = false
    const spy = vi.spyOn(crypto.subtle, "deriveBits").mockImplementation(async (...args) => {
      if (!gatedOnce) {
        gatedOnce = true
        await firstGate
      }
      return origDeriveBits(...args)
    })

    try {
      const p1 = completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({
          credentialId: cred1.credentialId,
          aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
        }),
        existingProviderId: "apple_passwords",
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      })

      // Call 2 arrives synchronously while Call 1 is in phase === "creating"
      const prf2Buf = new Uint8Array(prf2)
      await expect(
        completeReplacementPasskeyCreation({
          rotationId,
          serverNonce,
          vaultUserHandle: handle2,
          rpId: location.hostname,
          createdCredential: cred2,
          createdRegistration: makeRegistration({
            credentialId: cred2.credentialId,
            aaguidHex: "d548826e-79b4-db40-a3d8-11116f7e8349",
          }),
          existingProviderId: "apple_passwords",
          prfOutput: prf2Buf,
          prfSalt: sharedSalt,
        }),
      ).rejects.toBeInstanceOf(PasskeyRotateConcurrentCreateError)
      // Call 2's PRF buffer is wiped and Call 1's session is STILL alive!
      expect(Array.from(prf2Buf)).toEqual(new Array(32).fill(0))
      expect(hasActivePasskeyRotateSession()).toBe(true)

      // Release Call 1 -> Call 1 completes cleanly!
      releaseFirst()
      const res1 = await p1
      expect(res1.provider?.providerId).toBe("1password")
      expect(hasActivePasskeyRotateSession()).toBe(false)
    } finally {
      spy.mockRestore()
    }
  })

  it("(c) pendingCandidate.prfBytes buffer is zeroed to all 0x00 on EVERY exit path (confirm success, confirm fail, retry, revoke, cancel, reset, TTL expiry) + stale attemptId & non-top-level confirm guards", async () => {
    const oldVmk = vault.newVmk()
    const w2 = await make2KeyRoot(oldVmk, handle1)
    const now0 = Date.now()
    const makeCtx = (challengeId: string, expiresAtMs = now0 + 5 * 60_000): PasskeyRotateAuthorizeContext => {
      const ctx: PasskeyRotateAuthorizeContext = {
        v: 1,
        mode: "replace",
        purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
        rotationId,
        challengeId,
        nonce: b64(bytes(0xc3, 32)),
        expiresAt: new Date(expiresAtMs).toISOString(),
        rpId: location.hostname,
        origin: location.origin,
        vaultHost: "test-host",
        protectedCount: 0,
        oldRootSha256: rootWrapMetaSha256(w2),
        factors: [cred0],
      }
      signRotateContext(ctx)
      return ctx
    }

    const parkCandidate = async (
      challengeId: string,
      expiresAtMs = now0 + 5 * 60_000,
    ): Promise<{ prfBuf: Uint8Array; attemptId: number }> => {
      const ctx = makeCtx(challengeId, expiresAtMs)
      await beginAuthorizedRotationSession({
        context: ctx,
        wrapMeta: w2,
        existingProviderId: null,
        assertion: makeRotateAssertion(ctx, cred0.credentialId, handle1),
        prfOutput: new Uint8Array(prf0),
        prfSalt: sharedSalt,
        now: now0,
      })
      const prfBuf = new Uint8Array(prf2)
      let err: unknown
      try {
        await completeReplacementPasskeyCreation({
          rotationId,
          serverNonce,
          vaultUserHandle: handle3,
          rpId: location.hostname,
          createdCredential: cred2,
          createdRegistration: makeRegistration({
            credentialId: cred2.credentialId,
            aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
          }),
          records: [],
          prfOutput: prfBuf,
          prfSalt: sharedSalt,
          now: now0,
        })
      } catch (e) {
        err = e
      }
      expect(err).toBeInstanceOf(PasskeyRotateLegacyAppleUnconfirmedError)
      // Buffer is non-zero while parked
      expect(prfBuf.some((b) => b !== 0)).toBe(true)
      return { prfBuf, attemptId: (err as PasskeyRotateLegacyAppleUnconfirmedError).attemptId }
    }

    const assertAllZero = (buf: Uint8Array) => {
      expect(Array.from(buf)).toEqual(new Array(32).fill(0))
    }

    // 1. Stale attemptId ignored (no-op, buffer untouched) & non-top-level confirm rejected, then confirm SUCCESS wipes buffer!
    {
      const { prfBuf, attemptId } = await parkCandidate("chg_c_1")
      await expect(
        confirmPendingLegacyApplePasskeyCreation({
          rotationId,
          attemptId,
          confirmedInTopLevelWindow: false,
          now: now0 + 100,
        }),
      ).rejects.toMatchObject({ code: "authorization_result_invalid" })
      // Stale attemptId -> strict no-op, leaves active pendingCandidate intact
      expect(
        await confirmPendingLegacyApplePasskeyCreation({
          rotationId,
          attemptId: attemptId + 99,
          confirmedInTopLevelWindow: true,
          now: now0 + 100,
        }),
      ).toBeNull()
      expect(prfBuf.some((b) => b !== 0)).toBe(true)

      const res = await confirmPendingLegacyApplePasskeyCreation({
        rotationId,
        attemptId,
        confirmedInTopLevelWindow: true,
        now: now0 + 200,
      })
      expect(res?.confirmLegacyNotApple).toBe(true)
      assertAllZero(prfBuf)
    }

    // 2. Confirm FAILURE (subtle error mid-wrap) wipes buffer and destroys session!
    {
      const { prfBuf, attemptId } = await parkCandidate("chg_c_2")
      const spy = vi.spyOn(crypto.subtle, "encrypt").mockRejectedValueOnce(new Error("injected-encrypt-failure"))
      try {
        await expect(
          confirmPendingLegacyApplePasskeyCreation({
            rotationId,
            attemptId,
            confirmedInTopLevelWindow: true,
            now: now0 + 100,
          }),
        ).rejects.toThrow("injected-encrypt-failure")
      } finally {
        spy.mockRestore()
      }
      assertAllZero(prfBuf)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }

    // 3. New retry drops & wipes pendingCandidate BEFORE doing anything else (and adds its credId to rejectedCredentialIds)!
    {
      const { prfBuf } = await parkCandidate("chg_c_3")
      const retryClaim = beginPasskeyRotateCreateAttempt(
        {
          rotationId,
          serverNonce,
          vaultUserHandle: handle3,
          authzRegistrationOptions: {
            webauthn: {
              rp: { id: location.hostname, name: "Avibe Vault" },
              user: { id: handle3, name: "avibe-vault", displayName: "Avibe Vault" },
              challenge: "AQIDBA==",
              excludeCredentials: [{ type: "public-key", id: cred0.credentialId }],
            },
          },
          records: [],
        },
        now0 + 100,
      )
      assertAllZero(prfBuf)
      expect(retryClaim.rejectedCredentialIds.map((b) => b64(b))).toContain(cred2.credentialId)
      cancelPasskeyRotateSession("cleanup")
    }

    // 4. Halfway revoke drops & wipes pendingCandidate BEFORE revoking!
    {
      const { prfBuf } = await parkCandidate("chg_c_4")
      const rev = await completeRevokePasskeyRotation({ rotationId, records: [], sampleRecord: null, now: now0 + 100 })
      expect(rev.rotation_id).toBe(rotationId)
      assertAllZero(prfBuf)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }

    // 5. Explicit cancel wipes pendingCandidate!
    {
      const { prfBuf } = await parkCandidate("chg_c_5")
      cancelPasskeyRotateSession("user cancelled")
      assertAllZero(prfBuf)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }

    // 6. Cross-tab lock / vault lifecycle reset wipes pendingCandidate!
    {
      const { prfBuf } = await parkCandidate("chg_c_6")
      resetVaultSessionForTests()
      assertAllZero(prfBuf)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }

    // 7. TTL expiry (now >= expiresAt) wipes pendingCandidate and refuses confirm!
    {
      const { prfBuf, attemptId } = await parkCandidate("chg_c_7", now0 + 5_000)
      await expect(
        confirmPendingLegacyApplePasskeyCreation({
          rotationId,
          attemptId,
          confirmedInTopLevelWindow: true,
          now: now0 + 6_000,
        }),
      ).rejects.toMatchObject({ code: "context_expired" })
      assertAllZero(prfBuf)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }
  })

  it("Codex P1: authenticates the real survivor in slot 1 when corrupt target in slot 0 duplicates its credential_id, and seals rollback_root_meta against slot 1", async () => {
    const oldVmk = vault.newVmk()
    const baseWrap2 = await make2KeyRoot(oldVmk, handle1)
    const parsed2 = vault.parseWrapMeta(baseWrap2)
    // Put a structurally well-sized corrupt target in slot 0 with the SAME credential_id as real survivor in slot 1!
    const fakeCopy0 = {
      ...parsed2.copies[0],
      credential_id: cred1.credentialId, // duplicates real survivor in slot 1
      wrapped: b64(bytes(0xee, 48)), // wrong wrapped VMK (cannot decrypt with prf1!)
    }
    const realCopy1 = { ...parsed2.copies[1] } // cred1 / prf1
    const dupObj = {
      v: 1 as const,
      copies: [fakeCopy0, realCopy1],
      rp_id: location.hostname,
      vault_user_handle: handle1,
    }
    let dupWrapMeta = JSON.stringify(dupObj)
    dupWrapMeta = vault.withRootMetadata(
      dupWrapMeta,
      await vault.protectRootMetadata(oldVmk, daemonRootMeta, dupWrapMeta),
    )

    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_dup_slot0_p1",
      nonce: b64(bytes(0xd5, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(dupWrapMeta),
      factors: [cred1],
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: dupWrapMeta,
      assertion: makeRotateAssertion(authCtx, cred1.credentialId, handle1),
      prfOutput: new Uint8Array(prf1),
      prfSalt: sharedSalt,
    })

    const rev = await completeRevokePasskeyRotation({ rotationId, records: [], sampleRecord: null })
    expect(rev.rollback_root_meta).toBeDefined()

    // Restoring survivor-only base with realCopy1 (slot 1) MUST unwrap oldVmk AND open rollback_root_meta!
    const restoredSlot1 = vault.withRootMetadata(
      JSON.stringify({ v: 1, copies: [realCopy1], rp_id: location.hostname, vault_user_handle: handle1 }),
      rev.rollback_root_meta!,
    )
    expect(
      await vault.unwrapVmk(restoredSlot1, {
        kind: "passkey",
        prfOutput: prf1,
        prfSalt: sharedSalt,
        credentialId: cred1.credentialId,
      }),
    ).toEqual(oldVmk)
    expect(await vault.openRootMetadata(restoredSlot1, oldVmk)).toEqual(daemonRootMeta)

    // And restoring fakeCopy0 (slot 0) MUST fail to open rollback_root_meta!
    const wrongSlot0 = vault.withRootMetadata(
      JSON.stringify({ v: 1, copies: [fakeCopy0], rp_id: location.hostname, vault_user_handle: handle1 }),
      rev.rollback_root_meta!,
    )
    await expect(vault.openRootMetadata(wrongSlot0, oldVmk)).rejects.toThrow()
  })

  it("Codex P2: fences an in-flight create continuation when revoke takes over custody so the old create cannot destroy revoke's session", async () => {
    const oldVmk = vault.newVmk()
    const w2 = await make2KeyRoot(oldVmk, handle1)
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_fence_revoke",
      nonce: b64(bytes(0xd6, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "test-host",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w2),
      factors: [cred0],
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: w2,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })

    const origDeriveBits = crypto.subtle.deriveBits.bind(crypto.subtle)
    let releaseCreate!: () => void
    const createGate = new Promise<void>((resolve) => { releaseCreate = resolve })
    let pausedOnce = false
    const spy = vi.spyOn(crypto.subtle, "deriveBits").mockImplementation(async (...args) => {
      if (!pausedOnce) {
        pausedOnce = true
        await createGate
      }
      return origDeriveBits(...args)
    })

    try {
      const stalePrfBuf = new Uint8Array(prf2)
      const staleCreatePromise = completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle3,
        rpId: location.hostname,
        createdCredential: cred2,
        createdRegistration: makeRegistration({
          credentialId: cred2.credentialId,
          aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
        }),
        records: [],
        existingProviderId: "apple_passwords",
        prfOutput: stalePrfBuf,
        prfSalt: sharedSalt,
      })

      // Direct revoke takes over custody while staleCreatePromise is paused mid-await!
      releasePasskeyRotateCreateForRevoke(rotationId)
      const revokePromise = completeRevokePasskeyRotation({ rotationId, records: [], sampleRecord: null })

      // Resume stale create right while revoke is running -> stale create MUST abort WITHOUT destroying revoke!
      releaseCreate()
      await expect(staleCreatePromise).rejects.toMatchObject({ code: "authorization_cancelled" })
      expect(Array.from(stalePrfBuf)).toEqual(new Array(32).fill(0))

      const rev = await revokePromise
      expect(rev.rotation_id).toBe(rotationId)
      expect(rev.rollback_clear_commitment).toMatch(/^[0-9a-f]{64}$/)
      expect(rev.rollback_root_meta).toBeDefined()
      expect(hasActivePasskeyRotateSession()).toBe(false)
    } finally {
      spy.mockRestore()
    }
  })

  it("emits passkey_rotate_expired (with madePasskey) when a throttled timer hits assertCurrent() after expiresAtMs", async () => {
    const oldVmk = vault.newVmk()
    const w1 = await make1KeyRoot(oldVmk, handle1)
    const rotationId = "throttled_timer_rot_1234"
    const serverNonce = "throttled_timer_srv_1234"
    const expiresAtMs = Date.now() + 120_000
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_throttled",
      nonce: b64(bytes(0x7c, 32)),
      expiresAt: new Date(expiresAtMs).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [cred0],
    }
    signRotateContext(authCtx)

    await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: w1,
      existingProviderId: "apple_passwords",
      assertion: makeRotateAssertion(authCtx, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    const signal = getActivePasskeyRotateSessionSignal(rotationId)

    // First create attempt makes a passkey in same store (sets madePasskey=true on session)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred2,
        createdRegistration: makeRegistration({
          credentialId: cred2.credentialId,
          aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        }),
        existingProviderId: "apple_passwords",
        prfOutput: new Uint8Array(prf2),
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store_apple" })
    expect(signal.aborted).toBe(false)

    // Simulate a throttled background-iframe timer: now >= expiresAtMs BEFORE setTimeout fires!
    const credExtra = { factorId: "f_throttled", credentialId: b64(bytes(0x9a, 16)) }
    const prfExtra = bytes(0x9b, 32)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId,
        serverNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: credExtra,
        createdRegistration: makeRegistration({
          credentialId: credExtra.credentialId,
          aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d",
        }),
        existingProviderId: "apple_passwords",
        prfOutput: new Uint8Array(prfExtra),
        prfSalt: sharedSalt,
        now: expiresAtMs + 5_000,
      }),
    ).rejects.toMatchObject({ code: "context_expired" })

    // Session signal reason MUST be passkey_rotate_expired with madePasskey: true (NOT authorization_cancelled)!
    expect(signal.aborted).toBe(true)
    expect(signal.reason).toMatchObject({
      code: "passkey_rotate_expired",
      madePasskey: true,
    })
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("enforces 4-layer store independence (Layer 2 raw synced AAGUID, Rule 2b existing=unknown + Apple, Layer 3 unknown parked candidate + wipe, 1-key replace exempt)", async () => {
    const unlistedAaguid = "11223344-5566-7788-99aa-bbccddeeff00"
    const otherUnlisted = "aabbccdd-1122-3344-5566-778899001122"

    // 1. Unit precedence on assertIndependentPasskeyStore:
    // Layer 2: same unlisted non-zero AAGUID + BE=true -> HARD passkey_same_store (NEVER overridable!)
    const syncedUnlisted = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: unlistedAaguid, flags: 0x5d, transports: ["internal"] }),
    )
    expect(syncedUnlisted).toMatchObject({ aaguid: unlistedAaguid, providerId: "unknown", authFlags: { be: true } })
    expect(() =>
      assertIndependentPasskeyStore("unknown", syncedUnlisted, {
        existingAaguid: unlistedAaguid.toUpperCase(),
        allowLegacyAppleConfirm: true,
        allowUnverifiedStoreConfirm: true,
      }),
    ).toThrow(expect.objectContaining({ code: "passkey_same_store" }))

    // Hardware security key (BE=false + usb) with IDENTICAL non-zero AAGUID -> NOT blocked by Layer 2, passes directly!
    const yubikey = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: unlistedAaguid, flags: 0x45, transports: ["usb"] }),
    )
    expect(yubikey).toMatchObject({ providerId: "security_key", independence: "verified", authFlags: { be: false } })
    expect(
      assertIndependentPasskeyStore("security_key", yubikey, { existingAaguid: unlistedAaguid }).providerId,
    ).toBe("security_key")

    // All-zero AAGUID on both staying & new -> NOT hard-blocked by Layer 2; goes to Layer 3 (passkey_unknown_store_unconfirmed)
    const zeroSynced = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: ZERO_AAGUID, flags: 0x5d, transports: ["internal"] }),
    )
    expect(() =>
      assertIndependentPasskeyStore("unknown", zeroSynced, { existingAaguid: ZERO_AAGUID }),
    ).toThrow(expect.objectContaining({ code: "passkey_unknown_store_unconfirmed" }))
    expect(
      assertIndependentPasskeyStore("unknown", zeroSynced, {
        existingAaguid: ZERO_AAGUID,
        allowUnverifiedStoreConfirm: true,
      }).providerId,
    ).toBe("unknown")

    // Rule 2b: existing="unknown" + new="apple_passwords" -> passkey_legacy_apple_unconfirmed;
    // existing="unknown" + new="1password" -> passes directly with ZERO extra prompt!
    const appleNew = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd" }),
    )
    const onePassNew = inspectAttestationRegistration(
      makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "bada5566-a7aa-401f-bd96-45619a55120d" }),
    )
    expect(() => assertIndependentPasskeyStore("unknown", appleNew)).toThrow(
      expect.objectContaining({ code: "passkey_legacy_apple_unconfirmed" }),
    )
    expect(assertIndependentPasskeyStore("unknown", appleNew, { allowLegacyAppleConfirm: true }).providerId).toBe(
      "apple_passwords",
    )
    expect(assertIndependentPasskeyStore("unknown", onePassNew).providerId).toBe("1password")

    // 2. Payload validation: canonical 36-char lowercase UUID for existingAaguid; rejects uppercase / bad UUID / host allowUnverifiedStoreConfirm / legacy existingAaguid
    const vmk = vault.newVmk()
    const w1 = await make1KeyRoot(vmk, handle1)
    const rotId = "four_layer_rot_12345678"
    const srvNonce = "four_layer_srv_12345678"
    const makeCtx = (mode: "add" | "replace", challengeId: string): PasskeyRotateAuthorizeContext => {
      const ctx: PasskeyRotateAuthorizeContext = {
        v: 1,
        mode,
        purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
        rotationId: rotId,
        challengeId,
        nonce: b64(bytes(0x7e, 32)),
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
        rpId: location.hostname,
        origin: location.origin,
        vaultHost: "app.avibe.bot",
        protectedCount: 0,
        oldRootSha256: rootWrapMetaSha256(w1),
        factors: [cred0],
      }
      signRotateContext(ctx)
      return ctx
    }
    const loc = { hostname: location.hostname, origin: location.origin }
    expect(() =>
      parsePasskeyRotateAuthorizePayload({ context: makeCtx("add", "chg_bad_u"), wrapMeta: w1, existingAaguid: unlistedAaguid.toUpperCase() }, loc),
    ).toThrow(/existingAaguid/)
    expect(() =>
      parsePasskeyRotateCreatePayload({
        rotationId: rotId,
        serverNonce: srvNonce,
        vaultUserHandle: handle2,
        authzRegistrationOptions: { webauthn: { user: { id: handle2 } } },
        allowUnverifiedStoreConfirm: true,
      }),
    ).toThrow()

    // 3. Flow: Layer 2 hard refusal inside completeReplacementPasskeyCreation (NEVER parks pendingCandidate, wipes prfOutput!)
    const ctxL2 = makeCtx("add", "chg_l2")
    await beginAuthorizedRotationSession({
      context: ctxL2,
      wrapMeta: w1,
      existingProviderId: "unknown",
      existingAaguid: unlistedAaguid,
      assertion: makeRotateAssertion(ctxL2, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    // Tap 2 mismatch on existingAaguid fails closed
    expect(() =>
      assertReplacementPasskeyCreationAllowed({
        rotationId: rotId,
        serverNonce: srvNonce,
        vaultUserHandle: handle2,
        existingAaguid: otherUnlisted,
        authzRegistrationOptions: {
          webauthn: { user: { id: handle2 }, excludeCredentials: [{ type: "public-key", id: cred0.credentialId }] },
        },
      }),
    ).toThrow(/existingAaguid mismatch/)

    const l2Prf = new Uint8Array(prf1)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId: rotId,
        serverNonce: srvNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({ credentialId: cred1.credentialId, aaguidHex: unlistedAaguid, flags: 0x5d }),
        prfOutput: l2Prf,
        prfSalt: sharedSalt,
      }),
    ).rejects.toMatchObject({ code: "passkey_same_store" })
    expect(Array.from(l2Prf)).toEqual(new Array(32).fill(0))
    // No pendingCandidate parked -> confirm is a strict no-op!
    expect(
      await confirmPendingLegacyApplePasskeyCreation({ rotationId: rotId, attemptId: 1, confirmedInTopLevelWindow: true }),
    ).toBeNull()

    // 4. Flow: Layer 3 parks candidate on different unlisted AAGUID -> retry/cancel wipes PRF -> fresh park + confirm returns confirmUnverifiedStore: true (NOT confirmLegacyNotApple)
    const l3PrfDropped = new Uint8Array(prf2)
    await expect(
      completeReplacementPasskeyCreation({
        rotationId: rotId,
        serverNonce: srvNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred2,
        createdRegistration: makeRegistration({ credentialId: cred2.credentialId, aaguidHex: otherUnlisted, flags: 0x5d }),
        prfOutput: l3PrfDropped,
        prfSalt: sharedSalt,
      }),
    ).rejects.toBeInstanceOf(PasskeyRotateUnknownStoreUnconfirmedError)
    expect(l3PrfDropped.some((b) => b !== 0)).toBe(true) // parked in RAM
    cancelPasskeyRotateSession("test cancel wipe")
    expect(Array.from(l3PrfDropped)).toEqual(new Array(32).fill(0)) // wiped on cancel!

    // Fresh session -> Rule 2b (existing="unknown" + new="apple_passwords") parks legacy_apple -> confirm returns confirmLegacyNotApple: true (NOT confirmUnverifiedStore)
    const ctx2b = makeCtx("add", "chg_2b")
    await beginAuthorizedRotationSession({
      context: ctx2b,
      wrapMeta: w1,
      existingProviderId: "unknown",
      existingAaguid: unlistedAaguid,
      assertion: makeRotateAssertion(ctx2b, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    let legacyAttemptId = 0
    try {
      await completeReplacementPasskeyCreation({
        rotationId: rotId,
        serverNonce: srvNonce,
        vaultUserHandle: handle2,
        rpId: location.hostname,
        createdCredential: cred1,
        createdRegistration: makeRegistration({ credentialId: cred1.credentialId, aaguidHex: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd" }),
        prfOutput: new Uint8Array(prf1),
        prfSalt: sharedSalt,
      })
      throw new Error("expected legacy apple error")
    } catch (error) {
      expect(error).toBeInstanceOf(PasskeyRotateLegacyAppleUnconfirmedError)
      legacyAttemptId = (error as PasskeyRotateLegacyAppleUnconfirmedError).attemptId
    }
    const legacyConfirmed = await confirmPendingLegacyApplePasskeyCreation({
      rotationId: rotId,
      attemptId: legacyAttemptId,
      confirmedInTopLevelWindow: true,
    })
    expect(legacyConfirmed?.confirmLegacyNotApple).toBe(true)
    expect(legacyConfirmed?.confirmUnverifiedStore).toBeUndefined()

    // 5. 1-key replace skips 2-key independence checks even when new key has identical unlisted AAGUID!
    const ctx1Rep = makeCtx("replace", "chg_1rep")
    await beginAuthorizedRotationSession({
      context: ctx1Rep,
      wrapMeta: w1,
      existingProviderId: "unknown",
      existingAaguid: unlistedAaguid,
      assertion: makeRotateAssertion(ctx1Rep, cred0.credentialId, handle1),
      prfOutput: new Uint8Array(prf0),
      prfSalt: sharedSalt,
    })
    const oneKeyRes = await completeReplacementPasskeyCreation({
      rotationId: rotId,
      serverNonce: srvNonce,
      vaultUserHandle: handle2,
      rpId: location.hostname,
      createdCredential: cred1,
      createdRegistration: makeRegistration({ credentialId: cred1.credentialId, aaguidHex: unlistedAaguid, flags: 0x5d }),
      records: [],
      prfOutput: new Uint8Array(prf1),
      prfSalt: bytes(0x99, 32),
    })
    expect(oneKeyRes.provider).toMatchObject({ aaguid: unlistedAaguid, providerId: "unknown", independence: "unverified" })
  })
})
