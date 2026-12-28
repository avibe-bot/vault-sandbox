import { createHash } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { hexToBytes } from "@noble/curves/utils.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { stableJson } from "./operationContext"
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
import { BUILD, CHANNEL, VERSION } from "./rpc"
import { STANDARD_REVEAL_PURPOSE, standardRevealChallenge, type StandardRevealContext } from "./standardReveal"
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
    postMessage: (msg: Record<string, unknown>) => void
    close: ReturnType<typeof vi.fn>
    focus: ReturnType<typeof vi.fn>
  }> = []
  let onPopupRequest: (popup: (typeof openedPopups)[number], req: Record<string, unknown>) => void = () => {}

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
        close: vi.fn(() => { popup.closed = true }),
        focus: vi.fn(),
        postMessage(msg: Record<string, unknown>) {
          if (msg.type === "authorization-request" && msg.request && typeof msg.request === "object") {
            const req = msg.request as Record<string, unknown>
            popup.requests.push(req)
            onPopupRequest(popup, req)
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
    getCalls,
    openedPopups,
    setGetHandler: (fn: (opts: CredentialRequestOptions) => Promise<unknown>) => { getImpl = fn },
    setPopupHandler: (fn: typeof onPopupRequest) => { onPopupRequest = fn },
    preopenWindow: (id: string) => {
      let timer: ReturnType<typeof setInterval> | null = null
      const popup = {
        id,
        closed: false,
        requests: [] as Array<Record<string, unknown>>,
        close: vi.fn(() => {
          popup.closed = true
          if (timer) { clearInterval(timer); timer = null }
        }),
        focus: vi.fn(),
        postMessage(msg: Record<string, unknown>) {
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
      result: { state: "unlocked", copyIndex: 0, credentialId: cred1Id },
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
      result: { state: "unlocked", copyIndex: 1, credentialId: cred2Id },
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
      "rotation_id",
    ])
    expect(revokeReply.result!.rewrapped_digest).toBe(
      computeRewrappedRecordsDigest(revokeReply.result!.rewrapped_records as never),
    )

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
})
