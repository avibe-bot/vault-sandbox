import { createHash } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { unlockVmkFromPasskeyPrf, unlockVmkFromPasskeyPrfAssertion } from "./approvalUnlock"
import { signedOperationContextMessage, stableJson } from "./operationContext"
import {
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  beginAuthorizedRotationSession,
  cancelPasskeyRotateSession,
  completeReplacementPasskeyCreation,
  parsePasskeyRotateAuthorizePayload,
  parsePasskeyRotateVerifyPayload,
  rootWrapMetaSha256,
  verifyReplacementPasskeyProof,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import { wrapPasskeyCompatEntry } from "./passkeyCompatWire"
import { HD_OPERATION_MS, runHdPopupCeremony } from "./protectedHdCeremony"
import { deriveHdAccounts, hdPayloadFromWords, wipeHdPayload } from "./protectedHd"
import hdVectors from "./fixtures/protected-hd-codec-vectors.json"
import { revealEnvelopeHash } from "./revealRequest"
import { BUILD, CHANNEL, VERSION } from "./rpc"
import { installCardDocument } from "./testDom"
import {
  classifyUnlockErrorForDiagnostic,
  lastCopyStorageKey,
  readLastCopyRecord,
  type PasskeyDiagnosticEvent,
} from "./unlockDiagnostics"
import {
  VaultUnlockError,
  buildWrapMeta,
  bytesToBase64,
  derivePasskeyCompatKek,
  newPasskeyPrfSalt,
  newVmk,
  packProtectedRecord,
  parseWrapMeta,
  passkeyCompatAad,
  protectRootMetadata,
  sealProtected,
  unwrapVmkWithCopy,
  withRootMetadata,
  withWrapMetaMetadata,
  type PasskeyCompatEntry,
  type VaultRootMetadata,
} from "./vaultCrypto"
import { resetVaultSessionForTests } from "./vaultLifecycle"
import { PasskeyTimeoutError, assertPasskeyPrf, passkeyPrfAssertionOptions, type SerializedCredential } from "./webauthn"

const utf8 = new TextEncoder()
const origin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const location = { hostname: "sandbox.avibe.bot", origin }

function strongPrf(seed: number): Uint8Array {
  return Uint8Array.from({ length: 32 }, (_, i) => ((i * 23 + seed * 19 + 11) ^ (i * 3)) & 0xff)
}

function authDataWithFlags(flags: number): ArrayBuffer {
  const bytes = new Uint8Array(37)
  bytes.set(createHash("sha256").update(location.hostname).digest(), 0)
  bytes[32] = flags
  return bytes.buffer
}

async function buildFixture(options: { withRootMeta?: boolean; withCredentialId?: boolean } = {}) {
  const withRootMeta = options.withRootMeta ?? true
  const withCredentialId = options.withCredentialId ?? true
  const vmk = newVmk()
  const prfSalt = newPasskeyPrfSalt()
  const prfA = strongPrf(1)
  const prfB = strongPrf(2)
  const prfC = strongPrf(3)
  const credRaw = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])
  const credId = bytesToBase64(credRaw)
  const daemonPriv = strongPrf(40)
  const daemonMeta: VaultRootMetadata = {
    daemon: {
      verificationKeys: [
        { keyId: "k1", alg: "ed25519", publicKey: bytesToBase64(ed25519.getPublicKey(daemonPriv)) },
      ],
    },
  }

  let wrapMeta = await buildWrapMeta(vmk, [
    { kind: "passkey", prfOutput: prfA, prfSalt, ...(withCredentialId ? { credentialId: credId } : {}) },
  ])
  wrapMeta = withWrapMetaMetadata(wrapMeta, { rpId: location.hostname, vaultUserHandle: bytesToBase64(strongPrf(41)) })
  const compatB = withCredentialId
    ? await wrapPasskeyCompatEntry({
        vmk,
        prfOutput: prfB,
        prfSalt,
        probeOutput: strongPrf(22),
        probeSalt: newPasskeyPrfSalt(),
        credentialId: credId,
        rpId: location.hostname,
        deviceClass: "ios",
        createdAt: "2026-12-26T10:05:00Z",
      })
    : undefined
  if (compatB) {
    wrapMeta = JSON.stringify({ ...parseWrapMeta(wrapMeta), passkey_compat: [compatB] })
  }
  if (withRootMeta) {
    wrapMeta = withRootMetadata(wrapMeta, await protectRootMetadata(vmk, daemonMeta, wrapMeta))
  }
  return { vmk, prfSalt, prfA, prfB, prfC, credRaw, credId, daemonPriv, daemonMeta, compatB, wrapMeta }
}

afterEach(() => {
  cancelPasskeyRotateSession("test cleanup")
  resetVaultSessionForTests()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("Multi-copy passkey_compat unlock & GPT #2 strict error precedence", () => {
  it("tries copies[0] first, lazily falls back to passkey_compat regardless of device_class, and preserves primary root_meta behavior", async () => {
    const f = await buildFixture({ withRootMeta: true })

    // Primary succeeds -> matchedCopyId === "primary"
    const resPrimary = await unwrapVmkWithCopy(f.wrapMeta, {
      kind: "passkey",
      prfOutput: f.prfA,
      prfSalt: f.prfSalt,
      credentialId: f.credId,
      uv: true,
    })
    expect(resPrimary.vmk).toEqual(f.vmk)
    expect(resPrimary.matchedCopyId).toBe("primary")
    expect(resPrimary.copyCount).toBe(2)

    // Compat succeeds regardless of device_class ("ios" unlocked on macOS) and verifies root_meta
    const resCompat = await unwrapVmkWithCopy(f.wrapMeta, {
      kind: "passkey",
      prfOutput: f.prfB,
      prfSalt: f.prfSalt,
      credentialId: f.credId,
      uv: true,
    })
    expect(resCompat.vmk).toEqual(f.vmk)
    expect(resCompat.matchedCopyId).toBe(f.compatB!.copy_id)
    expect(resCompat.copyCount).toBe(2)

    // Corrupt root_meta: primary unlock STILL succeeds (preserves existing primary behavior),
    // while compat unlock MUST fail with vault_root_corrupted!
    const corrupted = parseWrapMeta(f.wrapMeta)
    corrupted.root_meta = { v: 1, nonce: corrupted.root_meta!.nonce, ciphertext: bytesToBase64(new Uint8Array(64).fill(0xee)) }
    const corruptedJson = JSON.stringify(corrupted)

    const primaryCorrupt = await unwrapVmkWithCopy(corruptedJson, {
      kind: "passkey",
      prfOutput: f.prfA,
      credentialId: f.credId,
      uv: true,
    })
    expect(primaryCorrupt.matchedCopyId).toBe("primary")

    await expect(
      unwrapVmkWithCopy(corruptedJson, { kind: "passkey", prfOutput: f.prfB, credentialId: f.credId, uv: true }),
    ).rejects.toMatchObject({ code: "vault_root_corrupted", copyCount: 2 })
  })

  it("preserves missing-credential_id read-only legacy primary path (omits allowCredentials, pass & fail fixtures)", async () => {
    const f = await buildFixture({ withRootMeta: false, withCredentialId: false })
    const opts = passkeyPrfAssertionOptions([{ prfSalt: f.prfSalt }], location.hostname)
    expect(opts.allowCredentials).toBeUndefined()

    // Passes on matching PRF even when assertion returns some rawId (skips impossible stored-ID comparison)
    const ok = await unwrapVmkWithCopy(f.wrapMeta, {
      kind: "passkey",
      prfOutput: f.prfA,
      credentialId: bytesToBase64(Uint8Array.of(9, 9, 9)),
      uv: true,
    })
    expect(ok.vmk).toEqual(f.vmk)
    expect(ok.matchedCopyId).toBe("primary")

    // Fails with passkey_unwrap_failed_legacy on wrong PRF
    await expect(
      unwrapVmkWithCopy(f.wrapMeta, { kind: "passkey", prfOutput: f.prfC, uv: true }),
    ).rejects.toMatchObject({ code: "passkey_unwrap_failed_legacy", copyCount: 1 })
  })

  it("throws local malformed error immediately if copies[0] itself is malformed (never falls back or audits)", async () => {
    const f = await buildFixture({ withRootMeta: false })
    const broken = parseWrapMeta(f.wrapMeta)
    broken.copies[0].wrapped = "not-valid-wrapped"
    let caught: unknown
    try {
      await unwrapVmkWithCopy(JSON.stringify(broken), { kind: "passkey", prfOutput: f.prfB, uv: true })
    } catch (error) {
      caught = error
    }
    expect(caught).toBeInstanceOf(Error)
    expect(caught).not.toBeInstanceOf(VaultUnlockError)
    expect(classifyUnlockErrorForDiagnostic(caught, JSON.stringify(broken))).toBeNull()
  })

  it("GPT #2: distinguishes malformed passkey_compat roots (local error, NO audit) from valid foreign/future entries", async () => {
    const f = await buildFixture({ withRootMeta: false })
    const base = parseWrapMeta(f.wrapMeta)
    delete base.passkey_compat

    // 1. Non-array passkey_compat -> primary still unlocks; on OperationError throws local error (NO audit)
    for (const badContainer of [{}, "not-an-array", null, 42]) {
      const raw = JSON.stringify({ ...base, passkey_compat: badContainer })
      expect((await unwrapVmkWithCopy(raw, { kind: "passkey", prfOutput: f.prfA })).matchedCopyId).toBe("primary")
      let err: unknown
      try {
        await unwrapVmkWithCopy(raw, { kind: "passkey", prfOutput: f.prfC })
      } catch (e) {
        err = e
      }
      expect(err).not.toBeInstanceOf(VaultUnlockError)
      expect(classifyUnlockErrorForDiagnostic(err, raw)).toBeNull()
    }

    // 2. Empty [] and over-capacity length-5 passkey_compat -> local error (NO audit)
    const fiveCopies = Array.from({ length: 5 }, (_, i) => ({
      ...f.compatB!,
      copy_id: bytesToBase64(new Uint8Array(16).fill(i + 1)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    }))
    for (const badArr of [[], fiveCopies]) {
      const raw = JSON.stringify({ ...base, passkey_compat: badArr })
      let err: unknown
      try {
        await unwrapVmkWithCopy(raw, { kind: "passkey", prfOutput: f.prfC })
      } catch (e) {
        err = e
      }
      expect(err).not.toBeInstanceOf(VaultUnlockError)
      expect(classifyUnlockErrorForDiagnostic(err, raw)).toBeNull()
    }

    // 3. Missing/invalid v1 selector (credential_id / prf_salt) or non-integer v -> local error (NO audit)
    const missingSelector = { ...f.compatB! } as Record<string, unknown>
    delete missingSelector.credential_id
    for (const badEntry of [
      "scalar",
      { v: 1.5 },
      { v: 0 },
      missingSelector,
      { ...f.compatB!, prf_salt: "AA==" },
    ]) {
      const raw = JSON.stringify({ ...base, passkey_compat: [badEntry] })
      let err: unknown
      try {
        await unwrapVmkWithCopy(raw, { kind: "passkey", prfOutput: f.prfC })
      } catch (e) {
        err = e
      }
      expect(err).not.toBeInstanceOf(VaultUnlockError)
      expect(classifyUnlockErrorForDiagnostic(err, raw)).toBeNull()
    }

    // 4. Malformed-then-valid: valid compat STILL unlocks; unseen key surfaces local malformed error (NO audit)
    const malformedThenValid = JSON.stringify({ ...base, passkey_compat: [missingSelector, f.compatB!] })
    const unlocked = await unwrapVmkWithCopy(malformedThenValid, { kind: "passkey", prfOutput: f.prfB })
    expect(unlocked.matchedCopyId).toBe(f.compatB!.copy_id)
    let unseenErr: unknown
    try {
      await unwrapVmkWithCopy(malformedThenValid, { kind: "passkey", prfOutput: f.prfC })
    } catch (e) {
      unseenErr = e
    }
    expect(unseenErr).not.toBeInstanceOf(VaultUnlockError)
    expect(classifyUnlockErrorForDiagnostic(unseenErr, malformedThenValid)).toBeNull()

    // 5. Well-formed future (v > 1) and well-formed foreign v1 (different credential_id / prf_salt) -> silently skipped,
    //    unseen key emits passkey_copy_auth_failed!
    const foreignV1 = await wrapPasskeyCompatEntry({
      vmk: f.vmk,
      prfOutput: f.prfB,
      prfSalt: newPasskeyPrfSalt(),
      probeOutput: strongPrf(23),
      probeSalt: newPasskeyPrfSalt(),
      credentialId: bytesToBase64(Uint8Array.from([99, 98, 97, 96])),
      rpId: location.hostname,
      deviceClass: "macos",
      createdAt: "2026-12-26T10:05:00Z",
    })
    const futureV2 = { v: 2, future_field: "opaque" }
    const foreignAndFuture = JSON.stringify({ ...base, passkey_compat: [foreignV1, futureV2] })
    await expect(
      unwrapVmkWithCopy(foreignAndFuture, { kind: "passkey", prfOutput: f.prfC }),
    ).rejects.toMatchObject({ code: "passkey_copy_auth_failed", copyCount: 3 })
  })

  it("supports ipados in the 7-value closed writer enum and forward-compatible bounded reader device_class (/^[a-z0-9_-]{1,32}$/) with verbatim GCM AAD", async () => {
    const f = await buildFixture({ withRootMeta: false })
    const base = parseWrapMeta(f.wrapMeta)
    delete base.passkey_compat

    // 1. Writer accepts "ipados" and rejects unseen "visionos"
    const ipadosEntry = await wrapPasskeyCompatEntry({
      vmk: f.vmk,
      prfOutput: f.prfB,
      prfSalt: f.prfSalt,
      probeOutput: strongPrf(61),
      probeSalt: newPasskeyPrfSalt(),
      credentialId: f.credId,
      rpId: location.hostname,
      deviceClass: "ipados",
      createdAt: "2026-12-26T10:05:00Z",
    })
    expect(ipadosEntry.device_class).toBe("ipados")
    await expect(
      wrapPasskeyCompatEntry({
        vmk: f.vmk,
        prfOutput: f.prfB,
        prfSalt: f.prfSalt,
        probeOutput: strongPrf(61),
        probeSalt: newPasskeyPrfSalt(),
        credentialId: f.credId,
        rpId: location.hostname,
        deviceClass: "visionos" as never,
      }),
    ).rejects.toThrow(/device_class/)

    // 2. Construct a valid compat entry with a never-seen future device_class ("visionos")
    //    authenticating "visionos" verbatim inside AES-GCM AAD.
    const nonce = crypto.getRandomValues(new Uint8Array(12))
    const futureMeta = {
      v: 1 as const,
      kdf: "webauthn-prf-hkdf-sha256" as const,
      copy_id: "IyQlJicoKSorLC0uLzAxMg",
      credential_id: f.credId,
      prf_salt: bytesToBase64(f.prfSalt),
      created_at: "2026-12-26T10:05:00Z",
      device_class: "visionos",
    }
    const kek = await derivePasskeyCompatKek(f.prfB, f.prfSalt)
    const aesKey = await crypto.subtle.importKey("raw", kek, "AES-GCM", false, ["encrypt"])
    const wrappedBytes = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: nonce, additionalData: passkeyCompatAad(futureMeta) },
        aesKey,
        f.vmk,
      ),
    )
    kek.fill(0)
    const visionEntry: PasskeyCompatEntry = {
      ...futureMeta,
      nonce: bytesToBase64(nonce),
      wrapped: bytesToBase64(wrappedBytes),
    }

    // Reader unlocks "visionos" cleanly!
    const visionRoot = JSON.stringify({ ...base, passkey_compat: [visionEntry] })
    const unlocked = await unwrapVmkWithCopy(visionRoot, {
      kind: "passkey",
      prfOutput: f.prfB,
      credentialId: f.credId,
      uv: true,
    })
    expect(unlocked.vmk).toEqual(f.vmk)
    expect(unlocked.matchedCopyId).toBe(visionEntry.copy_id)

    // Passkey Change old-root validator ALSO accepts future bounded device_class "visionos"
    const rotateAuthCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId: "rot_vision_test_0001",
      challengeId: "ch_vision_1",
      nonce: bytesToBase64(strongPrf(62)),
      expiresAt: new Date(Date.now() + 120_000).toISOString(),
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "127.0.0.1",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(visionRoot),
      factors: [{ factorId: "fac_old", credentialId: f.credId }],
    }
    expect(() => parsePasskeyRotateAuthorizePayload({ context: rotateAuthCtx, wrapMeta: visionRoot }, location)).not.toThrow()

    // 3. Tampering device_class ("visionos" -> "ios") MUST fail AES-GCM authentication immediately!
    const tamperedRoot = JSON.stringify({
      ...base,
      passkey_compat: [{ ...visionEntry, device_class: "ios" }],
    })
    await expect(
      unwrapVmkWithCopy(tamperedRoot, { kind: "passkey", prfOutput: f.prfB, credentialId: f.credId, uv: true }),
    ).rejects.toMatchObject({ code: "passkey_copy_auth_failed", copyCount: 2 })

    // 4. Malformed device_class outside /^[a-z0-9_-]{1,32}$/ fails malformed validation (local error, NO audit!)
    for (const badClass of ["VisionOS", "vision os", "", "a".repeat(33), "vision/os", "vision.os"]) {
      const badRoot = JSON.stringify({
        ...base,
        passkey_compat: [{ ...visionEntry, device_class: badClass }],
      })
      let err: unknown
      try {
        await unwrapVmkWithCopy(badRoot, { kind: "passkey", prfOutput: f.prfB, credentialId: f.credId, uv: true })
      } catch (e) {
        err = e
      }
      expect(err).toBeInstanceOf(Error)
      expect(err).not.toBeInstanceOf(VaultUnlockError)
      expect(classifyUnlockErrorForDiagnostic(err, badRoot)).toBeNull()
    }
  })

  it("enforces ordinary-unlock order: never pre-rejects valid PRF on UV=false/wrong cred/non-32B primary, and classifies wrong_credential > uv_missing > copy_auth_failed ONLY after all copies fail OperationError", async () => {
    const f = await buildFixture({ withRootMeta: false })
    const entries = [{ credentialId: f.credId, prfSalt: f.prfSalt }]

    // Browser NotAllowedError stays passkey_cancelled (NEVER passkey_timeout!)
    vi.stubGlobal("navigator", {
      credentials: { get: vi.fn().mockRejectedValueOnce(new DOMException("timed out or not allowed", "NotAllowedError")) },
    })
    await expect(assertPasskeyPrf(entries, location.hostname)).rejects.toMatchObject({ code: "passkey_cancelled" })

    // Client abort timer with PasskeyTimeoutError -> passkey_timeout!
    const timeoutController = new AbortController()
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockImplementationOnce(
          ({ signal }: { signal?: AbortSignal }) =>
            new Promise((_res, rej) => {
              signal?.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")), { once: true })
            }),
        ),
      },
    })
    const pendingTimeout = assertPasskeyPrf(entries, location.hostname, timeoutController.signal)
    timeoutController.abort(new PasskeyTimeoutError())
    await expect(pendingTimeout).rejects.toMatchObject({ code: "passkey_timeout" })

    // Transport error -> passkey_transport_error
    vi.stubGlobal("navigator", {
      credentials: { get: vi.fn().mockRejectedValueOnce(new DOMException("authenticator disconnected", "UnknownError")) },
    })
    await expect(assertPasskeyPrf(entries, location.hostname)).rejects.toMatchObject({ code: "passkey_transport_error" })

    // UV === false + VALID PRF -> ordinary unlock SUCCEEDS (never locks out working vaults!)
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.credRaw.buffer,
          response: { authenticatorData: authDataWithFlags(0x01) }, // UP=1, UV=0
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfA).buffer } } }),
        }),
      },
    })
    const okUvFalse = await unlockVmkFromPasskeyPrf({
      wrapMeta: f.wrapMeta,
      currentRpId: location.hostname,
    })
    expect(okUvFalse.state).toBe("unlocked")

    // UV === false + WRONG PRF (all copies fail OperationError) -> passkey_uv_missing + diagnostic!
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.credRaw.buffer,
          response: { authenticatorData: authDataWithFlags(0x01) }, // UP=1, UV=0
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfC).buffer } } }),
        }),
      },
    })
    const diagUv: PasskeyDiagnosticEvent[] = []
    await expect(
      unlockVmkFromPasskeyPrf({
        wrapMeta: f.wrapMeta,
        currentRpId: location.hostname,
        onDiagnostic: (e) => diagUv.push(e),
      }),
    ).rejects.toMatchObject({ code: "passkey_uv_missing" })
    expect(diagUv).toEqual([{ outcome_code: "passkey_uv_missing", copy_count: 2 }])

    // Wrong credentialId + VALID PRF -> ordinary unlock SUCCEEDS
    const okWrongCredValidPrf = await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta: f.wrapMeta,
      currentRpId: location.hostname,
      assertion: {
        prfOutput: new Uint8Array(f.prfA),
        prfSalt: new Uint8Array(f.prfSalt),
        credentialId: bytesToBase64(Uint8Array.from([77, 77, 77])),
        credentialIdBytes: Uint8Array.from([77, 77, 77]),
        uv: true,
      },
    })
    expect(okWrongCredValidPrf.state).toBe("unlocked")

    // Wrong credentialId + WRONG PRF (even with UV=false) -> passkey_wrong_credential takes precedence!
    const diagCred: PasskeyDiagnosticEvent[] = []
    await expect(
      unlockVmkFromPasskeyPrfAssertion({
        wrapMeta: f.wrapMeta,
        currentRpId: location.hostname,
        assertion: {
          prfOutput: new Uint8Array(f.prfC),
          prfSalt: new Uint8Array(f.prfSalt),
          credentialId: bytesToBase64(Uint8Array.from([77, 77, 77])),
          credentialIdBytes: Uint8Array.from([77, 77, 77]),
          uv: false,
        },
        onDiagnostic: (e) => diagCred.push(e),
      }),
    ).rejects.toMatchObject({ code: "passkey_wrong_credential", copyCount: 2 })
    expect(diagCred).toEqual([{ outcome_code: "passkey_wrong_credential", copy_count: 2 }])

    // Non-32B PRF on copies[0]: succeeds if copies[0] was wrapped with 16B PRF;
    // fails with passkey_prf_unavailable when copies[0] rejects and compat entry requires exact 32B!
    const prf16 = Uint8Array.from({ length: 16 }, (_, i) => i + 1)
    const root16 = await buildWrapMeta(f.vmk, [{ kind: "passkey", prfOutput: prf16, prfSalt: f.prfSalt, credentialId: f.credId }])
    expect((await unwrapVmkWithCopy(root16, { kind: "passkey", prfOutput: prf16, credentialId: f.credId, uv: true })).matchedCopyId).toBe("primary")
    await expect(
      unwrapVmkWithCopy(f.wrapMeta, { kind: "passkey", prfOutput: prf16, credentialId: f.credId, uv: true }),
    ).rejects.toMatchObject({ code: "passkey_prf_unavailable", copyCount: 2 })
  })
})

describe("Retiring deleteAuthzAssertion & Passkey Change old-root compat coexistence", () => {
  it("omits deleteAuthzAssertion from ready capabilities and rejects RPC calls with unknown_operation", async () => {
    vi.resetModules()
    const events = new EventTarget()
    const replies = new Map<string, (reply: Record<string, unknown>) => void>()
    let readyCaps: string[] = []
    const parent = {
      postMessage: (msg: Record<string, unknown>) => {
        if (msg.type === "ready" && msg.capabilities) {
          readyCaps = (msg.capabilities as { operations: string[] }).operations
        }
        if (typeof msg.id === "string") replies.get(msg.id)?.(msg)
      },
    }
    const nav = { credentials: { get: vi.fn(), create: vi.fn() }, userAgent: "test", platform: "test", maxTouchPoints: 0 }
    vi.stubGlobal("window", {
      location: { origin, hostname: "sandbox.avibe.bot", href: `${origin}/index.html#mode=test`, hash: "#mode=test", search: "" },
      navigator: nav,
      self: {},
      top: {},
      parent,
      opener: null,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      open: vi.fn(),
      close: vi.fn(),
    })
    vi.stubGlobal("navigator", nav)
    vi.stubGlobal("BroadcastChannel", undefined)
    installCardDocument(vi.stubGlobal)
    const rpc = (op: string, payload: unknown) => {
      const id = crypto.randomUUID()
      const promise = new Promise<Record<string, unknown>>((resolve) => replies.set(id, resolve))
      const ev = new Event("message")
      Object.assign(ev, { origin: parentOrigin, source: parent, data: { channel: CHANNEL, version: VERSION, id, op, payload } })
      events.dispatchEvent(ev)
      return promise.finally(() => replies.delete(id))
    }
    await import("./main")
    expect(readyCaps).not.toContain("deleteAuthzAssertion")
    expect(readyCaps).toContain("unlock")
    expect((await rpc("handshake", { parentOrigin, nonce: "retire-delete-nonce-12345" })).ok).toBe(true)
    const delReply = await rpc("deleteAuthzAssertion", {
      challengeId: "ch_1",
      operation: "delete_secret",
      secretName: "API_KEY",
      webauthn: { challenge: "AQIDBA==" },
    })
    expect(delReply).toMatchObject({ ok: false, error: { code: "unknown_operation" } })
  })

  it("allows Passkey Change when unlocked via a passkey_compat copy, clears stale passkey_compat on staged root, and refuses unrecognized extensions", async () => {
    const f = await buildFixture({ withRootMeta: true })
    const oldFactor = { factorId: "fac_old", credentialId: f.credId }
    const newCredId = bytesToBase64(Uint8Array.from([81, 82, 83, 84, 85, 86, 87, 88]))
    const newFactor = { factorId: "fac_new", credentialId: newCredId }
    const newHandle = bytesToBase64(strongPrf(50))
    const newPrfSalt = newPasskeyPrfSalt()
    const newPrfOutput = strongPrf(51)
    const rotationId = "rot_compat_test_0001"
    const serverNonce = "srv_compat_nonce_0001"
    const expiresAt = new Date(Date.now() + 120_000).toISOString()

    const signCtx = (ctx: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext) => {
      const { daemonSignature: _s, ...unsigned } = ctx
      const msg = "avibe:vault:passkey-rotate-context:v1\n" + stableJson(unsigned)
      ctx.daemonSignature = {
        alg: "ed25519",
        keyId: "k1",
        value: bytesToBase64(ed25519.sign(utf8.encode(msg), f.daemonPriv)),
      }
    }
    const makeAssertion = (ctx: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext, credId: string): SerializedCredential => {
      const { daemonSignature: _s, ...unsigned } = ctx
      const domain =
        ctx.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE
          ? "avibe:vault:passkey-rotate:v1\n"
          : "avibe:vault:passkey-rotate-verify:v1\n"
      const ch = createHash("sha256").update(domain + stableJson(unsigned)).digest("base64url")
      const client = { type: "webauthn.get", origin: location.origin, challenge: ch }
      return {
        id: Buffer.from(credId, "base64").toString("base64url"),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: bytesToBase64(utf8.encode(JSON.stringify(client))),
          authenticatorData: bytesToBase64(new Uint8Array(authDataWithFlags(0x05))),
          signature: bytesToBase64(new Uint8Array(64).fill(0x2a)),
          userHandle: null,
        },
      }
    }

    // 1. Old-root validator accepts valid passkey_compat and refuses unrecognized top-level extensions
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "ch_auth_1",
      nonce: bytesToBase64(strongPrf(52)),
      expiresAt,
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "127.0.0.1",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(f.wrapMeta),
      factors: [oldFactor],
    }
    signCtx(authCtx)

    const unknownExtRoot = JSON.stringify({ ...parseWrapMeta(f.wrapMeta), unknown_extension: { foo: 1 } })
    expect(() =>
      parsePasskeyRotateAuthorizePayload(
        { context: { ...authCtx, oldRootSha256: rootWrapMetaSha256(unknownExtRoot) }, wrapMeta: unknownExtRoot },
        location,
      ),
    ).toThrow(expect.objectContaining({ code: "unsupported_root_extension" }))

    // 2. Tap 1 unlocks via compat copy PRF_B (NOT primary PRF_A!)
    const tap1 = await beginAuthorizedRotationSession({
      context: authCtx,
      wrapMeta: f.wrapMeta,
      assertion: makeAssertion(authCtx, f.credId),
      prfOutput: new Uint8Array(f.prfB),
      prfSalt: f.prfSalt,
    })
    expect(tap1.rotationId).toBe(rotationId)

    // 3. Tap 2 builds clean new root WITHOUT passkey_compat
    const tap2 = await completeReplacementPasskeyCreation({
      rotationId,
      serverNonce,
      vaultUserHandle: newHandle,
      rpId: location.hostname,
      createdCredential: newFactor,
      prfOutput: new Uint8Array(newPrfOutput),
      prfSalt: newPrfSalt,
    })
    expect(parseWrapMeta(tap2.newWrapMeta).passkey_compat).toBeUndefined()

    // 4. Staged-new-root validator strictly FORBIDS passkey_compat!
    const sampleCtx = { name: "API_TOKEN", kind: "static" as const }
    const sealed = await sealProtected(utf8.encode("secret-value"), f.vmk, sampleCtx)
    const sampleRecord = { name: sampleCtx.name, ...packProtectedRecord(sealed, f.wrapMeta, sampleCtx) }

    const stagedWithCompat = JSON.stringify({ ...parseWrapMeta(tap2.newWrapMeta), passkey_compat: [f.compatB!] })
    const badVerifyCtx: PasskeyRotateVerifyContext = {
      v: 1,
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "ch_vfy_bad",
      nonce: bytesToBase64(strongPrf(53)),
      expiresAt,
      rpId: location.hostname,
      origin: location.origin,
      vaultHost: "127.0.0.1",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(f.wrapMeta),
      newRootSha256: rootWrapMetaSha256(stagedWithCompat),
      serverNonce,
      factor: newFactor,
    }
    signCtx(badVerifyCtx)
    expect(() =>
      parsePasskeyRotateVerifyPayload(
        { context: badVerifyCtx, stagedNewWrapMeta: stagedWithCompat, sampleRecord },
        location,
      ),
    ).toThrow(expect.objectContaining({ code: "invalid_payload" }))

    // 5. Tap 3 verifies clean staged root and matches tag1 === tag2
    const verifyCtx: PasskeyRotateVerifyContext = {
      ...badVerifyCtx,
      challengeId: "ch_vfy_ok",
      newRootSha256: rootWrapMetaSha256(tap2.newWrapMeta),
    }
    signCtx(verifyCtx)
    const tap3 = await verifyReplacementPasskeyProof({
      context: verifyCtx,
      stagedNewWrapMeta: tap2.newWrapMeta,
      sampleRecord,
      assertion: makeAssertion(verifyCtx, newCredId),
      prfOutput: new Uint8Array(newPrfOutput),
      prfSalt: newPrfSalt,
    })
    expect(tap3.tag2).toBe(tap2.tag1)
  })
})

describe("Round 2 P2-1 / P3-1 / P3-3: universal drift hint on locked reveal, real client timer passkey_timeout, and HD ceremony compat/diagnostics", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("P2-1: first unlock after pairing is a locked reveal (NOT unlock) -> set-drift-suppression-hint suppresses Device B and emits vault.driftHintConsumed once, while Device A with identical 10:00 timestamp emits passkey_copy_switched", async () => {
    const f = await buildFixture({ withRootMeta: true })
    const rootSha = rootWrapMetaSha256(f.wrapMeta)
    const secretCtx = { name: "REVEAL_SECRET", kind: "static" as const }
    const sealed = await sealProtected(utf8.encode("top-secret-reveal-val"), f.vmk, secretCtx)
    const envelope = packProtectedRecord(sealed, f.wrapMeta, secretCtx)
    const vaultHost = new URL(parentOrigin).host.toLowerCase()
    const storageKey = lastCopyStorageKey(vaultHost, f.credId)
    const priorAt10 = JSON.stringify({ copyId: "primary", updatedAt: "2026-12-26T10:00:00.000Z" })

    const makeSignedRevealContext = (requestId: string) => {
      const ctx = {
        v: 2 as const,
        purpose: "reveal" as const,
        requestId,
        display: { secrets: [{ name: "REVEAL_SECRET", kind: "static" as const }] },
        release: { name: "REVEAL_SECRET", envelopeHash: { alg: "sha256" as const, digest: revealEnvelopeHash(envelope) } },
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
        signature: { alg: "ed25519" as const, keyId: "k1", value: "" },
      }
      ctx.signature.value = bytesToBase64(ed25519.sign(utf8.encode(signedOperationContextMessage(ctx)), f.daemonPriv))
      return ctx
    }

    async function runLockedReveal(options: { withHint: boolean; requestId: string }) {
      vi.resetModules()
      const events = new EventTarget()
      const replies = new Map<string, (reply: Record<string, unknown>) => void>()
      const diagnostics: Array<Record<string, unknown>> = []
      const consumedHints: Array<Record<string, unknown>> = []
      const storage = new Map<string, string>([[storageKey, priorAt10]])
      const parent = {
        postMessage: (msg: Record<string, unknown>) => {
          if (msg.kind === "event" && msg.event === "vault.diagnostic") {
            diagnostics.push(msg.payload as Record<string, unknown>)
          }
          if (msg.kind === "event" && msg.event === "vault.driftHintConsumed") {
            consumedHints.push(msg.payload as Record<string, unknown>)
          }
          if (typeof msg.id === "string") replies.get(msg.id)?.(msg)
        },
      }
      const dispatch = (source: unknown, data: unknown, evOrigin = origin) => {
        const ev = new Event("message")
        Object.assign(ev, { origin: evOrigin, source, data })
        events.dispatchEvent(ev)
      }
      const makePopup = (id: string, unlockPrf: Uint8Array) => {
        let readyTimer: ReturnType<typeof setInterval> | null = null
        const stopReady = () => {
          if (readyTimer) {
            clearInterval(readyTimer)
            readyTimer = null
          }
        }
        const popup = {
          closed: false,
          focus: vi.fn(),
          close: vi.fn(() => {
            stopReady()
            popup.closed = true
          }),
          postMessage: vi.fn((msg: Record<string, unknown>) => {
            if (msg.type !== "authorization-request") return
            stopReady()
            const req = msg.request as Record<string, unknown>
            if (req.kind === "protected-display") {
              queueMicrotask(() =>
                dispatch(popup, { type: "authorization-approved", build: BUILD, id, result: { kind: "displayed" } }),
              )
            } else {
              queueMicrotask(() => {
                dispatch(popup, {
                  type: "authorization-approved",
                  build: BUILD,
                  id,
                  result: {
                    kind: "unlock",
                    prfOutput: bytesToBase64(unlockPrf),
                    prfSalt: bytesToBase64(f.prfSalt),
                    credentialId: f.credId,
                    uv: true,
                  },
                })
                readyTimer = setInterval(() => dispatch(popup, { type: "authorization-ready", build: BUILD, id }), 15)
              })
            }
          }),
        }
        return popup
      }
      const nav = {
        credentials: { get: vi.fn(), create: vi.fn() },
        locks: { request: async (_name: string, _opts: unknown, cb: () => unknown) => cb() },
        userAgent: "Macintosh",
        platform: "MacIntel",
        maxTouchPoints: 0,
      }
      vi.stubGlobal("window", {
        location: { origin, hostname: "sandbox.avibe.bot", href: `${origin}/index.html#mode=test`, hash: "#mode=test", search: "" },
        navigator: nav,
        self: {},
        top: {},
        parent,
        opener: null,
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
        open: vi.fn(),
        close: vi.fn(),
      })
      vi.stubGlobal("navigator", nav)
      vi.stubGlobal("BroadcastChannel", undefined)
      vi.stubGlobal("localStorage", {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      })
      installCardDocument(vi.stubGlobal)
      const rpc = (op: string, payload: unknown, authorizationWindow?: string) => {
        const id = crypto.randomUUID()
        const promise = new Promise<Record<string, unknown>>((resolve) => replies.set(id, resolve))
        dispatch(
          parent,
          {
            channel: CHANNEL,
            version: VERSION,
            id,
            op,
            payload,
            ...(authorizationWindow ? { authorizationWindow } : {}),
          },
          parentOrigin,
        )
        return promise.finally(() => replies.delete(id))
      }
      await import("./main")
      expect((await rpc("handshake", { parentOrigin, nonce: `reveal-hint-nonce-${options.requestId}-12345` })).ok).toBe(true)
      if (options.withHint) {
        const setRes = await rpc("set-drift-suppression-hint", {
          expectedCopyId: f.compatB!.copy_id,
          expectedRootSha256: rootSha,
        })
        expect(setRes).toMatchObject({ ok: true, result: { accepted: true } })
      }
      const winId = `auth-win-${options.requestId}-12345678`
      const popup = makePopup(winId, f.prfB)
      const revealPromise = rpc(
        "reveal",
        {
          items: [{ material: { name: "REVEAL_SECRET", envelope }, context: makeSignedRevealContext(options.requestId) }],
        },
        winId,
      )
      queueMicrotask(() => dispatch(popup, { type: "authorization-ready", build: BUILD, id: winId }))
      const revealReply = await revealPromise
      expect(revealReply.ok, JSON.stringify(revealReply)).toBe(true)

      // Prove one-shot consumption on Device B: lock, reset storage back to "primary", and reveal again ->
      // since the hint was already consumed once, a second switch MUST emit passkey_copy_switched!
      let secondDiagnosticsCount = diagnostics.length
      if (options.withHint) {
        expect((await rpc("lock", {})).ok).toBe(true)
        storage.set(storageKey, priorAt10)
        const winId2 = `auth-win-${options.requestId}-second-123`
        const popup2 = makePopup(winId2, f.prfB)
        const revealPromise2 = rpc(
          "reveal",
          {
            items: [{ material: { name: "REVEAL_SECRET", envelope }, context: makeSignedRevealContext(`${options.requestId}_2`) }],
          },
          winId2,
        )
        queueMicrotask(() => dispatch(popup2, { type: "authorization-ready", build: BUILD, id: winId2 }))
        expect((await revealPromise2).ok).toBe(true)
        secondDiagnosticsCount = diagnostics.length
      }
      return {
        firstDiagnostics: diagnostics.slice(0, options.withHint ? 0 : diagnostics.length),
        diagnostics,
        secondDiagnosticsCount,
        consumedHints,
        lastCopy: readLastCopyRecord({ getItem: (k) => storage.get(k) ?? null, setItem: () => {} }, storageKey),
      }
    }

    // Device B (initiator, with hint): first unlock is a locked `reveal` -> ZERO false drift alarm & hint consumed ONCE!
    const resB = await runLockedReveal({ withHint: true, requestId: "req_device_b_1" })
    expect(resB.consumedHints).toEqual([{ expectedCopyId: f.compatB!.copy_id, expectedRootSha256: rootSha }])
    // First reveal produced 0 drift diagnostics; second reveal (after hint was consumed) emitted 1 passkey_copy_switched!
    expect(resB.diagnostics).toEqual([{ outcome_code: "passkey_copy_switched", copy_count: 2 }])
    expect(resB.lastCopy?.copyId).toBe(f.compatB!.copy_id)

    // Device A (non-initiator, identical 10:00 timestamp, NO hint): locked `reveal` emits passkey_copy_switched immediately!
    const resA = await runLockedReveal({ withHint: false, requestId: "req_device_a_1" })
    expect(resA.diagnostics).toEqual([{ outcome_code: "passkey_copy_switched", copy_count: 2 }])
    expect(resA.consumedHints).toEqual([])
    expect(resA.lastCopy?.copyId).toBe(f.compatB!.copy_id)
  })

  it("P3-1: real client-side abort timer on in-flight handleUnlock produces passkey_timeout (while browser NotAllowedError stays passkey_cancelled)", async () => {
    vi.useFakeTimers()
    vi.resetModules()
    const f = await buildFixture({ withRootMeta: false })
    const events = new EventTarget()
    const replies = new Map<string, (reply: Record<string, unknown>) => void>()
    const diagnostics: Array<Record<string, unknown>> = []
    const parent = {
      postMessage: (msg: Record<string, unknown>) => {
        if (msg.kind === "event" && msg.event === "vault.diagnostic") {
          diagnostics.push(msg.payload as Record<string, unknown>)
        }
        if (typeof msg.id === "string") replies.get(msg.id)?.(msg)
      },
    }
    const get = vi.fn(({ signal }: { signal?: AbortSignal }) => {
      return new Promise((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")), { once: true })
      })
    })
    const nav = { credentials: { get, create: vi.fn() }, userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 }
    vi.stubGlobal("window", {
      location: { origin, hostname: "sandbox.avibe.bot", href: `${origin}/index.html#mode=test`, hash: "#mode=test", search: "" },
      navigator: nav,
      self: {},
      top: {},
      parent,
      opener: null,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      open: vi.fn(),
      close: vi.fn(),
    })
    vi.stubGlobal("navigator", nav)
    vi.stubGlobal("BroadcastChannel", undefined)
    const dom = installCardDocument(vi.stubGlobal)
    const rpc = (op: string, payload: unknown) => {
      const id = crypto.randomUUID()
      const promise = new Promise<Record<string, unknown>>((resolve) => replies.set(id, resolve))
      const ev = new Event("message")
      Object.assign(ev, { origin: parentOrigin, source: parent, data: { channel: CHANNEL, version: VERSION, id, op, payload } })
      events.dispatchEvent(ev)
      return promise.finally(() => replies.delete(id))
    }
    await import("./main")
    expect((await rpc("handshake", { parentOrigin, nonce: "timeout-real-timer-nonce-123" })).ok).toBe(true)

    const unlockPromise = rpc("unlock", { wrapMeta: f.wrapMeta })
    await vi.advanceTimersByTimeAsync(1_000)
    const btn = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!
    btn.click()
    await vi.advanceTimersByTimeAsync(120_005)
    const reply = await unlockPromise
    expect(reply).toMatchObject({ ok: false, error: { code: "passkey_timeout" } })
    expect(diagnostics).toEqual([{ outcome_code: "passkey_timeout", copy_count: 2 }])

    // Browser NotAllowedError stays passkey_cancelled (NEVER passkey_timeout)
    get.mockRejectedValueOnce(new DOMException("user cancelled", "NotAllowedError"))
    const cancelPromise = rpc("unlock", { wrapMeta: f.wrapMeta })
    await vi.advanceTimersByTimeAsync(1_000)
    const btn2 = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!
    btn2.click()
    const cancelReply = await cancelPromise
    expect(cancelReply).toMatchObject({ ok: false, error: { code: "passkey_cancelled" } })
    expect(diagnostics).toEqual([
      { outcome_code: "passkey_timeout", copy_count: 2 },
      { outcome_code: "passkey_cancelled", copy_count: 2 },
    ])
  })

  it("P3-3: protectedHdCeremony propagates credentialId/uv, unlocks via compat copy, and emits closed diagnostics on UV/credential failures", async () => {
    const f = await buildFixture({ withRootMeta: true })
    const vec = hdVectors.cases[0]
    const makeConfirmed = () => {
      const payload = hdPayloadFromWords(vec.words, vec.passphrase)
      try {
        return { words: vec.words, passphrase: vec.passphrase, reviewedAccounts: deriveHdAccounts(payload.seed) }
      } finally {
        wipeHdPayload(payload)
      }
    }
    const hdReq = {
      kind: "protected-hd-wallet" as const,
      name: "COMPAT_HD",
      mode: "import" as const,
      wrapMeta: f.wrapMeta,
      deadlineAt: Date.now() + HD_OPERATION_MS,
    }

    // 1. Unlocking via compat copy (PRF_B) succeeds and reports matchedCopyId + copyCount + drift check
    vi.stubGlobal("window", { location })
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.credRaw.buffer,
          response: { authenticatorData: authDataWithFlags(0x05) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfB).buffer } } }),
        }),
      },
    })
    const storageMap = new Map<string, string>([
      [lastCopyStorageKey("app.avibe.bot", f.credId), JSON.stringify({ copyId: "primary", updatedAt: "2026-12-26T10:00:00.000Z" })],
    ])
    const storage = { getItem: (k: string) => storageMap.get(k) ?? null, setItem: (k: string, v: string) => storageMap.set(k, v) }
    const hdDiagnostics: PasskeyDiagnosticEvent[] = []
    const hdRes = await runHdPopupCeremony(
      hdReq,
      new AbortController().signal,
      async (_req, _sig, finalize) => finalize(makeConfirmed()),
      { vaultHost: "app.avibe.bot", storage, onDiagnostic: (e) => hdDiagnostics.push(e) },
    )
    expect(hdRes.matchedCopyId).toBe(f.compatB!.copy_id)
    expect(hdRes.copyCount).toBe(2)
    expect(hdDiagnostics).toEqual([{ outcome_code: "passkey_copy_switched", copy_count: 2 }])

    // 2. UV === false + WRONG PRF rejects with passkey_uv_missing and emits diagnostic
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.credRaw.buffer,
          response: { authenticatorData: authDataWithFlags(0x01) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfC).buffer } } }),
        }),
      },
    })
    const uvDiags: PasskeyDiagnosticEvent[] = []
    await expect(
      runHdPopupCeremony(
        hdReq,
        new AbortController().signal,
        async (_req, _sig, finalize) => finalize(makeConfirmed()),
        { onDiagnostic: (e) => uvDiags.push(e) },
      ),
    ).rejects.toMatchObject({ code: "passkey_uv_missing" })
    expect(uvDiags).toEqual([{ outcome_code: "passkey_uv_missing", copy_count: 2 }])

    // 3. Wrong credentialId + WRONG PRF rejects with passkey_wrong_credential and emits diagnostic
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: Uint8Array.from([99, 98, 97]).buffer,
          response: { authenticatorData: authDataWithFlags(0x05) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfC).buffer } } }),
        }),
      },
    })
    const credDiags: PasskeyDiagnosticEvent[] = []
    await expect(
      runHdPopupCeremony(
        hdReq,
        new AbortController().signal,
        async (_req, _sig, finalize) => finalize(makeConfirmed()),
        { onDiagnostic: (e) => credDiags.push(e) },
      ),
    ).rejects.toMatchObject({ code: "passkey_wrong_credential" })
    expect(credDiags).toEqual([{ outcome_code: "passkey_wrong_credential", copy_count: 2 }])
  })
})
