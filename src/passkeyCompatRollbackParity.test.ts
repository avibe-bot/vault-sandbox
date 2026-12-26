import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { ed25519 } from "@noble/curves/ed25519.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { wrapPasskeyCompatEntry } from "./passkeyCompatWire"
import { HD_PROFILE, deriveHdAccounts, encodeHdSeedOnlyPayload } from "./protectedHd"
import { CHANNEL, VERSION } from "./rpc"
import { installCardDocument } from "./testDom"
import {
  buildWrapMeta,
  bytesToBase64,
  generateSigningKey,
  newPasskeyPrfSalt,
  newVmk,
  openProtected,
  openRootMetadata,
  packProtectedRecord,
  parseWrapMeta,
  protectRootMetadata,
  protectedRecordContextFromMetadata,
  sealProtected,
  unpackProtectedRecord,
  unwrapVmkWithCopy,
  withRootMetadata,
  withWrapMetaMetadata,
  type ProtectedRecordEnvelope,
  type VaultRootMetadata,
} from "./vaultCrypto"

const REPO_ROOT = resolve(__dirname, "..")
const BUNDLE_06C7 = "06c70f760680ffcbe4550f8ab477be52d97ab2faa8642664502edced26ccdc8b" // BOTH v3.2.14 AND rc27!
const BUNDLE_31AB = "31abc4f68a989990b27423d7121fd22cbf0068276ed5ff3afaf3a2b5296888c4" // Earlier retained build
const SANDBOX_ORIGIN = "https://sandbox.avibe.bot"
const PARENT_ORIGIN = "https://app.avibe.bot"
const utf8 = new TextEncoder()
let bootSeq = 0

type RpcReply = {
  id: string
  ok: boolean
  result?: Record<string, unknown>
  error?: { code: string; message?: string; retryable?: boolean }
}

function strongPrf(seed: number): Uint8Array {
  return Uint8Array.from({ length: 32 }, (_, i) => ((i * 29 + seed * 17 + 13) ^ (i * 5)) & 0xff)
}

function authDataBytes(flags = 0x05): Uint8Array {
  const bytes = new Uint8Array(37)
  bytes.set(createHash("sha256").update("sandbox.avibe.bot").digest(), 0)
  bytes[32] = flags
  return bytes
}

function loadRetainedManifest(buildHash: string): {
  buildHash: string
  jsFile: string
  cssPath: string
  cssIntegrity: string
} {
  const dir = resolve(REPO_ROOT, "retained/v", buildHash)
  const manifest = JSON.parse(readFileSync(resolve(dir, "build-manifest.json"), "utf8")) as {
    buildHash: string
    resources: Record<string, string>
  }
  const entries = Object.entries(manifest.resources)
  const jsEntry = entries.find(([p]) => p.endsWith(".js"))
  const cssEntry = entries.find(([p]) => p.endsWith(".css"))
  if (!jsEntry || !cssEntry) throw new Error(`missing assets in retained manifest ${buildHash}`)
  return {
    buildHash: manifest.buildHash,
    jsFile: resolve(REPO_ROOT, "retained", jsEntry[0].replace(/^\//, "")),
    cssPath: cssEntry[0],
    cssIntegrity: cssEntry[1],
  }
}

async function bootSandbox(target: { kind: "new" } | { kind: "retained"; buildHash: string }) {
  vi.resetModules()
  const events = new EventTarget()
  const replies = new Map<string, (reply: RpcReply) => void>()
  const diagnostics: Array<Record<string, unknown>> = []
  let readyMessage: Record<string, unknown> | null = null
  const getReadyMessage = (): Record<string, unknown> | null => readyMessage
  const parent = {
    postMessage: (msg: Record<string, unknown>) => {
      if (msg.type === "ready") readyMessage = msg
      if (msg.kind === "event" && msg.event === "vault.diagnostic") {
        diagnostics.push(msg.payload as Record<string, unknown>)
      }
      if (typeof msg.id === "string") replies.get(msg.id)?.(msg as unknown as RpcReply)
    },
  }

  let getImpl: (opts?: unknown) => Promise<unknown> = async () => null
  const get = vi.fn((opts?: unknown) => getImpl(opts))
  const create = vi.fn(async () => {
    throw new Error("create not expected")
  })
  const nav = { credentials: { get, create }, userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 }

  const retained = target.kind === "retained" ? loadRetainedManifest(target.buildHash) : null
  const href = retained
    ? `${SANDBOX_ORIGIN}/v/${retained.buildHash}/index.html#mode=test`
    : `${SANDBOX_ORIGIN}/index.html#mode=test`
  const location = { origin: SANDBOX_ORIGIN, hostname: "sandbox.avibe.bot", href, hash: "#mode=test", search: "" }
  const storage = new Map<string, string>()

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
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  })

  const dom = installCardDocument(vi.stubGlobal)
  if (retained) {
    const originalQuerySelectorAll = dom.document.querySelectorAll
    ;(dom.document as { querySelectorAll: (s: string) => unknown[] }).querySelectorAll = (selector: string) => {
      if (selector === 'link[rel="stylesheet"]') {
        return [
          {
            integrity: retained.cssIntegrity,
            href: `${SANDBOX_ORIGIN}${retained.cssPath}`,
            sheet: {},
            addEventListener: () => {},
            removeEventListener: () => {},
          },
        ]
      }
      return originalQuerySelectorAll(selector)
    }
    ;(dom.document as { readyState?: string }).readyState = "complete"
    const url = `${pathToFileURL(retained.jsFile).href}?boot=${++bootSeq}`
    await import(/* @vite-ignore */ url)
  } else {
    await import("./main")
  }

  const rpc = (op: string, payload: unknown): Promise<RpcReply> => {
    const id = crypto.randomUUID()
    const promise = new Promise<RpcReply>((resolveReply) => replies.set(id, resolveReply))
    const ev = new Event("message")
    Object.assign(ev, {
      origin: PARENT_ORIGIN,
      source: parent,
      data: { channel: CHANNEL, version: VERSION, id, op, payload },
    })
    events.dispatchEvent(ev)
    return promise.finally(() => replies.delete(id))
  }

  async function clickContinueOnCard(): Promise<void> {
    await vi.waitFor(
      () => {
        const btn = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)
        expect(btn).toBeTruthy()
      },
      { timeout: 2_000, interval: 10 },
    )
    const btn = dom.card.querySelectorAll("button").find((b) => !b.classList.contains("secondary") && !b.disabled)!
    btn.click()
  }

  async function unlockViaRpc(wrapMeta: string): Promise<RpcReply> {
    const replyPromise = rpc("unlock", { wrapMeta })
    await clickContinueOnCard()
    return replyPromise
  }

  const handshakePayload = {
    parentOrigin: PARENT_ORIGIN,
    nonce: `rollback-parity-nonce-${++bootSeq}-123456`,
    policy: { strictApprovals: false, windowSeconds: 300, parentValueSealAllowed: true },
    ...(retained ? { expectedBuildHash: retained.buildHash } : {}),
  }
  const hs = await rpc("handshake", handshakePayload)
  expect(hs.ok).toBe(true)

  return {
    rpc,
    unlockViaRpc,
    readyMessage: getReadyMessage(),
    diagnostics,
    get,
    setGetHandler: (fn: (opts?: unknown) => Promise<unknown>) => {
      getImpl = fn
    },
    setPrfAnswer: (prfOutput: Uint8Array, credRaw: Uint8Array, flags = 0x05) => {
      getImpl = async () => ({
        rawId: new Uint8Array(credRaw).buffer,
        response: { authenticatorData: authDataBytes(flags).buffer },
        getClientExtensionResults: () => ({ prf: { results: { first: new Uint8Array(prfOutput).buffer } } }),
      })
    },
  }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("Gate Deputy #3: Real-bundle rollback test (06c70f76 [v3.2.14 / rc27] + 31abc4f6 -> new build)", () => {
  it("preserves passkey_compat and root_meta across real 06c70f76 & 31abc4f6 unlock/create/edit, then unlocks every item on BOTH primary and compat on new build and allows adding a 3rd copy", async () => {
    const vmk = newVmk()
    const prfSalt = newPasskeyPrfSalt()
    const prfA = strongPrf(1)
    const prfB = strongPrf(2)
    const prfC = strongPrf(3)
    const credRaw = Uint8Array.from([11, 22, 33, 44, 55, 66, 77, 88, 99, 100, 101, 102])
    const credId = bytesToBase64(credRaw)
    const daemonPriv = strongPrf(70)
    const daemonMeta: VaultRootMetadata = {
      daemon: {
        verificationKeys: [
          { keyId: "rollback-key-1", alg: "ed25519", publicKey: bytesToBase64(ed25519.getPublicKey(daemonPriv)) },
        ],
      },
    }

    // 1. Create a root with a 2nd passkey_compat copy on the NEW build
    let rootWrapMeta = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prfA, prfSalt, credentialId: credId }])
    rootWrapMeta = withWrapMetaMetadata(rootWrapMeta, {
      rpId: "sandbox.avibe.bot",
      vaultUserHandle: bytesToBase64(strongPrf(71)),
    })
    const compatB = await wrapPasskeyCompatEntry({
      vmk,
      prfOutput: prfB,
      prfSalt,
      probeOutput: strongPrf(22),
      probeSalt: newPasskeyPrfSalt(),
      credentialId: credId,
      rpId: "sandbox.avibe.bot",
      deviceClass: "ios",
      createdAt: "2026-12-26T12:00:00Z",
    })
    rootWrapMeta = JSON.stringify({ ...parseWrapMeta(rootWrapMeta), passkey_compat: [compatB] })
    rootWrapMeta = withRootMetadata(rootWrapMeta, await protectRootMetadata(vmk, daemonMeta, rootWrapMeta))

    // Seal initial items on the NEW build
    const initStaticCtx = { name: "INIT_STATIC", kind: "static" as const }
    const initStaticEnv = packProtectedRecord(
      await sealProtected(utf8.encode("initial-static-value"), vmk, initStaticCtx),
      rootWrapMeta,
      initStaticCtx,
    )
    const initKey = generateSigningKey("secp256k1")
    const initKeyCtx = { name: "INIT_KEY", kind: "keypair" as const, publicKey: initKey.publicKey }
    const initKeyEnv = packProtectedRecord(await sealProtected(initKey.privateKey, vmk, initKeyCtx), rootWrapMeta, initKeyCtx)

    // 2. Roll back to REAL 06c70f76 bundle (BOTH v3.2.14 AND rc27!)
    const rt06 = await bootSandbox({ kind: "retained", buildHash: BUNDLE_06C7 })
    expect((rt06.readyMessage?.capabilities as { operations: string[] }).operations).toContain("deleteAuthzAssertion")
    rt06.setPrfAnswer(prfA, credRaw)
    expect((await rt06.unlockViaRpc(rootWrapMeta)).ok).toBe(true)

    // Encrypt a brand-new Protected item on real 06c70f76
    const sealNew06 = await rt06.rpc("seal", {
      name: "NEW_ON_06C7",
      kind: "static",
      inputMode: "parent-value",
      value: "created-on-real-06c70f76",
      wrapMeta: rootWrapMeta,
    })
    expect(sealNew06.ok, JSON.stringify(sealNew06)).toBe(true)
    const newEnv06 = sealNew06.result!.envelope as ProtectedRecordEnvelope

    // Re-encrypt/edit the existing Protected item on real 06c70f76
    const editInit06 = await rt06.rpc("seal", {
      name: "INIT_STATIC",
      kind: "static",
      inputMode: "parent-value",
      value: "edited-on-real-06c70f76",
      wrapMeta: rootWrapMeta,
    })
    expect(editInit06.ok, JSON.stringify(editInit06)).toBe(true)
    const editedEnv06 = editInit06.result!.envelope as ProtectedRecordEnvelope

    // Confirm passkey_compat survived untouched AND root_meta AAD still authenticates!
    for (const env of [newEnv06, editedEnv06]) {
      const parsed = parseWrapMeta(env.wrap_meta)
      expect(parsed.passkey_compat).toEqual([compatB])
      expect(await openRootMetadata(env.wrap_meta, vmk)).toEqual(daemonMeta)
    }

    // 3. Roll back to REAL earlier retained bundle 31abc4f6 (unlock + seal new + edit existing!)
    const rt31 = await bootSandbox({ kind: "retained", buildHash: BUNDLE_31AB })
    rt31.setPrfAnswer(prfA, credRaw)
    expect((await rt31.unlockViaRpc(rootWrapMeta)).ok).toBe(true)
    const sealNew31 = await rt31.rpc("seal", {
      name: "NEW_ON_31AB",
      kind: "static",
      inputMode: "parent-value",
      value: "created-on-real-31abc4f6",
      wrapMeta: rootWrapMeta,
    })
    expect(sealNew31.ok, JSON.stringify(sealNew31)).toBe(true)
    const newEnv31 = sealNew31.result!.envelope as ProtectedRecordEnvelope

    const editInit31 = await rt31.rpc("seal", {
      name: "INIT_STATIC",
      kind: "static",
      inputMode: "parent-value",
      value: "edited-on-real-31abc4f6",
      wrapMeta: rootWrapMeta,
    })
    expect(editInit31.ok, JSON.stringify(editInit31)).toBe(true)
    const editedEnv31 = editInit31.result!.envelope as ProtectedRecordEnvelope

    for (const env of [newEnv31, editedEnv31]) {
      expect(parseWrapMeta(env.wrap_meta).passkey_compat).toEqual([compatB])
      expect(await openRootMetadata(env.wrap_meta, vmk)).toEqual(daemonMeta)
    }

    // 4. Upgrade back to the NEW build -> verify EVERY item unlocks on BOTH primary (PRF_A) AND compat (PRF_B),
    //    AND a 3rd compat entry (PRF_C) can still be added and unlocks all items!
    const rtNew = await bootSandbox({ kind: "new" })
    expect((rtNew.readyMessage?.capabilities as { operations: string[] }).operations).not.toContain("deleteAuthzAssertion")

    // Unlock on NEW build with primary PRF_A
    rtNew.setPrfAnswer(prfA, credRaw)
    expect((await rtNew.unlockViaRpc(rootWrapMeta)).ok).toBe(true)
    expect((await rtNew.rpc("lock", {})).ok).toBe(true)

    // Unlock on NEW build with compat copy PRF_B
    rtNew.setPrfAnswer(prfB, credRaw)
    expect((await rtNew.unlockViaRpc(rootWrapMeta)).ok).toBe(true)

    const allItems: Array<{ name: string; env: ProtectedRecordEnvelope; expectedBytes: Uint8Array }> = [
      { name: "INIT_STATIC", env: editedEnv06, expectedBytes: utf8.encode("edited-on-real-06c70f76") },
      { name: "INIT_STATIC", env: editedEnv31, expectedBytes: utf8.encode("edited-on-real-31abc4f6") },
      { name: "INIT_KEY", env: initKeyEnv, expectedBytes: initKey.privateKey },
      { name: "NEW_ON_06C7", env: newEnv06, expectedBytes: utf8.encode("created-on-real-06c70f76") },
      { name: "NEW_ON_31AB", env: newEnv31, expectedBytes: utf8.encode("created-on-real-31abc4f6") },
    ]
    // Verify original untouched INIT_STATIC also still opens
    expect(
      await openProtected(
        unpackProtectedRecord(initStaticEnv).sealed,
        (await unwrapVmkWithCopy(initStaticEnv.wrap_meta, { kind: "passkey", prfOutput: prfB, credentialId: credId, uv: true })).vmk,
        protectedRecordContextFromMetadata("INIT_STATIC", unpackProtectedRecord(initStaticEnv).recordMetadata),
      ),
    ).toEqual(utf8.encode("initial-static-value"))

    for (const item of allItems) {
      const unpacked = unpackProtectedRecord(item.env)
      const ctx = protectedRecordContextFromMetadata(item.name, unpacked.recordMetadata)
      const vmkFromA = (await unwrapVmkWithCopy(item.env.wrap_meta, { kind: "passkey", prfOutput: prfA, credentialId: credId, uv: true })).vmk
      const vmkFromB = (await unwrapVmkWithCopy(item.env.wrap_meta, { kind: "passkey", prfOutput: prfB, credentialId: credId, uv: true })).vmk
      expect(await openProtected(unpacked.sealed, vmkFromA, ctx)).toEqual(item.expectedBytes)
      expect(await openProtected(unpacked.sealed, vmkFromB, ctx)).toEqual(item.expectedBytes)
    }

    // Add a further compat entry (PRF_C) and re-seal root_meta (just as pairing does)
    const compatC = await wrapPasskeyCompatEntry({
      vmk,
      prfOutput: prfC,
      prfSalt,
      probeOutput: strongPrf(23),
      probeSalt: newPasskeyPrfSalt(),
      credentialId: credId,
      rpId: "sandbox.avibe.bot",
      deviceClass: "macos",
      createdAt: "2026-12-26T12:15:00Z",
    })
    const baseWithoutRootMeta = { ...parseWrapMeta(rootWrapMeta) }
    delete baseWithoutRootMeta.root_meta
    let rootWithThree = JSON.stringify({ ...baseWithoutRootMeta, passkey_compat: [compatB, compatC] })
    rootWithThree = withRootMetadata(rootWithThree, await protectRootMetadata(vmk, daemonMeta, rootWithThree))

    const resC = await unwrapVmkWithCopy(rootWithThree, { kind: "passkey", prfOutput: prfC, credentialId: credId, uv: true })
    expect(resC.matchedCopyId).toBe(compatC.copy_id)
    expect(resC.copyCount).toBe(3)
    expect(await openRootMetadata(rootWithThree, resC.vmk)).toEqual(daemonMeta)
    for (const item of allItems) {
      const unpacked = unpackProtectedRecord(item.env)
      const ctx = protectedRecordContextFromMetadata(item.name, unpacked.recordMetadata)
      expect(await openProtected(unpacked.sealed, resC.vmk, ctx)).toEqual(item.expectedBytes)
    }
  }, 30_000)
})

describe("Gate Deputy #4: Single-copy parity test (real 06c70f76 bundle vs new build with NO passkey_compat)", () => {
  it("matches 1-to-1 across legacy (with/without credential_id & record_meta) and modern (static, keypair, HD, wrong key, cancelled, missing PRF, corrupted root_meta) plus new pre-unwrap guards", async () => {
    const vmk = newVmk()
    const prfSalt = newPasskeyPrfSalt()
    const prfOk = strongPrf(10)
    const prf16Ok = Uint8Array.from({ length: 16 }, (_, i) => (i * 13 + 7) & 0xff)
    const prf64Ok = Uint8Array.from({ length: 64 }, (_, i) => (i * 11 + 3) & 0xff)
    const prfWrong = strongPrf(99)
    const credRaw = Uint8Array.from([4, 5, 6, 7, 8, 9, 10, 11])
    const credId = bytesToBase64(credRaw)
    const wrongCredRaw = Uint8Array.from([99, 98, 97, 96])
    const daemonPriv = strongPrf(80)
    const daemonMeta: VaultRootMetadata = {
      daemon: {
        verificationKeys: [{ keyId: "p-k1", alg: "ed25519", publicKey: bytesToBase64(ed25519.getPublicKey(daemonPriv)) }],
      },
    }

    // Build single-copy roots (NO passkey_compat!)
    const legacyNoCredRoot = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prfOk, prfSalt }])
    const legacyWithCredRoot = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prfOk, prfSalt, credentialId: credId }])
    const primary16Root = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf16Ok, prfSalt, credentialId: credId }])
    const primary64Root = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prf64Ok, prfSalt, credentialId: credId }])
    let modernRoot = withWrapMetaMetadata(legacyWithCredRoot, {
      rpId: "sandbox.avibe.bot",
      vaultUserHandle: bytesToBase64(strongPrf(81)),
    })
    modernRoot = withRootMetadata(modernRoot, await protectRootMetadata(vmk, daemonMeta, modernRoot))
    const corruptModernObj = parseWrapMeta(modernRoot)
    corruptModernObj.root_meta = {
      v: 1,
      nonce: corruptModernObj.root_meta!.nonce,
      ciphertext: bytesToBase64(new Uint8Array(64).fill(0xaa)),
    }
    const corruptModernRoot = JSON.stringify(corruptModernObj)

    // Pre-seal legacy (no record_meta), modern static, keypair, and HD items
    const legacyNoMetaEnv = packProtectedRecord(
      await sealProtected(utf8.encode("legacy-plain"), vmk, { name: "LEG_ITEM" }),
      legacyNoCredRoot,
    )
    const seed = Uint8Array.from({ length: 64 }, (_, i) => (i * 5 + 1) & 0xff)
    const hdCtx = {
      name: "PARITY_HD",
      kind: "hd-seed" as const,
      hd: { kind: "hd-seed" as const, profile: HD_PROFILE, accounts: deriveHdAccounts(seed) },
    }
    const hdEnv = packProtectedRecord(await sealProtected(encodeHdSeedOnlyPayload(seed), vmk, hdCtx), modernRoot, hdCtx)

    async function runParityBattery(target: { kind: "new" } | { kind: "retained"; buildHash: string }) {
      const rt = await bootSandbox(target)
      const results: Record<string, unknown> = {}

      // 1. Legacy without credential_id, without record_meta
      rt.setPrfAnswer(prfOk, credRaw)
      const legNoCredUnlock = await rt.unlockViaRpc(legacyNoCredRoot)
      const legNoCredSeal = await rt.rpc("seal", {
        name: "PARITY_LEG",
        kind: "static",
        inputMode: "parent-value",
        value: "v1",
        wrapMeta: legacyNoCredRoot,
      })
      results.legacyNoCred = { unlockOk: legNoCredUnlock.ok, sealOk: legNoCredSeal.ok }
      expect(await rt.rpc("lock", {})).toMatchObject({ ok: true })

      // 2. Legacy with credential_id
      rt.setPrfAnswer(prfOk, credRaw)
      const legCredUnlock = await rt.unlockViaRpc(legacyWithCredRoot)
      results.legacyWithCred = { unlockOk: legCredUnlock.ok }
      expect(await rt.rpc("lock", {})).toMatchObject({ ok: true })

      // 3. Modern static + keypair seal + HD record verify
      rt.setPrfAnswer(prfOk, credRaw)
      const modUnlock = await rt.unlockViaRpc(modernRoot)
      const modStatic = await rt.rpc("seal", {
        name: "PARITY_STATIC",
        kind: "static",
        inputMode: "parent-value",
        value: "modern-secret",
        wrapMeta: modernRoot,
      })
      const modKeypair = await rt.rpc("seal", { name: "PARITY_KP", kind: "keypair", wrapMeta: modernRoot })
      results.modern = {
        unlockOk: modUnlock.ok,
        unlockResultKeys: Object.keys(modUnlock.result ?? {}).sort(),
        staticOk: modStatic.ok,
        keypairOk: modKeypair.ok,
      }
      // Verify sealed items and HD/legacy envelopes open identically with VMK
      const modStaticEnv = modStatic.result!.envelope as ProtectedRecordEnvelope
      expect(
        await openProtected(
          unpackProtectedRecord(modStaticEnv).sealed,
          vmk,
          protectedRecordContextFromMetadata("PARITY_STATIC", unpackProtectedRecord(modStaticEnv).recordMetadata),
        ),
      ).toEqual(utf8.encode("modern-secret"))
      expect(
        await openProtected(
          unpackProtectedRecord(legacyNoMetaEnv).sealed,
          vmk,
          protectedRecordContextFromMetadata("LEG_ITEM", unpackProtectedRecord(legacyNoMetaEnv).recordMetadata),
        ),
      ).toEqual(utf8.encode("legacy-plain"))
      expect(
        await openProtected(
          unpackProtectedRecord(hdEnv).sealed,
          vmk,
          protectedRecordContextFromMetadata("PARITY_HD", unpackProtectedRecord(hdEnv).recordMetadata),
        ),
      ).toEqual(encodeHdSeedOnlyPayload(seed))
      expect(await rt.rpc("lock", {})).toMatchObject({ ok: true })

      // 4. Wrong key -> BOTH fail unlock and stay locked
      rt.setPrfAnswer(prfWrong, credRaw)
      const wrongKey = await rt.unlockViaRpc(modernRoot)
      const statusAfterWrong = await rt.rpc("status", { wrapMeta: modernRoot })
      results.wrongKey = { ok: wrongKey.ok, state: statusAfterWrong.result?.state, code: wrongKey.error?.code }

      // 5. Cancelled -> BOTH fail with passkey_cancelled
      rt.setGetHandler(async () => {
        throw new DOMException("user dismissed", "NotAllowedError")
      })
      const cancelled = await rt.unlockViaRpc(modernRoot)
      results.cancelled = { ok: cancelled.ok, code: cancelled.error?.code }

      // 6. Missing PRF -> BOTH fail with passkey_prf_unavailable
      rt.setGetHandler(async () => ({
        rawId: new Uint8Array(credRaw).buffer,
        response: { authenticatorData: authDataBytes(0x05).buffer },
        getClientExtensionResults: () => ({ prf: { results: {} } }),
      }))
      const missingPrf = await rt.unlockViaRpc(modernRoot)
      results.missingPrf = { ok: missingPrf.ok, code: missingPrf.error?.code }

      // 7. Corrupted root_meta on primary single-copy vault: BOTH preserve primary unlock!
      rt.setPrfAnswer(prfOk, credRaw)
      const corruptPrimary = await rt.unlockViaRpc(corruptModernRoot)
      results.corruptRootMetaPrimary = { ok: corruptPrimary.ok }
      expect(await rt.rpc("lock", {})).toMatchObject({ ok: true })

      // 8. True 1-to-1 parity for valid PRF under UV=false, wrong credentialId, and non-32B primary PRF (16B & 64B)!
      rt.setPrfAnswer(prfOk, credRaw, 0x01) // UV = 0 + valid PRF
      const uvFalseValidPrf = await rt.unlockViaRpc(modernRoot)
      results.uvFalseValidPrf = { ok: uvFalseValidPrf.ok }
      await rt.rpc("lock", {})

      rt.setPrfAnswer(prfOk, wrongCredRaw, 0x05) // wrong cred + valid PRF
      const wrongCredValidPrf = await rt.unlockViaRpc(modernRoot)
      results.wrongCredValidPrf = { ok: wrongCredValidPrf.ok }
      await rt.rpc("lock", {})

      rt.setPrfAnswer(prf16Ok, credRaw, 0x05) // 16B primary PRF
      const non32Prf16 = await rt.unlockViaRpc(primary16Root)
      results.non32Prf16 = { ok: non32Prf16.ok }
      await rt.rpc("lock", {})

      rt.setPrfAnswer(prf64Ok, credRaw, 0x05) // 64B primary PRF
      const non32Prf64 = await rt.unlockViaRpc(primary64Root)
      results.non32Prf64 = { ok: non32Prf64.ok }
      await rt.rpc("lock", {})

      // 9. Post-failure diagnostic classification when ALL copies fail OperationError:
      rt.setPrfAnswer(prfWrong, credRaw, 0x01) // UV = 0 + wrong PRF
      const uvFalseWrongPrf = await rt.unlockViaRpc(modernRoot)
      const statusAfterUvWrong = await rt.rpc("status", { wrapMeta: modernRoot })
      results.uvFalseWrongPrf = { ok: uvFalseWrongPrf.ok, state: statusAfterUvWrong.result?.state, code: uvFalseWrongPrf.error?.code }

      rt.setPrfAnswer(prfWrong, wrongCredRaw, 0x05) // wrong cred + wrong PRF
      const wrongCredWrongPrf = await rt.unlockViaRpc(modernRoot)
      const statusAfterCredWrong = await rt.rpc("status", { wrapMeta: modernRoot })
      results.wrongCredWrongPrf = { ok: wrongCredWrongPrf.ok, state: statusAfterCredWrong.result?.state, code: wrongCredWrongPrf.error?.code }

      return results
    }

    const oldRes = await runParityBattery({ kind: "retained", buildHash: BUNDLE_06C7 })
    const newRes = await runParityBattery({ kind: "new" })

    // Strict 1-to-1 parity across EVERY valid unlock and pre-unwrap case (ZERO lockout regression!):
    expect(newRes.legacyNoCred).toEqual(oldRes.legacyNoCred)
    expect(newRes.legacyNoCred).toEqual({ unlockOk: true, sealOk: true })
    expect(newRes.legacyWithCred).toEqual(oldRes.legacyWithCred)
    expect(newRes.legacyWithCred).toEqual({ unlockOk: true })
    expect(newRes.modern).toEqual(oldRes.modern)
    expect(newRes.modern).toEqual({
      unlockOk: true,
      unlockResultKeys: ["expiresAt", "policy", "rpId", "state"],
      staticOk: true,
      keypairOk: true,
    })
    expect(newRes.cancelled).toEqual(oldRes.cancelled)
    expect(newRes.cancelled).toEqual({ ok: false, code: "passkey_cancelled" })
    expect(newRes.missingPrf).toEqual(oldRes.missingPrf)
    expect(newRes.missingPrf).toEqual({ ok: false, code: "passkey_prf_unavailable" })
    expect(newRes.corruptRootMetaPrimary).toEqual(oldRes.corruptRootMetaPrimary)
    expect(newRes.corruptRootMetaPrimary).toEqual({ ok: true })
    expect(newRes.uvFalseValidPrf).toEqual(oldRes.uvFalseValidPrf)
    expect(newRes.uvFalseValidPrf).toEqual({ ok: true })
    expect(newRes.wrongCredValidPrf).toEqual(oldRes.wrongCredValidPrf)
    expect(newRes.wrongCredValidPrf).toEqual({ ok: true })
    expect(newRes.non32Prf16).toEqual(oldRes.non32Prf16)
    expect(newRes.non32Prf16).toEqual({ ok: true })
    expect(newRes.non32Prf64).toEqual(oldRes.non32Prf64)
    expect(newRes.non32Prf64).toEqual({ ok: true })

    // Exact post-OperationError diagnostic classification (both bundles fail & stay locked;
    // 06c70f76 returned generic `unlock_failed`, new build reports the exact closed diagnostic code):
    expect(oldRes.wrongKey).toEqual({ ok: false, state: "locked", code: "unlock_failed" })
    expect(newRes.wrongKey).toEqual({ ok: false, state: "locked", code: "passkey_copy_auth_failed" })

    expect(oldRes.uvFalseWrongPrf).toEqual({ ok: false, state: "locked", code: "unlock_failed" })
    expect(newRes.uvFalseWrongPrf).toEqual({ ok: false, state: "locked", code: "passkey_uv_missing" })

    expect(oldRes.wrongCredWrongPrf).toEqual({ ok: false, state: "locked", code: "unlock_failed" })
    expect(newRes.wrongCredWrongPrf).toEqual({ ok: false, state: "locked", code: "passkey_wrong_credential" })
  }, 30_000)
})
