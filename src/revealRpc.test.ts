import { afterEach, describe, expect, it, vi } from "vitest"
import vectors from "./fixtures/protected-hd-codec-vectors.json"
import { installCardDocument } from "./testDom"
import { buildWrapMeta, bytesToBase64, packProtectedRecord, protectRootMetadata, sealProtected, withRootMetadata, withWrapMetaMetadata } from "./vaultCrypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { signedOperationContextMessage } from "./operationContext"
import { sealHdWalletLocally } from "./protectedHdCustody"
import { revealEnvelopeHash } from "./revealRequest"
import { CHANNEL, VERSION } from "./rpc"

// Kept-open window stand-ins re-announce on an interval; none may outlive its test.
const reannouncers = new Set<ReturnType<typeof setInterval>>()
const origin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const vector = vectors.cases[0]
type DisplayedRow = { label?: string; value: string; fieldType?: "secret" | "totp"; copyChallenge?: string }
// What the approving window received to show. The frame itself never shows a value.
const presented: Array<{ name: string; rows: DisplayedRow[] }> = []
const ceremonies: Array<{ passkey?: string; keepOpen?: true; kind?: string }> = []
const closedWindows: string[] = []
let duringConsent: (() => void) | undefined
let duringPresentation: (() => void) | undefined
// Like iOS: the requesting page is frozen behind the window, which closes before any follow-up.
let closeAfterApproval = false
// The person closes the window while the values are shown, instead of Done.
let closeDuringDisplay = false
let blockFreshWindows = false
let windowsOpened = 0
vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    runExclusiveOperation: async (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
    confirmOperationInActiveSlot: async (_card: unknown, _signal: unknown, _surface: unknown, activate: () => Promise<void>) => activate(),
  }
})

type Reply = { id: string; ok: boolean; result?: unknown; error?: { code: string; message?: string; retryable?: boolean } }

async function runtime() {
  vi.resetModules()
  const events = new EventTarget()
  const replies = new Map<string, (reply: Reply) => void>()
  const parent = { postMessage: vi.fn((value: Reply) => { if (value?.id) replies.get(value.id)?.(value) }) }
  const nav = {
    credentials: { get: vi.fn(), create: vi.fn() }, userAgent: "test", platform: "test", maxTouchPoints: 0,
    locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() },
  }
  const location = { origin, hostname: "sandbox.avibe.bot", href: `${origin}/index.html#mode=test`, hash: "#mode=test", search: "" }
  const top = {}
  const window = {
    location, navigator: nav, self: {}, top, parent, opener: null,
    addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
    open(url: string) {
      const id = new URLSearchParams(new URL(url).hash.slice(1)).get("id")!
      if (blockFreshWindows && windowsOpened > 0) return null
      windowsOpened += 1
      let reannounce: ReturnType<typeof setInterval> | undefined
      const popup = { closed: false, close: vi.fn(() => { { if (reannounce) { clearInterval(reannounce); reannouncers.delete(reannounce) } }; closedWindows.push(id) }), focus: vi.fn(), postMessage(message: {
        type: string; build: unknown; request: { passkey: string; keepOpen?: true; kind?: string; name?: string; rows?: DisplayedRow[] }
      }) {
        { if (reannounce) { clearInterval(reannounce); reannouncers.delete(reannounce) } }
        if (message.type === "authorization-dismiss") { closedWindows.push(id); return }
        const request = message.request
        ceremonies.push({ ...(request.passkey ? { passkey: request.passkey } : {}), ...(request.keepOpen ? { keepOpen: true as const } : {}), ...(request.kind ? { kind: request.kind } : {}) })
        if (request.kind === "protected-display") {
          presented.push({ name: request.name!, rows: structuredClone(request.rows!) })
          duringPresentation?.()
          if (closeDuringDisplay) { popup.closed = true; return }
          queueMicrotask(() => dispatch(popup, { type: "authorization-approved", build: message.build, id, result: { kind: "displayed" } }))
          return
        }
        const result = request.passkey === "unlock"
          ? { kind: "unlock", prfOutput: bytesToBase64(new Uint8Array(32).fill(0x22)), prfSalt: bytesToBase64(new Uint8Array(32).fill(0x33)) }
          : { kind: "confirmed" }
        duringConsent?.()
        queueMicrotask(() => {
          dispatch(popup, { type: "authorization-approved", build: message.build, id, result })
          if (request.keepOpen && closeAfterApproval) { popup.closed = true; return }
          // Like the real window: a kept-open window announces itself again for its one follow-up.
          if (request.keepOpen) reannouncers.add(reannounce = setInterval(() => dispatch(popup, { type: "authorization-ready", build: message.build, id }), 10))
        })
      } }
      queueMicrotask(async () => dispatch(popup, { type: "authorization-ready", build: (await import("./rpc")).BUILD, id }))
      return popup
    }, close: vi.fn(),
  }
  vi.stubGlobal("window", window)
  vi.stubGlobal("navigator", nav)
  vi.stubGlobal("BroadcastChannel", undefined)
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() })
  installCardDocument(vi.stubGlobal)

  const vmk = new Uint8Array(32).fill(0x44)
  const daemonKey = new Uint8Array(32).fill(0x11)
  const rootMetadata = { daemon: { verificationKeys: [{ alg: "ed25519" as const, keyId: "public", publicKey: bytesToBase64(ed25519.getPublicKey(daemonKey)) }] } }
  const makeBase = async () => withWrapMetaMetadata(await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: new Uint8Array(32).fill(0x22), prfSalt: new Uint8Array(32).fill(0x33) }]), { rpId: "sandbox.avibe.bot", vaultUserHandle: "public-reveal-rpc" })
  const base = await makeBase()
  const wrapMeta = withRootMetadata(base, await protectRootMetadata(vmk, rootMetadata, base))
  const staticContext = { name: "PUBLIC_STATIC", kind: "static" as const }
  const staticEnvelope = packProtectedRecord(await sealProtected(new TextEncoder().encode("public synthetic value"), vmk, staticContext), wrapMeta, staticContext)
  const sealed = await sealHdWalletLocally({ name: "PUBLIC_HD", words: vector.words, passphrase: vector.passphrase, vmk, wrapMeta, assertCurrent() {} })
  function dispatch(source: unknown, data: unknown, eventOrigin = origin): void {
    const event = new Event("message")
    Object.assign(event, { origin: eventOrigin, source, data })
    events.dispatchEvent(event)
  }
  const rpc = (op: string, payload: unknown): Promise<Reply> => {
    const id = crypto.randomUUID()
    const reply = new Promise<Reply>((resolve) => replies.set(id, resolve))
    dispatch(parent, { channel: CHANNEL, version: VERSION, id, op, payload }, parentOrigin)
    return reply.finally(() => replies.delete(id))
  }
  await import("./main")
  expect((await rpc("handshake", { parentOrigin, nonce: "public-reveal-rpc-handshake-123456" })).ok).toBe(true)
  const lifecycle = await import("./vaultLifecycle")
  const seal = async (name: string, value: string) => {
    const record = { name, kind: "static" as const }
    return packProtectedRecord(await sealProtected(new TextEncoder().encode(value), vmk, record), wrapMeta, record)
  }
  const signedItem = async (name: string, value: string, requestId = `public-reveal-${name}`, extraDisplay: Record<string, string> = {}) => {
    const envelope = await seal(name, value)
    const base = context(name, envelope)
    const signed = { ...base, requestId, display: { ...base.display, ...extraDisplay } }
    signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), daemonKey))
    return { material: { name, envelope }, context: signed }
  }
  return { rpc, nav, vmk, daemonKey, envelope: sealed.envelope, staticEnvelope, signedItem,
    lifecycle,
    unlock() { lifecycle.commitUnlockedVmk({ vmk: new Uint8Array(vmk), wrapMeta, scopeId: "public-reveal-rpc", freshSetup: false }) },
    async rememberOtherRoot() {
      const otherBase = await makeBase()
      lifecycle.rememberWrapMeta(withRootMetadata(otherBase, await protectRootMetadata(vmk, rootMetadata, otherBase)))
    },
    cleanup() { lifecycle.resetVaultSessionForTests(); vmk.fill(0); daemonKey.fill(0) },
  }
}

function context(name: string, envelope: { ciphertext: string; nonce: string; wrap_meta: string }) {
  return {
    v: 2 as const, purpose: "reveal" as const, requestId: "public-reveal-rpc", display: { secrets: [{ name, kind: "static" as const }] },
    release: { name, envelopeHash: { alg: "sha256", digest: revealEnvelopeHash(envelope) } },
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    signature: { alg: "ed25519" as const, keyId: "public", value: "public" },
  }
}

afterEach(() => {
  for (const timer of reannouncers) clearInterval(timer)
  reannouncers.clear()
  closeAfterApproval = false
  closeDuringDisplay = false
  blockFreshWindows = false
  windowsOpened = 0
  presented.length = 0
  ceremonies.length = 0
  closedWindows.length = 0
  duringConsent = undefined
  duringPresentation = undefined
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("F4 reveal binding at the real RPC boundary", () => {
  it("refuses a different already remembered locked root before observing the reveal root", async () => {
    const r = await runtime()
    try {
      await r.rememberOtherRoot()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      let consent = false
      duringConsent = () => { consent = true }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      expect(reply).toMatchObject({ ok: false, error: { code: "vault_operation_aborted" } })
      expect(consent).toBe(false)
      expect(presented).toHaveLength(0)
    } finally { r.cleanup() }
  })

  it("opens only the signed static envelope and wipes plaintext after sandbox-only presentation", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true, result: { completed: true } })
      // Approved in the window, which then stays open and shows the value; nothing in this frame.
      expect(ceremonies).toEqual([{ passkey: "none", keepOpen: true }, { kind: "protected-display" }])
      expect(presented).toEqual([{ name: "PUBLIC_STATIC", rows: [{ value: "public synthetic value" }] }])
      expect(JSON.stringify(reply)).not.toContain("public synthetic value")
    } finally { r.cleanup() }
  })

  it("owns the original material and context while the caller mutates both during consent", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      const material = { name: "PUBLIC_STATIC", envelope: { ...r.staticEnvelope } }
      duringConsent = () => { material.envelope.ciphertext = "changed"; signed.release.name = "OTHER" }
      const reply = await r.rpc("reveal", { material, context: signed })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true })
      expect(presented[0].rows[0].value).toBe("public synthetic value")
    } finally { r.cleanup() }
  })

  it("refuses expiry during consent before presenting any plaintext", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      const now = Date.now()
      duringConsent = () => { vi.spyOn(Date, "now").mockReturnValue(now + 61_000) }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      expect(reply).toMatchObject({ ok: false, error: { code: "context_expired" } })
      expect(presented).toHaveLength(0)
    } finally { r.cleanup() }
  })
  it.each(["lock", "root"] as const)("refuses %s during consent without decrypting/presenting or silently re-unlocking", async (race) => {
    const r = await runtime()
    try {
      r.unlock()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      duringConsent = () => {
        if (race === "lock") void r.rpc("lock", {})
        else {
          const changed = JSON.parse(r.staticEnvelope.wrap_meta)
          changed.public_extension = "changed-root"
          void r.rpc("status", { wrapMeta: JSON.stringify(changed) })
        }
      }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      expect(reply).toMatchObject({ ok: false, error: { code: "vault_operation_aborted" } })
      expect(presented).toHaveLength(0)
      expect(r.nav.credentials.get).not.toHaveBeenCalled()
    } finally { r.cleanup() }
  })

  it("keeps a newer committed session when locked F4 work aborts during presentation", async () => {
    const r = await runtime()
    try {
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      duringPresentation = () => {
        r.lifecycle.commitUnlockedVmk({ vmk: new Uint8Array(32).fill(0x88), wrapMeta: r.envelope.wrap_meta, scopeId: "public-reveal-rpc", freshSetup: false })
      }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      // The values already reached the window: a replacement session only ends the display.
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true, result: { completed: true } })
      expect(closedWindows).toHaveLength(1)
      expect(r.lifecycle.vaultStatus().state).toBe("unlocked")
      await expect(r.lifecycle.withUnlockedVmk(async (vmk: Uint8Array) => vmk[0], { renewOnSuccess: false })).resolves.toBe(0x88)
    } finally { r.cleanup() }
  })
  it("keeps a newer committed session when the old bound reveal aborts during consent", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const signed = context("PUBLIC_STATIC", r.staticEnvelope)
      signed.signature.value = bytesToBase64(ed25519.sign(new TextEncoder().encode(signedOperationContextMessage(signed)), r.daemonKey))
      duringConsent = () => {
        r.lifecycle.commitUnlockedVmk({ vmk: new Uint8Array(32).fill(0x77), wrapMeta: r.envelope.wrap_meta, scopeId: "public-reveal-rpc", freshSetup: false })
      }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_STATIC", envelope: r.staticEnvelope }, context: signed })
      expect(reply).toMatchObject({ ok: false, error: { code: "vault_operation_aborted" } })
      expect(presented).toHaveLength(0)
      expect(r.lifecycle.vaultStatus().state).toBe("unlocked")
      await expect(r.lifecycle.withUnlockedVmk(async (vmk: Uint8Array) => vmk[0], { renewOnSuccess: false })).resolves.toBe(0x77)
    } finally { r.cleanup() }
  })

  it("shows every field of one secret in the approving window after one approval, and consumes each reveal once", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const items = [
        await r.signedItem("PUBLIC_LOGIN", "public-password"),
        await r.signedItem("PUBLIC_LOGIN.username", "public-user"),
        await r.signedItem("PUBLIC_LOGIN.totp", "public-otp-seed"),
      ]
      const reply = await r.rpc("reveal", { items, defaultFieldLabel: "password" })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true, result: { completed: true } })
      expect(ceremonies).toEqual([{ passkey: "none", keepOpen: true }, { kind: "protected-display" }])
      expect(presented).toEqual([{ name: "PUBLIC_LOGIN", rows: [
        { label: "password", value: "public-password" },
        { label: "username", value: "public-user" },
        { label: "totp", value: "public-otp-seed" },
      ] }])
      expect(JSON.stringify(reply)).not.toContain("public-")
      const again = await r.rpc("reveal", { items, defaultFieldLabel: "password" })
      expect(again).toMatchObject({ ok: false, error: { code: "context_replayed" } })
      expect(presented).toHaveLength(1)
    } finally { r.cleanup() }
  })

  it("opens a fresh secure window from a click when the approving window closed first (frozen page)", async () => {
    const r = await runtime()
    try {
      r.unlock()
      closeAfterApproval = true
      const items = [await r.signedItem("PUBLIC_LOGIN", "public-password"), await r.signedItem("PUBLIC_LOGIN.username", "public-user")]
      const reply = await r.rpc("reveal", { items, defaultFieldLabel: "password" })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true, result: { completed: true } })
      expect(windowsOpened).toBe(2)
      expect(ceremonies).toEqual([{ passkey: "none", keepOpen: true }, { kind: "protected-display" }])
      expect(presented).toEqual([{ name: "PUBLIC_LOGIN", rows: [{ label: "password", value: "public-password" }, { label: "username", value: "public-user" }] }])
    } finally { r.cleanup() }
  })

  it("treats closing the window after the values were shown as the normal end", async () => {
    const r = await runtime()
    try {
      r.unlock()
      closeDuringDisplay = true
      const reply = await r.rpc("reveal", { items: [await r.signedItem("PUBLIC_LOGIN.username", "public-user")] })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true, result: { completed: true } })
      expect(presented).toHaveLength(1)
    } finally { r.cleanup() }
  }, 10_000)

  it("still fails when the values never reached a window", async () => {
    const r = await runtime()
    try {
      r.unlock()
      closeAfterApproval = true
      blockFreshWindows = true
      const reply = await r.rpc("reveal", { items: [await r.signedItem("PUBLIC_LOGIN.username", "public-user")] })
      expect(reply).toMatchObject({ ok: false, error: { code: "authorization_popup_blocked" } })
      expect(presented).toHaveLength(0)
    } finally { r.cleanup() }
  })

  it("binds each Strict Copy to its own field's signed request", async () => {
    const r = await runtime()
    const policy = await import("./policy")
    try {
      policy.setVaultSessionPolicy({ windowSeconds: 300, strictApprovals: true, parentValueSealAllowed: true })
      r.unlock()
      const items = [await r.signedItem("PUBLIC_LOGIN.username", "public-user", "rq-user"), await r.signedItem("PUBLIC_LOGIN.password", "public-password", "rq-pass")]
      const reply = await r.rpc("reveal", { items })
      expect(reply, JSON.stringify(reply)).toMatchObject({ ok: true })
      expect(ceremonies[0]).toEqual({ passkey: "uv", keepOpen: true })
      const expected = async (text: string) => bytesToBase64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))))
      expect(presented[0].rows.map((row) => row.copyChallenge)).toEqual([
        await expected("reveal-copy:rq-user:PUBLIC_LOGIN.username"),
        await expected("reveal-copy:rq-pass:PUBLIC_LOGIN.password"),
      ])
    } finally { policy.setVaultSessionPolicy({ windowSeconds: 300, strictApprovals: false, parentValueSealAllowed: true }); r.cleanup() }
  })

  it.each([
    ["two secrets", async (r: Awaited<ReturnType<typeof runtime>>) => ({ items: [await r.signedItem("PUBLIC_A.user", "a"), await r.signedItem("PUBLIC_B.user", "b")] })],
    ["a repeated field", async (r: Awaited<ReturnType<typeof runtime>>) => { const item = await r.signedItem("PUBLIC_A.user", "a"); return { items: [item, item] } }],
    ["no items", async () => ({ items: [] })],
    ["more than 128 fields", async (r: Awaited<ReturnType<typeof runtime>>) => { const item = await r.signedItem("PUBLIC_A.user", "a"); return { items: Array.from({ length: 129 }, () => item) } }],
    ["an unknown field", async (r: Awaited<ReturnType<typeof runtime>>) => ({ items: [await r.signedItem("PUBLIC_A.user", "a")], extra: true })],
    ["a malformed default label", async (r: Awaited<ReturnType<typeof runtime>>) => ({ items: [await r.signedItem("PUBLIC_A", "a")], defaultFieldLabel: "Bad Label" })],
    ["fields signed for different requests", async (r: Awaited<ReturnType<typeof runtime>>) => ({ items: [
      await r.signedItem("PUBLIC_A.user", "a"),
      await r.signedItem("PUBLIC_A.pass", "b", "public-other", { sessionLabel: "another session", command: "public other command" }),
    ] })],
  ] as const)("refuses a whole-secret reveal with %s before any window", async (_case, build) => {
    const r = await runtime()
    try {
      r.unlock()
      const reply = await r.rpc("reveal", await build(r))
      expect(reply.ok).toBe(false)
      expect(ceremonies).toHaveLength(0)
      expect(presented).toHaveLength(0)
    } finally { r.cleanup() }
  })

  it("refuses genuine protected HD material before any plaintext or authorization attempt", async () => {
    const r = await runtime()
    try {
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_HD", envelope: r.envelope }, context: context("PUBLIC_HD", r.envelope) })
      expect(reply).toMatchObject({ ok: false, error: { code: "reveal_failed" } })
      expect(reply.error?.message).toMatch(/only static protected records/)
      expect(r.nav.credentials.get).not.toHaveBeenCalled()
    } finally {
      r.cleanup()
    }
  })

  it("refuses genuine HD agent/DEK delivery at approveRelease before a ceremony", async () => {
    const r = await runtime()
    try {
      const delivery = {
        v: 2, purpose: "agent-deliver", requestId: "public-hd-delivery", grantId: "public-grant",
        display: { secrets: [{ name: "PUBLIC_HD", kind: "keypair" }], grantTtlSeconds: 60 },
        release: { name: "PUBLIC_HD", ttlSecs: 60, approvalNonce: new Array<number>(16).fill(1),
          approvalExpiresAtUnix: Math.floor(Date.now() / 1000) + 60, operationHash: "11".repeat(32) },
        expiresAt: new Date(Date.now() + 60_000).toISOString(), signature: { alg: "ed25519", keyId: "public", value: "public" },
      }
      const reply = await r.rpc("approveRelease", { items: [{ material: { name: "PUBLIC_HD", envelope: r.envelope }, context: delivery }] })
      expect(reply).toMatchObject({ ok: false, error: { code: "invalid_payload" } })
      expect(reply.error?.message).toMatch(/only supports static protected records/)
      expect(presented).toHaveLength(0)
      expect(r.nav.credentials.get).not.toHaveBeenCalled()
    } finally { r.cleanup() }
  })

  it("propagates fieldType totp end-to-end through reveal RPC to protected-display and refuses unknown snake_case field_type", async () => {
    const r = await runtime()
    try {
      r.unlock()
      const seed = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
      const totpItem = { ...(await r.signedItem("PUBLIC_LOGIN.totp", seed, "public-reveal-totp")), fieldType: "totp" as const }
      const passItem = await r.signedItem("PUBLIC_LOGIN.password", "s3cret", "public-reveal-totp")
      const reply = await r.rpc("reveal", { items: [passItem, totpItem] })
      expect(reply).toMatchObject({ ok: true, result: { completed: true } })
      expect(presented).toHaveLength(1)
      expect(presented[0].rows).toEqual([
        { label: "password", value: "s3cret" },
        { label: "totp", value: seed, fieldType: "totp" },
      ])

      const badItem = { ...(await r.signedItem("PUBLIC_LOGIN.totp", seed, "public-reveal-bad")), field_type: "totp" }
      const badReply = await r.rpc("reveal", badItem)
      expect(badReply).toMatchObject({ ok: false, error: { code: "invalid_payload" } })
    } finally {
      r.cleanup()
    }
  })

  it.each(["ciphertext", "nonce", "wrap_meta"] as const)("refuses a caller-mutated %s before authorization", async (field) => {
    const r = await runtime()
    try {
      const original = { ...r.envelope }
      const changed = { ...original, [field]: `${original[field]}-changed` }
      const reply = await r.rpc("reveal", { material: { name: "PUBLIC_HD", envelope: changed }, context: context("PUBLIC_HD", original) })
      expect(reply).toMatchObject({ ok: false, error: { code: "invalid_reveal_binding" } })
      expect(r.nav.credentials.get).not.toHaveBeenCalled()
    } finally {
      r.cleanup()
    }
  })
})
