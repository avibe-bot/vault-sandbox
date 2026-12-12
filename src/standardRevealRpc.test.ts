import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { sha256 } from "@noble/hashes/sha2.js"

import { bytesToBase64 } from "./vaultCrypto"
import { standardRevealChallenge, type StandardRevealContext } from "./standardReveal"
import { BUILD, CHANNEL, VERSION } from "./rpc"

const vectorFile = await import("./fixtures/standard-reveal-wire-vectors.json")
const context = vectorFile.default.vectors[0].context as StandardRevealContext
const sandboxOrigin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const messages = new EventTarget()
const replies = new Map<string, (value: Reply) => void>()
const readyOperations: string[] = []
let wrongResult = false

vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    runExclusiveOperation: async (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
    confirmOperationInActiveSlot: async (_card: unknown, _signal: unknown, _guard: unknown, activate: () => Promise<void>) => activate(),
  }
})

type Reply = { id: string; ok: boolean; result?: unknown; error?: { code: string } }

function dispatch(origin: string, source: unknown, data: unknown): void {
  const event = new Event("message")
  Object.assign(event, { origin, source, data })
  messages.dispatchEvent(event)
}

function validAssertion(c: StandardRevealContext = context): Record<string, unknown> {
  const rawId = Uint8Array.from(atob(c.factors[0].credentialId), (char) => char.charCodeAt(0))
  const authData = new Uint8Array(37)
  authData.set(sha256(new TextEncoder().encode(c.rpId)))
  authData[32] = 0x05
  const clientDataJSON = new TextEncoder().encode(JSON.stringify({
    type: "webauthn.get",
    challenge: bytesToBase64(standardRevealChallenge(c)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    origin: c.origin,
  }))
  return {
    id: bytesToBase64(rawId).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    rawId: bytesToBase64(rawId),
    type: "public-key",
    response: {
      clientDataJSON: bytesToBase64(clientDataJSON),
      authenticatorData: bytesToBase64(authData),
      signature: "AA==",
      userHandle: null,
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
    const popup = {
      closed: false,
      close: vi.fn(),
      focus: vi.fn(),
      postMessage(message: { request: { kind?: string; context?: StandardRevealContext } }) {
        expect(message.request.kind).toBe("standard-reveal")
        const result = wrongResult
          ? { kind: "confirmed" }
          : { kind: "assertion", assertion: validAssertion(message.request.context) }
        queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result }))
      },
    }
    queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id }))
    return popup
  },
}

async function rpc(op: string, payload: unknown, authorizationWindow?: string): Promise<Reply> {
  const id = crypto.randomUUID()
  const result = new Promise<Reply>((resolve) => replies.set(id, resolve))
  dispatch(parentOrigin, parent, {
    channel: CHANNEL,
    version: VERSION,
    id,
    op,
    payload,
    ...(authorizationWindow ? { authorizationWindow } : {}),
  })
  return result.finally(() => replies.delete(id))
}

beforeAll(async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-12T13:30:30.000Z"))
  vi.stubGlobal("window", fakeWindow)
  vi.stubGlobal("document", {
    body: { classList: { add: vi.fn(), remove: vi.fn() } },
    documentElement: { getAttribute: () => "dark", setAttribute: vi.fn() },
  })
  vi.stubGlobal("navigator", { locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() } })
  await import("./main")
  expect(readyOperations).toContain("authorizeStandardReveal")
  expect((await rpc("handshake", { parentOrigin, nonce: "std-reveal-test-nonce-1234" })).ok).toBe(true)
})

beforeEach(() => {
  wrongResult = false
})

afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("authorizeStandardReveal RPC", () => {
  it("refuses malformed context before opening a popup", async () => {
    const open = vi.spyOn(fakeWindow, "open")
    try {
      const bad = structuredClone(context)
      bad.recipientPublicKeySha256 = "not-hex"
      const reply = await rpc("authorizeStandardReveal", { context: bad })
      expect(reply.ok).toBe(false)
      expect(reply.error?.code).toBe("standard_reveal_context_invalid")
      expect(open).not.toHaveBeenCalled()
    } finally {
      open.mockRestore()
    }
  })

  it("returns the serialized assertion for a valid standard-reveal request", async () => {
    const reply = await rpc("authorizeStandardReveal", { context })
    expect(reply).toMatchObject({ ok: true })
    expect(reply.result).toEqual({ challengeId: context.challengeId, assertion: validAssertion(context) })
  })

  it("pairs directly with a preopened top-level authorization window without calling window.open", async () => {
    const open = vi.spyOn(fakeWindow, "open")
    try {
      const preopenedId = "preopened-std-reveal-window-1"
      const popup = {
        closed: false,
        close: vi.fn(),
        postMessage(message: { request: { kind?: string; context?: StandardRevealContext } }) {
          expect(message.request.kind).toBe("standard-reveal")
          queueMicrotask(() =>
            dispatch(sandboxOrigin, popup, {
              type: "authorization-approved",
              build: BUILD,
              id: preopenedId,
              result: { kind: "assertion", assertion: validAssertion(message.request.context) },
            }),
          )
        },
      }
      const pending = rpc("authorizeStandardReveal", { context }, preopenedId)
      queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id: preopenedId }))
      const reply = await pending
      expect(reply).toMatchObject({ ok: true })
      expect(reply.result).toEqual({ challengeId: context.challengeId, assertion: validAssertion(context) })
      expect(open).not.toHaveBeenCalled()
    } finally {
      open.mockRestore()
    }
  })

  it("rejects a legacy confirmed result instead of accepting it as an assertion", async () => {
    wrongResult = true
    const reply = await rpc("authorizeStandardReveal", { context })
    expect(reply.ok).toBe(false)
    expect(reply.error?.code).toBe("authorization_result_invalid")
  })
})
