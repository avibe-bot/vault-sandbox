import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import * as replay from "./operationContext"
import type { SignedOperationContext } from "./operationContext"

const X = "avibe-vault-signed-context-claim:x:v1"
const Y = "avibe-vault-signed-context-claim:y:v1"
const CACHE = "avibe-vault-signed-context-replay:v2"
const state = new Map<string, string>()
const storage = {
  getItem: vi.fn((key: string) => state.get(key) ?? null),
  setItem: vi.fn((key: string, value: string) => { state.set(key, value) }),
  removeItem: vi.fn((key: string) => { state.delete(key) }),
}
const expires = () => Date.now() + 60_000
const snapshot = (...ids: string[]) => JSON.stringify({ version: 2, entries: ids.map((id) => [id, expires()]) })
const foreign = () => JSON.stringify({ token: "other", expiresAt: Date.now() + 3_000 })
const context = (requestId: string, expiry = expires()): SignedOperationContext => ({
  v: 2, purpose: "sign", requestId, expiresAt: new Date(expiry).toISOString(),
  display: { secrets: [{ name: "test", kind: "keypair" }] },
  signature: { alg: "ed25519", keyId: "test", value: "unused" },
})
const consume = (id: string) => replay.consumeSignedOperationContexts([context(id)])
const contention = { code: "context_replay_contention", retryable: true }
const unavailable = { code: "context_replay_state_unavailable", retryable: true }
const replayed = { code: "context_replayed", retryable: true }

let peer: typeof replay | undefined
let channel: FakeChannel
class FakeChannel extends EventTarget {
  constructor() { super(); channel = this }
  postMessage = vi.fn()
  close = vi.fn()
  deliver(data: unknown) { this.dispatchEvent(Object.assign(new Event("message"), { data })) }
}
function notify(key: string, newValue: string) {
  window.dispatchEvent(Object.assign(new Event("storage"), { key, newValue }))
}

// Attach the rejection handler before advancing timers, including for immediate failures.
async function finish(assertion: PromiseLike<unknown>) {
  await vi.runAllTimersAsync()
  await assertion
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal("window", new EventTarget())
  vi.stubGlobal("navigator", { locks: undefined })
  vi.stubGlobal("BroadcastChannel", undefined)
  vi.stubGlobal("localStorage", storage)
})

afterEach(() => {
  replay.resetSignedContextReplayCacheForTests()
  peer?.resetSignedContextReplayCacheForTests()
  peer = undefined
  state.clear()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("browser signed context replay claims", () => {
  it("keeps Web Locks exclusive and never accesses the splitter keys", async () => {
    const request = vi.fn(async (_name, _options, callback) => callback({ name: CACHE }))
    vi.stubGlobal("navigator", { locks: { request } })
    await consume("one")
    expect(request).toHaveBeenCalledWith(CACHE, { mode: "exclusive" }, expect.any(Function))
    for (const method of Object.values(storage)) {
      for (const [key] of method.mock.calls) expect(key).toBe(CACHE)
    }
  })

  it("serializes one window, rejects repeats and expiry, and enforces capacity", async () => {
    await finish(expect(Promise.allSettled([consume("one"), consume("one"), consume("two")])).resolves.toMatchObject([
      { status: "fulfilled" }, { status: "rejected", reason: replayed }, { status: "fulfilled" },
    ]))
    expect(storage.setItem.mock.calls.filter(([key]) => key === X)).toHaveLength(2)
    expect(state.has(X) || state.has(Y)).toBe(false)
    await expect(consume("one")).rejects.toMatchObject(replayed)
    await expect(replay.consumeSignedOperationContexts([context("expired", Date.now())])).rejects.toMatchObject({ code: "context_expired" })
    await finish(expect(replay.consumeSignedOperationContexts([context("expiring", Date.now() + 50)])).rejects.toMatchObject({ code: "context_expired" }))
    state.set(CACHE, snapshot(...Array.from({ length: 512 }, (_, i) => String(i))))
    await expect(consume("overflow")).rejects.toMatchObject({ code: "context_replay_cache_full" })
  })

  it.each(["same", "distinct"])("serializes independent modules racing on %s IDs even with delayed Y reads", async (kind) => {
    vi.resetModules()
    peer = await import("./operationContext")
    const first = consume("one")
    await vi.advanceTimersByTimeAsync(0)
    expect(state.has(Y)).toBe(true)
    // Both contenders pass both Y checks. Only the second now owns X and Y.
    let stale = 2
    storage.getItem.mockImplementation((key) => key === Y && stale-- > 0 ? null : state.get(key) ?? null)
    const second = peer.consumeSignedOperationContexts([context(kind === "same" ? "one" : "two")])
    await finish(expect(Promise.allSettled([first, second])).resolves.toMatchObject([
      kind === "same" ? { status: "rejected", reason: replayed } : { status: "fulfilled" },
      { status: "fulfilled" },
    ]))
    const ids = JSON.parse(state.get(CACHE)!).entries.map(([id]: [string, number]) => id)
    expect(ids.sort()).toEqual(kind === "same" ? ["one"] : ["one", "two"])
    expect(state.has(X) || state.has(Y)).toBe(false)
  })

  it("reclaims expired leases with a fresh 128-bit token when randomUUID is absent", async () => {
    state.set(Y, JSON.stringify({ token: "old", expiresAt: Date.now() }))
    vi.stubGlobal("crypto", { getRandomValues: crypto.getRandomValues.bind(crypto) })
    await finish(expect(consume("one")).resolves.toBeUndefined())
    expect(storage.setItem).toHaveBeenCalledWith(X, expect.stringMatching(/^[0-9a-f]{32}$/))
    expect(state.has(Y)).toBe(false)
  })

  it("preserves an active foreign lease and prefers a known replay to contention", async () => {
    const lease = foreign()
    state.set(Y, lease)
    await finish(expect(consume("one")).rejects.toMatchObject(contention))
    expect(state.get(Y)).toBe(lease)
    state.set(CACHE, snapshot("one"))
    await expect(consume("one")).rejects.toMatchObject(replayed)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it("rejects a far-future lease as invalid state rather than retrying it", async () => {
    state.set(Y, JSON.stringify({ token: "other", expiresAt: Date.now() + 4_001 }))
    await expect(consume("one")).rejects.toMatchObject(unavailable)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it("outlasts a healthy peer's settle even with minimum randomized backoff", async () => {
    vi.stubGlobal("crypto", { randomUUID: crypto.randomUUID.bind(crypto), getRandomValues: (a: Uint32Array) => a })
    const started = Date.now()
    state.set(Y, foreign())
    setTimeout(() => state.delete(Y), 80)
    await finish(expect(consume("one")).resolves.toBeUndefined())
    expect(Date.now() - started).toBe(50 + 50 + 80)
  })

  it.each(["success", "replay"])("keeps the %s outcome and clears X when Y cleanup fails", async (outcome) => {
    storage.removeItem.mockImplementation((key) => {
      if (key === Y) throw new Error("cleanup denied")
      state.delete(key)
    })
    if (outcome === "replay") setTimeout(() => state.set(CACHE, snapshot("one")), 10)
    const pending = consume("one")
    await finish(outcome === "success" ? expect(pending).resolves.toBeUndefined() : expect(pending).rejects.toMatchObject(replayed))
    expect(state.has(Y)).toBe(true)
    expect(state.has(X)).toBe(false)
    expect(state.has(CACHE)).toBe(true)
  })

  it.each([X, Y, CACHE])("fails closed on write errors for %s and permits a clean retry", async (target) => {
    storage.setItem.mockImplementation((key, value) => {
      if (key === target) throw new Error("denied")
      state.set(key, value)
    })
    await finish(expect(consume("one")).rejects.toMatchObject(unavailable))
    storage.setItem.mockReset()
    await finish(expect(consume("one")).resolves.toBeUndefined())
  })

  it("requires readable shared state even without Web Locks", async () => {
    vi.stubGlobal("localStorage", undefined)
    await expect(consume("one")).rejects.toMatchObject(unavailable)
    vi.stubGlobal("localStorage", storage)
    storage.getItem.mockImplementationOnce(() => { throw new Error("denied") })
    await expect(consume("one")).rejects.toMatchObject(unavailable)
    state.set(CACHE, JSON.stringify({ version: 2, entries: [["missing-expiry"]] }))
    await expect(consume("one")).rejects.toMatchObject(unavailable)
    state.clear()
    state.set(Y, "not-json")
    await expect(consume("one")).rejects.toMatchObject(unavailable)
  })

  it("hydrates live storage and broadcast commits without flushing a stale cache over a newer commit", async () => {
    vi.stubGlobal("BroadcastChannel", FakeChannel)
    replay.assertSignedOperationContextsConsumable([context("one")])
    const newer = snapshot("newer")
    state.set(CACHE, newer)
    notify(CACHE, snapshot("one"))
    channel.deliver({ type: "signed-context-consumed", entries: [["two", expires()]] })
    await expect(consume("one")).rejects.toMatchObject(replayed)
    await expect(consume("two")).rejects.toMatchObject(replayed)
    expect(state.get(CACHE)).toBe(newer)
    expect(storage.setItem).not.toHaveBeenCalled()
    replay.resetSignedContextReplayCacheForTests()
    notify(CACHE, snapshot("one"))
    expect(() => replay.assertSignedOperationContextsConsumable([context("one")])).not.toThrow()
  })

  it.each(["storage", "channel"])("vetoes an otherwise intact attempt after %s competition", async (source) => {
    vi.stubGlobal("BroadcastChannel", FakeChannel)
    const pending = consume("one")
    await vi.advanceTimersByTimeAsync(10)
    expect(channel.postMessage).toHaveBeenCalledWith({ type: "signed-context-claim", token: state.get(X) })
    if (source === "storage") notify(X, "other")
    if (source === "channel") channel.deliver({ type: "signed-context-claim", token: "other" })
    await vi.advanceTimersByTimeAsync(70)
    expect(state.size).toBe(0)
    await finish(expect(pending).resolves.toBeUndefined())
  })

  it("allows the hidden keepOpen iframe to commit with timers clamped to one second", async () => {
    vi.stubGlobal("document", { visibilityState: "hidden" })
    const timer = setTimeout
    vi.stubGlobal("setTimeout", (fn: () => void, ms: number) => timer(fn, Math.max(1_000, ms)))
    const started = Date.now()
    await finish(expect(consume("one")).resolves.toBeUndefined())
    expect(Date.now() - started).toBe(1_000)
    expect(state.has(CACHE)).toBe(true)
    await expect(consume("one")).rejects.toMatchObject(replayed)
  })

  it.each(["wall stall", "monotonic stall", "backwards clock", "low margin"])("refuses a claim with %s", async (kind) => {
    const start = Date.now()
    if (kind === "monotonic stall") vi.stubGlobal("performance", { now: () => 20 * (Date.now() - start) })
    storage.setItem.mockImplementation((key, value) => {
      state.set(key, value)
      if (key !== Y) return
      // Alter only one constraint on each attempt, keeping ownership intact.
      if (kind === "wall stall") vi.setSystemTime(Date.now() + 1_421)
      if (kind === "backwards clock") vi.setSystemTime(Date.now() - 81)
      if (kind === "low margin") state.set(Y, JSON.stringify({ token: state.get(X), expiresAt: Date.now() + 1_079 }))
    })
    await finish(expect(consume("one")).rejects.toMatchObject(contention))
    expect(storage.setItem.mock.calls.filter(([key]) => key === X)).toHaveLength(5)
    expect(state.size).toBe(0)
  })

  it("detects a delayed competing lease after settle during the final refresh, before persistence", async () => {
    const lease = foreign()
    storage.getItem.mockImplementation((key) => {
      if (key === CACHE && state.has(Y)) state.set(Y, lease)
      return state.get(key) ?? null
    })
    await finish(expect(consume("one")).rejects.toMatchObject(contention))
    expect(state.get(Y)).toBe(lease)
    expect(state.has(CACHE)).toBe(false)
    expect(() => replay.assertSignedOperationContextsConsumable([context("one")])).not.toThrow()
  })

  it("does not overwrite a replay snapshot that changed between refresh and commit", async () => {
    const newer = snapshot("other")
    storage.getItem.mockImplementation((key) => {
      const value = state.get(key) ?? null
      if (key === CACHE && state.has(Y)) state.set(CACHE, newer)
      return value
    })
    await finish(expect(consume("one")).rejects.toMatchObject(contention))
    expect(state.get(CACHE)).toBe(newer)
  })

  it("reports a replay committed during the last attempt rather than contention", async () => {
    let attempts = 0
    storage.getItem.mockImplementation((key) => {
      if (key === Y && ++attempts === 5) state.set(CACHE, snapshot("one"))
      return state.get(key) ?? null
    })
    state.set(Y, foreign())
    await finish(expect(consume("one")).rejects.toMatchObject(replayed))
  })

  it.each([X, Y, CACHE])("rejects a mid-write overwrite of %s and rolls back the batch in memory", async (target) => {
    storage.setItem.mockImplementation((key, value) => {
      state.set(key, value)
      if (key === CACHE) state.set(target, target === Y ? foreign() : target === X ? "other" : snapshot("one"))
    })
    await finish(expect(replay.consumeSignedOperationContexts([context("one"), context("two")])).rejects.toMatchObject(contention))
    expect(() => replay.assertSignedOperationContextsConsumable([context("one"), context("two")])).not.toThrow()
  })
})
