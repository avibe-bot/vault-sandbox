import { createHash } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  signedOperationContextMessage,
  stableJson,
} from "./operationContext"
import { base58Encode } from "./solana/base58"
import {
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  cancelPasskeyRotateSession,
  computeRewrappedRecordsDigest,
  passkeyRotateAuthorizeChallengeBytes,
  passkeyRotateVerifyChallengeBytes,
  rootWrapMetaSha256,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import { BUILD, CHANNEL, RpcError, VERSION } from "./rpc"
import { revealEnvelopeHash } from "./revealRequest"
import { STANDARD_REVEAL_PURPOSE, standardRevealChallenge, type StandardRevealContext } from "./standardReveal"
import {
  STANDARD_UPGRADE_PURPOSE,
  standardUpgradeChallenge,
  type StandardUpgradeContext,
} from "./standardUpgrade"
import {
  STANDARD_UPGRADE_KEY_PURPOSE,
  standardUpgradeKeyChallenge,
  type StandardUpgradeKeyContext,
} from "./standardUpgradeKey"
import { installCardDocument } from "./testDom"
import * as vault from "./vaultCrypto"
import { resetVaultSessionForTests } from "./vaultLifecycle"
import type { SerializedCredential } from "./webauthn"

const SANDBOX_ORIGIN = "https://sandbox.avibe.bot"
const PARENT_ORIGIN = "https://app.avibe.bot"
const utf8 = new TextEncoder()
const b64 = vault.bytesToBase64
const url = (s: string) => Buffer.from(s, "base64").toString("base64url")
const sha = (data: string | Uint8Array) => createHash("sha256").update(data).digest()
const bytes = (n: number, length = 32) => new Uint8Array(length).fill(n)

type RpcReply = {
  id: string
  ok: boolean
  result?: Record<string, unknown>
  error?: { code: string; message?: string; retryable?: boolean; diagnostics?: unknown }
}

function authDataWithFlags(flags: number): ArrayBuffer {
  const buf = new Uint8Array(37)
  buf.set(sha("sandbox.avibe.bot"), 0)
  buf[32] = flags
  return buf.buffer
}

function buildCborAttestationObject(aaguidHex: string, credRaw: Uint8Array, flags = 0x5d): Uint8Array {
  const authData = new Uint8Array(37 + 16 + 2 + credRaw.length)
  authData.set(sha("sandbox.avibe.bot"), 0)
  authData[32] = flags
  authData.set(hexToBytes(aaguidHex.replace(/-/g, "")), 37)
  authData[53] = (credRaw.length >>> 8) & 0xff
  authData[54] = credRaw.length & 0xff
  authData.set(credRaw, 55)
  const encT = (s: string) => Uint8Array.from([0x60 | s.length, ...utf8.encode(s)])
  const encB = (b: Uint8Array) =>
    b.length < 24 ? Uint8Array.from([0x40 | b.length, ...b]) : Uint8Array.from([0x58, b.length, ...b])
  const parts = [Uint8Array.from([0xa3]), encT("fmt"), encT("none"), encT("attStmt"), Uint8Array.from([0xa0]), encT("authData"), encB(authData)]
  const out = new Uint8Array(parts.reduce((acc, p) => acc + p.length, 0))
  let off = 0
  for (const p of parts) { out.set(p, off); off += p.length }
  return out
}

async function bootSandboxContext() {
  vi.resetModules()
  const events = new EventTarget()
  const replies = new Map<string, (reply: RpcReply) => void>()
  const parent = {
    postMessage: (msg: Record<string, unknown>) => {
      if (typeof msg.id === "string") replies.get(msg.id)?.(msg as unknown as RpcReply)
    },
  }
  let getImpl: (opts: CredentialRequestOptions) => Promise<unknown> = async () => null
  const getCalls: CredentialRequestOptions[] = []
  const get = vi.fn((opts: CredentialRequestOptions) => {
    getCalls.push(opts)
    return getImpl(opts)
  })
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
  const openedPopups: Array<{
    id: string
    closed: boolean
    requests: Array<Record<string, unknown>>
    messages: Array<Record<string, unknown>>
    postMessage: (msg: Record<string, unknown>) => void
    close: ReturnType<typeof vi.fn>
    focus: ReturnType<typeof vi.fn>
  }> = []
  let onPopupRequest: (popup: (typeof openedPopups)[number], req: Record<string, unknown>) => void = () => {}
  let onPopupMessage: (popup: (typeof openedPopups)[number], msg: Record<string, unknown>) => void = () => {}

  const dispatch = (source: unknown, data: unknown, evOrigin = SANDBOX_ORIGIN) => {
    const ev = new Event("message")
    Object.assign(ev, { origin: evOrigin, source, data })
    events.dispatchEvent(ev)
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
    open: vi.fn((href: string) => {
      const id = new URLSearchParams(href.split("#")[1] ?? "").get("id") ?? "popup"
      const popup = {
        id,
        closed: false,
        requests: [] as Array<Record<string, unknown>>,
        messages: [] as Array<Record<string, unknown>>,
        close: vi.fn(() => { popup.closed = true }),
        focus: vi.fn(),
        postMessage(msg: Record<string, unknown>) {
          popup.messages.push(msg)
          if (msg.type === "authorization-request" && msg.request && typeof msg.request === "object") {
            const req = msg.request as Record<string, unknown>
            popup.requests.push(req)
            onPopupRequest(popup, req)
          } else {
            onPopupMessage(popup, msg)
          }
        },
      }
      openedPopups.push(popup)
      queueMicrotask(() => dispatch(popup, { build: BUILD, type: "authorization-ready", id }))
      return popup
    }),
    close: vi.fn(),
  })
  vi.stubGlobal("navigator", nav)
  vi.stubGlobal("BroadcastChannel", undefined)
  const store = new Map<string, string>()
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)) },
    removeItem: (k: string) => { store.delete(k) },
    clear: () => { store.clear() },
  })
  const dom = installCardDocument(vi.stubGlobal)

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
    nonce: "two-passkeys-rpc-nonce-123456",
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
    dom,
    getCalls,
    openedPopups,
    setGetHandler: (fn: (opts: CredentialRequestOptions) => Promise<unknown>) => { getImpl = fn },
    setPopupHandler: (fn: typeof onPopupRequest) => { onPopupRequest = fn },
    setPopupMessageHandler: (fn: typeof onPopupMessage) => { onPopupMessage = fn },
    preopenWindow: (id: string) => {
      let timer: ReturnType<typeof setInterval> | null = null
      const popup = {
        id,
        closed: false,
        requests: [] as Array<Record<string, unknown>>,
        messages: [] as Array<Record<string, unknown>>,
        close: vi.fn(() => {
          popup.closed = true
          if (timer) { clearInterval(timer); timer = null }
        }),
        focus: vi.fn(),
        postMessage(msg: Record<string, unknown>) {
          popup.messages.push(msg)
          if (msg.type === "authorization-dismiss") {
            if (timer) { clearInterval(timer); timer = null }
            return
          }
          if (msg.type === "authorization-request" && msg.request && typeof msg.request === "object") {
            if (timer) { clearInterval(timer); timer = null }
            const req = msg.request as Record<string, unknown>
            popup.requests.push(req)
            onPopupRequest(popup, req)
            if (req.keepOpen === true) {
              // Kept-open Tap 1 popup stays ready for Tap 2 follow-up.
              timer = setInterval(() => {
                if (!popup.closed) dispatch(popup, { build: BUILD, type: "authorization-ready", id })
              }, 10)
            }
          } else {
            onPopupMessage(popup, msg)
          }
        },
      }
      openedPopups.push(popup)
      timer = setInterval(() => {
        if (!popup.closed) dispatch(popup, { build: BUILD, type: "authorization-ready", id })
      }, 10)
      return popup
    },
  }
}

afterEach(() => {
  cancelPasskeyRotateSession()
  resetVaultSessionForTests()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("2-copy multi-context unlock, failover, add/revoke RPC, and Standard UV probe_fp RPC", () => {
  it("returns retryable authorization_cancelled on the first in-slot unlock cancellation", async () => {
    const credentialId = b64(bytes(0xa1, 16))
    const wrapMeta = await vault.buildWrapMeta(vault.newVmk(), [
      { kind: "passkey", prfOutput: bytes(0x61), prfSalt: bytes(0x41), credentialId },
    ])
    const rt = await bootSandboxContext()
    vi.spyOn(await import("./operationUi"), "confirmOperationInActiveSlot").mockRejectedValueOnce(new Error("operation-cancelled"))
    const reply = rt.rpc("unlock", { wrapMeta, uiContext: { keys: [{ credentialId, providerId: "apple_passwords" }] } })
    expect(await reply).toMatchObject({
      ok: false,
      error: { code: "authorization_cancelled", message: "operation-cancelled", retryable: true },
    })
    expect(rt.getCalls).toHaveLength(0)
  })

  it("opens the same 2-copy root from two independent browser/device contexts (Key 1 in Context A, Key 2 in Context B) and supports PRF-drift failover via preferredCredentialId", async () => {
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x41, 32)
    const prfKey1 = bytes(0x61, 32)
    const prfKey2 = bytes(0x72, 32)
    const cred1Raw = bytes(0xa1, 16)
    const cred2Raw = bytes(0xb2, 16)
    const cred1Id = b64(cred1Raw)
    const cred2Id = b64(cred2Raw)

    const wrapMeta = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prfKey1, prfSalt: sharedSalt, credentialId: cred1Id },
        { kind: "passkey", prfOutput: prfKey2, prfSalt: sharedSalt, credentialId: cred2Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: b64(bytes(0x11, 32)) },
    )

    // --- Browser / Device Context A (Key 1: e.g. Mac Apple Passwords) ---
    const ctxA = await bootSandboxContext()
    ctxA.setGetHandler(async (opts) => {
      // Both credentials offered with single shared eval.first
      const pk = opts.publicKey!
      expect(pk.allowCredentials).toHaveLength(2)
      expect(new Uint8Array((pk.extensions as { prf: { eval: { first: ArrayBuffer } } }).prf.eval.first)).toEqual(sharedSalt)
      return {
        rawId: cred1Raw.buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfKey1).buffer } } }),
      }
    })
    const unlockA = ctxA.rpc("unlock", { wrapMeta })
    await ctxA.clickContinue()
    const resA = await unlockA
    expect(resA).toMatchObject({
      ok: true,
      result: { state: "unlocked", copyIndex: 0, credentialId: cred1Id, otherCopyCorrupt: false },
    })

    // Seal a secret in Context A
    const sealA = await ctxA.rpc("seal", {
      kind: "static",
      inputMode: "parent-value",
      name: "MULTI_CTX_SECRET",
      value: "shared-across-both-keys",
      wrapMeta,
    })
    expect(sealA.ok).toBe(true)
    const sealedEnvelope = (sealA.result as { envelope: vault.ProtectedRecordEnvelope }).envelope

    // --- Browser / Device Context B (Fresh cold runtime on Device 2: e.g. Chrome + 1Password) ---
    const ctxB = await bootSandboxContext()

    // First simulate PRF drift on Key 1 -> must surface passkey_prf_mismatch (copy_index: 0), NOT passkey_wrong_credential!
    ctxB.setGetHandler(async () => ({
      rawId: cred1Raw.buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: bytes(0xee, 32).buffer } } }),
    }))
    const driftAttempt = ctxB.rpc("unlock", { wrapMeta })
    await ctxB.clickContinue()
    const driftRes = await driftAttempt
    expect(driftRes.ok).toBe(false)
    expect(driftRes.error).toMatchObject({
      code: "passkey_prf_mismatch",
      diagnostics: { factor_match: "matched", copy_index: 0 },
    })

    // On-the-spot failover to Key 2 using preferredCredentialId -> allowCredentials narrows strictly to [cred2]!
    ctxB.setGetHandler(async (opts) => {
      const pk = opts.publicKey!
      expect(pk.allowCredentials).toHaveLength(1)
      expect(b64(new Uint8Array(pk.allowCredentials![0].id as ArrayBuffer))).toBe(cred2Id)
      return {
        rawId: cred2Raw.buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        // Also exercise plain JS Array PRF result (1Password Chrome extension format!)
        getClientExtensionResults: () => ({ prf: { results: { first: Array.from(prfKey2) } } }),
      }
    })
    const unlockB = ctxB.rpc("unlock", { wrapMeta, preferredCredentialId: cred2Id })
    await ctxB.clickContinue()
    const resB = await unlockB
    expect(resB).toMatchObject({
      ok: true,
      result: { state: "unlocked", copyIndex: 1, credentialId: cred2Id, otherCopyCorrupt: false },
    })

    // Confirm Context B unlocked the exact same VMK by decrypting Context A's sealed envelope
    const unpacked = vault.unpackProtectedRecord(sealedEnvelope)
    const opened = await vault.openProtected(unpacked.sealed, vmk, { name: "MULTI_CTX_SECRET", kind: "static" })
    expect(new TextDecoder().decode(opened)).toBe("shared-across-both-keys")
  })

  it("runs mode=add (1->2, protectedCount=0) end-to-end through RpcServer", async () => {
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x42, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const cred0Raw = bytes(0xa1, 16)
    const cred1Raw = bytes(0xb2, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const handle1 = b64(bytes(0x11, 32))
    const handle2 = b64(bytes(0x22, 32))
    const daemonPriv = bytes(0x31, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk1", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const signCtx = (c: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext) => {
      const { daemonSignature: _s, ...u } = c
      c.daemonSignature = {
        alg: "ed25519",
        keyId: "dk1",
        value: b64(ed25519.sign(utf8.encode("avibe:vault:passkey-rotate-context:v1\n" + stableJson(u)), daemonPriv)),
      }
    }
    const makeAssertion = (challenge: Uint8Array, credId: string, userHandle: string | null): SerializedCredential => {
      const auth = new Uint8Array(37)
      auth.set(sha("sandbox.avibe.bot"), 0)
      auth[32] = 0x05
      return {
        id: url(credId),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.get", origin: SANDBOX_ORIGIN, challenge: Buffer.from(challenge).toString("base64url") }))),
          authenticatorData: b64(auth),
          signature: b64(bytes(0x55, 64)),
          userHandle,
        },
      }
    }

    let wrap1 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id }]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    wrap1 = vault.withRootMetadata(wrap1, await vault.protectRootMetadata(vmk, daemonMeta, wrap1))

    const rt1 = await bootSandboxContext()
    const rotationId = "rpc_add_rotation_id_123456"
    const serverNonce = "rpc_add_server_nonce_123456"
    const authCtxAdd: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rpc_add_1",
      nonce: b64(bytes(0x01, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(wrap1),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    signCtx(authCtxAdd)

    rt1.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt1.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        expect(req.prfSalt).toBe(b64(sharedSalt))
        const attObj = buildCborAttestationObject("bada5566-a7aa-401f-bd96-45619a55120d", cred1Raw) // 1Password
        rt1.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-created",
            credentialId: cred1Id,
            registration: {
              challenge_id: "reg_chg_1",
              credential: {
                id: url(cred1Id),
                rawId: cred1Id,
                type: "public-key",
                response: {
                  clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: SANDBOX_ORIGIN, challenge: "AQID" }))),
                  attestationObject: b64(attObj),
                  transports: ["internal", "hybrid"],
                },
              },
            },
            prfOutput: b64(prf1),
            prfSalt: req.prfSalt as string,
          },
        })
      }
    })

    const authWin1 = "preopen_add_tap1_123456"
    const authPromise = rt1.rpc(
      "authorizePasskeyRotate",
      {
        context: authCtxAdd,
        wrapMeta: wrap1,
        existingProviderId: "apple_passwords",
      },
      authWin1,
    )
    rt1.preopenWindow(authWin1)
    expect((await authPromise).ok).toBe(true)

    const createReply = await rt1.rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: handle2,
      authzRegistrationOptions: {
        challenge_id: "reg_chg_1",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQIDBA==",
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
    })
    expect(createReply.ok).toBe(true)
    expect(createReply.result).toMatchObject({
      rotationId,
      providerId: "1password",
      independence: "verified",
      aaguid: "bada5566-a7aa-401f-bd96-45619a55120d",
    })
    const wrap2 = createReply.result!.newWrapMeta as string
    const tag1 = createReply.result!.tag1 as string

    // Tap 3 verify in cold sandbox with sampleRecord: null
    const rtCold = await bootSandboxContext()
    const verifyCtxAdd: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "chg_rpc_add_3",
      nonce: b64(bytes(0x02, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(wrap1),
      newRootSha256: rootWrapMetaSha256(wrap2),
      serverNonce,
      factor: { factorId: "f1", credentialId: cred1Id },
    }
    signCtx(verifyCtxAdd)
    rtCold.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-verify") {
        const ch = passkeyRotateVerifyChallengeBytes(req.context as PasskeyRotateVerifyContext)
        rtCold.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred1Id, handle2),
            prfOutput: b64(prf1),
            prfSalt: b64(sharedSalt),
          },
        })
      }
    })
    const verWin = "preopen_add_tap3_123456"
    const verifyPromise = rtCold.rpc(
      "verifyReplacementPasskey",
      {
        context: verifyCtxAdd,
        stagedNewWrapMeta: wrap2,
        sampleRecord: null,
      },
      verWin,
    )
    rtCold.preopenWindow(verWin)
    const verifyReply = await verifyPromise
    expect(verifyReply).toMatchObject({ ok: true, result: { tag2: tag1 } })
  })

  it("runs halfway revokePasskeyRotate (2->1, zero extra tap) and authorizeStandardReveal with prfProbe through RpcServer", async () => {
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x42, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const cred0Id = b64(bytes(0xa1, 16))
    const cred1Id = b64(bytes(0xb2, 16))
    const handle1 = b64(bytes(0x11, 32))
    const daemonPriv = bytes(0x31, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk1", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const signCtx = (c: PasskeyRotateAuthorizeContext) => {
      const { daemonSignature: _s, ...u } = c
      c.daemonSignature = {
        alg: "ed25519",
        keyId: "dk1",
        value: b64(ed25519.sign(utf8.encode("avibe:vault:passkey-rotate-context:v1\n" + stableJson(u)), daemonPriv)),
      }
    }
    const makeAssertion = (challenge: Uint8Array, credId: string, userHandle: string | null): SerializedCredential => {
      const auth = new Uint8Array(37)
      auth.set(sha("sandbox.avibe.bot"), 0)
      auth[32] = 0x05
      return {
        id: url(credId),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.get", origin: SANDBOX_ORIGIN, challenge: Buffer.from(challenge).toString("base64url") }))),
          authenticatorData: b64(auth),
          signature: b64(bytes(0x55, 64)),
          userHandle,
        },
      }
    }

    let wrap2 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    wrap2 = vault.withRootMetadata(wrap2, await vault.protectRootMetadata(vmk, daemonMeta, wrap2))

    const rtRevoke = await bootSandboxContext()
    const sealed = await vault.sealProtected(utf8.encode("revoke-rpc-secret"), vmk, { name: "KEY_A", kind: "static" })
    const sampleEnv = { name: "KEY_A", record_key: "sec_a:", ...vault.packProtectedRecord(sealed, wrap2, { name: "KEY_A", kind: "static" }) }
    const revRotId = "rpc_revoke_rotation_id_12345"
    const authCtxRev: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId: revRotId,
      challengeId: "chg_rpc_rev_1",
      nonce: b64(bytes(0x03, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(wrap2),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    signCtx(authCtxRev)
    rtRevoke.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rtRevoke.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "standard-reveal") {
        expect(req.prfProbe).toBeDefined()
        const ch = standardRevealChallenge(req.context as StandardRevealContext)
        rtRevoke.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "assertion",
            assertion: makeAssertion(ch, cred0Id, null),
            prfProbe: { status: "matched", credentialId: cred0Id },
          },
        })
      }
    })
    const revWin = "preopen_rev_tap1_123456"
    const revAuthPromise = rtRevoke.rpc("authorizePasskeyRotate", { context: authCtxRev, wrapMeta: wrap2 }, revWin)
    rtRevoke.preopenWindow(revWin)
    expect((await revAuthPromise).ok).toBe(true)

    const revokeReply = await rtRevoke.rpc("revokePasskeyRotate", {
      rotationId: revRotId,
      records: [{
        record_key: "sec_a:",
        name: "KEY_A",
        field: null,
        dek_nonce: sealed.dek_nonce,
        wrapped_dek: sealed.wrapped_dek,
        record_meta: { kind: "static" },
      }],
      sampleRecord: sampleEnv,
    })
    expect(revokeReply.ok).toBe(true)
    expect(Object.keys(revokeReply.result!).sort()).toEqual([
      "new_wrap_meta",
      "rewrapped_digest",
      "rewrapped_records",
      "rollback_clear_commitment",
      "rollback_root_meta",
      "rotation_id",
    ])
    expect(revokeReply.result!.rewrapped_digest).toBe(
      computeRewrappedRecordsDigest(revokeReply.result!.rewrapped_records as never),
    )
    expect(revokeReply.result!.rollback_clear_commitment).toMatch(/^[0-9a-f]{64}$/)
    expect(revokeReply.result!.rollback_root_meta).toMatchObject({ v: 1 })

    // Standard reveal with prfProbe through the same runtime
    const probeSalt = bytes(0x2d, 32)
    const evalProbe = vault.computePasskeyProbeSalt(probeSalt, sharedSalt)
    const expectedFp = vault.computePasskeyProbeFingerprint(cred0Id, evalProbe, bytes(0x88, 32))
    const revealCtx: StandardRevealContext = {
      v: 1,
      purpose: STANDARD_REVEAL_PURPOSE,
      challengeId: "chg_sr_probe_1",
      nonce: b64(bytes(0x04, 32)),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      target: { secretId: "sec_std", name: "STD_SECRET", fields: ["value"] },
      recipientPublicKeySha256: "c".repeat(64),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    const probeWin = "preopen_probe_sr_123456"
    const probePromise = rtRevoke.rpc(
      "authorizeStandardReveal",
      {
        context: revealCtx,
        prfProbe: {
          probeSalt: b64(probeSalt),
          vmkPrfSalt: b64(sharedSalt),
          expectedByCredential: { [cred0Id]: expectedFp },
        },
      },
      probeWin,
    )
    rtRevoke.preopenWindow(probeWin)
    const probeReply = await probePromise
    expect(probeReply).toMatchObject({
      ok: true,
      result: {
        challengeId: "chg_sr_probe_1",
        prfProbe: { status: "matched", credentialId: cred0Id },
      },
    })

    // Unlocking the revoked new_wrap_meta through a fresh RpcServer returns rootUnlockProof matching rollback_clear_commitment
    const newWrapMetaAfterRevoke = revokeReply.result!.new_wrap_meta as string
    const rtUnlockAfterRevoke = await bootSandboxContext()
    rtUnlockAfterRevoke.setGetHandler(async () => ({
      rawId: vault.base64ToBytes(cred0Id).buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prf0).buffer } } }),
    }))
    const unlockAfterRevokePromise = rtUnlockAfterRevoke.rpc("unlock", { wrapMeta: newWrapMetaAfterRevoke })
    await rtUnlockAfterRevoke.clickContinue()
    const unlockAfterRevoke = await unlockAfterRevokePromise
    expect(unlockAfterRevoke.ok).toBe(true)
    const unlockProof = unlockAfterRevoke.result!.rootUnlockProof as string
    expect(unlockAfterRevoke.result!.rootSha256).toBe(rootWrapMetaSha256(newWrapMetaAfterRevoke))
    expect(unlockProof).toMatch(/^[0-9a-f]{64}$/)
    expect(unlockProof).not.toBe(revokeReply.result!.rollback_clear_commitment)
    expect(createHash("sha256").update(Buffer.from(unlockProof, "hex")).digest("hex")).toBe(
      revokeReply.result!.rollback_clear_commitment,
    )
  })

  it("runs 2-key VMK-renewing replace (2->2) and Apple-beside-Apple refusal end-to-end through RpcServer", async () => {
    const oldVmk = vault.newVmk()
    const sharedSalt = bytes(0x49, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const prf2 = bytes(0x83, 32)
    const cred0Raw = bytes(0xa1, 16)
    const cred1Raw = bytes(0xb2, 16)
    const cred2Raw = bytes(0xc3, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const cred2Id = b64(cred2Raw)
    const handle1 = b64(bytes(0x11, 32))
    const handle3 = b64(bytes(0x33, 32))
    const daemonPriv = bytes(0x39, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk2", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const signCtx = (c: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext) => {
      const { daemonSignature: _s, ...u } = c
      c.daemonSignature = {
        alg: "ed25519",
        keyId: "dk2",
        value: b64(ed25519.sign(utf8.encode("avibe:vault:passkey-rotate-context:v1\n" + stableJson(u)), daemonPriv)),
      }
    }
    const makeAssertion = (challenge: Uint8Array, credId: string, userHandle: string | null): SerializedCredential => {
      const auth = new Uint8Array(37)
      auth.set(sha("sandbox.avibe.bot"), 0)
      auth[32] = 0x05
      return {
        id: url(credId),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.get", origin: SANDBOX_ORIGIN, challenge: Buffer.from(challenge).toString("base64url") }))),
          authenticatorData: b64(auth),
          signature: b64(bytes(0x55, 64)),
          userHandle,
        },
      }
    }

    let wrap2 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(oldVmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    wrap2 = vault.withRootMetadata(wrap2, await vault.protectRootMetadata(oldVmk, daemonMeta, wrap2))

    const recCtx: vault.ProtectedRecordContext = { name: "API_SECRET", kind: "static" }
    const sealed = await vault.sealProtected(utf8.encode("rpc-replace-2to2-value"), oldVmk, recCtx)
    const records = [{
      record_key: "sec_1:",
      name: "API_SECRET",
      field: null,
      dek_nonce: sealed.dek_nonce,
      wrapped_dek: sealed.wrapped_dek,
      record_meta: { kind: "static" as const },
    }]

    const rt = await bootSandboxContext()
    let nextAaguid = "dd4ec289-e01d-41c9-bb89-70fa845d4bf2" // iCloud Keychain Managed -> triggers Apple-beside-Apple first!
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        expect(req.prfSalt).toBe(b64(sharedSalt))
        const attObj = buildCborAttestationObject(nextAaguid, cred2Raw)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-created",
            credentialId: cred2Id,
            registration: {
              challenge_id: "reg_rep_1",
              credential: {
                id: url(cred2Id),
                rawId: cred2Id,
                type: "public-key",
                response: {
                  clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: SANDBOX_ORIGIN, challenge: "AQID" }))),
                  attestationObject: b64(attObj),
                  transports: ["internal", "hybrid"],
                },
              },
            },
            prfOutput: b64(prf2),
            prfSalt: req.prfSalt as string,
          },
        })
      }
    })

    const rotationId = "rpc_replace2_rotation_id_123"
    const serverNonce = "rpc_replace2_server_nonce_12"
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId,
      challengeId: "chg_rep2_rpc_1",
      nonce: b64(bytes(0x05, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(wrap2),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    signCtx(authCtx)

    // 1. Apple-beside-Apple refusal over RPC -> passkey_same_store_apple
    const winA = "preopen_rep2_apple_12345"
    const authA = rt.rpc("authorizePasskeyRotate", { context: authCtx, wrapMeta: wrap2, existingProviderId: "apple_passwords" }, winA)
    rt.preopenWindow(winA)
    expect((await authA).ok).toBe(true)

    const createApple = await rt.rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: {
        challenge_id: "reg_rep_1",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle3, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQIDBA==",
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
      records,
      existingProviderId: "apple_passwords",
    })
    expect(createApple.ok).toBe(false)
    expect(createApple.error?.code).toBe("passkey_same_store_apple")

    // 2. Retry with Bitwarden beside Apple Passwords -> succeeds with VMK renewal + rewrappedRecords!
    nextAaguid = "d548826e-79b4-db40-a3d8-11116f7e8349" // Bitwarden
    const winB = "preopen_rep2_bw_12345678"
    const authB = rt.rpc("authorizePasskeyRotate", { context: authCtx, wrapMeta: wrap2, existingProviderId: "apple_passwords" }, winB)
    rt.preopenWindow(winB)
    expect((await authB).ok).toBe(true)

    const createOk = await rt.rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: {
        challenge_id: "reg_rep_1",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle3, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQIDBA==",
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
      records,
      existingProviderId: "apple_passwords",
    })
    expect(createOk.ok).toBe(true)
    expect(createOk.result).toMatchObject({
      rotationId,
      providerId: "bitwarden",
      independence: "verified",
    })
    const newWrapMeta = createOk.result!.newWrapMeta as string
    const rewrapped = createOk.result!.rewrappedRecords as Array<{ dek_nonce: string; wrapped_dek: string }>
    const rewrappedDigest = createOk.result!.rewrappedDigest as string
    const tag1 = createOk.result!.tag1 as string

    // Tap 3 in cold sandbox with staged VMK_new-wrapped sampleRecord
    const rtCold = await bootSandboxContext()
    const stagedSample = {
      name: "API_SECRET",
      ...vault.packProtectedRecord(
        { ciphertext: sealed.ciphertext, nonce: sealed.nonce, dek_nonce: rewrapped[0].dek_nonce, wrapped_dek: rewrapped[0].wrapped_dek },
        newWrapMeta,
        recCtx,
      ),
    }
    const verifyCtx: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "replace",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId,
      challengeId: "chg_rep2_rpc_3",
      nonce: b64(bytes(0x06, 32)),
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 1,
      oldRootSha256: rootWrapMetaSha256(wrap2),
      newRootSha256: rootWrapMetaSha256(newWrapMeta),
      rewrappedDigest,
      serverNonce,
      factor: { factorId: "f2", credentialId: cred2Id },
    }
    signCtx(verifyCtx)
    rtCold.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-verify") {
        const ch = passkeyRotateVerifyChallengeBytes(req.context as PasskeyRotateVerifyContext)
        rtCold.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred2Id, handle3),
            prfOutput: b64(prf2),
            prfSalt: b64(sharedSalt),
          },
        })
      }
    })
    const winVer = "preopen_rep2_ver_123456"
    const verPromise = rtCold.rpc("verifyReplacementPasskey", {
      context: verifyCtx,
      stagedNewWrapMeta: newWrapMeta,
      sampleRecord: stagedSample,
    }, winVer)
    rtCold.preopenWindow(winVer)
    expect(await verPromise).toMatchObject({ ok: true, result: { tag2: tag1 } })
  })

  it("unlocks resiliently through RPC across all 5 sibling corruption modes with otherCopyCorrupt=true, and handles 1-of-2 vs 0-of-2 authorized factors on both standardUpgrade and standardUpgradeKey", async () => {
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x4a, 32)
    const otherSalt = bytes(0x5b, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const cred0Raw = bytes(0xa1, 16)
    const cred1Raw = bytes(0xb2, 16)
    const cred2Raw = bytes(0xc3, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const cred2Id = b64(cred2Raw)

    const valid2 = JSON.parse(
      vault.withWrapMetaMetadata(
        await vault.buildWrapMeta(vmk, [
          { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
          { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
        ]),
        { rpId: "sandbox.avibe.bot", vaultUserHandle: b64(bytes(0x11, 32)) },
      ),
    )

    // 1. All 5 corruption modes on sibling copy[1] -> unlock RPC succeeds with copy 0 + otherCopyCorrupt=true
    const rtUnlock = await bootSandboxContext()
    rtUnlock.setGetHandler(async () => ({
      rawId: cred0Raw.buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prf0).buffer } } }),
    }))
    const corruptCopies: Array<Record<string, unknown>> = [
      { ...valid2.copies[1], nonce: b64(bytes(0x01, 4)) }, // short nonce
      (({ nonce: _n, ...rest }) => rest)(valid2.copies[1]), // missing nonce
      { ...valid2.copies[1], prf_salt: b64(otherSalt) }, // mismatched prf_salt
      { ...valid2.copies[1], nonce: valid2.copies[0].nonce }, // duplicate nonce
      { ...valid2.copies[1], credential_id: "" }, // empty credential_id
    ]
    for (const badCopy1 of corruptCopies) {
      const corruptWrapMeta = JSON.stringify({ ...valid2, copies: [valid2.copies[0], badCopy1] })
      const p = rtUnlock.rpc("unlock", { wrapMeta: corruptWrapMeta })
      await rtUnlock.clickContinue()
      expect(await p).toMatchObject({
        ok: true,
        result: { state: "unlocked", copyIndex: 0, credentialId: cred0Id, otherCopyCorrupt: true },
      })
      expect((await rtUnlock.rpc("lock", {})).ok).toBe(true)
    }

    // 2. Standard upgrade (both authorizeStandardUpgrade & authorizeStandardUpgradeKey) with 2-copy root:
    //    - 1-of-2 factors authorized -> succeeds using ONLY that authorized factor
    //    - 0-of-2 factors authorized -> refuses with upgrade_factor_mismatch
    //    - 2-of-2 factors authorized -> succeeds passing both credentialIds
    const wrap2 = JSON.stringify(valid2)
    const makeAssertion = (challenge: Uint8Array, credId: string): SerializedCredential => {
      const auth = new Uint8Array(37)
      auth.set(sha("sandbox.avibe.bot"), 0)
      auth[32] = 0x05
      return {
        id: url(credId),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: b64(
            utf8.encode(
              JSON.stringify({
                type: "webauthn.get",
                origin: SANDBOX_ORIGIN,
                challenge: Buffer.from(challenge).toString("base64url"),
              }),
            ),
          ),
          authenticatorData: b64(auth),
          signature: b64(bytes(0x55, 64)),
          userHandle: null,
        },
      }
    }

    const rtUpgrade = await bootSandboxContext()
    type SeenPrfUnlock = { credentialId: string; credentialIds?: string[]; prfSalt: string }
    const seenPrfUnlockBox: { current: SeenPrfUnlock | undefined } = { current: undefined }
    const getSeenPrfUnlock = (): SeenPrfUnlock | undefined => seenPrfUnlockBox.current
    rtUpgrade.setPopupHandler((popup, req) => {
      if (req.kind === "standard-upgrade" || req.kind === "standard-upgrade-key") {
        seenPrfUnlockBox.current = req.prfUnlock as SeenPrfUnlock | undefined
        const ch =
          req.kind === "standard-upgrade"
            ? standardUpgradeChallenge(req.context as StandardUpgradeContext)
            : standardUpgradeKeyChallenge(req.context as StandardUpgradeKeyContext)
        const credId = seenPrfUnlockBox.current!.credentialId
        const prf = credId === cred1Id ? prf1 : prf0
        rtUpgrade.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "standard-upgrade-unlock",
            assertion: makeAssertion(ch, credId),
            prfOutput: b64(prf),
            prfSalt: b64(sharedSalt),
          },
        })
      }
    })

    // 2a. authorizeStandardUpgrade: 1-of-2 present (only cred1), 0-of-2 present (only cred2), 2-of-2 present,
    //     plus corrupt duplicate-credential_id sibling deduplicated cleanly!
    const dupCredWrap2 = JSON.stringify({
      ...valid2,
      copies: [valid2.copies[0], { ...valid2.copies[1], credential_id: cred0Id }],
    })
    for (const [label, rootMeta, factors, expectOk, expectedCredId, expectedIds] of [
      ["1-of-2", wrap2, [{ factorId: "f1", credentialId: cred1Id }], true, cred1Id, undefined],
      ["0-of-2", wrap2, [{ factorId: "f2", credentialId: cred2Id }], false, undefined, undefined],
      ["2-of-2", wrap2, [{ factorId: "f0", credentialId: cred0Id }, { factorId: "f1", credentialId: cred1Id }], true, cred0Id, [cred0Id, cred1Id]],
      ["dup-cred", dupCredWrap2, [{ factorId: "f0", credentialId: cred0Id }], true, cred0Id, undefined],
    ] as const) {
      expect((await rtUpgrade.rpc("lock", {})).ok).toBe(true)
      seenPrfUnlockBox.current = undefined
      const begun = await rtUpgrade.rpc("beginStandardUpgrade", {})
      expect(begun.ok).toBe(true)
      const { upgradeSessionId, recipientPublicKeySha256 } = begun.result as {
        upgradeSessionId: string
        recipientPublicKeySha256: string
      }
      const ctx: StandardUpgradeContext = {
        v: 1,
        purpose: STANDARD_UPGRADE_PURPOSE,
        challengeId: `chg_su_${label.replace(/\W+/g, "_")}`,
        nonce: b64(bytes(0x33, 32)),
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
        rpId: "sandbox.avibe.bot",
        origin: SANDBOX_ORIGIN,
        target: { secretId: "sec_su", name: "API_TOKEN", fields: ["value"] },
        recipientPublicKeySha256,
        factors: [...factors],
      }
      const winId = `preopen_su_${label.replace(/\W+/g, "_")}_123456`
      const authPromise = rtUpgrade.rpc("authorizeStandardUpgrade", { upgradeSessionId, context: ctx, wrapMeta: rootMeta }, winId)
      if (expectOk) rtUpgrade.preopenWindow(winId)
      const reply = await authPromise
      if (expectOk) {
        expect(reply.ok).toBe(true)
        expect(getSeenPrfUnlock()?.credentialId).toBe(expectedCredId)
        expect(getSeenPrfUnlock()?.credentialIds).toEqual(expectedIds)
      } else {
        expect(reply.ok).toBe(false)
        expect(reply.error?.code).toBe("upgrade_factor_mismatch")
      }
    }

    // 2b. authorizeStandardUpgradeKey: 1-of-2, 0-of-2, 2-of-2, and duplicate-credential_id corrupt sibling
    const edPubBytes = ed25519.getPublicKey(bytes(0x41, 32))
    const edPubHex = bytesToHex(edPubBytes)
    const solAddress = base58Encode(edPubBytes)
    for (const [label, rootMeta, factors, expectOk, expectedCredId, expectedIds] of [
      ["1-of-2", wrap2, [{ factorId: "f1", credentialId: cred1Id }], true, cred1Id, undefined],
      ["0-of-2", wrap2, [{ factorId: "f2", credentialId: cred2Id }], false, undefined, undefined],
      ["2-of-2", wrap2, [{ factorId: "f0", credentialId: cred0Id }, { factorId: "f1", credentialId: cred1Id }], true, cred0Id, [cred0Id, cred1Id]],
      ["dup-cred", dupCredWrap2, [{ factorId: "f0", credentialId: cred0Id }], true, cred0Id, undefined],
    ] as const) {
      expect((await rtUpgrade.rpc("lock", {})).ok).toBe(true)
      seenPrfUnlockBox.current = undefined
      const begun = await rtUpgrade.rpc("beginStandardUpgradeKey", {})
      expect(begun.ok).toBe(true)
      const { upgradeSessionId, recipientPublicKeySha256 } = begun.result as {
        upgradeSessionId: string
        recipientPublicKeySha256: string
      }
      const ctx: StandardUpgradeKeyContext = {
        v: 1,
        purpose: STANDARD_UPGRADE_KEY_PURPOSE,
        challengeId: `chg_suk_${label.replace(/\W+/g, "_")}`,
        nonce: b64(bytes(0x34, 32)),
        expiresAt: new Date(Date.now() + 90_000).toISOString(),
        rpId: "sandbox.avibe.bot",
        origin: SANDBOX_ORIGIN,
        target: {
          secretId: "sec_suk",
          name: "SOL_SIGNER",
          mode: "keypair-ed25519",
          expectedPublicKey: edPubHex,
          addresses: { solana: solAddress },
        },
        recipientPublicKeySha256,
        factors: [...factors],
      }
      const winId = `preopen_suk_${label.replace(/\W+/g, "_")}_123456`
      const authPromise = rtUpgrade.rpc("authorizeStandardUpgradeKey", { upgradeSessionId, context: ctx, wrapMeta: rootMeta }, winId)
      if (expectOk) rtUpgrade.preopenWindow(winId)
      const reply = await authPromise
      if (expectOk) {
        expect(reply.ok).toBe(true)
        expect(getSeenPrfUnlock()?.credentialId).toBe(expectedCredId)
        expect(getSeenPrfUnlock()?.credentialIds).toEqual(expectedIds)
      } else {
        expect(reply.ok).toBe(false)
        expect(reply.error?.code).toBe("upgrade_factor_mismatch")
      }
    }
  })

  it("(d & e) interactive Step-2 retry loop: rejects host allowLegacyAppleConfirm, clears override link on legacy-apple -> passkey_same_store_blocked, ignores stale attemptId, supports halfway revoke after refusal, wipes pendingCandidate on popup close, and enforces fail-safe time-over-unknown -> resolvePasskeyRotateExpired", async () => {
    const oldVmk = vault.newVmk()
    const sharedSalt = bytes(0x5a, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const prf2 = bytes(0x83, 32)
    const cred0Raw = bytes(0xa1, 16)
    const cred1Raw = bytes(0xb2, 16)
    const cred2Raw = bytes(0xc3, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const cred2Id = b64(cred2Raw)
    const handle1 = b64(bytes(0x11, 32))
    const handle3 = b64(bytes(0x33, 32))
    const daemonPriv = bytes(0x31, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk1", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const signCtx = (c: PasskeyRotateAuthorizeContext) => {
      const { daemonSignature: _s, ...u } = c
      c.daemonSignature = {
        alg: "ed25519",
        keyId: "dk1",
        value: b64(ed25519.sign(utf8.encode("avibe:vault:passkey-rotate-context:v1\n" + stableJson(u)), daemonPriv)),
      }
    }
    const makeAssertion = (challenge: Uint8Array, credId: string, userHandle: string | null): SerializedCredential => {
      const auth = new Uint8Array(37)
      auth.set(sha("sandbox.avibe.bot"), 0)
      auth[32] = 0x05
      return {
        id: url(credId),
        rawId: credId,
        type: "public-key",
        response: {
          clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.get", origin: SANDBOX_ORIGIN, challenge: Buffer.from(challenge).toString("base64url") }))),
          authenticatorData: b64(auth),
          signature: b64(bytes(0x55, 64)),
          userHandle,
        },
      }
    }

    let wrap2 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(oldVmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    wrap2 = vault.withRootMetadata(wrap2, await vault.protectRootMetadata(oldVmk, daemonMeta, wrap2))

    const rt = await bootSandboxContext()
    const rotationId = "rpc_step2_interactive_123456"
    const serverNonce = "rpc_step2_server_nonce_123456"
    const makeAuthCtx = (expiresAtMs = Date.now() + 90_000): PasskeyRotateAuthorizeContext => {
      const ctx: PasskeyRotateAuthorizeContext = {
        v: 1,
        mode: "replace",
        purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
        rotationId,
        challengeId: "chg_step2_rpc_1",
        nonce: b64(bytes(0x09, 32)),
        expiresAt: new Date(expiresAtMs).toISOString(),
        rpId: "sandbox.avibe.bot",
        origin: SANDBOX_ORIGIN,
        vaultHost: "app.avibe.bot",
        protectedCount: 0,
        oldRootSha256: rootWrapMetaSha256(wrap2),
        factors: [{ factorId: "f0", credentialId: cred0Id }],
      }
      signCtx(ctx)
      return ctx
    }

    const baseCreatePayload = {
      rotationId,
      serverNonce,
      vaultUserHandle: handle3,
      authzRegistrationOptions: {
        challenge_id: "reg_s2_1",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle3, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQIDBA==",
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
      records: [],
    }

    // (e) Host sending allowLegacyAppleConfirm: true in createReplacementPasskey RPC payload is REFUSED!
    const rejectHostFlag = await rt.rpc("createReplacementPasskey", {
      ...baseCreatePayload,
      allowLegacyAppleConfirm: true,
    })
    expect(rejectHostFlag.ok).toBe(false)
    expect(rejectHostFlag.error?.code).toBe("invalid_payload")

    // (d1) Steward 22953 #2 + Deputy #7:
    //   legacy-apple-unconfirmed (parks pendingCandidate, NO override clicked)
    //   -> retry hits passkey_same_store_blocked (wipes pendingCandidate, clears override link, NO phantom credId)
    //   -> stale attemptId=1 confirm click is a strict NO-OP
    //   -> user clicks halfway revoke in SAME window -> revokePasskeyRotate succeeds cleanly!
    const prfBuf1 = new Uint8Array(prf2)
    const feedbacks: Array<Record<string, unknown>> = []
    let step2PopupRef: { id: string; closed: boolean } | undefined
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        step2PopupRef = popup
        expect(req.interactiveStep2).toBe(true)
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_s2_1",
            credential: {
              id: url(cred2Id),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: "e30=",
                attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                transports: ["internal"],
              },
            },
          },
          prfOutput: prfBuf1,
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type === "passkey-rotate-step2-feedback") {
        feedbacks.push(msg)
        if (feedbacks.length === 1) {
          expect(msg.refusal).toBe("legacy-apple-unconfirmed")
          expect(msg.confirmAttemptId).toBe(1)
          expect(prfBuf1.some((b) => b !== 0)).toBe(true)

          // Retry -> WebAuthn InvalidStateError -> passkey_same_store_blocked!
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-error",
            id: popup.id,
            attemptId: msg.nextAttemptId,
            code: "passkey_same_store_blocked",
            fromInvalidState: true,
          })
        } else if (feedbacks.length === 2) {
          // 2nd feedback: refusal="held", confirmAttemptId MUST be undefined (override link cleared!),
          // and pendingCandidate prfBuf1 MUST be zeroed to all 0x00!
          expect(msg.refusal).toBe("held")
          expect(msg.confirmAttemptId).toBeUndefined()
          expect(msg.rejectedCredentialIds).toEqual([cred2Id])
          expect(Array.from(prfBuf1)).toEqual(new Array(32).fill(0))

          // Stale attemptId=1 confirm click is a strict NO-OP!
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-confirm-legacy-apple",
            id: popup.id,
            attemptId: 1,
          })
          // Halfway revoke inside the SAME open Step-2 window!
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-revoke",
            id: popup.id,
            attemptId: msg.nextAttemptId,
          })
        }
      }
    })

    const win1 = "preopen_s2_revoke_123456"
    const auth1 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: null }, win1)
    rt.preopenWindow(win1)
    expect((await auth1).ok).toBe(true)

    // resolvePasskeyRotateExpired MUST fail while a live session is still active!
    const earlyResolve = await rt.rpc("resolvePasskeyRotateExpired", { outcome: "unchanged", flow: "replace" })
    expect(earlyResolve.ok).toBe(false)
    expect(earlyResolve.error?.code).toBe("rotation_session_invalid")

    const createRevokeRes = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(createRevokeRes).toMatchObject({ ok: true, result: { action: "revoke", rotationId } })
    expect(step2PopupRef?.closed).toBe(false)

    const revokeRes = await rt.rpc("revokePasskeyRotate", { rotationId, records: [], sampleRecord: null })
    expect(revokeRes.ok).toBe(true)
    expect(revokeRes.result!.rollback_clear_commitment).toMatch(/^[0-9a-f]{64}$/)
    expect(revokeRes.result!.rollback_root_meta).toMatchObject({ v: 1 })
    expect(step2PopupRef?.closed).toBe(true)

    // (d2) Top-level legacy-Apple confirm click with exact attemptId succeeds with confirmLegacyNotApple: true,
    //      wipes prfBuf2, destroys Sandbox #1 session, AND keeps popup OPEN on Step-3 preparing handoff (23066)!
    const prfBuf2 = new Uint8Array(prf2)
    let confirmPopupRef: { closed: boolean; messages: Array<Record<string, unknown>> } | undefined
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        confirmPopupRef = popup
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_s2_1",
            credential: {
              id: url(cred2Id),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: "e30=",
                attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                transports: ["internal"],
              },
            },
          },
          prfOutput: prfBuf2,
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type === "passkey-rotate-step2-feedback" && msg.refusal === "legacy-apple-unconfirmed") {
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-confirm-legacy-apple",
          id: popup.id,
          attemptId: msg.confirmAttemptId,
        })
      }
    })
    const win2 = "preopen_s2_confirm_12345"
    const auth2 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: null }, win2)
    rt.preopenWindow(win2)
    expect((await auth2).ok).toBe(true)
    const confirmedRes = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(confirmedRes.ok).toBe(true)
    expect(confirmedRes.result).toMatchObject({
      rotationId,
      providerId: "apple_passwords",
      confirmLegacyNotApple: true,
    })
    expect(Array.from(prfBuf2)).toEqual(new Array(32).fill(0))
    // Step 2 -> Step 3 single-window handoff (23066): Sandbox #1 session is destroyed,
    // popup received passkey-rotate-step2-done and stays OPEN for parent location.replace!
    expect(confirmPopupRef?.closed).toBe(false)
    expect(confirmPopupRef?.messages.some((m) => m.type === "passkey-rotate-step2-done")).toBe(true)
    // Verify Sandbox #1 session really is destroyed (a second create/revoke fails with rotation_session_invalid)
    const afterConfirmRevoke = await rt.rpc("revokePasskeyRotate", { rotationId, records: [], sampleRecord: null })
    expect(afterConfirmRevoke.ok).toBe(false)
    expect(afterConfirmRevoke.error?.code).toBe("rotation_session_invalid")

    // (d3) Window close while pendingCandidate stands wipes pendingCandidate.prfBytes to all 0x00!
    const prfBuf3 = new Uint8Array(prf2)
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_s2_1",
            credential: {
              id: url(cred2Id),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: "e30=",
                attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                transports: ["internal"],
              },
            },
          },
          prfOutput: prfBuf3,
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type === "passkey-rotate-step2-feedback" && msg.refusal === "legacy-apple-unconfirmed") {
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-error",
          id: popup.id,
          code: "authorization_window_closed",
          message: "authorization window closed",
          retryable: true,
        })
        popup.close()
      }
    })
    const win3 = "preopen_s2_close_1234567"
    const auth3 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: null }, win3)
    rt.preopenWindow(win3)
    expect((await auth3).ok).toBe(true)
    const closedRes = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(closedRes.ok).toBe(false)
    expect(closedRes.error?.code).toBe("authorization_window_closed")
    expect(Array.from(prfBuf3)).toEqual(new Array(32).fill(0))

    // (d4) Direct revokePasskeyRotate RPC arriving while Step-2 create is STILL open cancels create cleanly without destroying custody!
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      }
    })
    rt.setPopupMessageHandler(() => {})
    const win4 = "preopen_s2_direct_rev_12"
    const auth4 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: "apple_passwords" }, win4)
    rt.preopenWindow(win4)
    expect((await auth4).ok).toBe(true)
    const pendingCreatePromise = rt.rpc("createReplacementPasskey", baseCreatePayload)
    await new Promise((r) => setTimeout(r, 30))
    const directRevoke = await rt.rpc("revokePasskeyRotate", { rotationId, records: [], sampleRecord: null })
    expect(directRevoke.ok).toBe(true)
    expect(directRevoke.result!.rollback_clear_commitment).toMatch(/^[0-9a-f]{64}$/)
    const abortedCreate = await pendingCreatePromise
    expect(abortedCreate.ok).toBe(false)

    // (d5) Product hard rule on TTL expiry:
    //   sandbox NEVER emits "unchanged" on its own — sends outcome="unknown", rejects with
    //   { code: "passkey_rotate_expired", madePasskey: false }, destroys session immediately,
    //   and flips popup to "unchanged" ONLY when host calls resolvePasskeyRotateExpired!
    const shortAuthCtx = makeAuthCtx(Date.now() + 90)
    const expiredPopupMessages: Array<Record<string, unknown>> = []
    let expiredPopupRef: { closed: boolean } | undefined
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        expiredPopupRef = popup
      }
    })
    rt.setPopupMessageHandler((_popup, msg) => {
      expiredPopupMessages.push(msg)
    })
    const win5 = "preopen_s2_expire_123456"
    const auth5 = rt.rpc("authorizePasskeyRotate", { context: shortAuthCtx, wrapMeta: wrap2, existingProviderId: "apple_passwords" }, win5)
    rt.preopenWindow(win5)
    expect((await auth5).ok).toBe(true)
    const expiredCreate = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(expiredCreate.ok).toBe(false)
    expect(expiredCreate.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: false })
    expect(expiredPopupRef?.closed).toBe(false)
    // Default expired message from sandbox is STRICTLY "unknown" (never "unchanged" on its own!)
    expect(expiredPopupMessages).toContainEqual(
      expect.objectContaining({ type: "passkey-rotate-step2-expired", outcome: "unknown", flow: "replace" }),
    )
    expect(expiredPopupMessages.some((m) => m.outcome === "unchanged" || m.outcome === "unchanged-made")).toBe(false)

    // ONLY after host confirms via resolvePasskeyRotateExpired does the popup receive "unchanged"!
    const resolved = await rt.rpc("resolvePasskeyRotateExpired", { outcome: "unchanged", flow: "replace" })
    expect(resolved).toMatchObject({ ok: true, result: { ok: true, delivered: true } })
    expect(expiredPopupMessages).toContainEqual(
      expect.objectContaining({ type: "passkey-rotate-step2-expired", outcome: "unchanged", flow: "replace" }),
    )

    // (d6) Codex P2: preserve madePasskey=true on BOTH (i) TTL expiry after a refused passkey
    //      AND (ii) 5th-retry cancellation/InvalidStateError after an earlier refused passkey!
    const shortAfterMadeCtx = makeAuthCtx(Date.now() + 120)
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        // Attempt 1 creates an Apple-beside-Apple passkey (refused), then user waits for TTL expiry!
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_s2_1",
            credential: {
              id: url(cred2Id),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: "e30=",
                attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                transports: ["internal"],
              },
            },
          },
          prfOutput: new Uint8Array(prf2),
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler(() => {})
    const win6 = "preopen_s2_made_ttl_1234"
    const auth6 = rt.rpc("authorizePasskeyRotate", { context: shortAfterMadeCtx, wrapMeta: wrap2, existingProviderId: "apple_passwords" }, win6)
    rt.preopenWindow(win6)
    expect((await auth6).ok).toBe(true)
    const madeThenExpired = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(madeThenExpired.ok).toBe(false)
    expect(madeThenExpired.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: true })

    // (ii) Attempt 1 creates a refused Apple passkey, tries 2..5 are passkey_same_store_blocked -> 5th try preserves madePasskey=true!
    let retryStep = 0
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        retryStep = 1
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_s2_1",
            credential: {
              id: url(cred2Id),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: "e30=",
                attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                transports: ["internal"],
              },
            },
          },
          prfOutput: new Uint8Array(prf2),
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type === "passkey-rotate-step2-feedback" && retryStep < 5) {
        retryStep += 1
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-error",
          id: popup.id,
          attemptId: msg.nextAttemptId,
          code: "passkey_same_store_blocked",
          fromInvalidState: true,
        })
      }
    })
    const win7 = "preopen_s2_made_cap_1234"
    const auth7 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: "apple_passwords" }, win7)
    rt.preopenWindow(win7)
    expect((await auth7).ok).toBe(true)
    const madeThenExhausted = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(madeThenExhausted.ok).toBe(false)
    expect(madeThenExhausted.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: true })

    // (d7) Codex P2: 5th attempt hits legacy-apple-unconfirmed -> retriesRemaining === 0;
    //      attempting a 6th creation enters fail-safe time-over-unknown (popup stays open, madePasskey=true)
    //      instead of closing the popup!
    let legStep = 0
    let sixthPopupRef: { closed: boolean; messages: Array<Record<string, unknown>> } | undefined
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        sixthPopupRef = popup
        legStep = 1
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-error",
          id: popup.id,
          attemptId: 1,
          code: "passkey_cancelled",
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type === "passkey-rotate-step2-feedback") {
        legStep += 1
        if (legStep <= 4) {
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-error",
            id: popup.id,
            attemptId: msg.nextAttemptId,
            code: "passkey_cancelled",
          })
        } else if (legStep === 5) {
          // 5th attempt hits legacy-apple-unconfirmed
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-attempt",
            id: popup.id,
            attemptId: msg.nextAttemptId,
            credentialId: cred2Id,
            registration: {
              challenge_id: "reg_s2_1",
              credential: {
                id: url(cred2Id),
                rawId: cred2Id,
                type: "public-key",
                response: {
                  clientDataJSON: "e30=",
                  attestationObject: b64(buildCborAttestationObject("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", cred2Raw)),
                  transports: ["internal"],
                },
              },
            },
            prfOutput: new Uint8Array(prf2),
            prfSalt: new Uint8Array(sharedSalt),
          })
        } else if (legStep === 6) {
          // Feedback after 5th attempt MUST advertise retriesRemaining === 0
          expect(msg.refusal).toBe("legacy-apple-unconfirmed")
          expect(msg.retriesRemaining).toBe(0)
          // Even if a stale/forced 6th attempt arrives, it enters fail-safe time-over-unknown (popup NOT closed!)
          rt.dispatch(popup, {
            build: BUILD,
            type: "passkey-rotate-step2-error",
            id: popup.id,
            attemptId: msg.nextAttemptId,
            code: "passkey_cancelled",
          })
        }
      }
    })
    const win8 = "preopen_s2_5th_leg_12345"
    const auth8 = rt.rpc("authorizePasskeyRotate", { context: makeAuthCtx(), wrapMeta: wrap2, existingProviderId: null }, win8)
    rt.preopenWindow(win8)
    expect((await auth8).ok).toBe(true)
    const sixthAttemptRes = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(sixthAttemptRes.ok).toBe(false)
    expect(sixthAttemptRes.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: true })
    expect(sixthPopupRef?.closed).toBe(false)
    expect(sixthPopupRef?.messages).toContainEqual(
      expect.objectContaining({ type: "passkey-rotate-step2-expired", outcome: "unknown", flow: "replace" }),
    )

    // (d8) Codex P2: credential created before fallback PRF assertion resolves + TTL expires while fallback is pending
    //      -> passkey-rotate-step2-created-notice immediately marks madePasskey=true so expiry reports madePasskey: true!
    const shortFallbackCtx = makeAuthCtx(Date.now() + 100)
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        const ch = passkeyRotateAuthorizeChallengeBytes(req.context as PasskeyRotateAuthorizeContext)
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ch, cred0Id, handle1),
            prfOutput: b64(prf0),
            prfSalt: b64(sharedSalt),
          },
        })
      } else if (req.kind === "passkey-rotate-create") {
        // Popup notifies iframe as soon as credentials.create() succeeded, BEFORE fallback PRF assertion resolves,
        // and then the session expires while fallback assertion is still pending.
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-created-notice",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
        })
      }
    })
    rt.setPopupMessageHandler(() => {})
    const win9 = "preopen_s2_fallback_exp1"
    const auth9 = rt.rpc("authorizePasskeyRotate", { context: shortFallbackCtx, wrapMeta: wrap2, existingProviderId: "apple_passwords" }, win9)
    rt.preopenWindow(win9)
    expect((await auth9).ok).toBe(true)
    const fallbackExpired = await rt.rpc("createReplacementPasskey", baseCreatePayload)
    expect(fallbackExpired.ok).toBe(false)
    expect(fallbackExpired.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: true })
  })

  it("Designer 「一把变了」 in-window failover: Key 1 passkey_prf_mismatch -> OpenWithOther -> cancel on Key 2 stays on Key 2 -> Key 2 succeeds with driftedCopyIndices=[0]; both mismatch -> NothingOpens", async () => {
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x66, 32)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x72, 32)
    const prfDrifted = bytes(0xff, 32)
    const cred0Raw = bytes(0xa1, 16)
    const cred1Raw = bytes(0xb2, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const handle1 = b64(bytes(0x11, 32))

    const wrap2 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )

    const rt = await bootSandboxContext()
    expect((await rt.rpc("set-appearance", { locale: "zh", theme: "dark" })).ok).toBe(true)

    const uiContext = {
      subject: "STRIPE_LIVE_KEY",
      keys: [
        { credentialId: cred0Id, providerId: "apple_passwords" as const },
        { credentialId: cred1Id, providerId: "1password" as const },
      ],
    }

    // Sequence 1: Key 1 returns drifted PRF -> OpenWithOther ("改用 1Password 继续")
    //   -> user cancels on Key 2 (NotAllowedError) -> MUST STAY on OpenWithOther for Key 2 (NOT bounce to Key 1!)
    //   -> user retries Key 2 -> succeeds with preferredCredentialId=cred1Id AND returns driftedCopyIndices: [0]!
    let step = 0
    rt.setGetHandler(async (opts) => {
      step += 1
      const allowIds = (opts.publicKey!.allowCredentials ?? []).map((c) => b64(new Uint8Array(c.id as ArrayBuffer)))
      if (step === 1) {
        expect(allowIds).toEqual([cred0Id, cred1Id])
        return {
          rawId: cred0Raw.buffer,
          response: { authenticatorData: authDataWithFlags(0x1d) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
        }
      }
      if (step === 2) {
        expect(allowIds).toEqual([cred1Id])
        throw new DOMException("user cancelled", "NotAllowedError")
      }
      // Step 3 after cancel MUST still target cred1Id (NEVER bounce back to cred0Id!)
      expect(allowIds).toEqual([cred1Id])
      return {
        rawId: cred1Raw.buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prf1).buffer } } }),
      }
    })

    const unlockP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue() // Step 1: Key 1 drifts -> OpenWithOther
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toBe("苹果「密码」打不开保护档了")
    })
    await rt.clickContinue() // Step 2: user cancels Face ID on Key 2 -> stays on OpenWithOther pointing to 1Password!
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toBe("苹果「密码」打不开保护档了")
      const btn = rt.dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)
      expect(btn?.textContent).toBe("改用 1Password 继续")
    })
    await rt.clickContinue() // Step 3: Key 2 succeeds!
    const res1 = await unlockP
    expect(res1.ok).toBe(true)
    expect(res1.result).toMatchObject({
      state: "unlocked",
      copyIndex: 1,
      credentialId: cred1Id,
      driftedCopyIndices: [0],
    })

    // Sequence 2: Both keys return passkey_prf_mismatch -> renders NothingOpens ("两把通行密钥都打不开保护档")
    expect((await rt.rpc("lock", {})).ok).toBe(true)
    let bothStep = 0
    rt.setGetHandler(async () => {
      bothStep += 1
      if (bothStep === 1) {
        return {
          rawId: cred0Raw.buffer,
          response: { authenticatorData: authDataWithFlags(0x1d) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
        }
      }
      return {
        rawId: cred1Raw.buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
      }
    })
    const bothP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue() // Key 1 drifts -> OpenWithOther
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toBe("苹果「密码」打不开保护档了")
    })
    await rt.clickContinue() // Key 2 drifts -> NothingOpens!
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toBe("两把通行密钥都打不开保护档")
      const btn = rt.dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)
      expect(btn?.textContent).toBe("再试一次")
    })
    // Cancel out cleanly
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    const bothRes = await bothP
    expect(bothRes.ok).toBe(false)

    // Sequence 3: Top-level approveRelease popup reply returning driftedCopyIndices propagates onto approveRelease RPC result!
    expect((await rt.rpc("lock", {})).ok).toBe(true)
    const daemonPrivRel = bytes(0x51, 32)
    const daemonMetaRel: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk_rel", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPrivRel)) }] },
    }
    const wrap2Pinned = vault.withRootMetadata(wrap2, await vault.protectRootMetadata(vmk, daemonMetaRel, wrap2))
    const sealed = await vault.sealProtected(utf8.encode("secret-for-release"), vmk, { name: "STRIPE_LIVE_KEY", kind: "static" })
    const packed = vault.packProtectedRecord(sealed, wrap2Pinned, { name: "STRIPE_LIVE_KEY", kind: "static" })
    const avaultPub = (await vault.generateStandardUpgradeKeypair()).publicKeyB64
    const fp = await vault.avaultPublicKeyFingerprint(avaultPub)
    const expIso = new Date(Date.now() + 90_000).toISOString()
    const opHash = vault.bytesToHexString(await vault.blindBoxAgentDeliverOperationHash("STRIPE_LIVE_KEY", 300))
    const unsignedCtx = {
      v: 2 as const,
      purpose: "agent-deliver" as const,
      requestId: "req_drift_rel_1",
      grantId: "grt_drift_rel_1",
      display: {
        secrets: [{ name: "STRIPE_LIVE_KEY", kind: "static" as const }],
        sessionLabel: "月底对账",
        command: "python settle.py",
        egress: "api.stripe.com",
        source: { env: ["STRIPE_LIVE_KEY"] },
        grantTtlSeconds: 300,
      },
      release: {
        name: "STRIPE_LIVE_KEY",
        ttlSecs: 300,
        approvalNonce: Array.from({ length: 16 }, (_, i) => i + 1),
        approvalExpiresAtUnix: Math.floor(Date.parse(expIso) / 1000),
        operationHash: opHash,
      },
      agent: { publicKey: { public_key: avaultPub, fingerprint: fp }, fingerprint: fp },
      expiresAt: expIso,
    }
    const withSigPlaceholder = {
      ...unsignedCtx,
      signature: { alg: "ed25519" as const, keyId: "dk_rel", value: "" },
    }
    const signedCtx = {
      ...unsignedCtx,
      signature: {
        alg: "ed25519" as const,
        keyId: "dk_rel",
        value: b64(ed25519.sign(utf8.encode(signedOperationContextMessage(withSigPlaceholder)), daemonPrivRel)),
      },
    }
    const winRel = "preopen_rel_drift_123456"
    rt.setPopupHandler((popup, req) => {
      expect(req.passkey).toBe("unlock")
      expect(req.uiContext).toEqual(uiContext)
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-approved",
        id: popup.id,
        result: {
          kind: "unlock",
          prfOutput: b64(prf1),
          prfSalt: b64(sharedSalt),
          credentialId: cred1Id,
          uv: true,
          driftedCopyIndices: [0],
        },
      })
    })
    const relPromise = rt.rpc(
      "approveRelease",
      {
        uiContext,
        items: [{
          material: { name: "STRIPE_LIVE_KEY", envelope: packed },
          context: signedCtx,
        }],
      },
      winRel,
    )
    rt.preopenWindow(winRel)
    const relRes = await relPromise
    expect(relRes.error).toBeUndefined()
    expect(relRes).toMatchObject({ ok: true, result: { driftedCopyIndices: [0] } })

    // Sequence 4 (Codex P2): when copy 0 is malformed and copy 1 returns passkey_prf_mismatch,
    // original copy_index=1 MUST NOT loop back to filtered index 0 — immediately renders NothingOpens!
    expect((await rt.rpc("lock", {})).ok).toBe(true)
    const parsedWrap2 = vault.parseWrapMeta(wrap2)
    const malformedCopy0Meta = JSON.stringify({
      ...parsedWrap2,
      copies: [{ ...parsedWrap2.copies[0], nonce: b64(bytes(0x01, 4)) }, parsedWrap2.copies[1]],
    })
    rt.setGetHandler(async () => ({
      rawId: cred1Raw.buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
    }))
    const malformedP = rt.rpc("unlock", { wrapMeta: malformedCopy0Meta, uiContext })
    await rt.clickContinue()
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toBe("两把通行密钥都打不开保护档")
    })
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    expect((await malformedP).ok).toBe(false)

    // Sequence 5 (Designer #2 / Vault lead 23174): Step-3 verifyReplacementPasskey expiry
    // emits passkey_rotate_expired (madePasskey: true), leaves popup open on fail-safe
    // time-over-unknown, and accepts resolvePasskeyRotateExpired("unchanged-made")!
    const rtStep3 = await bootSandboxContext()
    const step3Msgs: Array<Record<string, unknown>> = []
    let step3PopupRef: { closed: boolean } | undefined
    rtStep3.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-verify") {
        step3PopupRef = popup
        // Popup hits unchanged expiresAt / 5-retry cap in Step 3
        rtStep3.dispatch(popup, {
          build: BUILD,
          type: "authorization-error",
          id: popup.id,
          code: "passkey_rotate_expired",
          message: "passkey rotation expired",
          retryable: true,
          madePasskey: true,
        })
      }
    })
    rtStep3.setPopupMessageHandler((_popup, msg) => { step3Msgs.push(msg) })
    const w2New = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    const verCtxExp: PasskeyRotateVerifyContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      rotationId: "rpc_step3_expire_rot_1234",
      challengeId: "chg_step3_exp",
      nonce: b64(bytes(0x88, 32)),
      serverNonce: "rpc_step3_srv_nonce_12345",
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(wrap2),
      newRootSha256: rootWrapMetaSha256(w2New),
      factor: { factorId: "f1", credentialId: cred1Id },
    }
    const winStep3 = "preopen_step3_exp_12345"
    const step3P = rtStep3.rpc(
      "verifyReplacementPasskey",
      { context: verCtxExp, stagedNewWrapMeta: w2New, sampleRecord: null },
      winStep3,
    )
    rtStep3.preopenWindow(winStep3)
    const step3Res = await step3P
    expect(step3Res.ok).toBe(false)
    expect(step3Res.error).toMatchObject({ code: "passkey_rotate_expired", madePasskey: true })
    expect(step3PopupRef?.closed).toBe(false)
    const step3Resolved = await rtStep3.rpc("resolvePasskeyRotateExpired", { outcome: "unchanged-made", flow: "add" })
    expect(step3Resolved).toMatchObject({ ok: true, result: { ok: true, delivered: true } })
    expect(step3Msgs).toContainEqual(
      expect.objectContaining({ type: "passkey-rotate-step2-expired", outcome: "unchanged-made", flow: "add" }),
    )
  })

  it("Steward 23336: preserves passkey_prf_mismatch + diagnostics across cancel/close/timeout on top-level & inline unlock, emits driftedDiagnostics on failover, guards concurrent create, and wipes late step2 buffers", async () => {
    const rt = await bootSandboxContext()
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x7d, 32)
    const cred0Raw = bytes(0x51, 16)
    const cred1Raw = bytes(0x52, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const prf0 = bytes(0x61, 32)
    const prf1 = bytes(0x62, 32)
    const prfDrifted = bytes(0x69, 32)
    const handle1 = b64(bytes(0x71, 32))
    const daemonPriv = bytes(0x72, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk_st", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const wrap2Base = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    const wrap2 = vault.withRootMetadata(wrap2Base, await vault.protectRootMetadata(vmk, daemonMeta, wrap2Base))
    const uiContext = {
      subject: "STRIPE_LIVE_KEY",
      keys: [
        { credentialId: cred0Id, providerId: "apple_passwords" as const, createdAt: "2026-12-01T00:00:00Z" },
        { credentialId: cred1Id, providerId: "1password" as const, createdAt: "2026-12-10T00:00:00Z" },
      ],
    }
    const sealed = await vault.sealProtected(
      utf8.encode("sk_live_steward"),
      vmk,
      { name: "STRIPE_LIVE_KEY", kind: "static" },
    )
    const packed = vault.packProtectedRecord(sealed, wrap2, { kind: "static", name: "STRIPE_LIVE_KEY" })
    const avaultPub = (await vault.generateStandardUpgradeKeypair()).publicKeyB64
    const fp = await vault.avaultPublicKeyFingerprint(avaultPub)
    const opHash = vault.bytesToHexString(await vault.blindBoxAgentDeliverOperationHash("STRIPE_LIVE_KEY", 300))
    const makeSignedReleaseCtx = (reqId: string) => {
      const expIso = new Date(Date.now() + 180_000).toISOString()
      const unsigned = {
        v: 2 as const,
        purpose: "agent-deliver" as const,
        requestId: reqId,
        grantId: `grt_${reqId}`,
        display: {
          secrets: [{ name: "STRIPE_LIVE_KEY", kind: "static" as const }],
          sessionLabel: "月底对账",
          command: "python settle.py",
          egress: "api.stripe.com",
          source: { env: ["STRIPE_LIVE_KEY"] },
          grantTtlSeconds: 300,
        },
        release: {
          name: "STRIPE_LIVE_KEY",
          ttlSecs: 300,
          approvalNonce: Array.from({ length: 16 }, (_, i) => i + 1),
          approvalExpiresAtUnix: Math.floor(Date.parse(expIso) / 1000),
          operationHash: opHash,
        },
        agent: { publicKey: { public_key: avaultPub, fingerprint: fp }, fingerprint: fp },
        expiresAt: expIso,
      }
      const placeholder = { ...unsigned, signature: { alg: "ed25519" as const, keyId: "dk_st", value: "" } }
      return {
        ...unsigned,
        signature: {
          alg: "ed25519" as const,
          keyId: "dk_st",
          value: b64(ed25519.sign(utf8.encode(signedOperationContextMessage(placeholder)), daemonPriv)),
        },
      }
    }
    const diag0 = {
      auth_flags: { up: true, uv: true, be: true, bs: true },
      factor_match: "matched" as const,
      copy_index: 0,
    }
    const authDataWithFlags = (flags: number): ArrayBuffer => {
      const buf = new Uint8Array(37)
      buf[32] = flags
      return buf.buffer
    }

    // === 1. TOP-LEVEL POPUP (approveRelease): all 5 paths ===
    // 1a. passkey_prf_mismatch -> click Cancel -> returns passkey_prf_mismatch + diagnostics!
    rt.setPopupHandler((popup) => {
      rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, diagnostics: diag0 })
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-error",
        id: popup.id,
        code: "authorization_cancelled",
        message: "operation-cancelled",
        retryable: true,
      })
    })
    const tlCancelWin = "preopen_tl_cancel_12345"
    const tlCancelP = rt.rpc(
      "approveRelease",
      { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeSignedReleaseCtx("req_tl_c") }] },
      tlCancelWin,
    )
    rt.preopenWindow(tlCancelWin)
    const tlCancelRes = await tlCancelP
    expect(tlCancelRes.ok).toBe(false)
    expect(tlCancelRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })

    // 1b. passkey_prf_mismatch -> direct popup window close (NO authorization-error!) -> returns passkey_prf_mismatch + diagnostics!
    vi.useFakeTimers()
    try {
      rt.setPopupHandler((popup) => {
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, diagnostics: diag0 })
        popup.closed = true
      })
      const tlCloseWin = "preopen_tl_close_123456"
      const tlCloseP = rt.rpc(
        "approveRelease",
        { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeSignedReleaseCtx("req_tl_x") }] },
        tlCloseWin,
      )
      rt.preopenWindow(tlCloseWin)
      await vi.advanceTimersByTimeAsync(4_000)
      const tlCloseRes = await tlCloseP
      expect(tlCloseRes.ok).toBe(false)
      expect(tlCloseRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })

      // 1c. passkey_prf_mismatch -> timeout -> returns passkey_prf_mismatch + diagnostics!
      rt.setPopupHandler((popup) => {
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, diagnostics: diag0 })
      })
      const tlToWin = "preopen_tl_timeout_1234"
      const tlToP = rt.rpc(
        "approveRelease",
        { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeSignedReleaseCtx("req_tl_t") }] },
        tlToWin,
      )
      rt.preopenWindow(tlToWin)
      await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 2_000)
      const tlToRes = await tlToP
      expect(tlToRes.ok).toBe(false)
      expect(tlToRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })
    } finally {
      vi.useRealTimers()
    }

    // 1d. Pure cancel (NO prior passkey_prf_mismatch) -> still returns authorization_cancelled (NOT passkey_prf_mismatch)!
    rt.setPopupHandler((popup) => {
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-error",
        id: popup.id,
        code: "authorization_cancelled",
        message: "cancelled",
        retryable: true,
      })
    })
    const tlPureWin = "preopen_tl_pure_1234567"
    const tlPureP = rt.rpc(
      "approveRelease",
      { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeSignedReleaseCtx("req_tl_p") }] },
      tlPureWin,
    )
    rt.preopenWindow(tlPureWin)
    const tlPureRes = await tlPureP
    expect(tlPureRes.ok).toBe(false)
    expect(tlPureRes.error?.code).toBe("authorization_cancelled")

    // 1e. 2-key failover success -> returns BOTH driftedCopyIndices AND driftedDiagnostics!
    rt.setPopupHandler((popup) => {
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-approved",
        id: popup.id,
        result: {
          kind: "unlock",
          prfOutput: b64(prf1),
          prfSalt: b64(sharedSalt),
          credentialId: cred1Id,
          uv: true,
          driftedCopyIndices: [0],
          driftedDiagnostics: [diag0],
        },
      })
    })
    const tlOkWin = "preopen_tl_ok_123456789"
    const tlOkP = rt.rpc(
      "approveRelease",
      { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeSignedReleaseCtx("req_tl_ok") }] },
      tlOkWin,
    )
    rt.preopenWindow(tlOkWin)
    const tlOkRes = await tlOkP
    expect(tlOkRes).toMatchObject({ ok: true, result: { driftedCopyIndices: [0], driftedDiagnostics: [diag0] } })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // === 2. INLINE unlock with uiContext: all 5 paths ===
    // 2a. passkey_prf_mismatch -> click 「取消」 on OpenWithOther -> returns passkey_prf_mismatch + diagnostics!
    rt.setGetHandler(async () => ({
      rawId: cred0Raw.buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
    }))
    const inCancelP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue()
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open")
    })
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    const inCancelRes = await inCancelP
    expect(inCancelRes.ok).toBe(false)
    expect(inCancelRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })

    // 2b. passkey_prf_mismatch -> external abort (superseding operation) while OpenWithOther is open -> returns passkey_prf_mismatch + diagnostics!
    const inAbortP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue()
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open")
    })
    const supersedeP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    const inAbortRes = await inAbortP
    expect(inAbortRes.ok).toBe(false)
    expect(inAbortRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })
    // Cancel the superseding unlock cleanly (pure cancel -> NOT passkey_prf_mismatch)
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))).toBeDefined()
    })
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    const supersedeRes = await supersedeP
    expect(supersedeRes.ok).toBe(false)
    expect(supersedeRes.error?.code).not.toBe("passkey_prf_mismatch")

    // 2c. passkey_prf_mismatch -> timeout while OpenWithOther is open -> returns passkey_prf_mismatch + diagnostics!
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const inToP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
      await rt.clickContinue()
      await vi.waitFor(() => {
        expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open")
      })
      await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 2_000)
      const inToRes = await inToP
      expect(inToRes.ok).toBe(false)
      expect(inToRes.error).toMatchObject({ code: "passkey_prf_mismatch", diagnostics: diag0 })
    } finally {
      vi.useRealTimers()
    }

    // 2d. No prior mismatch: preserve the cancellation classification.
    const inPureP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))).toBeDefined()
    })
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    const inPureRes = await inPureP
    expect(inPureRes.ok).toBe(false)
    expect(inPureRes.error?.code).toBe("authorization_cancelled")

    // 2e. 2-key inline failover success -> returns BOTH driftedCopyIndices AND driftedDiagnostics!
    let inlineTry = 0
    rt.setGetHandler(async () => {
      inlineTry += 1
      if (inlineTry === 1) {
        return {
          rawId: cred0Raw.buffer,
          response: { authenticatorData: authDataWithFlags(0x1d) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
        }
      }
      return {
        rawId: cred1Raw.buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prf1).buffer } } }),
      }
    })
    const inOkP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue()
    await vi.waitFor(() => {
      expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open")
    })
    await rt.clickContinue()
    const inOkRes = await inOkP
    expect(inOkRes).toMatchObject({ ok: true, result: { driftedCopyIndices: [0], driftedDiagnostics: [diag0] } })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // === 3. Steward bonus #5 & #6: concurrent createReplacementPasskey + late step2 attempt buffer wipe ===
    const rtStep2 = await bootSandboxContext()
    const w1 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id }]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    const rotId = "rpc_conc_wipe_rot_12345"
    const srvNonce = "rpc_conc_wipe_srv_12345"
    const handle2 = b64(bytes(0x74, 32))
    const cred2Raw = bytes(0x53, 16)
    const cred2Id = b64(cred2Raw)
    const prf2 = bytes(0x63, 32)
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId: rotId,
      challengeId: "chg_cw",
      nonce: b64(bytes(0x81, 32)),
      expiresAt: new Date(Date.now() + 120_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    const b64u = (b: Uint8Array): string => Buffer.from(b).toString("base64url")
    const authAssert: SerializedCredential = {
      id: b64u(cred0Raw),
      rawId: cred0Id,
      type: "public-key",
      response: {
        clientDataJSON: b64(utf8.encode(JSON.stringify({
          type: "webauthn.get",
          origin: SANDBOX_ORIGIN,
          challenge: b64u(passkeyRotateAuthorizeChallengeBytes(authCtx)),
        }))),
        authenticatorData: b64(new Uint8Array([...createHash("sha256").update("sandbox.avibe.bot").digest(), 0x05, 0, 0, 0, 0])),
        signature: b64(bytes(0x33, 64)),
        userHandle: handle1,
      },
    }
    let step2Popup: unknown
    const latePrfBuf = new Uint8Array(prf2)
    const lateSaltBuf = new Uint8Array(sharedSalt)
    const createPayload = {
      rotationId: rotId,
      serverNonce: srvNonce,
      vaultUserHandle: handle2,
      authzRegistrationOptions: {
        challenge_id: "reg_cw",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: b64(bytes(0x82, 32)),
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
    }
    const attOnePass = b64(buildCborAttestationObject("bada5566-a7aa-401f-bd96-45619a55120d", cred2Raw))
    rtStep2.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        rtStep2.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: { kind: "passkey-rotate-unlock", assertion: authAssert, prfOutput: b64(prf0), prfSalt: b64(sharedSalt) },
        })
      } else if (req.kind === "passkey-rotate-create") {
        step2Popup = popup
        // Send attempt 1 (pauses inside deriveBits in phase === "creating")
        rtStep2.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_cw",
            credential: {
              id: b64u(cred2Raw),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: SANDBOX_ORIGIN, challenge: "AQID" }))),
                attestationObject: attOnePass,
              },
            },
          },
          prfOutput: new Uint8Array(prf2),
          prfSalt: new Uint8Array(sharedSalt),
        })
        // Send late/duplicate attempt 1 -> MUST wipe Uint8Array prfOutput & prfSalt to 0x00 immediately!
        rtStep2.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred2Id,
          registration: {
            challenge_id: "reg_cw",
            credential: {
              id: b64u(cred2Raw),
              rawId: cred2Id,
              type: "public-key",
              response: {
                clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: SANDBOX_ORIGIN, challenge: "AQID" }))),
                attestationObject: attOnePass,
              },
            },
          },
          prfOutput: latePrfBuf,
          prfSalt: lateSaltBuf,
        })
      }
    })
    const winA = "preopen_cw_auth_123456"
    const aP = rtStep2.rpc("authorizePasskeyRotate", { context: authCtx, wrapMeta: w1, existingProviderId: "apple_passwords" }, winA)
    rtStep2.preopenWindow(winA)
    expect((await aP).ok).toBe(true)

    let releaseFirstCreate!: () => void
    const firstCreateGate = new Promise<void>((r) => { releaseFirstCreate = r })
    let pausedCreate = false
    const origDeriveBits = crypto.subtle.deriveBits.bind(crypto.subtle)
    const deriveSpy = vi.spyOn(crypto.subtle, "deriveBits").mockImplementation(async (...args) => {
      if (!pausedCreate) {
        pausedCreate = true
        await firstCreateGate
      }
      return origDeriveBits(...args)
    })
    try {
      const firstCreateP = rtStep2.rpc("createReplacementPasskey", createPayload)
      await vi.waitFor(() => { expect(step2Popup).toBeDefined() })
      // Bonus #6: late/duplicate attempt buffers are zeroed immediately!
      expect(Array.from(latePrfBuf)).toEqual(new Array(32).fill(0))
      expect(Array.from(lateSaltBuf)).toEqual(new Array(32).fill(0))

      // Bonus #5: concurrent createReplacementPasskey while phase === "creating" rejects cleanly WITHOUT destroying the first create!
      const secondCreateRes = await rtStep2.rpc("createReplacementPasskey", createPayload)
      expect(secondCreateRes.ok).toBe(false)
      expect(secondCreateRes.error).toMatchObject({
        code: "rotation_session_invalid",
        message: "passkey creation is already in progress",
      })

      // Release first create -> MUST STILL SUCCEED!
      releaseFirstCreate()
      const firstCreateRes = await firstCreateP
      expect(firstCreateRes).toMatchObject({ ok: true, result: { providerId: "1password" } })
    } finally {
      deriveSpy.mockRestore()
    }
  }, 15_000)

  it("Gate Deputy 23369 + Steward 23336 real-window tests: zz_drift (A/B/C/D inline + G & cancel/close/timeout in real popup()) and Step-2 S2a exclusion/origin guard", async () => {
    const authDataWithFlags = (flags: number): ArrayBuffer => {
      const buf = new Uint8Array(37)
      buf.set(createHash("sha256").update("sandbox.avibe.bot").digest(), 0)
      buf[32] = flags
      return buf.buffer
    }
    const says = (raw: Uint8Array, prf: Uint8Array) => ({
      rawId: raw.slice().buffer,
      response: { authenticatorData: authDataWithFlags(0x1d) },
      getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prf).buffer } } }),
    })
    const diag = (copy_index: number) => ({
      auth_flags: { up: true, uv: true, be: true, bs: true },
      factor_match: "matched" as const,
      copy_index,
    })
    const wrong = bytes(0xff, 32)
    const makeSetup = async (n: 1 | 2, ids = true) => {
      const vmk = vault.newVmk()
      const salt = bytes(0x66, 32)
      const ks = [0, 1].slice(0, n).map((i) => ({ raw: bytes(0xa1 + i, 16), prf: bytes(0x61 + i, 32) }))
      const w = vault.withWrapMetaMetadata(
        await vault.buildWrapMeta(
          vmk,
          ks.map((k) => ({ kind: "passkey" as const, prfOutput: k.prf, prfSalt: salt, ...(ids ? { credentialId: b64(k.raw) } : {}) })),
        ),
        { rpId: "sandbox.avibe.bot", vaultUserHandle: b64(bytes(0x11, 32)) },
      )
      const rt = await bootSandboxContext()
      const uiCtx = {
        subject: "S",
        keys: ks.map((k, i) => ({ credentialId: b64(k.raw), providerId: (i ? "1password" : "apple_passwords") as "1password" | "apple_passwords" })),
      }
      return { vmk, salt, w, ks, rt, uiCtx }
    }

    // Scene A (inline): 1-key wrong once then right -> opens cleanly WITHOUT driftedCopyIndices naming copy 0 (driftedDiagnostics keeps audit trail)
    {
      const { w, ks, rt, uiCtx } = await makeSetup(1)
      let n = 0
      rt.setGetHandler(async () => says(ks[0].raw, ++n === 1 ? wrong : ks[0].prf))
      const p = rt.rpc("unlock", { wrapMeta: w, uiContext: uiCtx })
      await rt.clickContinue()
      await vi.waitFor(() => expect(rt.dom.card.querySelector("h1")?.textContent).not.toBe("Unlock vault"))
      await rt.clickContinue()
      const r = await p
      expect(r.ok).toBe(true)
      expect(r.result?.copyIndex).toBe(0)
      expect(r.result?.driftedCopyIndices).toBeUndefined()
      expect(r.result?.driftedDiagnostics).toEqual([diag(0)])
    }

    // Scene B (inline): 2-key both wrong once then copy 0 opens -> driftedCopyIndices=[1] ONLY (never accuses copy 0!)
    {
      const { w, ks, rt, uiCtx } = await makeSetup(2)
      let n = 0
      rt.setGetHandler(async () => {
        n += 1
        return n === 1 ? says(ks[0].raw, wrong) : n === 2 ? says(ks[1].raw, wrong) : says(ks[0].raw, ks[0].prf)
      })
      const p = rt.rpc("unlock", { wrapMeta: w, uiContext: uiCtx })
      await rt.clickContinue()
      await vi.waitFor(() => expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open"))
      await rt.clickContinue()
      await vi.waitFor(() => expect(rt.dom.card.querySelector("h1")?.textContent).toContain("Neither"))
      await rt.clickContinue()
      const r = await p
      expect(r.ok).toBe(true)
      expect(r.result?.copyIndex).toBe(0)
      expect(r.result?.driftedCopyIndices).toEqual([1])
      expect(r.result?.driftedDiagnostics).toEqual([diag(0), diag(1)])
    }

    // Scene C (inline): 2 copies without credential_id (factor_match: "unknown") -> NEVER guesses copy 0, returns passkey_prf_mismatch directly!
    {
      const { w, ks, rt, uiCtx } = await makeSetup(2, false)
      rt.setGetHandler(async () => says(ks[1].raw, wrong))
      const p = rt.rpc("unlock", { wrapMeta: w, uiContext: uiCtx })
      await rt.clickContinue()
      const r = await p
      expect(r.ok).toBe(false)
      expect(r.error).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "unknown" },
      })
    }

    // Scene D (inline): browser returns empty rawId on 2-copy root (factor_match: "unknown") -> NEVER guesses copy 0!
    {
      const { w, rt, uiCtx } = await makeSetup(2, true)
      rt.setGetHandler(async () => says(new Uint8Array(0), wrong))
      const p = rt.rpc("unlock", { wrapMeta: w, uiContext: uiCtx })
      await rt.clickContinue()
      const r = await p
      expect(r.ok).toBe(false)
      expect(r.error).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "unknown" },
      })
    }

    // Real top-level popup() harness (running real #mode=authorize main.ts!)
    async function bootRealPopup(
      wrapMeta: string,
      get: (o: CredentialRequestOptions) => Promise<unknown>,
      uiCtx?: Record<string, unknown>,
    ) {
      vi.resetModules()
      const events = new EventTarget()
      const posted: Array<Record<string, unknown>> = []
      const id = "popup-real-deputy-1234"
      const opener = { frames: [], postMessage: (m: Record<string, unknown>) => { posted.push(structuredClone(m)) } }
      const getCalls: CredentialRequestOptions[] = []
      const nav = {
        credentials: {
          get: vi.fn((o: CredentialRequestOptions) => { getCalls.push(o); return get(o) }),
          create: vi.fn(),
        },
        userAgent: "Macintosh",
        platform: "MacIntel",
        maxTouchPoints: 0,
      }
      const h = `#mode=authorize&id=${id}&locale=en&theme=dark`
      const win: Record<string, unknown> = {
        location: { origin: SANDBOX_ORIGIN, hostname: "sandbox.avibe.bot", href: `${SANDBOX_ORIGIN}/index.html${h}`, hash: h, search: "" },
        navigator: nav,
        opener,
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
        open: vi.fn(),
        close: vi.fn(),
      }
      win.self = win.top = win.parent = win
      vi.stubGlobal("window", win)
      vi.stubGlobal("navigator", nav)
      vi.stubGlobal("BroadcastChannel", undefined)
      const dom = installCardDocument(vi.stubGlobal)
      const mod = await import("./main")
      await vi.waitFor(() => expect(posted.some((m) => m.type === "authorization-ready")).toBe(true))
      const ev = new Event("message")
      Object.assign(ev, {
        origin: SANDBOX_ORIGIN,
        source: opener,
        data: {
          type: "authorization-request",
          build: BUILD,
          id,
          request: mod.serializeAuthorizationRequest({
            prompt: { title: { text: "Unlock" }, subtitle: { text: "Confirm" }, label: { text: "Continue" } },
            wrapMeta,
            passkey: "unlock",
            ...(uiCtx ? { uiContext: uiCtx } : {}),
          } as never),
        },
      })
      events.dispatchEvent(ev)
      const press = async (secondary = false) => {
        await vi.waitFor(
          () => expect(dom.card.querySelectorAll("button").find((b) => (secondary ? b.classList.contains("secondary") : !b.classList.contains("secondary")) && !b.disabled)).toBeTruthy(),
          { timeout: 2000, interval: 10 },
        )
        dom.card.querySelectorAll("button").find((b) => (secondary ? b.classList.contains("secondary") : !b.classList.contains("secondary")) && !b.disabled)!.click()
      }
      return { posted, dom, win, getCalls, press }
    }

    // Scene G (REAL popup): 1-key wrong once then right -> authorization-approved omits driftedCopyIndices while keeping driftedDiagnostics!
    {
      const vmk = vault.newVmk(), salt = bytes(0x66, 32), raw = bytes(0xa1, 16), good = bytes(0x61, 32)
      const w = await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: good, prfSalt: salt, credentialId: b64(raw) }])
      let n = 0
      const pop = await bootRealPopup(w, async () => says(raw, ++n === 1 ? wrong : good))
      await pop.press()
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-unlock-mismatch")).toBe(true))
      await pop.press()
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-approved")).toBe(true), { timeout: 2000 })
      const approved = pop.posted.find((m) => m.type === "authorization-approved")!.result as Record<string, unknown>
      expect(approved.driftedCopyIndices).toBeUndefined()
      expect(approved.driftedDiagnostics).toEqual([diag(0)])
    }

    // Real popup 2-key failover: Key 1 mismatch -> OpenWithOther -> cancel on Key 2 stays on Key 2 -> Key 2 succeeds with driftedCopyIndices=[0] & driftedDiagnostics=[diag(0)]!
    {
      const vmk = vault.newVmk(), salt = bytes(0x66, 32)
      const k0 = { raw: bytes(0xa1, 16), prf: bytes(0x61, 32) }
      const k1 = { raw: bytes(0xa2, 16), prf: bytes(0x62, 32) }
      const w = await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: k0.prf, prfSalt: salt, credentialId: b64(k0.raw) },
        { kind: "passkey", prfOutput: k1.prf, prfSalt: salt, credentialId: b64(k1.raw) },
      ])
      let n = 0
      const pop = await bootRealPopup(
        w,
        async () => {
          n += 1
          if (n === 1) return says(k0.raw, wrong)
          if (n === 2) throw new DOMException("cancelled", "NotAllowedError")
          return says(k1.raw, k1.prf)
        },
        {
          subject: "S",
          keys: [
            { credentialId: b64(k0.raw), providerId: "apple_passwords" },
            { credentialId: b64(k1.raw), providerId: "1password" },
          ],
        },
      )
      await pop.press()
      await vi.waitFor(() => expect(pop.dom.card.querySelector("h1")?.textContent).toContain("can no longer open"))
      await pop.press() // Try 2: cancelled Face ID on Key 2 -> stays pointing to Key 2!
      await vi.waitFor(() => expect(pop.getCalls.length).toBe(2))
      await pop.press() // Try 3: Key 2 succeeds!
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-approved")).toBe(true), { timeout: 2000 })
      const approved = pop.posted.find((m) => m.type === "authorization-approved")!.result as Record<string, unknown>
      expect(approved.driftedCopyIndices).toEqual([0])
      expect(approved.driftedDiagnostics).toEqual([diag(0)])
      // Call 2 & Call 3 MUST both target Key 2 (allowCredentials[0].id === k1.raw)
      const allow3 = (pop.getCalls[2].publicKey?.allowCredentials ?? []) as unknown as Array<{ id: Uint8Array }>
      expect(b64(new Uint8Array(allow3[0].id))).toBe(b64(k1.raw))
    }

    // Real popup Steward 23336: mismatch -> immediately posts authorization-unlock-mismatch (preserving diagnostics even on direct close/timeout!) AND clicking Cancel emits authorization-error(code: "passkey_prf_mismatch", diagnostics)!
    {
      const vmk = vault.newVmk(), salt = bytes(0x66, 32), raw = bytes(0xa1, 16), good = bytes(0x61, 32)
      const w = await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: good, prfSalt: salt, credentialId: b64(raw) }])
      const pop = await bootRealPopup(w, async () => says(raw, wrong))
      await pop.press()
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-unlock-mismatch")).toBe(true))
      expect(pop.posted.find((m) => m.type === "authorization-unlock-mismatch")).toMatchObject({ diagnostics: diag(0) })
      // User clicks Cancel on NothingOpens -> MUST emit passkey_prf_mismatch + diagnostics (NOT authorization_cancelled)!
      await pop.press(true)
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-error")).toBe(true))
      expect(pop.posted.find((m) => m.type === "authorization-error")).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: diag(0),
      })
    }

    // Real popup Steward 23336 pure cancel (no prior mismatch) -> still emits authorization_cancelled!
    {
      const vmk = vault.newVmk(), salt = bytes(0x66, 32), raw = bytes(0xa1, 16), good = bytes(0x61, 32)
      const w = await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: good, prfSalt: salt, credentialId: b64(raw) }])
      const pop = await bootRealPopup(w, async () => says(raw, good))
      await pop.press(true)
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-error")).toBe(true))
      expect(pop.posted.find((m) => m.type === "authorization-error")?.code).toBe("authorization_cancelled")
    }

    // Gate Deputy S2a (REAL Step-2 popup): refused passkey is excluded on retry; stranger sender & foreign origin feedback are ignored!
    {
      vi.resetModules()
      const events = new EventTarget()
      const posted: Array<Record<string, unknown>> = []
      const id = "popup-step2-s2a-12345"
      const opener = { frames: [], postMessage: (m: Record<string, unknown>) => { posted.push(structuredClone(m)) } }
      const creates: PublicKeyCredentialCreationOptions[] = []
      const badRaw = bytes(0xc3, 16)
      const noPrfCred = {
        id: "x",
        rawId: badRaw.slice().buffer,
        type: "public-key",
        authenticatorAttachment: "platform",
        response: {
          clientDataJSON: new ArrayBuffer(4),
          attestationObject: buildCborAttestationObject("bada5566-a7aa-401f-bd96-45619a55120d", badRaw).buffer,
          getTransports: () => [],
        },
        getClientExtensionResults: () => ({ prf: { enabled: false } }),
      }
      const nav = {
        credentials: {
          get: vi.fn(),
          create: vi.fn((o: { publicKey: PublicKeyCredentialCreationOptions }) => {
            creates.push(o.publicKey)
            return Promise.resolve(noPrfCred)
          }),
        },
        userAgent: "Macintosh",
        platform: "MacIntel",
        maxTouchPoints: 0,
      }
      const h = `#mode=authorize&id=${id}&locale=en&theme=dark`
      const win: Record<string, unknown> = {
        location: { origin: SANDBOX_ORIGIN, hostname: "sandbox.avibe.bot", href: `${SANDBOX_ORIGIN}/index.html${h}`, hash: h, search: "" },
        navigator: nav,
        opener,
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
        open: vi.fn(),
        close: vi.fn(),
      }
      win.self = win.top = win.parent = win
      vi.stubGlobal("window", win)
      vi.stubGlobal("navigator", nav)
      vi.stubGlobal("BroadcastChannel", undefined)
      const dom = installCardDocument(vi.stubGlobal)
      const mod = await import("./main")
      await vi.waitFor(() => expect(posted.some((m) => m.type === "authorization-ready")).toBe(true))
      const send = (data: Record<string, unknown>, source: unknown = opener, origin = SANDBOX_ORIGIN) => {
        const ev = new Event("message")
        Object.assign(ev, { origin, source, data: { build: BUILD, id, ...data } })
        events.dispatchEvent(ev)
      }
      const oldRaw = bytes(0xa1, 16)
      send({
        type: "authorization-request",
        request: mod.serializeAuthorizationRequest({
          kind: "passkey-rotate-create",
          rotationId: "r".repeat(20),
          mode: "add",
          existingProviderId: null,
          vaultHost: "app.avibe.bot",
          vaultUserHandle: b64(bytes(0x31, 32)),
          expiresAtMs: Date.now() + 60_000,
          prfSalt: b64(bytes(0x66, 32)),
          retriesRemaining: 5,
          interactiveStep2: true,
          authzRegistrationOptions: {
            challenge: "Y2hhbGxlbmdlLTEyMzQ1Njc4",
            rp: { id: "sandbox.avibe.bot", name: "A" },
            user: { id: b64(bytes(0x32, 32)), name: "a", displayName: "a" },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }],
            excludeCredentials: [{ type: "public-key", id: b64(oldRaw) }],
          },
        } as never),
      })
      const press = async () => {
        await vi.waitFor(() => expect(dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)).toBeTruthy())
        dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!.click()
      }
      await press()
      await vi.waitFor(() => expect(posted.some((m) => m.type === "passkey-rotate-step2-error" && m.code === "passkey_prf_unavailable")).toBe(true))
      expect(posted.find((m) => m.type === "passkey-rotate-step2-error")?.createdCredentialId).toBe(b64(badRaw))
      // Stranger source & foreign origin MUST be ignored while busy!
      send({ type: "passkey-rotate-step2-feedback", nextAttemptId: 9, refusal: null, retriesRemaining: 5, rejectedCredentialIds: [] }, { stranger: 1 })
      send({ type: "passkey-rotate-step2-feedback", nextAttemptId: 9, refusal: null, retriesRemaining: 5, rejectedCredentialIds: [] }, opener, "https://evil.test")
      await new Promise((r) => setTimeout(r, 30))
      expect(dom.card.querySelectorAll("button").some((b) => !b.disabled)).toBe(false)
      // Real opener feedback re-enables with rejectedCredentialIds=[badRaw] -> retry MUST exclude BOTH oldRaw AND badRaw!
      send({ type: "passkey-rotate-step2-feedback", nextAttemptId: 2, refusal: "unsupported", retriesRemaining: 4, rejectedCredentialIds: [b64(badRaw)] })
      await press()
      await vi.waitFor(() => expect(creates.length).toBe(2))
      const excluded2 = (creates[1].excludeCredentials ?? []).map((c) => b64(new Uint8Array(c.id as ArrayBuffer)))
      expect(excluded2).toContain(b64(oldRaw))
      expect(excluded2).toContain(b64(badRaw))
      expect(posted.at(-1)?.attemptId).toBe(2)
    }
  }, 20_000)

  it("PR #73: multi-failed passkey_prf_mismatch reports driftedCopyIndices + driftedDiagnostics (popup cancel/close/timeout + real popup() + inline), approveRelease/reveal/sign return opening copyIndex + rootUnlockProof on unlock, and Gate Deputy Scene H stays on Key 2", async () => {
    // 0. Closed RpcError sanitizer boundary checks
    const dirtyErr = new RpcError(
      "passkey_prf_mismatch",
      undefined,
      false,
      { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched", copy_index: 1 },
      {
        driftedCopyIndices: [1, 0, 1],
        driftedDiagnostics: [
          { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched", copy_index: 1, extra: "drop" } as never,
          { auth_flags: { up: true, uv: true, be: false, bs: false }, factor_match: "matched", copy_index: 0 },
        ],
      },
    )
    expect(dirtyErr.toPayload()).toEqual({
      code: "passkey_prf_mismatch",
      message: "passkey PRF mismatch: the passkey returned a different key than the one that protects this vault",
      retryable: false,
      diagnostics: { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched", copy_index: 1 },
      driftedCopyIndices: [0, 1],
      driftedDiagnostics: [
        { auth_flags: { up: true, uv: true, be: false, bs: false }, factor_match: "matched", copy_index: 0 },
        { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched", copy_index: 1 },
      ],
    })
    // Invalid indices or non-mismatch codes never carry driftedCopyIndices / driftedDiagnostics
    expect(new RpcError("passkey_prf_mismatch", undefined, false, undefined, { driftedCopyIndices: [-1] }).toPayload().driftedCopyIndices).toBeUndefined()
    expect(new RpcError("authorization_cancelled", "cancel", true, undefined, { driftedCopyIndices: [0] }).toPayload().driftedCopyIndices).toBeUndefined()

    const rt = await bootSandboxContext()
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x7e, 32)
    const cred0Raw = bytes(0x55, 16)
    const cred1Raw = bytes(0x56, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const prf0 = bytes(0x65, 32)
    const prf1 = bytes(0x66, 32)
    const prfDrifted = bytes(0x6f, 32)
    const handle1 = b64(bytes(0x75, 32))
    const daemonPriv = bytes(0x76, 32)
    const daemonMeta: vault.VaultRootMetadata = {
      daemon: { verificationKeys: [{ keyId: "dk_73", alg: "ed25519", publicKey: b64(ed25519.getPublicKey(daemonPriv)) }] },
    }
    const wrap2Base = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [
        { kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id },
        { kind: "passkey", prfOutput: prf1, prfSalt: sharedSalt, credentialId: cred1Id },
      ]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    const wrap2 = vault.withRootMetadata(wrap2Base, await vault.protectRootMetadata(vmk, daemonMeta, wrap2Base))
    const expectedProof = await vault.computeRootUnlockProof(vmk, wrap2)
    const uiContext = {
      subject: "STRIPE_LIVE_KEY",
      keys: [
        { credentialId: cred0Id, providerId: "apple_passwords" as const, createdAt: "2026-12-01T00:00:00Z" },
        { credentialId: cred1Id, providerId: "1password" as const, createdAt: "2026-12-10T00:00:00Z" },
      ],
    }
    const sealed = await vault.sealProtected(utf8.encode("sk_live_pr73"), vmk, { name: "STRIPE_LIVE_KEY", kind: "static" })
    const packed = vault.packProtectedRecord(sealed, wrap2, { kind: "static", name: "STRIPE_LIVE_KEY" })
    const avaultPub = (await vault.generateStandardUpgradeKeypair()).publicKeyB64
    const fp = await vault.avaultPublicKeyFingerprint(avaultPub)
    const opHash = vault.bytesToHexString(await vault.blindBoxAgentDeliverOperationHash("STRIPE_LIVE_KEY", 300))
    const makeRelCtx = (reqId: string) => {
      const expIso = new Date(Date.now() + 180_000).toISOString()
      const unsigned = {
        v: 2 as const,
        purpose: "agent-deliver" as const,
        requestId: reqId,
        grantId: `grt_${reqId}`,
        display: {
          secrets: [{ name: "STRIPE_LIVE_KEY", kind: "static" as const }],
          sessionLabel: "对账",
          command: "python settle.py",
          egress: "api.stripe.com",
          source: { env: ["STRIPE_LIVE_KEY"] },
          grantTtlSeconds: 300,
        },
        release: {
          name: "STRIPE_LIVE_KEY",
          ttlSecs: 300,
          approvalNonce: Array.from({ length: 16 }, (_, i) => i + 1),
          approvalExpiresAtUnix: Math.floor(Date.parse(expIso) / 1000),
          operationHash: opHash,
        },
        agent: { publicKey: { public_key: avaultPub, fingerprint: fp }, fingerprint: fp },
        expiresAt: expIso,
      }
      const placeholder = { ...unsigned, signature: { alg: "ed25519" as const, keyId: "dk_73", value: "" } }
      return {
        ...unsigned,
        signature: {
          alg: "ed25519" as const,
          keyId: "dk_73",
          value: b64(ed25519.sign(utf8.encode(signedOperationContextMessage(placeholder)), daemonPriv)),
        },
      }
    }
    const diag0 = { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched" as const, copy_index: 0 }
    const diag1 = { auth_flags: { up: true, uv: true, be: true, bs: true }, factor_match: "matched" as const, copy_index: 1 }

    // === 1. Designer 23468 #1: BOTH keys fail (0 & 1) -> cancel, direct close, AND timeout all report driftedCopyIndices=[0, 1] + driftedDiagnostics=[diag0, diag1] + diagnostics=diag1 ===
    // 1a. Top-level popup: both fail -> Cancel
    rt.setPopupHandler((popup) => {
      rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 0, diagnostics: diag0 })
      rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 1, diagnostics: diag1 })
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-error",
        id: popup.id,
        code: "passkey_prf_mismatch",
        diagnostics: diag1,
        driftedCopyIndices: [0, 1],
        driftedDiagnostics: [diag0, diag1],
      })
    })
    const winBothC = "preopen_both_c_1234567"
    const bothCP = rt.rpc("approveRelease", { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRelCtx("req_73_bc") }] }, winBothC)
    rt.preopenWindow(winBothC)
    const bothCRes = await bothCP
    expect(bothCRes.ok).toBe(false)
    expect(bothCRes.error).toMatchObject({
      code: "passkey_prf_mismatch",
      diagnostics: diag1,
      driftedCopyIndices: [0, 1],
      driftedDiagnostics: [diag0, diag1],
    })

    // 1b & 1c. Top-level popup: both fail -> direct window close AND timeout (iframe-side accumulation!)
    vi.useFakeTimers()
    try {
      rt.setPopupHandler((popup) => {
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 0, diagnostics: diag0 })
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 1, diagnostics: diag1 })
        popup.closed = true
      })
      const winBothX = "preopen_both_x_1234567"
      const bothXP = rt.rpc("approveRelease", { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRelCtx("req_73_bx") }] }, winBothX)
      rt.preopenWindow(winBothX)
      await vi.advanceTimersByTimeAsync(4_000)
      const bothXRes = await bothXP
      expect(bothXRes.ok).toBe(false)
      expect(bothXRes.error).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: diag1,
        driftedCopyIndices: [0, 1],
        driftedDiagnostics: [diag0, diag1],
      })

      rt.setPopupHandler((popup) => {
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 0, diagnostics: diag0 })
        rt.dispatch(popup, { build: BUILD, type: "authorization-unlock-mismatch", id: popup.id, copyIndex: 1, diagnostics: diag1 })
      })
      const winBothT = "preopen_both_t_1234567"
      const bothTP = rt.rpc("approveRelease", { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRelCtx("req_73_bt") }] }, winBothT)
      rt.preopenWindow(winBothT)
      await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 2_000)
      const bothTRes = await bothTP
      expect(bothTRes.ok).toBe(false)
      expect(bothTRes.error).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: diag1,
        driftedCopyIndices: [0, 1],
        driftedDiagnostics: [diag0, diag1],
      })
    } finally {
      vi.useRealTimers()
    }

    // 1d. Inline unlock with uiContext: both keys fail -> Cancel -> driftedCopyIndices=[0, 1] + driftedDiagnostics=[diag0, diag1]
    let inlineFailTry = 0
    rt.setGetHandler(async () => {
      inlineFailTry += 1
      const raw = inlineFailTry === 1 ? cred0Raw : cred1Raw
      return {
        rawId: raw.slice().buffer,
        response: { authenticatorData: authDataWithFlags(0x1d) },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
      }
    })
    const inlineBothP = rt.rpc("unlock", { wrapMeta: wrap2, uiContext })
    await rt.clickContinue()
    await vi.waitFor(() => expect(rt.dom.card.querySelector("h1")?.textContent).toContain("can no longer open"))
    await rt.clickContinue()
    await vi.waitFor(() => expect(rt.dom.card.querySelector("h1")?.textContent).toContain("Neither"))
    rt.dom.card.querySelectorAll("button").find((b) => b.classList.contains("secondary"))!.click()
    const inlineBothRes = await inlineBothP
    expect(inlineBothRes.ok).toBe(false)
    expect(inlineBothRes.error).toMatchObject({
      code: "passkey_prf_mismatch",
      diagnostics: diag1,
      driftedCopyIndices: [0, 1],
      driftedDiagnostics: [diag0, diag1],
    })

    // === 2. Steward 23489 #2: Opening copyIndex (+ rootSha256 + rootUnlockProof) on approveRelease, reveal, and sign ===
    // 2a. approveRelease unlocking with Key 2 (copyIndex: 1) + failover drift on Key 1
    rt.setPopupHandler((popup) => {
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-approved",
        id: popup.id,
        result: {
          kind: "unlock",
          prfOutput: b64(prf1),
          prfSalt: b64(sharedSalt),
          credentialId: cred1Id,
          uv: true,
          driftedCopyIndices: [0],
          driftedDiagnostics: [diag0],
        },
      })
    })
    const winRelOk = "preopen_73_rel_ok_1234"
    const relOkP = rt.rpc("approveRelease", { uiContext, items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRelCtx("req_73_ok") }] }, winRelOk)
    rt.preopenWindow(winRelOk)
    const relOkRes = await relOkP
    expect(relOkRes).toMatchObject({
      ok: true,
      result: {
        copyIndex: 1,
        rootSha256: expectedProof.rootSha256,
        rootUnlockProof: expectedProof.rootUnlockProof,
        driftedCopyIndices: [0],
        driftedDiagnostics: [diag0],
      },
    })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // 2b. reveal unlocking with Key 2 (copyIndex: 1) -> returns copyIndex, rootSha256, rootUnlockProof!
    const makeRevealCtx = (reqId: string) => {
      const unsigned = {
        v: 2 as const,
        purpose: "reveal" as const,
        requestId: reqId,
        display: { secrets: [{ name: "STRIPE_LIVE_KEY", kind: "static" as const }] },
        release: { name: "STRIPE_LIVE_KEY", envelopeHash: { alg: "sha256" as const, digest: revealEnvelopeHash(packed) } },
        expiresAt: new Date(Date.now() + 180_000).toISOString(),
        signature: { alg: "ed25519" as const, keyId: "dk_73", value: "" },
      }
      unsigned.signature.value = b64(ed25519.sign(utf8.encode(signedOperationContextMessage(unsigned)), daemonPriv))
      return unsigned
    }
    rt.setPopupHandler((popup, req) => {
      if (req.kind === "protected-display") {
        rt.dispatch(popup, { build: BUILD, type: "authorization-approved", id: popup.id, result: { kind: "displayed" } })
        return
      }
      rt.dispatch(popup, {
        build: BUILD,
        type: "authorization-approved",
        id: popup.id,
        result:
          req.passkey === "unlock"
            ? { kind: "unlock", prfOutput: b64(prf1), prfSalt: b64(sharedSalt), credentialId: cred1Id, uv: true }
            : { kind: "confirmed" },
      })
    })
    const winRev1 = "preopen_73_rev1_123456"
    const rev1P = rt.rpc("reveal", { items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRevealCtx("req_73_rev1") }] }, winRev1)
    rt.preopenWindow(winRev1)
    const rev1Res = await rev1P
    expect(rev1Res).toMatchObject({
      ok: true,
      result: {
        completed: true,
        copyIndex: 1,
        rootSha256: expectedProof.rootSha256,
        rootUnlockProof: expectedProof.rootUnlockProof,
      },
    })
    // Subsequent reveal while ALREADY unlocked omits copyIndex / rootUnlockProof!
    const winRev2 = "preopen_73_rev2_123456"
    const rev2P = rt.rpc("reveal", { items: [{ material: { name: "STRIPE_LIVE_KEY", envelope: packed }, context: makeRevealCtx("req_73_rev2") }] }, winRev2)
    rt.preopenWindow(winRev2)
    const rev2Res = await rev2P
    expect(rev2Res).toMatchObject({ ok: true, result: { completed: true } })
    expect(rev2Res.result?.copyIndex).toBeUndefined()
    expect(rev2Res.result?.rootUnlockProof).toBeUndefined()
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // 2c. sign (locked -> unlocks with Key 2) -> returns copyIndex: 1, rootSha256, rootUnlockProof!
    const secpPriv = bytes(0x41, 32)
    const secpPubHex = bytesToHex(secp256k1.getPublicKey(secpPriv))
    const keyCtx: vault.ProtectedRecordContext = { name: "SIGN_KEY_73", kind: "keypair", publicKey: secpPubHex }
    const sealedKey = await vault.sealProtected(secpPriv, vmk, keyCtx)
    const packedKey = vault.packProtectedRecord(sealedKey, wrap2, keyCtx)
    const canonicalPreimage = "avault-agent-operation:v1\nsign-73-msg"
    const digestHex = bytesToHex(createHash("sha256").update(canonicalPreimage).digest())
    const signingContext = {
      kind: "avault-agent-operation" as const,
      canonicalPreimage,
      digestAlgorithm: "avault-operation-hash-v1" as const,
      digest: digestHex,
    }
    const signCtx = {
      v: 2 as const,
      purpose: "sign" as const,
      requestId: "req_73_sign1",
      display: { secrets: [{ name: "SIGN_KEY_73", kind: "keypair" as const }], sessionLabel: "对账" },
      release: {
        name: "SIGN_KEY_73",
        scheme: "schnorr-secp256k1-bip340" as const,
        digest: digestHex,
        publicKey: secpPubHex,
        signingContext: structuredClone(signingContext),
      },
      expiresAt: new Date(Date.now() + 180_000).toISOString(),
      signature: { alg: "ed25519" as const, keyId: "dk_73", value: "" },
    }
    signCtx.signature.value = b64(ed25519.sign(utf8.encode(signedOperationContextMessage(signCtx)), daemonPriv))
    const winSign = "preopen_73_sign_123456"
    const signP = rt.rpc(
      "sign",
      {
        material: { name: "SIGN_KEY_73", envelope: packedKey },
        scheme: "schnorr-secp256k1-bip340",
        signingContext,
        context: signCtx,
      },
      winSign,
    )
    const signPop = rt.preopenWindow(winSign)
    const signRes = await signP
    signPop.close()
    expect(signRes.error).toBeUndefined()
    expect(signRes).toMatchObject({
      ok: true,
      result: {
        scheme: "schnorr-secp256k1-bip340",
        copyIndex: 1,
        rootSha256: expectedProof.rootSha256,
        rootUnlockProof: expectedProof.rootUnlockProof,
      },
    })
    expect((await rt.rpc("lock", {})).ok).toBe(true)

    // === 3. Real top-level popup(): multi-failed error reporting (0 & 1 fail -> Cancel) + Gate Deputy 23446 Scene H ===
    async function bootRealPopup73(
      wrapMeta: string,
      get: (o: CredentialRequestOptions) => Promise<unknown>,
    ) {
      vi.resetModules()
      const events = new EventTarget()
      const posted: Array<Record<string, unknown>> = []
      const id = "popup-pr73-real-123456"
      const opener = { frames: [], postMessage: (m: Record<string, unknown>) => { posted.push(structuredClone(m)) } }
      const nav = { credentials: { get: vi.fn(get), create: vi.fn() }, userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 }
      const h = `#mode=authorize&id=${id}&locale=en&theme=dark`
      const win: Record<string, unknown> = {
        location: { origin: SANDBOX_ORIGIN, hostname: "sandbox.avibe.bot", href: `${SANDBOX_ORIGIN}/index.html${h}`, hash: h, search: "" },
        navigator: nav,
        opener,
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
        open: vi.fn(),
        close: vi.fn(),
      }
      win.self = win.top = win.parent = win
      vi.stubGlobal("window", win)
      vi.stubGlobal("navigator", nav)
      vi.stubGlobal("BroadcastChannel", undefined)
      const dom = installCardDocument(vi.stubGlobal)
      const mod = await import("./main")
      await vi.waitFor(() => expect(posted.some((m) => m.type === "authorization-ready")).toBe(true))
      const ev = new Event("message")
      Object.assign(ev, {
        origin: SANDBOX_ORIGIN,
        source: opener,
        data: {
          type: "authorization-request",
          build: BUILD,
          id,
          request: mod.serializeAuthorizationRequest({
            prompt: { title: { text: "Unlock" }, subtitle: { text: "Confirm" }, label: { text: "Continue" } },
            wrapMeta,
            passkey: "unlock",
          } as never),
        },
      })
      events.dispatchEvent(ev)
      const press = async (secondary = false) => {
        await vi.waitFor(
          () => expect(dom.card.querySelectorAll("button").find((b) => (secondary ? b.classList.contains("secondary") : !b.classList.contains("secondary")) && !b.disabled)).toBeTruthy(),
          { timeout: 2000, interval: 10 },
        )
        dom.card.querySelectorAll("button").find((b) => (secondary ? b.classList.contains("secondary") : !b.classList.contains("secondary")) && !b.disabled)!.click()
      }
      return { posted, dom, press }
    }

    // 3a. Real popup(): BOTH keys fail -> Cancel on NothingOpens -> authorization-error carries driftedCopyIndices=[0, 1] + driftedDiagnostics=[diag0, diag1] + diagnostics=diag1
    {
      const ks = [0, 1].map((i) => ({ raw: bytes(0xa1 + i, 16), prf: bytes(0x61 + i, 32) }))
      const w = await vault.buildWrapMeta(
        vmk,
        ks.map((k) => ({ kind: "passkey" as const, prfOutput: k.prf, prfSalt: sharedSalt, credentialId: b64(k.raw) })),
      )
      let n = 0
      const pop = await bootRealPopup73(w, async () => {
        n += 1
        const k = n === 1 ? ks[0] : ks[1]
        return {
          rawId: k.raw.slice().buffer,
          response: { authenticatorData: authDataWithFlags(0x1d) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfDrifted).buffer } } }),
        }
      })
      await pop.press()
      await vi.waitFor(() => expect(pop.posted.filter((m) => m.type === "authorization-unlock-mismatch")).toHaveLength(1))
      await pop.press()
      await vi.waitFor(() => expect(pop.posted.filter((m) => m.type === "authorization-unlock-mismatch")).toHaveLength(2))
      await pop.press(true) // Cancel on NothingOpens
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-error")).toBe(true))
      expect(pop.posted.find((m) => m.type === "authorization-error")).toMatchObject({
        code: "passkey_prf_mismatch",
        diagnostics: diag1,
        driftedCopyIndices: [0, 1],
        driftedDiagnostics: [diag0, diag1],
      })
    }

    // 3b. Gate Deputy 23446 Scene H (REAL popup): two keys, Key 1 fails, user cancels Face ID TWICE on Key 2, tries again -> asked === ["a1+a2", "a2", "a2", "a2"] (NEVER bounces back to Key 1!)
    {
      const salt = bytes(0x66, 32)
      const ks = [0, 1].map((i) => ({ raw: bytes(0xa1 + i, 16), prf: bytes(0x61 + i, 32) }))
      const w = await vault.buildWrapMeta(
        vmk,
        ks.map((k) => ({ kind: "passkey" as const, prfOutput: k.prf, prfSalt: salt, credentialId: b64(k.raw) })),
      )
      let n = 0
      const asked: string[] = []
      const pop = await bootRealPopup73(w, async (o) => {
        const allow = (o.publicKey?.allowCredentials ?? []) as unknown as Array<{ id: Uint8Array }>
        asked.push(allow.map((c) => Buffer.from(c.id).toString("hex").slice(0, 2)).join("+"))
        n += 1
        if (n === 2 || n === 3) throw new DOMException("x", "NotAllowedError")
        const k = n === 1 ? { raw: ks[0].raw, prf: bytes(0xff, 32) } : ks[1]
        return {
          rawId: k.raw.slice().buffer,
          response: { authenticatorData: authDataWithFlags(0x1d) },
          getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(k.prf).buffer } } }),
        }
      })
      for (let i = 0; i < 4; i++) {
        await pop.press()
        await new Promise((r) => setTimeout(r, 60))
      }
      await vi.waitFor(() => expect(pop.posted.some((m) => m.type === "authorization-approved")).toBe(true), { timeout: 2000 })
      const approved = pop.posted.find((m) => m.type === "authorization-approved")!.result as Record<string, unknown>
      expect(asked).toEqual(["a1+a2", "a2", "a2", "a2"])
      expect(approved.driftedCopyIndices).toEqual([0])
      expect(approved.driftedDiagnostics).toEqual([diag0])
    }
  }, 20_000)

  it("PR #73 4-layer store independence RPC: Layer 2 hard refusal (same unlisted synced AAGUID, no override), Layer 3 unknown-store-unconfirmed -> top-level confirm returns confirmUnverifiedStore: true, and host allowUnverifiedStoreConfirm rejected", async () => {
    const rt = await bootSandboxContext()
    const vmk = vault.newVmk()
    const sharedSalt = bytes(0x7c, 32)
    const cred0Raw = bytes(0x5a, 16)
    const cred1Raw = bytes(0x5b, 16)
    const cred2Raw = bytes(0x5c, 16)
    const cred0Id = b64(cred0Raw)
    const cred1Id = b64(cred1Raw)
    const cred2Id = b64(cred2Raw)
    const prf0 = bytes(0x6a, 32)
    const prf1 = bytes(0x6b, 32)
    const prf2 = bytes(0x6c, 32)
    const handle1 = b64(bytes(0x7a, 32))
    const handle2 = b64(bytes(0x7b, 32))
    const unlistedA = "11223344-5566-7788-99aa-bbccddeeff00"
    const unlistedB = "aabbccdd-1122-3344-5566-778899001122"
    const b64uLocal = (b: Uint8Array): string => Buffer.from(b).toString("base64url")

    const w1 = vault.withWrapMetaMetadata(
      await vault.buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf0, prfSalt: sharedSalt, credentialId: cred0Id }]),
      { rpId: "sandbox.avibe.bot", vaultUserHandle: handle1 },
    )
    const rotId = "rpc_4layer_rot_1234567"
    const srvNonce = "rpc_4layer_srv_1234567"
    const authCtx: PasskeyRotateAuthorizeContext = {
      v: 1,
      mode: "add",
      purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
      rotationId: rotId,
      challengeId: "chg_4layer_rpc",
      nonce: b64(bytes(0x8a, 32)),
      expiresAt: new Date(Date.now() + 120_000).toISOString(),
      rpId: "sandbox.avibe.bot",
      origin: SANDBOX_ORIGIN,
      vaultHost: "app.avibe.bot",
      protectedCount: 0,
      oldRootSha256: rootWrapMetaSha256(w1),
      factors: [{ factorId: "f0", credentialId: cred0Id }],
    }
    const authAssert: SerializedCredential = {
      id: b64uLocal(cred0Raw),
      rawId: cred0Id,
      type: "public-key",
      response: {
        clientDataJSON: b64(utf8.encode(JSON.stringify({
          type: "webauthn.get",
          origin: SANDBOX_ORIGIN,
          challenge: b64uLocal(passkeyRotateAuthorizeChallengeBytes(authCtx)),
        }))),
        authenticatorData: b64(new Uint8Array([...createHash("sha256").update("sandbox.avibe.bot").digest(), 0x05, 0, 0, 0, 0])),
        signature: b64(bytes(0x33, 64)),
        userHandle: handle1,
      },
    }
    const makeReg = (credRaw: Uint8Array, credId: string, aaguidHex: string) => ({
      challenge_id: "reg_4l",
      credential: {
        id: b64uLocal(credRaw),
        rawId: credId,
        type: "public-key" as const,
        response: {
          clientDataJSON: b64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: SANDBOX_ORIGIN, challenge: "AQID" }))),
          attestationObject: b64(buildCborAttestationObject(aaguidHex, credRaw, 0x5d)),
        },
      },
    })

    // Reject host-supplied allowUnverifiedStoreConfirm fail-closed
    const hostReject = await rt.rpc("createReplacementPasskey", {
      rotationId: rotId,
      serverNonce: srvNonce,
      vaultUserHandle: handle2,
      allowUnverifiedStoreConfirm: true,
      authzRegistrationOptions: { challenge_id: "reg_4l", webauthn: { rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" }, user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" }, challenge: "AQID", excludeCredentials: [{ type: "public-key", id: cred0Id }] } },
    })
    expect(hostReject.ok).toBe(false)
    expect(hostReject.error?.code).toBe("invalid_payload")

    const feedbackLog: Array<Record<string, unknown>> = []
    let activeStep2Popup: { id: string } | undefined
    const l2PrfBuf = new Uint8Array(prf1)
    const l3PrfBuf = new Uint8Array(prf2)

    rt.setPopupHandler((popup, req) => {
      if (req.kind === "passkey-rotate-authorize") {
        rt.dispatch(popup, {
          build: BUILD,
          type: "authorization-approved",
          id: popup.id,
          result: { kind: "passkey-rotate-unlock", assertion: authAssert, prfOutput: b64(prf0), prfSalt: b64(sharedSalt) },
        })
      } else if (req.kind === "passkey-rotate-create") {
        activeStep2Popup = popup
        // Attempt 1: Layer 2 same unlisted synced AAGUID -> hard refused ("same-place"), NO confirmAttemptId, wipes l2PrfBuf!
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: 1,
          credentialId: cred1Id,
          registration: makeReg(cred1Raw, cred1Id, unlistedA),
          prfOutput: l2PrfBuf,
          prfSalt: new Uint8Array(sharedSalt),
        })
      }
    })
    rt.setPopupMessageHandler((popup, msg) => {
      if (msg.type !== "passkey-rotate-step2-feedback") return
      feedbackLog.push(msg)
      if (feedbackLog.length === 1) {
        expect(msg.refusal).toBe("same-place")
        expect(msg.confirmAttemptId).toBeUndefined()
        expect(Array.from(l2PrfBuf)).toEqual(new Array(32).fill(0))
        // Attempt 2: Different unlisted AAGUID -> Layer 3 parks candidate ("unknown-store-unconfirmed") with confirmAttemptId!
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-attempt",
          id: popup.id,
          attemptId: msg.nextAttemptId as number,
          credentialId: cred2Id,
          registration: makeReg(cred2Raw, cred2Id, unlistedB),
          prfOutput: l3PrfBuf,
          prfSalt: new Uint8Array(sharedSalt),
        })
      } else if (feedbackLog.length === 2) {
        expect(msg.refusal).toBe("unknown-store-unconfirmed")
        expect(typeof msg.confirmAttemptId).toBe("number")
        // User clicks quiet confirm link inside top-level window -> confirmUnverifiedStore: true!
        rt.dispatch(popup, {
          build: BUILD,
          type: "passkey-rotate-step2-confirm-legacy-apple",
          id: popup.id,
          attemptId: msg.confirmAttemptId as number,
        })
      }
    })

    const winAuth = "preopen_4layer_auth_123"
    const authResP = rt.rpc(
      "authorizePasskeyRotate",
      { context: authCtx, wrapMeta: w1, existingProviderId: "unknown", existingAaguid: unlistedA },
      winAuth,
    )
    rt.preopenWindow(winAuth)
    expect((await authResP).ok).toBe(true)

    const createRes = await rt.rpc("createReplacementPasskey", {
      rotationId: rotId,
      serverNonce: srvNonce,
      vaultUserHandle: handle2,
      existingProviderId: "unknown",
      existingAaguid: unlistedA,
      authzRegistrationOptions: {
        challenge_id: "reg_4l",
        webauthn: {
          rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
          user: { id: handle2, name: "avibe-vault", displayName: "Avibe Vault" },
          challenge: "AQID",
          excludeCredentials: [{ type: "public-key", id: cred0Id }],
        },
      },
    })
    expect(activeStep2Popup).toBeDefined()
    expect(createRes).toMatchObject({
      ok: true,
      result: {
        aaguid: unlistedB,
        providerId: "unknown",
        independence: "unverified",
        confirmUnverifiedStore: true,
      },
    })
    expect(createRes.result?.confirmLegacyNotApple).toBeUndefined()
    expect(Array.from(l3PrfBuf)).toEqual(new Array(32).fill(0))
  })
})
