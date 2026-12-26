import { createHash } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { unlockVmkFromPasskeyPrf, unlockVmkFromPasskeyPrfAssertion } from "./approvalUnlock"
import { stableJson } from "./operationContext"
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
import { CHANNEL, VERSION } from "./rpc"
import { installCardDocument } from "./testDom"
import { classifyUnlockErrorForDiagnostic, type PasskeyDiagnosticEvent } from "./unlockDiagnostics"
import {
  VaultUnlockError,
  buildWrapMeta,
  bytesToBase64,
  newPasskeyPrfSalt,
  newVmk,
  packProtectedRecord,
  parseWrapMeta,
  protectRootMetadata,
  sealProtected,
  unwrapVmkWithCopy,
  withRootMetadata,
  withWrapMetaMetadata,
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
        credentialId: credId,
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
      credentialId: bytesToBase64(Uint8Array.from([99, 98, 97, 96])),
      deviceClass: "macos",
      createdAt: "2026-12-26T10:05:00Z",
    })
    const futureV2 = { v: 2, future_field: "opaque" }
    const foreignAndFuture = JSON.stringify({ ...base, passkey_compat: [foreignV1, futureV2] })
    await expect(
      unwrapVmkWithCopy(foreignAndFuture, { kind: "passkey", prfOutput: f.prfC }),
    ).rejects.toMatchObject({ code: "passkey_copy_auth_failed", copyCount: 3 })
  })

  it("enforces pre-unwrap checks: cancelled, timeout ONLY from client timer (Opus Note 4), transport, prf_unavailable, uv_missing, wrong_credential", async () => {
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

    // UV === false -> passkey_uv_missing BEFORE unwrap
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.credRaw.buffer,
          response: { authenticatorData: authDataWithFlags(0x01) }, // UP=1, UV=0
          getClientExtensionResults: () => ({ prf: { results: { first: f.prfA.buffer } } }),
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

    // Wrong credentialId propagated through popup unlock assertion -> passkey_wrong_credential BEFORE decrypt
    const diagCred: PasskeyDiagnosticEvent[] = []
    await expect(
      unlockVmkFromPasskeyPrfAssertion({
        wrapMeta: f.wrapMeta,
        currentRpId: location.hostname,
        assertion: {
          prfOutput: new Uint8Array(f.prfA),
          prfSalt: new Uint8Array(f.prfSalt),
          credentialId: bytesToBase64(Uint8Array.from([77, 77, 77])),
          credentialIdBytes: Uint8Array.from([77, 77, 77]),
          uv: true,
        },
        onDiagnostic: (e) => diagCred.push(e),
      }),
    ).rejects.toMatchObject({ code: "passkey_wrong_credential", copyCount: 2 })
    expect(diagCred).toEqual([{ outcome_code: "passkey_wrong_credential", copy_count: 2 }])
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
