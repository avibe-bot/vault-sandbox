import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"

import { stableJson } from "./operationContext"
import {
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_CONTEXT_SIG_DOMAIN,
  PASSKEY_ROTATE_HANDOFF_TTL_MS,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  cancelPasskeyRotateSession,
  hasActivePasskeyRotateSession,
  passkeyRotateAuthorizeChallengeBytes,
  passkeyRotateVerifyChallengeBytes,
  rootWrapMetaSha256,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import { HD_PROFILE, deriveHdAccounts, encodeHdSeedOnlyPayload } from "./protectedHd"
import { BUILD, CHANNEL, VERSION } from "./rpc"
import {
  buildWrapMeta,
  bytesToBase64,
  newPasskeyPrfSalt,
  newVmk,
  openProtected,
  openRootMetadata,
  packProtectedRecord,
  protectRootMetadata,
  sealProtected,
  unpackProtectedRecord,
  unwrapVmk,
  verifyDaemonBindingSignature,
  withRootMetadata,
  withWrapMetaMetadata,
  type ProtectedRecordContext,
  type ProtectedRecordEnvelope,
  type VaultRootMetadata,
} from "./vaultCrypto"
import { commitUnlockedVmk, resetVaultSessionForTests, scopeIdFromVaultUserHandle, scopeIdFromWrapMeta } from "./vaultLifecycle"
import type { AuthzRegistration, SerializedCredential } from "./webauthn"

const sandboxOrigin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const parentHost = "app.avibe.bot"
const utf8 = new TextEncoder()

const messages = new EventTarget()
const replies = new Map<string, (value: Reply) => void>()
const readyOperations: string[] = []

const oldCredBytes = new Uint8Array([11, 22, 33, 44, 55, 66, 77, 88])
const oldCredId = bytesToBase64(oldCredBytes)
const newCredBytes = new Uint8Array([99, 88, 77, 66, 55, 44, 33, 22])
const newCredId = bytesToBase64(newCredBytes)

const oldHandle = bytesToBase64(new Uint8Array(32).fill(0x11))
const newHandle = bytesToBase64(new Uint8Array(32).fill(0x22))
const oldUserHandleInAssertion = bytesToBase64(new Uint8Array(16).fill(0x33))

const oldPrfOutput = new Uint8Array(32).fill(0x4a)
const oldPrfSalt = newPasskeyPrfSalt()
const newPrfOutput = new Uint8Array(32).fill(0x5b)
const newPrfSalt = newPasskeyPrfSalt()

const daemonPriv = new Uint8Array(32).fill(0x7c)
const daemonKeyId = "daemon-test-key-1"
const daemonRootMeta: VaultRootMetadata = {
  daemon: {
    verificationKeys: [
      {
        keyId: daemonKeyId,
        alg: "ed25519",
        publicKey: bytesToBase64(ed25519.getPublicKey(daemonPriv)),
      },
    ],
  },
}

const testVmk = newVmk()
let modernWrapMeta = ""
let legacyWrapMeta = ""

type PopupMock = {
  id: string
  closed: boolean
  dismissed: boolean
  close: ReturnType<typeof vi.fn>
  focus: ReturnType<typeof vi.fn>
  reannouncer: ReturnType<typeof setInterval> | null
  requests: Array<Record<string, unknown>>
  postMessage: (message: Record<string, unknown>) => void
}

let decodePopupRequest!: (value: unknown) => unknown
let openedPopups: PopupMock[] = []
let inSlotLauncherCalls: Array<{ title: unknown; subtitle: unknown; passkeyRotate?: unknown }> = []
let simulateTap1PopupCloseImmediately = false
let deferredTap1Approvals: Array<() => void> = []
let holdTap1Approval = false

class FakeBroadcastChannel {
  static channels = new Map<string, Set<FakeBroadcastChannel>>()
  readonly name: string
  onmessage: ((event: MessageEvent) => void) | null = null
  closed = false

  constructor(name: string) {
    this.name = name
    let set = FakeBroadcastChannel.channels.get(name)
    if (!set) {
      set = new Set()
      FakeBroadcastChannel.channels.set(name, set)
    }
    set.add(this)
  }

  postMessage(data: unknown): void {
    if (this.closed) return
    const peers = FakeBroadcastChannel.channels.get(this.name)
    if (!peers) return
    for (const peer of Array.from(peers)) {
      if (peer === this || peer.closed) continue
      peer.onmessage?.({ data } as MessageEvent)
    }
  }

  close(): void {
    this.closed = true
    FakeBroadcastChannel.channels.get(this.name)?.delete(this)
  }

  static reset(): void {
    for (const set of FakeBroadcastChannel.channels.values()) {
      for (const ch of set) ch.closed = true
    }
    FakeBroadcastChannel.channels.clear()
  }
}

vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    // Keep runExclusiveOperation REAL so supersession hooks run faithfully!
    confirmOperationInActiveSlot: async (
      card: { title: unknown; subtitle: unknown; passkeyRotate?: unknown },
      _signal: AbortSignal,
      _guard: unknown,
      activate: () => Promise<void>,
    ) => {
      inSlotLauncherCalls.push(card)
      return activate()
    },
  }
})

type Reply = { id: string; ok: boolean; result?: unknown; error?: { code: string; message?: string } }

function dispatch(origin: string, source: unknown, data: unknown): void {
  const event = new Event("message")
  Object.assign(event, { origin, source, data })
  messages.dispatchEvent(event)
}

function base64url(b64: string): string {
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function signContext<T extends PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext>(ctx: T): T {
  const { daemonSignature: _sig, ...unsigned } = ctx
  const msg = PASSKEY_ROTATE_CONTEXT_SIG_DOMAIN + stableJson(unsigned)
  return {
    ...ctx,
    daemonSignature: {
      alg: "ed25519",
      keyId: daemonKeyId,
      value: bytesToBase64(ed25519.sign(utf8.encode(msg), daemonPriv)),
    },
  }
}

function makeAssertion(ctx: PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext, credId: string): SerializedCredential {
  const challenge =
    ctx.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE
      ? passkeyRotateAuthorizeChallengeBytes(ctx)
      : passkeyRotateVerifyChallengeBytes(ctx)
  const authData = new Uint8Array(37)
  authData.set(sha256(utf8.encode(ctx.rpId)))
  authData[32] = 0x05
  const clientDataJSON = utf8.encode(
    JSON.stringify({
      type: "webauthn.get",
      challenge: base64url(bytesToBase64(challenge)),
      origin: ctx.origin,
    }),
  )
  return {
    id: base64url(credId),
    rawId: credId,
    type: "public-key",
    response: {
      clientDataJSON: bytesToBase64(clientDataJSON),
      authenticatorData: bytesToBase64(authData),
      signature: bytesToBase64(new Uint8Array(64).fill(0x2a)),
      userHandle: ctx.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE ? oldUserHandleInAssertion : newHandle,
    },
  }
}

function makeRegistration(challengeId = "reg_chg_1"): AuthzRegistration {
  return {
    challenge_id: challengeId,
    credential: {
      id: base64url(newCredId),
      rawId: newCredId,
      type: "public-key",
      response: {
        clientDataJSON: bytesToBase64(utf8.encode(JSON.stringify({ type: "webauthn.create", origin: sandboxOrigin }))),
        attestationObject: bytesToBase64(new Uint8Array([1, 2, 3, 4])),
        transports: ["internal"],
      },
    },
  }
}

function makeRegistrationOptions(userId = newHandle) {
  return {
    challenge_id: "reg_chg_1",
    webauthn: {
      rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
      user: { id: userId, name: "avibe-vault", displayName: "Avibe Vault" },
      challenge: bytesToBase64(new Uint8Array(32).fill(0x99)),
      pubKeyCredParams: [{ type: "public-key", alg: -7 }],
      authenticatorSelection: { residentKey: "required", userVerification: "required" },
      extensions: { prf: {} },
    },
  }
}

const parent = {
  postMessage(value: Reply & { type?: string; capabilities?: { operations?: string[] } }) {
    if (value.type === "ready") {
      readyOperations.push(...(value.capabilities?.operations ?? []))
      return
    }
    replies.get(value.id)?.(value)
  },
}

const fakeWindow = {
  location: { origin: sandboxOrigin, hostname: "sandbox.avibe.bot", href: sandboxOrigin, search: "", hash: "" },
  self: {},
  top: {},
  parent,
  addEventListener: messages.addEventListener.bind(messages),
  removeEventListener: messages.removeEventListener.bind(messages),
  open(url: string) {
    const id = new URLSearchParams(new URL(url).hash.slice(1)).get("id")!
    const popup: PopupMock = {
      id,
      closed: false,
      dismissed: false,
      close: vi.fn(() => {
        popup.closed = true
        if (popup.reannouncer) {
          clearInterval(popup.reannouncer)
          popup.reannouncer = null
        }
      }),
      focus: vi.fn(),
      reannouncer: null,
      requests: [],
      postMessage(message: Record<string, unknown>) {
        if (message.type === "authorization-dismiss") {
          popup.dismissed = true
          popup.close()
          return
        }
        const request = message.request as Record<string, unknown>
        // Always run the REAL top-level authorization request decoder!
        decodePopupRequest(request)
        popup.requests.push(request)
        if (popup.reannouncer) {
          clearInterval(popup.reannouncer)
          popup.reannouncer = null
        }

        if (request.kind === "passkey-rotate-authorize") {
          const ctx = request.context as PasskeyRotateAuthorizeContext
          const result = {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ctx, oldCredId),
            prfOutput: bytesToBase64(oldPrfOutput),
            prfSalt: bytesToBase64(oldPrfSalt),
          }
          const approve = () => {
            dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result })
            if (request.keepOpen) {
              if (simulateTap1PopupCloseImmediately) {
                popup.close()
              } else {
                popup.reannouncer = setInterval(() => {
                  if (!popup.closed) dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id })
                }, 20)
              }
            } else {
              popup.close()
            }
          }
          if (holdTap1Approval) {
            deferredTap1Approvals.push(approve)
          } else {
            queueMicrotask(approve)
          }
          return
        }

        if (request.kind === "passkey-rotate-create") {
          const result = {
            kind: "passkey-rotate-created",
            credentialId: newCredId,
            registration: makeRegistration(),
            prfOutput: bytesToBase64(newPrfOutput),
            prfSalt: bytesToBase64(newPrfSalt),
          }
          queueMicrotask(() => {
            dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result })
            popup.close()
          })
          return
        }

        if (request.kind === "passkey-rotate-verify") {
          const ctx = request.context as PasskeyRotateVerifyContext
          const result = {
            kind: "passkey-rotate-unlock",
            assertion: makeAssertion(ctx, newCredId),
            prfOutput: bytesToBase64(newPrfOutput),
            prfSalt: bytesToBase64(newPrfSalt),
          }
          queueMicrotask(() => {
            dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result })
            popup.close()
          })
          return
        }

        throw new Error(`unexpected popup request kind: ${String(request.kind)}`)
      },
    }
    openedPopups.push(popup)
    queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id }))
    return popup
  },
}

async function rpc(op: string, payload: unknown, extra: Record<string, unknown> = {}): Promise<Reply> {
  const id = crypto.randomUUID()
  const result = new Promise<Reply>((resolve) => replies.set(id, resolve))
  dispatch(parentOrigin, parent, { channel: CHANNEL, version: VERSION, id, op, payload, ...extra })
  return result.finally(() => replies.delete(id))
}

function makeAuthorizeContext(wrapMeta: string, opts: { signed?: boolean; vaultHost?: string; rotationId?: string; protectedCount?: number } = {}): PasskeyRotateAuthorizeContext {
  const ctx: PasskeyRotateAuthorizeContext = {
    v: 1,
    purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
    rotationId: opts.rotationId ?? "rotation_rpc_12345678",
    challengeId: "chg_rpc_tap1",
    nonce: bytesToBase64(new Uint8Array(32).fill(0x12)),
    expiresAt: new Date(Date.now() + 120_000).toISOString(),
    rpId: "sandbox.avibe.bot",
    origin: sandboxOrigin,
    vaultHost: opts.vaultHost ?? parentHost,
    protectedCount: opts.protectedCount ?? 3,
    oldRootSha256: rootWrapMetaSha256(wrapMeta),
    factors: [{ factorId: "fac_old", credentialId: oldCredId }],
  }
  return opts.signed === false ? ctx : signContext(ctx)
}

function makeVerifyContext(
  oldMeta: string,
  newMeta: string,
  opts: { signed?: boolean; vaultHost?: string; rotationId?: string; serverNonce?: string } = {},
): PasskeyRotateVerifyContext {
  const ctx: PasskeyRotateVerifyContext = {
    v: 1,
    purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
    rotationId: opts.rotationId ?? "rotation_rpc_12345678",
    challengeId: "chg_rpc_tap3",
    nonce: bytesToBase64(new Uint8Array(32).fill(0x34)),
    serverNonce: opts.serverNonce ?? "server_nonce_rpc_1234567890",
    expiresAt: new Date(Date.now() + 120_000).toISOString(),
    rpId: "sandbox.avibe.bot",
    origin: sandboxOrigin,
    vaultHost: opts.vaultHost ?? parentHost,
    protectedCount: 3,
    oldRootSha256: rootWrapMetaSha256(oldMeta),
    newRootSha256: rootWrapMetaSha256(newMeta),
    factor: { factorId: "fac_new", credentialId: newCredId },
  }
  return opts.signed === false ? ctx : signContext(ctx)
}

async function makeSampleRecord(
  wrapMeta: string,
  ctx: ProtectedRecordContext,
  plaintext: Uint8Array,
): Promise<ProtectedRecordEnvelope & { name: string }> {
  const sealed = await sealProtected(plaintext, testVmk, ctx)
  return { name: ctx.name, ...packProtectedRecord(sealed, wrapMeta, ctx) }
}

beforeAll(async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-17T10:00:00.000Z"))
  const baseWrap = await buildWrapMeta(testVmk, [
    { kind: "passkey", prfOutput: oldPrfOutput, prfSalt: oldPrfSalt, credentialId: oldCredId },
  ])
  legacyWrapMeta = withWrapMetaMetadata(baseWrap, { rpId: "sandbox.avibe.bot", vaultUserHandle: oldHandle })
  modernWrapMeta = withRootMetadata(legacyWrapMeta, await protectRootMetadata(testVmk, daemonRootMeta, legacyWrapMeta))

  vi.stubGlobal("window", fakeWindow)
  vi.stubGlobal("BroadcastChannel", FakeBroadcastChannel)
  vi.stubGlobal("document", {
    body: { classList: { add: vi.fn(), remove: vi.fn() } },
    documentElement: { getAttribute: () => "dark", setAttribute: vi.fn() },
  })
  vi.stubGlobal("navigator", {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    platform: "MacIntel",
    maxTouchPoints: 0,
    locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() },
  })
  const mainMod = await import("./main")
  decodePopupRequest = mainMod.decodeAuthorizationRequest

  expect(readyOperations).toEqual(
    expect.arrayContaining([
      "authorizePasskeyRotate",
      "createReplacementPasskey",
      "verifyReplacementPasskey",
      "cancelPasskeyRotate",
    ]),
  )

  const hs = await rpc("handshake", {
    parentOrigin,
    nonce: "passkey-rotate-rpc-nonce-1",
    policy: { windowSeconds: 600, strictApprovals: true, parentValueSealAllowed: false },
  })
  expect(hs.ok).toBe(true)
})

beforeEach(async () => {
  for (const popup of openedPopups) {
    if (popup.reannouncer) clearInterval(popup.reannouncer)
  }
  openedPopups = []
  inSlotLauncherCalls = []
  simulateTap1PopupCloseImmediately = false
  holdTap1Approval = false
  deferredTap1Approvals = []
  FakeBroadcastChannel.reset()
  vi.stubGlobal("navigator", {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    platform: "MacIntel",
    maxTouchPoints: 0,
    locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() },
  })
  vi.setSystemTime(new Date("2026-12-17T10:00:00.000Z"))
  await rpc("cancelPasskeyRotate", {})
  await rpc("lock", {})
})

afterAll(() => {
  for (const popup of openedPopups) {
    if (popup.reannouncer) clearInterval(popup.reannouncer)
  }
  cancelPasskeyRotateSession()
  resetVaultSessionForTests()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("Passkey Change (1-for-1 Rotation) RPC end-to-end", () => {
  it("keeps only the validated assertion flags and copy match on a failed rotation unlock", async () => {
    const base = await buildWrapMeta(testVmk, [
      { kind: "passkey", prfOutput: newPrfOutput, prfSalt: oldPrfSalt, credentialId: oldCredId },
    ])
    const wrapMeta = withWrapMetaMetadata(base, { rpId: "sandbox.avibe.bot", vaultUserHandle: oldHandle })
    const context = makeAuthorizeContext(wrapMeta, { signed: false, vaultHost: parentHost })
    const reply = await rpc("authorizePasskeyRotate", { context, wrapMeta })
    expect(reply).toMatchObject({ ok: false, error: { code: "passkey_prf_mismatch" } })
    expect(reply.error).toHaveProperty("diagnostics", {
      auth_flags: { up: true, uv: true, be: false, bs: false }, factor_match: "matched", copy_index: 0,
    })
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("runs full 3-tap flow reusing Tap 1->2 popup, verifies static/keypair/HD samples, matches tag1 === tag2, and leaks zero secrets", async () => {
    // Seed an already-unlocked VMK beforehand to verify Tap 1 locks it FIRST without aborting custody.
    commitUnlockedVmk({
      vmk: new Uint8Array(testVmk),
      wrapMeta: modernWrapMeta,
      freshSetup: false,
      scopeId: scopeIdFromVaultUserHandle(oldHandle),
    })
    expect(((await rpc("status", { wrapMeta: modernWrapMeta })).result as { state: string }).state).toBe("unlocked")

    const rotationId = "rotation_full_flow_1234"
    const serverNonce = "server_nonce_full_flow_123456"
    const tap1Ctx = makeAuthorizeContext(modernWrapMeta, { rotationId, vaultHost: "max-app.avibe.bot", protectedCount: 5 })

    // Tap 1: authorizePasskeyRotate
    const tap1 = await rpc("authorizePasskeyRotate", { context: tap1Ctx, wrapMeta: modernWrapMeta })
    expect(tap1.ok).toBe(true)
    expect(Object.keys(tap1.result as Record<string, unknown>).sort()).toEqual(["assertion", "challengeId", "rotationId"])
    expect(hasActivePasskeyRotateSession()).toBe(true)
    // Vault stays locked after Tap 1!
    expect(((await rpc("status", { wrapMeta: modernWrapMeta })).result as { state: string }).state).toBe("locked")
    // Tap 1 popup stays open in waiting state!
    expect(openedPopups).toHaveLength(1)
    expect(openedPopups[0].closed).toBe(false)
    expect(openedPopups[0].requests[0]).toMatchObject({ kind: "passkey-rotate-authorize", keepOpen: true })

    // Tap 2: createReplacementPasskey reuses the SAME popup (zero second window.open!)
    const tap2Promise = rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    await vi.advanceTimersByTimeAsync(25)
    const tap2 = await tap2Promise
    expect(tap2.ok).toBe(true)
    expect(Object.keys(tap2.result as Record<string, unknown>).sort()).toEqual(["newWrapMeta", "registration", "rotationId", "tag1"])
    expect(openedPopups).toHaveLength(1) // Reused Tap 1's top-level popup!
    expect(openedPopups[0].requests.map((r) => r.kind)).toEqual(["passkey-rotate-authorize", "passkey-rotate-create"])
    // Tap 2 displays ONLY the verified vaultHost from Tap 1!
    expect(openedPopups[0].requests[1].vaultHost).toBe("max-app.avibe.bot")
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    const { newWrapMeta, tag1, registration } = tap2.result as {
      rotationId: string
      newWrapMeta: string
      registration: AuthzRegistration
      tag1: string
    }
    expect(registration).toEqual(makeRegistration())

    // Ensure zero secret leakage in RPC replies
    const serializedReplies = JSON.stringify([tap1.result, tap2.result])
    expect(serializedReplies).not.toContain(bytesToBase64(testVmk))
    expect(serializedReplies).not.toContain(bytesToBase64(oldPrfOutput))
    expect(serializedReplies).not.toContain(bytesToBase64(newPrfOutput))

    // Tap 3: verifyReplacementPasskey against real static, secp256k1 keypair, ed25519 keypair, and HD-seed samples
    const staticValue = utf8.encode("super-secret-api-token")
    const keyBytes = new Uint8Array(32).fill(0x42)
    const hdSeed = new Uint8Array(64).fill(0x55)
    const samples: Array<[ProtectedRecordContext, Uint8Array]> = [
      [{ name: "STRIPE.key", kind: "static" }, staticValue],
      [{ name: "ETH_SIGNER", kind: "keypair", publicKey: bytesToHex(secp256k1.getPublicKey(keyBytes)) }, keyBytes],
      [{ name: "SOL_SIGNER", kind: "keypair", curve: "ed25519", publicKey: bytesToHex(ed25519.getPublicKey(keyBytes)) }, keyBytes],
      [
        { name: "MAIN_WALLET", kind: "hd-seed", hd: { kind: "hd-seed", profile: HD_PROFILE, accounts: deriveHdAccounts(hdSeed) } },
        encodeHdSeedOnlyPayload(hdSeed),
      ],
    ]

    const unwrappedNewVmk = await unwrapVmk(newWrapMeta, { kind: "passkey", prfOutput: newPrfOutput, prfSalt: newPrfSalt })
    expect(unwrappedNewVmk).toEqual(testVmk)

    for (const [recordCtx, plaintext] of samples) {
      const sampleRecord = await makeSampleRecord(modernWrapMeta, recordCtx, plaintext)
      const tap3Ctx = makeVerifyContext(modernWrapMeta, newWrapMeta, { rotationId, serverNonce, vaultHost: "max-app.avibe.bot" })
      const tap3 = await rpc("verifyReplacementPasskey", {
        context: tap3Ctx,
        stagedNewWrapMeta: newWrapMeta,
        sampleRecord,
      })
      expect(tap3.ok).toBe(true)
      expect(Object.keys(tap3.result as Record<string, unknown>).sort()).toEqual(["assertion", "challengeId", "rotationId", "tag2"])
      expect((tap3.result as { tag2: string }).tag2).toBe(tag1)
      expect(((await rpc("status", { wrapMeta: newWrapMeta })).result as { state: string }).state).toBe("locked")
      // Verify newWrapMeta's VMK actually opens the existing Protected record
      const opened = await openProtected(unpackProtectedRecord(sampleRecord).sealed, unwrappedNewVmk, recordCtx)
      expect(opened).toEqual(plaintext)
    }
    unwrappedNewVmk.fill(0)
  })

  it("supports pre-v3.2.6 unpinned legacy roots (stays unpinned on Tap 2 -> verified on Tap 3), rejects caller-supplied rootMetadata, and blocks root_meta strip downgrade (F1 probe)", async () => {
    // Reject Tap 1 if legacy root's vaultHost does not match pinned parent origin hostname
    const badTap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(legacyWrapMeta, { signed: false, vaultHost: "evil.example.com" }),
      wrapMeta: legacyWrapMeta,
    })
    expect(badTap1.ok).toBe(false)
    expect(badTap1.error?.code).toBe("invalid_payload")
    expect(openedPopups).toHaveLength(0)

    // Matching vaultHost (app.avibe.bot === pinned parent origin) succeeds on Tap 1
    const rotationId = "rotation_legacy_root_1234"
    const serverNonce = "server_nonce_legacy_123456789"
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(legacyWrapMeta, { signed: false, vaultHost: parentHost, rotationId }),
      wrapMeta: legacyWrapMeta,
    })
    expect(tap1.ok).toBe(true)

    // Option A: passing caller-supplied rootMetadata in createReplacementPasskey MUST fail with invalid_payload
    const attackerPriv = new Uint8Array(32).fill(0xee)
    const attackerRootMeta: VaultRootMetadata = {
      daemon: {
        verificationKeys: [
          { keyId: "attacker-key", alg: "ed25519", publicKey: bytesToBase64(ed25519.getPublicKey(attackerPriv)) },
        ],
      },
    }
    const rejectPin = await rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
      rootMetadata: attackerRootMeta,
    })
    expect(rejectPin.ok).toBe(false)
    expect(rejectPin.error?.code).toBe("invalid_payload")
    expect(openedPopups[0].requests.map((r) => r.kind)).toEqual(["passkey-rotate-authorize"]) // Never prompted Tap 2!
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // F1 probe: stripping root_meta from a modern root yields ONLY an unpinned newWrapMeta (zero signing authority)
    const strippedModernObj = JSON.parse(modernWrapMeta) as Record<string, unknown>
    delete strippedModernObj.root_meta
    const strippedModernWrap = JSON.stringify(strippedModernObj)
    const rot2 = "rotation_legacy_stay_1234"
    const nonce2 = "server_nonce_legacy_stay_12345"
    expect(
      (await rpc("authorizePasskeyRotate", {
        context: makeAuthorizeContext(strippedModernWrap, { signed: false, vaultHost: parentHost, rotationId: rot2 }),
        wrapMeta: strippedModernWrap,
      })).ok,
    ).toBe(true)
    const tap2StayPromise = rpc("createReplacementPasskey", {
      rotationId: rot2,
      serverNonce: nonce2,
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    await vi.advanceTimersByTimeAsync(25)
    const tap2Stay = await tap2StayPromise
    expect(tap2Stay.ok).toBe(true)
    const { newWrapMeta: stayNewWrapMeta, tag1: stayTag1 } = tap2Stay.result as { newWrapMeta: string; tag1: string }
    // New wrap stays strictly unpinned: openRootMetadata returns null and verifyDaemonBindingSignature fails closed!
    const reopenedMeta = await openRootMetadata(stayNewWrapMeta, testVmk)
    expect(reopenedMeta).toBeNull()
    expect(() =>
      verifyDaemonBindingSignature({
        rootMetadata: reopenedMeta,
        keyId: "attacker-key",
        signature: bytesToBase64(ed25519.sign(utf8.encode("forged"), attackerPriv)),
        message: "forged",
      }),
    ).toThrow()

    // Tap 3 rejects mismatched vaultHost on unpinned root, and succeeds with real DEK continuity on matching host
    const sampleRecord = await makeSampleRecord(legacyWrapMeta, { name: "LEGACY_SECRET", kind: "static" }, utf8.encode("legacy-val"))
    const badTap3 = await rpc("verifyReplacementPasskey", {
      context: makeVerifyContext(strippedModernWrap, stayNewWrapMeta, { signed: false, vaultHost: "spoofed.avibe.bot", rotationId: rot2, serverNonce: nonce2 }),
      stagedNewWrapMeta: stayNewWrapMeta,
      sampleRecord,
    })
    expect(badTap3.ok).toBe(false)
    expect(badTap3.error?.code).toBe("invalid_payload")

    const goodTap3 = await rpc("verifyReplacementPasskey", {
      context: makeVerifyContext(strippedModernWrap, stayNewWrapMeta, { signed: false, vaultHost: parentHost, rotationId: rot2, serverNonce: nonce2 }),
      stagedNewWrapMeta: stayNewWrapMeta,
      sampleRecord,
    })
    expect(goodTap3.ok).toBe(true)
    expect((goodTap3.result as { tag2: string }).tag2).toBe(stayTag1)
  })

  it("closes waiting popup and cancels custody cleanly on 30s handoff timeout", async () => {
    const rotationId = "rotation_handoff_ttl_1234"
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[0].closed).toBe(false)

    // Advance past PASSKEY_ROTATE_HANDOFF_TTL_MS (30s)
    await vi.advanceTimersByTimeAsync(PASSKEY_ROTATE_HANDOFF_TTL_MS + 10)
    expect(openedPopups[0].dismissed).toBe(true)
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    const lateTap2 = await rpc("createReplacementPasskey", {
      rotationId,
      serverNonce: "server_nonce_late_1234567890",
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    expect(lateTap2.ok).toBe(false)
    expect(lateTap2.error?.code).toBe("rotation_session_invalid")
  })

  it("cancelPasskeyRotate closes waiting popup, zeroes custody, and is idempotent", async () => {
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_cancel_id_1234" }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[0].closed).toBe(false)

    const cancel1 = await rpc("cancelPasskeyRotate", {})
    expect(cancel1).toMatchObject({ ok: true, result: { ok: true } })
    expect(openedPopups[0].dismissed).toBe(true)
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // Idempotent second call
    const cancel2 = await rpc("cancelPasskeyRotate", {})
    expect(cancel2).toMatchObject({ ok: true, result: { ok: true } })
  })

  it("rejects verifyReplacementPasskey in the same frame while Step-1 session is active (rotation_fresh_sandbox_required)", async () => {
    const rotationId = "rotation_same_frame_1234"
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)

    const sampleRecord = await makeSampleRecord(modernWrapMeta, { name: "S1", kind: "static" }, utf8.encode("v1"))
    const sameFrameTap3 = await rpc("verifyReplacementPasskey", {
      context: makeVerifyContext(modernWrapMeta, modernWrapMeta, { rotationId }),
      stagedNewWrapMeta: modernWrapMeta,
      sampleRecord,
    })
    expect(sameFrameTap3.ok).toBe(false)
    expect(sameFrameTap3.error?.code).toBe("rotation_fresh_sandbox_required")
    // Active Step-1 session must remain intact when Tap 3 is refused on freshness check!
    expect(hasActivePasskeyRotateSession()).toBe(true)
  })

  it("rejects missing sampleRecord (Product Condition #2) and rejects reused vaultUserHandle/user.id BEFORE credentials.create", async () => {
    // Missing sampleRecord on Tap 3
    const fakeNewBase = await buildWrapMeta(testVmk, [
      { kind: "passkey", prfOutput: newPrfOutput, prfSalt: newPrfSalt, credentialId: newCredId },
    ])
    const fakeNewWrap = withRootMetadata(
      withWrapMetaMetadata(fakeNewBase, { rpId: "sandbox.avibe.bot", vaultUserHandle: newHandle }),
      await protectRootMetadata(
        testVmk,
        daemonRootMeta,
        withWrapMetaMetadata(fakeNewBase, { rpId: "sandbox.avibe.bot", vaultUserHandle: newHandle }),
      ),
    )
    const noSample = await rpc("verifyReplacementPasskey", {
      context: makeVerifyContext(modernWrapMeta, fakeNewWrap),
      stagedNewWrapMeta: fakeNewWrap,
    })
    expect(noSample.ok).toBe(false)
    expect(noSample.error?.code).toBe("invalid_payload")
    expect(openedPopups).toHaveLength(0)

    // Reused vaultUserHandle on Tap 2 rejected BEFORE popup/credentials.create
    const rot1 = "rotation_reused_handle_1"
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: rot1 }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    const reusedHandle = await rpc("createReplacementPasskey", {
      rotationId: rot1,
      serverNonce: "server_nonce_reused_123456789",
      vaultUserHandle: oldHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    expect(reusedHandle.ok).toBe(false)
    expect(reusedHandle.error?.code).toBe("rotation_user_handle_reused")
    expect(openedPopups[0].requests.map((r) => r.kind)).toEqual(["passkey-rotate-authorize"]) // Never sent Tap 2!
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // Reused WebAuthn user.id (matching assertion userHandle) on Tap 2 rejected BEFORE popup/credentials.create
    const rot2 = "rotation_reused_userid_2"
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: rot2 }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    const reusedUserId = await rpc("createReplacementPasskey", {
      rotationId: rot2,
      serverNonce: "server_nonce_reused_234567890",
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(oldUserHandleInAssertion),
    })
    expect(reusedUserId.ok).toBe(false)
    expect(reusedUserId.error?.code).toBe("rotation_user_handle_reused")
    expect(openedPopups[1].requests.map((r) => r.kind)).toEqual(["passkey-rotate-authorize"])
    expect(openedPopups[1].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("supports standalone Tap 2 fallback (in-slot launcher) when no waiting popup is open", async () => {
    simulateTap1PopupCloseImmediately = true
    const rotationId = "rotation_standalone_tap2"
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId, vaultHost: "standalone.avibe.bot" }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(openedPopups).toHaveLength(1)
    expect(openedPopups[0].closed).toBe(true)
    inSlotLauncherCalls = []

    const tap2 = await rpc("createReplacementPasskey", {
      rotationId,
      serverNonce: "server_nonce_standalone_12345",
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    expect(tap2.ok).toBe(true)
    expect(inSlotLauncherCalls).toHaveLength(1)
    expect(inSlotLauncherCalls[0]).toMatchObject({
      title: "passkeyRotate.tap2Title",
      subtitle: "passkeyRotate.tap2Step",
      passkeyRotate: { stage: "create", vaultHost: "standalone.avibe.bot" },
    })
    expect(openedPopups).toHaveLength(2)
    expect(openedPopups[1].requests[0]).toMatchObject({ kind: "passkey-rotate-create", vaultHost: "standalone.avibe.bot" })
  })

  it("cancels active Step-1 custody and closes waiting popup on lock, pagehide, and beforeunload", async () => {
    // 1. lock
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_lock_cleanup_1" }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[0].closed).toBe(false)
    await rpc("lock", {})
    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[0].dismissed).toBe(true)
    expect(openedPopups[0].closed).toBe(true)

    // 2. pagehide
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_pagehide_1234" }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    messages.dispatchEvent(new Event("pagehide"))
    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[1].dismissed).toBe(true)
    expect(openedPopups[1].closed).toBe(true)

    // 3. beforeunload
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_beforeunload_1" }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    messages.dispatchEvent(new Event("beforeunload"))
    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[2].dismissed).toBe(true)
    expect(openedPopups[2].closed).toBe(true)

    // 4. operation supersession (another exclusive operation closes waiting popup & cancels Step-1 custody)
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_superseded_123" }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[3].closed).toBe(false)
    const competing = await rpc("unlock", { wrapMeta: modernWrapMeta })
    expect(competing.ok).toBe(false) // unlock fails in fake navigator, but runExclusiveOperation already fired
    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[3].dismissed).toBe(true)
    expect(openedPopups[3].closed).toBe(true)
  })

  it("pairs directly with parent-preopened authorizationWindow on Tap 1 -> Tap 2 (skipping in-slot launcher)", async () => {
    const rotationId = "rotation_preopened_12345"
    const serverNonce = "server_nonce_preopened_123456"
    const preopenedId = "preopened_win_id_1234567890"
    let preopenedPopup!: PopupMock
    const createPreopened = () => {
      const popup: PopupMock = {
        id: preopenedId,
        closed: false,
        dismissed: false,
        close: vi.fn(() => {
          popup.closed = true
          if (popup.reannouncer) {
            clearInterval(popup.reannouncer)
            popup.reannouncer = null
          }
        }),
        focus: vi.fn(),
        reannouncer: null,
        requests: [],
        postMessage(message: Record<string, unknown>) {
          if (message.type === "authorization-dismiss") {
            popup.dismissed = true
            popup.close()
            return
          }
          const request = message.request as Record<string, unknown>
          decodePopupRequest(request)
          popup.requests.push(request)
          if (popup.reannouncer) {
            clearInterval(popup.reannouncer)
            popup.reannouncer = null
          }
          if (request.kind === "passkey-rotate-authorize") {
            const ctx = request.context as PasskeyRotateAuthorizeContext
            queueMicrotask(() => {
              dispatch(sandboxOrigin, popup, {
                type: "authorization-approved",
                build: BUILD,
                id: preopenedId,
                result: {
                  kind: "passkey-rotate-unlock",
                  assertion: makeAssertion(ctx, oldCredId),
                  prfOutput: bytesToBase64(oldPrfOutput),
                  prfSalt: bytesToBase64(oldPrfSalt),
                },
              })
              popup.reannouncer = setInterval(() => {
                if (!popup.closed) dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id: preopenedId })
              }, 20)
            })
            return
          }
          if (request.kind === "passkey-rotate-create") {
            queueMicrotask(() => {
              dispatch(sandboxOrigin, popup, {
                type: "authorization-approved",
                build: BUILD,
                id: preopenedId,
                result: {
                  kind: "passkey-rotate-created",
                  credentialId: newCredId,
                  registration: makeRegistration(),
                  prfOutput: bytesToBase64(newPrfOutput),
                  prfSalt: bytesToBase64(newPrfSalt),
                },
              })
              popup.close()
            })
          }
        },
      }
      preopenedPopup = popup
      openedPopups.push(popup)
      return popup
    }

    const popup = createPreopened()
    const tap1Promise = rpc(
      "authorizePasskeyRotate",
      { context: makeAuthorizeContext(modernWrapMeta, { rotationId }), wrapMeta: modernWrapMeta },
      { authorizationWindow: preopenedId },
    )
    queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id: preopenedId }))
    const tap1 = await tap1Promise
    expect(tap1.ok).toBe(true)
    expect(inSlotLauncherCalls).toHaveLength(0)

    const tap2Promise = rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    await vi.advanceTimersByTimeAsync(25)
    const tap2 = await tap2Promise
    expect(tap2.ok).toBe(true)
    expect(inSlotLauncherCalls).toHaveLength(0)
    expect(preopenedPopup.requests.map((r) => r.kind)).toEqual(["passkey-rotate-authorize", "passkey-rotate-create"])
    expect(preopenedPopup.closed).toBe(true)
  })

  it("beforeunload cancels active rotation & waiting popup WITHOUT locking an ordinary unlocked vault (Product Condition #1)", async () => {
    // Ordinary unlocked vault MUST survive beforeunload (downloads, avibe://, mailto:, cancelled prompts)
    commitUnlockedVmk({
      vmk: new Uint8Array(testVmk),
      wrapMeta: modernWrapMeta,
      freshSetup: false,
      scopeId: scopeIdFromVaultUserHandle(oldHandle),
    })
    const begunUpgrade = await rpc("beginStandardUpgrade", {})
    expect(begunUpgrade.ok).toBe(true)

    messages.dispatchEvent(new Event("beforeunload"))
    expect(((await rpc("status", { wrapMeta: modernWrapMeta })).result as { state: string }).state).toBe("unlocked")

    // Active rotation + waiting popup IS cancelled by beforeunload
    expect((await rpc("authorizePasskeyRotate", { context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_beforeunload_2" }), wrapMeta: modernWrapMeta })).ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[0].closed).toBe(false)
    messages.dispatchEvent(new Event("beforeunload"))
    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[0].dismissed).toBe(true)
    expect(openedPopups[0].closed).toBe(true)
  })

  it("F-life-a probe: cancelPasskeyRotate and lock arriving during an in-flight Tap 1 prompt abort the popup and prevent late custody", async () => {
    // 1. cancelPasskeyRotate while Tap 1 is awaiting user approval
    holdTap1Approval = true
    const tap1CancelPromise = rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_inflight_cancel" }),
      wrapMeta: modernWrapMeta,
    })
    await vi.waitFor(() => expect(deferredTap1Approvals).toHaveLength(1))
    expect(openedPopups[0].closed).toBe(false)

    const cancelRes = await rpc("cancelPasskeyRotate", {})
    expect(cancelRes).toMatchObject({ ok: true, result: { ok: true } })
    const tap1CancelRes = await tap1CancelPromise
    expect(tap1CancelRes.ok).toBe(false)
    expect(tap1CancelRes.error?.code).toBe("authorization_cancelled")
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // Even if a late approval message fires after cancel, custody MUST stay empty
    deferredTap1Approvals.shift()!()
    await Promise.resolve()
    expect(hasActivePasskeyRotateSession()).toBe(false)

    // 2. lock RPC while Tap 1 is awaiting user approval
    const tap1LockPromise = rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_inflight_lock_1" }),
      wrapMeta: modernWrapMeta,
    })
    await vi.waitFor(() => expect(deferredTap1Approvals).toHaveLength(1))
    expect(openedPopups[1].closed).toBe(false)

    const lockRes = await rpc("lock", {})
    expect(lockRes.ok).toBe(true)
    const tap1LockRes = await tap1LockPromise
    expect(tap1LockRes.ok).toBe(false)
    expect(tap1LockRes.error?.code).toBe("authorization_cancelled")
    expect(openedPopups[1].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)

    deferredTap1Approvals.shift()!()
    await Promise.resolve()
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("skips Tap 1 keepOpen on iOS browsers so the popup closes immediately and Tap 2 completes via launcher", async () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      platform: "iPhone",
      maxTouchPoints: 5,
      locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() },
    })

    const rotationId = "rotation_ios_no_spinner1"
    const serverNonce = "server_nonce_ios_1234567890"
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId, vaultHost: "ios-app.avibe.bot" }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(openedPopups).toHaveLength(1)
    expect(openedPopups[0].requests[0].keepOpen).toBeUndefined()
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)

    inSlotLauncherCalls = []
    const tap2 = await rpc("createReplacementPasskey", {
      rotationId,
      serverNonce,
      vaultUserHandle: newHandle,
      authzRegistrationOptions: makeRegistrationOptions(newHandle),
    })
    expect(tap2.ok).toBe(true)
    expect(inSlotLauncherCalls).toHaveLength(1)
    expect(openedPopups).toHaveLength(2)
    expect(openedPopups[1].requests[0]).toMatchObject({ kind: "passkey-rotate-create", vaultHost: "ios-app.avibe.bot" })
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("F-life-b probe: superseding exclusive operation wipes rotation custody even when no waiting popup exists", async () => {
    simulateTap1PopupCloseImmediately = true
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_no_popup_super" }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(openedPopups[0].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)

    // Another exclusive operation (unlock) runs while pendingPasskeyRotateWindow is null -> MUST wipe custody immediately!
    const competing = await rpc("unlock", { wrapMeta: modernWrapMeta })
    expect(competing.ok).toBe(false)
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("cross-tab BroadcastChannel lock wipes active rotation custody, closes waiting popup, and aborts in-flight Tap 1", async () => {
    const scopeId = scopeIdFromWrapMeta(modernWrapMeta)
    const channelName = `avibe-vault-lock:v1:${scopeId}`

    // 1. Cross-tab lock while Step-1 custody is held with waiting popup open
    const tap1 = await rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_xtab_lock_1234" }),
      wrapMeta: modernWrapMeta,
    })
    expect(tap1.ok).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(true)
    expect(openedPopups[0].closed).toBe(false)

    const otherTab = new FakeBroadcastChannel(channelName)
    otherTab.postMessage({ type: "lock", scopeId })
    otherTab.close()

    expect(hasActivePasskeyRotateSession()).toBe(false)
    expect(openedPopups[0].dismissed).toBe(true)
    expect(openedPopups[0].closed).toBe(true)

    // 2. Cross-tab lock while Tap 1 is in-flight awaiting user approval
    holdTap1Approval = true
    const tap1InFlight = rpc("authorizePasskeyRotate", {
      context: makeAuthorizeContext(modernWrapMeta, { rotationId: "rotation_xtab_inflight1" }),
      wrapMeta: modernWrapMeta,
    })
    await vi.waitFor(() => expect(deferredTap1Approvals).toHaveLength(1))
    expect(openedPopups[1].closed).toBe(false)

    const otherTab2 = new FakeBroadcastChannel(channelName)
    otherTab2.postMessage({ type: "lock", scopeId })
    otherTab2.close()

    const inflightRes = await tap1InFlight
    expect(inflightRes.ok).toBe(false)
    expect(inflightRes.error?.code).toBe("authorization_cancelled")
    expect(openedPopups[1].closed).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })
})
