import { createHash } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { unlockVmkFromPasskeyPrf, unlockVmkFromPasskeyPrfAssertion } from "./approvalUnlock"
import hdVectors from "./fixtures/protected-hd-codec-vectors.json"
import { signedOperationContextMessage } from "./operationContext"
import { HD_PROFILE, deriveHdAccounts, encodeHdSeedOnlyPayload, hdPayloadFromWords, wipeHdPayload } from "./protectedHd"
import { HD_OPERATION_MS, runHdPopupCeremony } from "./protectedHdCeremony"
import { revealEnvelopeHash } from "./revealRequest"
import { BUILD, CHANNEL, RpcError, VERSION } from "./rpc"
import { standardUpgradeChallenge, type StandardUpgradeContext } from "./standardUpgrade"
import { computeStagedEnvelopeSha256, expectedVerifySlotsForMode } from "./standardUpgradeKey"
import { installCardDocument } from "./testDom"
import {
  buildWrapMeta,
  bytesToBase64,
  newPasskeyPrfSalt,
  newVmk,
  packProtectedRecord,
  parseWrapMeta,
  protectRootMetadata,
  sealProtected,
  unwrapVmk,
  withRootMetadata,
  withWrapMetaMetadata,
} from "./vaultCrypto"
import { assertPasskeyPrf, assertPasskeyPrfWithAssertion, confirmWithPasskeyUv } from "./webauthn"
import { resetVaultSessionForTests } from "./vaultLifecycle"

const SANDBOX_ORIGIN = "https://sandbox.avibe.bot"
const PARENT_ORIGIN = "https://app.avibe.bot"
const utf8 = new TextEncoder()

type RpcReply = {
  id: string
  ok: boolean
  result?: Record<string, unknown>
  error?: { code: string; message?: string; retryable?: boolean; diagnostics?: unknown }
}

const verified = { up: true, uv: true, be: false, bs: false }
const unverified = { ...verified, uv: false }
const matched = { factor_match: "matched", copy_index: 0 } as const

function expectFailure(reply: RpcReply, code: string, diagnostics: unknown) {
  expect(reply.ok).toBe(false)
  expect(reply.error).toStrictEqual({ code, message: new RpcError(code).message, retryable: false, diagnostics })
}

function authDataWithFlags(flags: number): ArrayBuffer {
  const bytes = new Uint8Array(37)
  bytes.set(createHash("sha256").update("sandbox.avibe.bot").digest(), 0)
  bytes[32] = flags
  return bytes.buffer
}

function makeFixture() {
  const vmk = newVmk()
  const prfSalt = newPasskeyPrfSalt()
  const prfGood = Uint8Array.from({ length: 32 }, (_, i) => (i * 17 + 5) & 0xff)
  const prfWrong = Uint8Array.from({ length: 32 }, (_, i) => (i * 19 + 99) & 0xff)
  const storedCredRaw = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  const storedCredId = bytesToBase64(storedCredRaw)
  const wrongCredRaw = Uint8Array.from([91, 92, 93, 94, 95, 96, 97, 98, 99, 100])
  const wrongCredId = bytesToBase64(wrongCredRaw)
  const daemonPriv = Uint8Array.from({ length: 32 }, (_, i) => (i * 7 + 13) & 0xff)
  const daemonRootMeta = {
    daemon: {
      verificationKeys: [
        { keyId: "k1", alg: "ed25519" as const, publicKey: bytesToBase64(ed25519.getPublicKey(daemonPriv)) },
      ],
    },
  }
  return { vmk, prfSalt, prfGood, prfWrong, storedCredRaw, storedCredId, wrongCredRaw, wrongCredId, daemonPriv, daemonRootMeta }
}

async function bootMainRuntime() {
  vi.resetModules()
  const events = new EventTarget()
  const replies = new Map<string, (reply: RpcReply) => void>()
  const parent = {
    postMessage: (msg: Record<string, unknown>) => {
      if (typeof msg.id === "string") replies.get(msg.id)?.(msg as unknown as RpcReply)
    },
  }
  let getImpl: () => Promise<unknown> = async () => null
  const get = vi.fn(() => getImpl())
  const nav = {
    credentials: { get, create: vi.fn() },
    locks: { request: async (_name: string, _opts: unknown, cb: () => unknown) => cb() },
    userAgent: "Macintosh",
    platform: "MacIntel",
    maxTouchPoints: 0,
  }
  const location = {
    origin: SANDBOX_ORIGIN,
    hostname: "sandbox.avibe.bot",
    href: `${SANDBOX_ORIGIN}/index.html#mode=test`,
    hash: "#mode=test",
    search: "",
  }
  vi.stubGlobal("window", {
    location,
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
  const dispatch = (source: unknown, data: unknown, evOrigin = SANDBOX_ORIGIN) => {
    const ev = new Event("message")
    Object.assign(ev, { origin: evOrigin, source, data })
    events.dispatchEvent(ev)
  }
  const rpc = (op: string, payload: unknown, authorizationWindow?: string): Promise<RpcReply> => {
    const id = crypto.randomUUID()
    const promise = new Promise<RpcReply>((resolve) => replies.set(id, resolve))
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
      PARENT_ORIGIN,
    )
    return promise.finally(() => replies.delete(id))
  }
  await import("./main")
  const hs = await rpc("handshake", {
    parentOrigin: PARENT_ORIGIN,
    nonce: "wrong-cred-test-nonce-123456",
    policy: { strictApprovals: false, windowSeconds: 300, parentValueSealAllowed: true },
  })
  expect(hs.ok).toBe(true)

  async function clickContinue(): Promise<void> {
    await vi.waitFor(
      () => {
        const btn = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)
        expect(btn).toBeTruthy()
      },
      { timeout: 2_000, interval: 10 },
    )
    dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!.click()
  }

  return {
    rpc,
    dispatch,
    clickContinue,
    setGetHandler: (fn: () => Promise<unknown>) => {
      getImpl = fn
    },
  }
}

afterEach(() => {
  resetVaultSessionForTests()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("post-OperationError unlock failure classification (wrong_credential > uv_missing > prf_mismatch)", () => {
  it("never pre-rejects: different credentialId, uv === false, or non-32B non-empty PRF all unlock cleanly when copies[0] decrypts", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])

    // 1. Different credentialId + valid PRF -> unlocks!
    expect(
      await unwrapVmk(wrapMeta, {
        kind: "passkey",
        prfOutput: f.prfGood,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: true,
      }),
    ).toEqual(f.vmk)

    // 2. uv === false + valid PRF -> unlocks!
    expect(
      await unwrapVmk(wrapMeta, {
        kind: "passkey",
        prfOutput: f.prfGood,
        prfSalt: f.prfSalt,
        credentialId: f.storedCredId,
        uv: false,
      }),
    ).toEqual(f.vmk)

    // 3. Non-32B non-empty PRF (16B) + valid wrap -> unlocks!
    const prf16 = Uint8Array.from({ length: 16 }, (_, i) => i + 1)
    const wrapMeta16 = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: prf16, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    expect(
      await unwrapVmk(wrapMeta16, {
        kind: "passkey",
        prfOutput: prf16,
        prfSalt: f.prfSalt,
        credentialId: f.storedCredId,
        uv: true,
      }),
    ).toEqual(f.vmk)

    // 4. Popup assertion unlock succeeds despite different credentialId and uv === false
    const unlocked = await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta,
      currentRpId: "sandbox.avibe.bot",
      assertion: {
        prfOutput: new Uint8Array(f.prfGood),
        prfSalt: new Uint8Array(f.prfSalt),
        credentialId: f.wrongCredId,
        uv: false,
      },
    })
    expect(unlocked.state).toBe("unlocked")
  })

  it("classifies all 3 exact causes ONLY after OperationError and keeps malformed roots unchanged", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])

    // 1. Different credentialId + wrong PRF (even if uv === false) -> passkey_wrong_credential
    await expect(
      unwrapVmk(wrapMeta, {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: false,
      }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_wrong_credential")

    // 2. Matching credentialId + uv === false + wrong PRF -> passkey_uv_missing
    await expect(
      unwrapVmk(wrapMeta, {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.storedCredId,
        uv: false,
      }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_uv_missing")

    // 3. Matching credentialId (including base64url byte-equal variant & omitted credId) + uv === true + wrong PRF -> passkey_prf_mismatch
    const storedB64Url = f.storedCredId.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    for (const matchingId of [f.storedCredId, storedB64Url, undefined]) {
      await expect(
        unwrapVmk(wrapMeta, {
          kind: "passkey",
          prfOutput: f.prfWrong,
          prfSalt: f.prfSalt,
          ...(matchingId ? { credentialId: matchingId } : {}),
          uv: true,
        }),
      ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_prf_mismatch")
    }

    // 4. Legacy root without copies[0].credential_id + uv === true + wrong PRF -> passkey_prf_mismatch (NEVER passkey_wrong_credential!)
    const legacyWrapMeta = await buildWrapMeta(f.vmk, [{ kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt }])
    await expect(
      unwrapVmk(legacyWrapMeta, {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: true,
      }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_prf_mismatch")

    // 5. Legacy root without copies[0].credential_id + uv === false + wrong PRF -> passkey_uv_missing
    await expect(
      unwrapVmk(legacyWrapMeta, {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: false,
      }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_uv_missing")

    // 6. Malformed root (invalid JSON, truncated wrapped) -> existing malformed error unchanged (never any of the 3 codes!)
    await expect(
      unwrapVmk("{not-json", { kind: "passkey", prfOutput: f.prfWrong, credentialId: f.wrongCredId, uv: false }),
    ).rejects.not.toBeInstanceOf(RpcError)

    const truncated = parseWrapMeta(wrapMeta)
    truncated.copies[0].wrapped = bytesToBase64(Uint8Array.of(1, 2, 3, 4))
    let truncErr: unknown
    try {
      await unwrapVmk(JSON.stringify(truncated), {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: false,
      })
    } catch (error) {
      truncErr = error
    }
    expect(truncErr).not.toBeInstanceOf(RpcError)
    expect((truncErr as Error).message).toBe("no protected VMK copy could be unwrapped")
  })

  it("matches either copy by bytes regardless of order, and omits the index without comparable IDs", async () => {
    const f = makeFixture()
    const copy = { kind: "passkey" as const, prfOutput: f.prfGood, prfSalt: f.prfSalt }
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { ...copy, credentialId: f.wrongCredId }, { ...copy, credentialId: f.storedCredId },
    ])
    const factor = { ...copy, prfOutput: f.prfWrong, authFlags: verified }
    for (const [copy_index, credentialIdBytes] of [f.wrongCredRaw, f.storedCredRaw].entries()) {
      await expect(unwrapVmk(wrapMeta, { ...factor, credentialIdBytes })).rejects.toMatchObject({
        code: "passkey_prf_mismatch", diagnostics: { auth_flags: verified, factor_match: "matched", copy_index },
      })
    }
    const legacy = await buildWrapMeta(f.vmk, [copy])
    for (const [root, credentialId] of [[legacy, f.storedCredId], [wrapMeta, undefined], [wrapMeta, "!"]] as const) {
      const error = await unwrapVmk(root, { ...factor, credentialId, authFlags: unverified }).catch((e) => e)
      expect(error.code).toBe("passkey_uv_missing")
      expect(error.diagnostics).toStrictEqual({ auth_flags: unverified, factor_match: "unknown" })
    }
  })

  it("reads only assertion flags, omits short data, and keeps UV-only browser errors private", async () => {
    const f = makeFixture()
    const entries = [{ credentialId: f.storedCredId, prfSalt: f.prfSalt }]
    const get = vi.fn()
    vi.stubGlobal("navigator", { credentials: { get } })
    const credential = {
      id: "public", type: "public-key", rawId: f.storedCredRaw.buffer,
      response: { clientDataJSON: new ArrayBuffer(1), signature: new ArrayBuffer(1), authenticatorData: authDataWithFlags(0xec) },
      getClientExtensionResults: () => ({ prf: { results: { first: f.prfWrong } } }),
    }
    get.mockResolvedValueOnce(credential).mockResolvedValueOnce({ ...credential, response: { authenticatorData: new ArrayBuffer(32) } })
    const rp = "sandbox.avibe.bot"
    const challenge = new Uint8Array(32)
    const bound = await assertPasskeyPrfWithAssertion(entries, rp, challenge)
    expect(bound.authFlags).toStrictEqual({ up: false, uv: true, be: true, bs: false })
    expect(bound.uv).toBe(true)
    const short = await assertPasskeyPrf(entries, rp)
    expect(short.authFlags).toBeUndefined()
    expect(short.uv).toBeUndefined()
    get.mockResolvedValueOnce(credential).mockRejectedValueOnce(new DOMException("private detail", "NotAllowedError"))
      .mockRejectedValueOnce(new DOMException("private detail", "SecurityError"))
    await expect(confirmWithPasskeyUv(entries, rp, challenge)).resolves.toBeUndefined()
    await expect(confirmWithPasskeyUv(entries, rp, challenge)).rejects.toThrow(/^passkey-cancelled$/)
    await expect(confirmWithPasskeyUv(entries, rp, challenge)).rejects.toThrow(/^passkey-verification-failed$/)
    expect(get).toHaveBeenCalledTimes(5)
  })

  it("reprojects diagnostics even if a typed error was mutated before serialization", () => {
    const error = new RpcError("passkey_prf_mismatch", "private detail", false, matched)
    for (const copy_index of [-1, 1.5, Infinity, 0xffffffff, "private detail"]) {
      Object.assign(error, { diagnostics: { factor_match: "matched", copy_index, auth_flags: { ...verified, up: 1 }, secret: "private" } })
      expect(error.toPayload().diagnostics).toStrictEqual({ factor_match: "matched" })
    }
    Object.assign(error, { diagnostics: { factor_match: "arbitrary text", copy_index: 0 } })
    expect(error.toPayload()).not.toHaveProperty("diagnostics")
  })

  it("propagates all 3 failure codes & unlocked parity through embedded unlock/seal and top-level popup reveal RPCs", async () => {
    const f = makeFixture()
    let wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    wrapMeta = withWrapMetaMetadata(wrapMeta, { rpId: "sandbox.avibe.bot", vaultUserHandle: "wrong-cred-rpc-test" })
    wrapMeta = withRootMetadata(wrapMeta, await protectRootMetadata(f.vmk, f.daemonRootMeta, wrapMeta))

    const rt = await bootMainRuntime()

    // 1. Embedded unlock: different credentialId + valid PRF -> unlocks cleanly!
    rt.setGetHandler(async () => ({
      rawId: f.wrongCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x05) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfGood).buffer } } }),
    }))
    const okCredPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expect(await okCredPromise).toMatchObject({ ok: true, result: { state: "unlocked" } })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // 2. Embedded unlock: uv === false + valid PRF -> unlocks cleanly!
    rt.setGetHandler(async () => ({
      rawId: f.storedCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x01) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfGood).buffer } } }),
    }))
    const okUvPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expect(await okUvPromise).toMatchObject({ ok: true, result: { state: "unlocked" } })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // 3. Embedded unlock: different credentialId + wrong PRF -> passkey_wrong_credential
    rt.setGetHandler(async () => ({
      rawId: f.wrongCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
    }))
    const wrongCredPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expectFailure(await wrongCredPromise, "passkey_wrong_credential", {
      auth_flags: { ...verified, be: true, bs: true }, factor_match: "unmatched",
    })

    // 4. Embedded unlock: matching credentialId + uv === false + wrong PRF -> passkey_uv_missing
    rt.setGetHandler(async () => ({
      rawId: f.storedCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x01) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
    }))
    const uvMissingPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expectFailure(await uvMissingPromise, "passkey_uv_missing", { auth_flags: unverified, ...matched })

    // 5. Embedded unlock: matching credentialId + uv === true + wrong PRF -> passkey_prf_mismatch
    rt.setGetHandler(async () => ({
      rawId: f.storedCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x05) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
    }))
    const prfMismatchPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expectFailure(await prfMismatchPromise, "passkey_prf_mismatch", { auth_flags: verified, ...matched })

    // 6. Cancel & missing PRF stay passkey_cancelled / passkey_prf_unavailable
    rt.setGetHandler(async () => {
      throw new DOMException("user dismissed", "NotAllowedError")
    })
    const cancelPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expect(await cancelPromise).toMatchObject({ ok: false, error: { code: "passkey_cancelled" } })

    rt.setGetHandler(async () => ({
      rawId: f.wrongCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x05) },
      getClientExtensionResults: () => ({ prf: { results: {} } }),
    }))
    const missingPrfPromise = rt.rpc("unlock", { wrapMeta })
    await rt.clickContinue()
    expect(await missingPrfPromise).toMatchObject({ ok: false, error: { code: "passkey_prf_unavailable" } })

    // 7. Embedded seal RPC (unlockForOperation path): wrong credentialId + wrong PRF -> passkey_wrong_credential
    rt.setGetHandler(async () => ({
      rawId: f.wrongCredRaw.buffer,
      response: { authenticatorData: authDataWithFlags(0x05) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
    }))
    expect(
      await rt.rpc("seal", {
        name: "WRONG_CRED_SEAL",
        kind: "static",
        inputMode: "parent-value",
        value: "test",
        wrapMeta,
      }),
    ).toMatchObject({ ok: false, error: { code: "passkey_wrong_credential" } })

    // 8. Top-level popup unlock via locked reveal RPC: verify all 3 failure codes through popup channel!
    const secretCtx = { name: "POPUP_SECRET", kind: "static" as const }
    const envelope = packProtectedRecord(await sealProtected(utf8.encode("secret-val"), f.vmk, secretCtx), wrapMeta, secretCtx)
    const runPopup = async (
      reqId: string,
      unlockResult: { credentialId: string; uv: boolean } | null,
      op: "reveal" | "approveRelease" = "reveal",
    ): Promise<RpcReply> => {
      const revealContext = {
        v: 2 as const,
        purpose: "reveal" as const,
        requestId: reqId,
        display: { secrets: [{ name: "POPUP_SECRET", kind: "static" as const }] },
        release: { name: "POPUP_SECRET", envelopeHash: { alg: "sha256" as const, digest: revealEnvelopeHash(envelope) } },
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
        signature: { alg: "ed25519" as const, keyId: "k1", value: "" },
      }
      const context = op === "reveal" ? revealContext : {
        ...revealContext, purpose: "agent-deliver" as const, grantId: "public-grant",
        agent: { publicKey: { public_key: bytesToBase64(new Uint8Array(32).fill(1)) }, fingerprint: "test-agent" },
        display: { ...revealContext.display, grantTtlSeconds: 60 },
        release: { name: secretCtx.name, ttlSecs: 60, approvalNonce: new Array<number>(16).fill(1),
          approvalExpiresAtUnix: Math.floor(Date.now() / 1000) + 60, operationHash: "11".repeat(32) },
      }
      context.signature.value = bytesToBase64(
        ed25519.sign(utf8.encode(signedOperationContextMessage(context)), f.daemonPriv),
      )
      const winId = `auth-win-${reqId}-123456`
      const popup = {
        closed: false,
        focus: vi.fn(),
        close: vi.fn(() => {
          popup.closed = true
        }),
        postMessage: vi.fn((msg: Record<string, unknown>) => {
          if (msg.type !== "authorization-request") return
          if (!unlockResult) {
            queueMicrotask(() => rt.dispatch(popup, {
              type: "authorization-error", build: BUILD, id: winId, code: "passkey_wrong_credential",
              message: "private exception", diagnostics: {
                auth_flags: { ...verified, rawId: f.wrongCredId }, factor_match: "unmatched", copy_index: 0,
                prfOutput: f.prfWrong, salt: f.prfSalt, text: "private detail", wrapped: wrapMeta,
              },
            }))
            return
          }
          queueMicrotask(() =>
            rt.dispatch(popup, {
              type: "authorization-approved",
              build: BUILD,
              id: winId,
              result: {
                kind: "unlock",
                prfOutput: bytesToBase64(f.prfWrong),
                prfSalt: bytesToBase64(f.prfSalt),
                credentialId: unlockResult.credentialId,
                uv: unlockResult.uv,
                authFlags: { ...verified, uv: unlockResult.uv, private: "not public" },
              },
            }),
          )
        }),
      }
      const p = rt.rpc(
        op,
        { items: [{ material: { name: "POPUP_SECRET", envelope }, context }] },
        winId,
      )
      queueMicrotask(() => rt.dispatch(popup, { type: "authorization-ready", build: BUILD, id: winId }))
      return p
    }

    const wrong = { auth_flags: verified, factor_match: "unmatched" }
    expectFailure(await runPopup("req_popup_cred", { credentialId: f.wrongCredId, uv: true }), "passkey_wrong_credential", wrong)
    expectFailure(await runPopup("req_popup_uv", { credentialId: f.storedCredId, uv: false }), "passkey_uv_missing", { auth_flags: unverified, ...matched })
    expectFailure(await runPopup("req_popup_prf", { credentialId: f.storedCredId, uv: true }), "passkey_prf_mismatch", { auth_flags: verified, ...matched })
    expectFailure(await runPopup("req_release", { credentialId: f.wrongCredId, uv: true }, "approveRelease"), "passkey_wrong_credential", wrong)
    expectFailure(await runPopup("req_error", null), "passkey_wrong_credential", wrong)
  }, 15_000)

  it("direct unlockVmkFromPasskeyPrf propagates both credentialId and uv from assertPasskeyPrf", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi
          .fn()
          .mockResolvedValueOnce({
            rawId: f.storedCredRaw.buffer,
            response: { authenticatorData: authDataWithFlags(0x01) },
            getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
          })
          .mockResolvedValueOnce({
            rawId: f.wrongCredRaw.buffer,
            response: { authenticatorData: authDataWithFlags(0x05) },
            getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
          }),
      },
    })
    await expect(
      unlockVmkFromPasskeyPrf({ wrapMeta, currentRpId: "sandbox.avibe.bot" }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_uv_missing")

    await expect(
      unlockVmkFromPasskeyPrf({ wrapMeta, currentRpId: "sandbox.avibe.bot" }),
    ).rejects.toSatisfy((err: unknown) => err instanceof RpcError && err.code === "passkey_wrong_credential")
  })

  it("P2-1: valid PRF + unreadable/invalid/throwing authenticatorData still unlocks cleanly (zero lockout)", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])

    // 1. Non-buffer string authenticatorData
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.storedCredRaw.buffer,
          response: { authenticatorData: "not-bytes" },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfGood).buffer } } }),
        }),
      },
    })
    expect((await unlockVmkFromPasskeyPrf({ wrapMeta, currentRpId: "sandbox.avibe.bot" })).state).toBe("unlocked")
    resetVaultSessionForTests()

    // 2. Throwing getter on response.authenticatorData
    const throwingResponse = {}
    Object.defineProperty(throwingResponse, "authenticatorData", {
      get() {
        throw new Error("unreadable authenticatorData")
      },
    })
    vi.stubGlobal("navigator", {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: f.storedCredRaw.buffer,
          response: throwingResponse,
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfGood).buffer } } }),
        }),
      },
    })
    expect((await unlockVmkFromPasskeyPrf({ wrapMeta, currentRpId: "sandbox.avibe.bot" })).state).toBe("unlocked")
  })

  it("P3-1: HKDF OperationError is NOT misclassified as wrong_credential / uv_missing / prf_mismatch", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    vi.spyOn(crypto.subtle, "deriveBits").mockRejectedValueOnce(new DOMException("hkdf runtime failure", "OperationError"))
    let caught: unknown
    try {
      await unwrapVmk(wrapMeta, {
        kind: "passkey",
        prfOutput: f.prfWrong,
        prfSalt: f.prfSalt,
        credentialId: f.wrongCredId,
        uv: false,
      })
    } catch (error) {
      caught = error
    }
    expect(caught).toBeInstanceOf(Error)
    expect(caught).not.toBeInstanceOf(RpcError)
    expect((caught as Error).message).toBe("no protected VMK copy could be unwrapped")
  })

  it("P3-3a: real authorizationTopLevelView popup omits empty credentialId when rawId is empty", async () => {
    vi.resetModules()
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    const events = new EventTarget()
    const postedToOpener: Array<Record<string, unknown>> = []
    const popupId = "popup-empty-cred-123456"
    const opener = {
      frames: [],
      postMessage: vi.fn((msg: Record<string, unknown>) => {
        postedToOpener.push(msg)
      }),
    }
    const nav = {
      credentials: {
        get: vi.fn().mockResolvedValueOnce({
          rawId: new Uint8Array(0).buffer,
          response: { authenticatorData: authDataWithFlags(0x05) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfGood).buffer } } }),
        }),
        create: vi.fn(),
      },
      userAgent: "Macintosh",
      platform: "MacIntel",
      maxTouchPoints: 0,
    }
    const popupWin: Record<string, unknown> = {
      location: {
        origin: SANDBOX_ORIGIN,
        hostname: "sandbox.avibe.bot",
        href: `${SANDBOX_ORIGIN}/index.html#mode=authorize&id=${popupId}&locale=en&theme=dark`,
        hash: `#mode=authorize&id=${popupId}&locale=en&theme=dark`,
        search: "",
      },
      navigator: nav,
      opener,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      open: vi.fn(),
      close: vi.fn(),
    }
    popupWin.self = popupWin
    popupWin.top = popupWin
    popupWin.parent = popupWin
    vi.stubGlobal("window", popupWin)
    vi.stubGlobal("navigator", nav)
    vi.stubGlobal("BroadcastChannel", undefined)
    const dom = installCardDocument(vi.stubGlobal)
    const mainMod = await import("./main")

    // Popup posts authorization-ready; send an unlock authorization-request from opener
    await vi.waitFor(() => expect(postedToOpener.some((m) => m.type === "authorization-ready")).toBe(true))
    const reqEvent = new Event("message")
    Object.assign(reqEvent, {
      origin: SANDBOX_ORIGIN,
      source: opener,
      data: {
        type: "authorization-request",
        build: BUILD,
        id: popupId,
        request: mainMod.serializeAuthorizationRequest({
          prompt: { title: { text: "Unlock" }, subtitle: { text: "Confirm" }, label: { text: "Continue" } },
          wrapMeta,
          passkey: "unlock",
        }),
      },
    })
    events.dispatchEvent(reqEvent)

    await vi.waitFor(
      () => {
        const btn = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)
        expect(btn).toBeTruthy()
      },
      { timeout: 2_000, interval: 10 },
    )
    dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!.click()

    await vi.waitFor(() => expect(postedToOpener.some((m) => m.type === "authorization-approved")).toBe(true))
    const approved = postedToOpener.find((m) => m.type === "authorization-approved")!
    const result = approved.result as Record<string, unknown>
    expect(result.kind).toBe("unlock")
    expect(Object.prototype.hasOwnProperty.call(result, "credentialId")).toBe(false)
    expect(result.uv).toBe(true)
    expect(result.authFlags).toStrictEqual(verified)
    await vi.waitFor(() => expect(popupWin.close).toHaveBeenCalled(), { timeout: 1_000 })
  })

  it("P3-3b: Standard Upgrade unlock (authorizeStandardUpgrade + verifyStandardUpgradeKey) surfaces all 3 codes cleanly", async () => {
    const f = makeFixture()
    let wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
    wrapMeta = withWrapMetaMetadata(wrapMeta, { rpId: "sandbox.avibe.bot", vaultUserHandle: "std-upgrade-test" })
    wrapMeta = withRootMetadata(wrapMeta, await protectRootMetadata(f.vmk, f.daemonRootMeta, wrapMeta))

    const rt = await bootMainRuntime()

    // 1. authorizeStandardUpgrade (Step 1 locked unlock): wrong credential (2nd factor) -> passkey_wrong_credential;
    //    matching credential + wrong PRF -> passkey_prf_mismatch
    for (const [credRaw, credId, expectedCode] of [
      [f.wrongCredRaw, f.wrongCredId, "passkey_wrong_credential"],
      [f.storedCredRaw, f.storedCredId, "passkey_prf_mismatch"],
    ] as const) {
      const beginRes = await rt.rpc("beginStandardUpgrade", {})
      expect(beginRes.ok).toBe(true)
      const { upgradeSessionId, recipientPublicKeySha256 } = beginRes.result as {
        upgradeSessionId: string
        recipientPublicKeySha256: string
      }
      const ctx: StandardUpgradeContext = {
        v: 1,
        purpose: "vault-standard-upgrade",
        challengeId: `ch_upg_${expectedCode}`,
        nonce: bytesToBase64(Uint8Array.from({ length: 32 }, (_, i) => i + 1)),
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
        rpId: "sandbox.avibe.bot",
        origin: SANDBOX_ORIGIN,
        target: {
          secretId: "sec_upg_1",
          name: "UPG_SECRET",
          fields: ["value"],
        },
        recipientPublicKeySha256,
        factors: [
          { factorId: "fac_other", credentialId: f.wrongCredId },
          { factorId: "fac_stored", credentialId: f.storedCredId },
        ],
      }
      const chB64Url = Buffer.from(standardUpgradeChallenge(ctx)).toString("base64url")
      const clientData = utf8.encode(JSON.stringify({ type: "webauthn.get", origin: SANDBOX_ORIGIN, challenge: chB64Url }))
      const assertion = {
        id: Buffer.from(credRaw).toString("base64url"),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: bytesToBase64(clientData),
          authenticatorData: bytesToBase64(new Uint8Array(authDataWithFlags(0x05))),
          signature: bytesToBase64(new Uint8Array(64).fill(0x2a)),
          userHandle: null,
        },
      }
      const winId = `auth-upg-${expectedCode}-1234`
      const popup = {
        closed: false,
        focus: vi.fn(),
        close: vi.fn(() => {
          popup.closed = true
        }),
        postMessage: vi.fn((msg: Record<string, unknown>) => {
          if (msg.type !== "authorization-request") return
          queueMicrotask(() =>
            rt.dispatch(popup, {
              type: "authorization-approved",
              build: BUILD,
              id: winId,
              result: {
                kind: "standard-upgrade-unlock",
                assertion,
                prfOutput: bytesToBase64(f.prfWrong),
                prfSalt: bytesToBase64(f.prfSalt),
              },
            }),
          )
        }),
      }
      const authPromise = rt.rpc("authorizeStandardUpgrade", { upgradeSessionId, context: ctx, wrapMeta }, winId)
      queueMicrotask(() => rt.dispatch(popup, { type: "authorization-ready", build: BUILD, id: winId }))
      expectFailure(await authPromise, expectedCode, {
        auth_flags: verified, ...(credId === f.storedCredId ? matched : { factor_match: "unmatched" }),
      })
    }

    // 2. verifyStandardUpgradeKey (Step 2 unlock): surfaces all 3 codes cleanly (incl. passkey_uv_missing!)
    const seed = Uint8Array.from({ length: 64 }, (_, i) => (i * 5 + 3) & 0xff)
    const accounts = deriveHdAccounts(seed)
    const hdCtx = { name: "UPG_KEY_VFY", kind: "hd-seed" as const, hd: { kind: "hd-seed" as const, profile: HD_PROFILE, accounts } }
    const stagedEnvelope = packProtectedRecord(
      await sealProtected(encodeHdSeedOnlyPayload(seed), f.vmk, hdCtx),
      wrapMeta,
      hdCtx,
    )
    const digest = computeStagedEnvelopeSha256(stagedEnvelope)
    for (const [credId, uv, expectedCode] of [
      [f.wrongCredId, true, "passkey_wrong_credential"],
      [f.storedCredId, false, "passkey_uv_missing"],
      [f.storedCredId, true, "passkey_prf_mismatch"],
    ] as const) {
      const winId = `auth-vfy-${expectedCode}-1234`
      const popup = {
        closed: false,
        focus: vi.fn(),
        close: vi.fn(() => {
          popup.closed = true
        }),
        postMessage: vi.fn((msg: Record<string, unknown>) => {
          if (msg.type !== "authorization-request") return
          queueMicrotask(() =>
            rt.dispatch(popup, {
              type: "authorization-approved",
              build: BUILD,
              id: winId,
              result: {
                kind: "unlock",
                prfOutput: bytesToBase64(f.prfWrong),
                prfSalt: bytesToBase64(f.prfSalt),
                credentialId: credId,
                uv,
                authFlags: { ...verified, uv },
              },
            }),
          )
        }),
      }
      const vfyPromise = rt.rpc(
        "verifyStandardUpgradeKey",
        {
          context: {
            v: 1,
            purpose: "vault-standard-upgrade-key-verify",
            verifyChallengeId: `vfy_${expectedCode}`,
            secretId: "sec_vfy_1",
            name: "UPG_KEY_VFY",
            mode: "hd-seed",
            proofNonce: "77".repeat(32),
            stagedEnvelopeSha256: digest,
            expiresAt: new Date(Date.now() + 120_000).toISOString(),
            rpId: "sandbox.avibe.bot",
            origin: SANDBOX_ORIGIN,
            slots: expectedVerifySlotsForMode("hd-seed", 1),
            expectedAccounts: accounts,
            enabledAccountCount: 1,
          },
          stagedEnvelope,
        },
        winId,
      )
      queueMicrotask(() => rt.dispatch(popup, { type: "authorization-ready", build: BUILD, id: winId }))
      expectFailure(await vfyPromise, expectedCode, {
        auth_flags: { ...verified, uv }, ...(credId === f.storedCredId ? matched : { factor_match: "unmatched" }),
      })
    }
  }, 15_000)

  it("P3-3c: seed-wallet creation (protectedHdCeremony) surfaces all 3 codes cleanly", async () => {
    const f = makeFixture()
    const wrapMeta = await buildWrapMeta(f.vmk, [
      { kind: "passkey", prfOutput: f.prfGood, prfSalt: f.prfSalt, credentialId: f.storedCredId },
    ])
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
      name: "HD_WRONG_CRED",
      mode: "import" as const,
      wrapMeta,
      deadlineAt: Date.now() + HD_OPERATION_MS,
    }
    vi.stubGlobal("window", { location: { hostname: "sandbox.avibe.bot", origin: SANDBOX_ORIGIN } })

    for (const [rawId, flags, expectedCode] of [
      [f.wrongCredRaw, 0x05, "passkey_wrong_credential"],
      [f.storedCredRaw, 0x01, "passkey_uv_missing"],
      [f.storedCredRaw, 0x05, "passkey_prf_mismatch"],
    ] as const) {
      vi.stubGlobal("navigator", {
        credentials: {
          get: vi.fn().mockResolvedValueOnce({
            rawId: rawId.buffer,
            response: { authenticatorData: authDataWithFlags(flags) },
            getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(f.prfWrong).buffer } } }),
          }),
        },
      })
      await expect(
        runHdPopupCeremony(hdReq, new AbortController().signal, async (_req, _sig, finalize) => finalize(makeConfirmed())),
      ).rejects.toMatchObject({ code: expectedCode, diagnostics: {
        auth_flags: flags === 0x05 ? verified : unverified,
        ...(rawId === f.storedCredRaw ? matched : { factor_match: "unmatched" }),
      } })
    }
  })
})
