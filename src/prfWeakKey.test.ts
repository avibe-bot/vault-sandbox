import { afterEach, describe, expect, it, vi } from "vitest"
import { hmac } from "@noble/hashes/hmac.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { PasskeyPrfWeakKeyError, assertStrongPasskeyPrfOutput, webAuthnHashedPrfSalt } from "./prfWeakKey"
import { bytesToBase64, newPasskeyPrfSalt } from "./vaultCrypto"
import { createPasskeyCredentialWithPrf } from "./webauthn"
import { installCardDocument } from "./testDom"

const utf8 = new TextEncoder()
const ZERO_32 = new Uint8Array(32)
const EMPTY = new Uint8Array(0)

function hkdf32(ikm: Uint8Array, salt: Uint8Array, info: Uint8Array): Uint8Array {
  const prk = hmac(sha256, salt.length ? salt : ZERO_32, ikm)
  const t1 = new Uint8Array(info.length + 1)
  t1.set(info)
  t1[info.length] = 1
  return hmac(sha256, prk, t1)
}

function strongBytes(seed: number): Uint8Array {
  return Uint8Array.from({ length: 32 }, (_, i) => ((i * 31 + seed * 17 + 9) ^ (i * 7)) & 0xff)
}

describe("PRF weak-key & salt-sensitivity rejection (src/prfWeakKey.ts)", () => {
  const salt = strongBytes(1)
  const hashedSalt = webAuthnHashedPrfSalt(salt)
  const probeSalt = strongBytes(2)
  const goodFirst = strongBytes(3)
  const goodSecond = strongBytes(4)
  const credRaw = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  const credentialId = bytesToBase64(credRaw)
  const credB64Url = credentialId.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  const rpId = "sandbox.avibe.bot"

  it("accepts strong 32-byte distinct two-salt PRF outputs", () => {
    expect(() =>
      assertStrongPasskeyPrfOutput({
        prfOutput: goodFirst,
        prfSalt: salt,
        probeOutput: goodSecond,
        probeSalt,
        credentialId,
        rpId,
      }),
    ).not.toThrow()
  })

  it("rejects non-32B, all-zero, and constant-byte PRF outputs", () => {
    for (const bad of [
      new Uint8Array(0),
      new Uint8Array(16).fill(0xab),
      new Uint8Array(31).fill(0xab),
      new Uint8Array(33).fill(0xab),
      new Uint8Array(32),
      new Uint8Array(32).fill(0x55),
      new Uint8Array(32).fill(0xff),
    ]) {
      expect(() => assertStrongPasskeyPrfOutput({ prfOutput: bad, prfSalt: salt })).toThrow(PasskeyPrfWeakKeyError)
    }
  })

  it("rejects all degenerate derivations over BOTH raw salt and WebAuthn L3 s = SHA-256('WebAuthn PRF\\0' || salt)", () => {
    for (const candidate of [salt, hashedSalt]) {
      const weakOutputs = [
        candidate,
        sha256(candidate),
        hmac(sha256, EMPTY, candidate),
        hmac(sha256, ZERO_32, candidate),
        hmac(sha256, candidate, EMPTY),
        hmac(sha256, candidate, ZERO_32),
        hmac(sha256, credRaw, candidate),
        hmac(sha256, utf8.encode(credentialId), candidate),
        hmac(sha256, utf8.encode(credB64Url), candidate),
        hmac(sha256, sha256(utf8.encode(rpId)), candidate),
        hmac(sha256, utf8.encode(rpId), candidate),
        hkdf32(ZERO_32, candidate, EMPTY),
        hkdf32(ZERO_32, EMPTY, candidate),
        hkdf32(ZERO_32, candidate, utf8.encode("WebAuthn PRF\x00")),
        hkdf32(ZERO_32, candidate, utf8.encode("avault:protected-vmk:kek-passkey:v1")),
        hkdf32(candidate, EMPTY, EMPTY),
      ]
      for (const weak of weakOutputs) {
        expect(() =>
          assertStrongPasskeyPrfOutput({
            prfOutput: weak,
            prfSalt: salt,
            credentialId,
            rpId,
          }),
        ).toThrow(PasskeyPrfWeakKeyError)
      }
    }
  })

  it("rejects salt-insensitive first === second and weak probe outputs", () => {
    expect(() =>
      assertStrongPasskeyPrfOutput({
        prfOutput: goodFirst,
        prfSalt: salt,
        probeOutput: new Uint8Array(goodFirst),
        probeSalt,
      }),
    ).toThrow(PasskeyPrfWeakKeyError)

    expect(() =>
      assertStrongPasskeyPrfOutput({
        prfOutput: goodFirst,
        prfSalt: salt,
        probeOutput: new Uint8Array(32).fill(0x11),
        probeSalt,
      }),
    ).toThrow(PasskeyPrfWeakKeyError)

    expect(() =>
      assertStrongPasskeyPrfOutput({
        prfOutput: goodFirst,
        prfSalt: salt,
        probeOutput: goodSecond,
        probeSalt: new Uint8Array(salt),
      }),
    ).toThrow(PasskeyPrfWeakKeyError)
  })
})

describe("createPasskeyCredentialWithPrf two-salt weak-key & fallback semantics", () => {
  const input = {
    rpId: "sandbox.avibe.bot",
    vaultUserHandle: "avibe-vault",
    displayName: "Avibe Vault",
    authzCreationOptions: {
      challenge_id: "ch_weak_test",
      webauthn: {
        rp: { id: "sandbox.avibe.bot", name: "Avibe Vault" },
        user: { id: "YXZpYmUtdmF1bHQ=", name: "avibe-vault", displayName: "Avibe Vault" },
        challenge: "AQIDBA==",
        pubKeyCredParams: [{ type: "public-key", alg: -7 }],
      },
    },
  }

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function fakeCreated(ext: unknown) {
    return {
      id: "AQID",
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: "public-key",
      response: { clientDataJSON: new Uint8Array([4]).buffer, attestationObject: new Uint8Array([5]).buffer },
      getClientExtensionResults: () => ext,
    }
  }

  it("falls back once on empty create PRF results ({} or omitted) and runs weak-key check on get()", async () => {
    const salt = newPasskeyPrfSalt()
    const create = vi.fn().mockResolvedValueOnce(fakeCreated({ prf: { enabled: true, results: {} } }))
    const authData = new Uint8Array(37)
    authData[32] = 0x05
    const good1 = strongBytes(10)
    const good2 = strongBytes(11)
    const get = vi.fn().mockResolvedValueOnce({
      id: "AQID",
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: "public-key",
      response: { clientDataJSON: new Uint8Array([4]).buffer, authenticatorData: authData.buffer, signature: new Uint8Array([5]).buffer, userHandle: null },
      getClientExtensionResults: () => ({ prf: { results: { first: good1.buffer, second: good2.buffer } } }),
    })
    vi.stubGlobal("navigator", { credentials: { create, get } })

    const res = await createPasskeyCredentialWithPrf({ ...input, prfSalt: salt })
    expect(create).toHaveBeenCalledOnce()
    expect(get).toHaveBeenCalledOnce()
    expect(res.prfOutput).toEqual(good1)
  })

  it("fails cleanly WITHOUT falling back on partial create-time PRF results (first without second, or second without first)", async () => {
    const salt = newPasskeyPrfSalt()
    const create = vi.fn()
    const get = vi.fn()
    vi.stubGlobal("navigator", { credentials: { create, get } })

    create.mockResolvedValueOnce(fakeCreated({ prf: { enabled: true, results: { first: strongBytes(12).buffer } } }))
    await expect(createPasskeyCredentialWithPrf({ ...input, prfSalt: salt })).rejects.toMatchObject({
      code: "passkey_prf_unavailable",
    })
    expect(get).not.toHaveBeenCalled()

    create.mockResolvedValueOnce(fakeCreated({ prf: { enabled: true, results: { second: strongBytes(13).buffer } } }))
    await expect(createPasskeyCredentialWithPrf({ ...input, prfSalt: salt })).rejects.toMatchObject({
      code: "passkey_prf_unavailable",
    })
    expect(get).not.toHaveBeenCalled()
  })

  it("rejects weak / salt-insensitive create-time PRF results with passkey_prf_weak_key without falling back", async () => {
    const salt = newPasskeyPrfSalt()
    const create = vi.fn()
    const get = vi.fn()
    vi.stubGlobal("navigator", { credentials: { create, get } })

    const same = strongBytes(14)
    create.mockResolvedValueOnce(
      fakeCreated({ prf: { enabled: true, results: { first: same.buffer, second: new Uint8Array(same).buffer } } }),
    )
    await expect(createPasskeyCredentialWithPrf({ ...input, prfSalt: salt })).rejects.toThrow(PasskeyPrfWeakKeyError)
    expect(get).not.toHaveBeenCalled()

    create.mockResolvedValueOnce(
      fakeCreated({ prf: { enabled: true, results: { first: new Uint8Array(32).fill(0x22).buffer, second: strongBytes(15).buffer } } }),
    )
    await expect(createPasskeyCredentialWithPrf({ ...input, prfSalt: salt })).rejects.toThrow(PasskeyPrfWeakKeyError)
    expect(get).not.toHaveBeenCalled()
  })
})

describe("setup RPC rejects weak PRF keys and emits passkey_prf_weak_key diagnostic", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it("rejects constant-byte and first===second PRF outputs during setup and emits closed diagnostic", async () => {
    vi.resetModules()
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
    const rawId = Uint8Array.of(1, 2, 3, 4)
    const authData = new Uint8Array(37)
    authData[32] = 0x05
    const create = vi.fn().mockResolvedValue({
      id: "AQIDBA",
      rawId: rawId.buffer,
      type: "public-key",
      response: { clientDataJSON: new Uint8Array([4]).buffer, attestationObject: new Uint8Array([5]).buffer },
    })
    const samePrf = strongBytes(21)
    const get = vi.fn().mockResolvedValue({
      id: "AQIDBA",
      rawId: rawId.buffer,
      type: "public-key",
      response: { authenticatorData: authData.buffer },
      getClientExtensionResults: () => ({ prf: { results: { first: samePrf.buffer, second: new Uint8Array(samePrf).buffer } } }),
    })
    const nav = { credentials: { create, get }, userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 }
    const origin = "https://sandbox.avibe.bot"
    const parentOrigin = "https://app.avibe.bot"
    const location = { origin, hostname: "sandbox.avibe.bot", href: `${origin}/index.html#mode=test`, hash: "#mode=test", search: "" }
    const top = {}
    vi.stubGlobal("window", {
      location,
      navigator: nav,
      self: top,
      top,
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
    const { CHANNEL, VERSION } = await import("./rpc")
    const rpc = (op: string, payload: unknown) => {
      const id = crypto.randomUUID()
      const promise = new Promise<Record<string, unknown>>((resolve) => replies.set(id, resolve))
      const ev = new Event("message")
      Object.assign(ev, { origin: parentOrigin, source: parent, data: { channel: CHANNEL, version: VERSION, id, op, payload } })
      events.dispatchEvent(ev)
      return promise.finally(() => replies.delete(id))
    }
    await import("./main")
    // Direct mode window.self === window.top doesn't auto-accept parent RPC unless embedded; test iframe setup instead.
    vi.resetModules()
    const embeddedWin = {
      location,
      navigator: nav,
      self: {},
      top,
      parent,
      opener: null,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      open: vi.fn(),
      close: vi.fn(),
    }
    vi.stubGlobal("window", embeddedWin)
    const dom = installCardDocument(vi.stubGlobal)
    await import("./main")
    expect((await rpc("handshake", { parentOrigin, nonce: "setup-weak-nonce-123456" })).ok).toBe(true)

    const replyPromise = rpc("setup", {
      vaultUserHandle: "avibe-vault",
      displayName: "Avibe Vault",
      existingProtectedVault: false,
    })
    await vi.waitFor(() => expect(dom.card.querySelector("button")).not.toBeNull())
    dom.card.querySelector("button")!.click()
    const reply = await replyPromise
    expect(reply).toMatchObject({ ok: false, error: { code: "passkey_prf_weak_key" } })
    expect(diagnostics).toEqual([{ outcome_code: "passkey_prf_weak_key", copy_count: 1 }])
  })
})
