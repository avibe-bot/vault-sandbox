import { createHash, createHmac, hkdfSync } from "node:crypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex } from "@noble/curves/utils.js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { stableJson } from "./operationContext"
import {
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_SESSION_TTL_MS,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  assertActivePasskeyRotateSession,
  assertReplacementPasskeyCreationAllowed,
  beginAuthorizedRotationSession,
  cancelPasskeyRotateSession,
  completeReplacementPasskeyCreation,
  computePasskeyRotateProofTag,
  getActivePasskeyRotateSessionSignal,
  getPasskeyRotateGeneration,
  hasActivePasskeyRotateSession,
  parsePasskeyRotateAuthorizePayload,
  parsePasskeyRotateCreatePayload,
  parsePasskeyRotateVerifyPayload,
  passkeyRotateAuthorizeChallengeBytes,
  passkeyRotateVerifyChallengeBytes,
  rootWrapMetaSha256,
  verifyReplacementPasskeyProof,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import { HD_PROFILE, deriveHdAccounts, encodeHdSeedOnlyPayload } from "./protectedHd"
import * as vault from "./vaultCrypto"
import { clearVaultOnUnload, commitUnlockedVmk, lockVault, rememberWrapMeta, resetVaultSessionForTests } from "./vaultLifecycle"
import type { SerializedCredential } from "./webauthn"

// Public synthetic inputs only. Exercise real WebCrypto wraps, DEKs and Ed25519 pins.
const location = { hostname: "sandbox.avibe.bot", origin: "https://sandbox.avibe.bot" }
const utf8 = new TextEncoder()
const bytes = (n: number, length = 32) => new Uint8Array(length).fill(n)
const b64 = vault.bytesToBase64
const url = (s: string) => Buffer.from(s, "base64").toString("base64url")
const sha = (s: string) => createHash("sha256").update(s).digest()
const rotationId = "rotation_test_id_123"
const serverNonce = "test_server_nonce_123456789"
const oldHandle = b64(bytes(255))
const newHandle = b64(bytes(44))
const oldFactor = { credentialId: b64(bytes(11)), factorId: "old" }
const newFactor = { credentialId: b64(bytes(22)), factorId: "new" }
const daemon = bytes(21)
const keyId = "public-daemon-test-key"
function metadata(key = daemon) {
  return { daemon: { verificationKeys: [{ keyId, alg: "ed25519" as const, publicKey: b64(ed25519.getPublicKey(key)) }] } }
}
const oldPrf = () => ({ kind: "passkey" as const, prfOutput: bytes(3), prfSalt: bytes(4), credentialId: oldFactor.credentialId })
const newPrf = () => ({
  kind: "passkey" as const,
  prfOutput: Uint8Array.from({ length: 32 }, (_, i) => (i * 11 + 5) & 0xff),
  prfSalt: bytes(6),
  credentialId: newFactor.credentialId,
})
function creation() {
  return {
    rotationId, serverNonce, vaultUserHandle: newHandle, rpId: location.hostname, createdCredential: newFactor, ...newPrf(),
  }
}
function createPayload() {
  return { rotationId, serverNonce, vaultUserHandle: newHandle, authzRegistrationOptions: { webauthn: { user: { id: newHandle } } } }
}

type Context = PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext
function unsigned(context: Context) {
  const { daemonSignature: _sig, ...data } = context
  return stableJson(data)
}
function sign(context: Context, key = daemon) {
  const message = "avibe:vault:passkey-rotate-context:v1\n" + unsigned(context)
  context.daemonSignature = { alg: "ed25519", keyId, value: b64(ed25519.sign(utf8.encode(message), key)) }
}
function assertion(context: Context, overrides: Record<string, unknown> = {}): SerializedCredential {
  const authorize = context.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE
  const rawId = authorize ? oldFactor.credentialId : newFactor.credentialId
  const domain = authorize ? "avibe:vault:passkey-rotate:v1\n" : "avibe:vault:passkey-rotate-verify:v1\n"
  const client = { type: "webauthn.get", origin: location.origin, challenge: sha(domain + unsigned(context)).toString("base64url"), ...overrides }
  const auth = new Uint8Array(37)
  auth.set(sha(location.hostname))
  auth[32] = 5
  return {
    id: url(rawId), rawId, type: "public-key",
    response: { clientDataJSON: b64(utf8.encode(JSON.stringify(client))), authenticatorData: b64(auth), signature: b64(bytes(12, 64)), userHandle: authorize ? b64(bytes(17)) : newHandle },
  }
}

async function fixture(modern = true, lifetime = 90_000) {
  const vmk = vault.newVmk()
  let wrapMeta = vault.withWrapMetaMetadata(await vault.buildWrapMeta(vmk, [oldPrf()]), { rpId: location.hostname, vaultUserHandle: oldHandle })
  if (modern) wrapMeta = vault.withRootMetadata(wrapMeta, await vault.protectRootMetadata(vmk, metadata(), wrapMeta))
  const common = {
    v: 1 as const, rotationId, rpId: location.hostname, origin: location.origin, vaultHost: "test-host", protectedCount: 4,
    expiresAt: new Date(Date.now() + lifetime).toISOString(), oldRootSha256: rootWrapMetaSha256(wrapMeta),
  }
  const context: PasskeyRotateAuthorizeContext = {
    ...common, challengeId: "challenge-1", nonce: b64(bytes(9)), purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE, factors: [oldFactor],
  }
  if (modern) sign(context)
  const begin = () => ({ context, wrapMeta, assertion: assertion(context), ...oldPrf() })
  const record = async (ctx: vault.ProtectedRecordContext = { name: "TOKEN.extra", kind: "static" }, value = bytes(10), key = vmk) => {
    const sealed = await vault.sealProtected(value, key, ctx)
    return { name: ctx.name, ...vault.packProtectedRecord(sealed, wrapMeta, ctx) }
  }
  const defaultSample = await record()
  const verify = (stagedNewWrapMeta: string, sampleRecord = defaultSample, signed = true) => {
    const context: PasskeyRotateVerifyContext = {
      ...common, challengeId: "challenge-3", nonce: b64(bytes(19)), purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
      factor: newFactor, newRootSha256: rootWrapMetaSha256(stagedNewWrapMeta), serverNonce,
    }
    if (signed) sign(context)
    return { context, sampleRecord, stagedNewWrapMeta, assertion: assertion(context), ...newPrf() }
  }
  const rotate = async () => {
    await beginAuthorizedRotationSession(begin())
    const result = await completeReplacementPasskeyCreation(creation())
    return { ...result, proof: verify(result.newWrapMeta, defaultSample, modern) }
  }
  return { vmk, context, wrapMeta, begin, verify, rotate, record }
}

function assertWiped(value: Uint8Array) {
  expect(value).toEqual(new Uint8Array(32))
}

// Observe references at the existing crypto boundary instead of adding a VMK getter.
function captureKeys() {
  const unwrap = vi.spyOn(vault, "unwrapVmk")
  return async (index = unwrap.mock.calls.length - 1) => {
    const call = unwrap.mock.calls[index]
    const vmk = await unwrap.mock.results[index].value as Uint8Array
    return { vmk, prf: call[1].prfOutput as Uint8Array }
  }
}

afterEach(() => {
  cancelPasskeyRotateSession()
  resetVaultSessionForTests()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("passkey rotation canonical protocol", () => {
  it("binds normalized roots and all unsigned fields with independent SHA256 and HMAC implementations", async () => {
    const f = await fixture()
    const { proof, newWrapMeta, tag1 } = await f.rotate()
    const newBase = JSON.parse(newWrapMeta)
    expect(rootWrapMetaSha256(proof.sampleRecord.wrap_meta)).toBe(sha(stableJson(JSON.parse(f.wrapMeta))).toString("hex"))
    expect(rootWrapMetaSha256(stableJson(newBase))).toBe(proof.context.newRootSha256)
    expect(bytesToHex(passkeyRotateAuthorizeChallengeBytes(f.context))).toBe(sha("avibe:vault:passkey-rotate:v1\n" + unsigned(f.context)).toString("hex"))
    expect(bytesToHex(passkeyRotateVerifyChallengeBytes(proof.context))).toBe(sha("avibe:vault:passkey-rotate-verify:v1\n" + unsigned(proof.context)).toString("hex"))
    const message = stableJson({ domain: "avibe:vault:passkey-rotate-proof:v1", rotationId, serverNonce, newWrapMeta: newBase })
    const proofKey = hkdfSync("sha256", f.vmk, new Uint8Array(0), "avibe:vault:passkey-rotate-proof-key:v1", 32)
    expect(tag1).toBe(createHmac("sha256", new Uint8Array(proofKey)).update(message).digest("hex"))
    expect(tag1).not.toBe(createHmac("sha256", f.vmk).update(message).digest("hex"))
    expect((await verifyReplacementPasskeyProof(proof)).tag2).toBe(tag1)
    const compute = (raw: string, key = f.vmk) => computePasskeyRotateProofTag(key, { rotationId, serverNonce, newWrapMeta: raw })
    expect(await compute(stableJson(newBase))).toBe(tag1)
    await expect(compute(newWrapMeta, bytes(1, 31))).rejects.toThrow()
    await expect(compute(JSON.stringify({ ...newBase, scheme: vault.WRAP_SCHEME }))).rejects.toThrow()
    await expect(compute(JSON.stringify({ ...newBase, copies: [...newBase.copies, ...newBase.copies] }))).rejects.toThrow()
  })

  it("rejects unknown, unsafe, oversized and non-canonical inputs, invalid origins, counts, factors, hashes and expiries", async () => {
    const { context, wrapMeta } = await fixture()
    const parse = (patch: Record<string, unknown>) => parsePasskeyRotateAuthorizePayload({ context: { ...context, ...patch }, wrapMeta }, location)
    expect(parse({})).toEqual({ context, wrapMeta })
    for (const patch of [
      { purpose: PASSKEY_ROTATE_VERIFY_PURPOSE }, { rpId: "other" }, { origin: "https://other" }, { protectedCount: 0 },
      { protectedCount: 1.5 }, { protectedCount: Number.MAX_SAFE_INTEGER + 1 }, { oldRootSha256: "0".repeat(64) },
      { oldRootSha256: context.oldRootSha256.toUpperCase() }, { expiresAt: new Date(0).toISOString() }, { expiresAt: "2030-02-31" },
      { extra: true }, { challengeId: "bad\n" }, { vaultHost: "\ud800" }, { vaultHost: "a".repeat(70_000) },
      { factors: [newFactor] }, { factors: [oldFactor, oldFactor] }, { factors: [{ ...oldFactor, extra: 1 }] },
      { nonce: undefined }, { daemonSignature: { ...context.daemonSignature, alg: "none" } },
    ]) expect(() => parse(patch)).toThrow()
    const root = JSON.parse(wrapMeta)
    for (const raw of [
      JSON.stringify({ ...root, copies: [root.copies[0], root.copies[0]] }), JSON.stringify({ ...root, rp_id: "other" }),
      JSON.stringify({ ...root, wrapped_dek: "bad" }), JSON.stringify({ ...root, record_meta: { kind: "static" } }),
      JSON.stringify({ ...root, copies: [{ ...root.copies[0], credential_id: undefined }] }),
      JSON.stringify({ ...root, copies: [{ ...root.copies[0], prf_salt: "AA==" }] }),
    ]) {
      expect(() => parsePasskeyRotateAuthorizePayload({ context: { ...context, oldRootSha256: rootWrapMetaSha256(raw) }, wrapMeta: raw }, location)).toThrow()
    }
    expect(() => rootWrapMetaSha256(wrapMeta.replace("{", '{"\\u0076":1,'))).toThrow()
    expect(() => rootWrapMetaSha256(wrapMeta.replace("{", '{"__proto__":{},'))).toThrow()
  })

  it("rejects the rootMetadata key even when it contains valid daemon verification keys", () => {
    for (const rootMetadata of [metadata(), metadata(bytes(88)), null, undefined]) {
      expect(() => parsePasskeyRotateCreatePayload({ ...createPayload(), rootMetadata })).toThrow(expect.objectContaining({ code: "invalid_payload" }))
    }
  })

  it("bounds handles and tokens and rejects unsafe registration options", () => {
    const parse = (patch: Record<string, unknown>) => parsePasskeyRotateCreatePayload({ ...createPayload(), ...patch })
    expect(parse({})).toEqual(createPayload())
    expect(parse({ vaultUserHandle: url(b64(bytes(255, 64))) }).vaultUserHandle).toHaveLength(86)
    for (const patch of [
      { rotationId: "short" }, { serverNonce: "x".repeat(129) }, { serverNonce: "!".repeat(32) },
      { vaultUserHandle: "" }, { vaultUserHandle: "YR==" }, { vaultUserHandle: b64(bytes(0, 65)) },
      { authzRegistrationOptions: [] }, { authzRegistrationOptions: new Map() }, { authzRegistrationOptions: { x: new Date() } },
      { authzRegistrationOptions: JSON.parse('{"user":{"__proto__":{}}}') }, { authzRegistrationOptions: { constructor: 1 } },
    ]) expect(() => parse(patch)).toThrow()
  })
})

describe("one-for-one continuity", () => {
  it("re-seals the same pins and VMK, verifies every real DEK without opening a value, and wipes transient keys", async () => {
    const f = await fixture()
    const captured = captureKeys()
    const begin = f.begin()
    expect(await beginAuthorizedRotationSession(begin)).toEqual({ rotationId, challengeId: f.context.challengeId, assertion: begin.assertion })
    expect((await captured()).vmk).toEqual(f.vmk)
    assertWiped((await captured()).prf)
    const create = creation()
    assertReplacementPasskeyCreationAllowed(parsePasskeyRotateCreatePayload(createPayload()))
    const result = await completeReplacementPasskeyCreation(create)
    expect(Object.keys(result).sort()).toEqual(["newWrapMeta", "rotationId", "tag1"])
    const { newWrapMeta, tag1 } = result
    expect(hasActivePasskeyRotateSession()).toBe(false)
    assertWiped(create.prfOutput)
    assertWiped((await captured(0)).vmk)
    assertWiped((await captured(1)).vmk)
    const vmk2 = await vault.unwrapVmk(newWrapMeta, newPrf())
    expect(vmk2).toEqual(f.vmk)
    expect(await vault.openRootMetadata(newWrapMeta, vmk2)).toEqual(metadata())
    await expect(vault.openRootMetadata(vault.withRootMetadata(f.wrapMeta, vault.parseWrapMeta(newWrapMeta).root_meta!), vmk2)).rejects.toThrow()
    await expect(vault.unwrapVmk(newWrapMeta, oldPrf())).rejects.toThrow()
    const seed = bytes(23, 64)
    const key = bytes(15)
    const records: [vault.ProtectedRecordContext, Uint8Array][] = [
      [{ name: "API.token", kind: "static" }, utf8.encode("synthetic test record")],
      [{ name: "ETH", kind: "keypair", publicKey: bytesToHex(secp256k1.getPublicKey(key)) }, key],
      [{ name: "SOL", kind: "keypair", curve: "ed25519", publicKey: bytesToHex(ed25519.getPublicKey(key)) }, key],
      [{ name: "WALLET", kind: "hd-seed", hd: { kind: "hd-seed", profile: HD_PROFILE, accounts: deriveHdAccounts(seed) } }, encodeHdSeedOnlyPayload(seed)],
    ]
    const dek = vi.spyOn(vault, "unwrapProtectedDek")
    const open = vi.spyOn(vault, "openProtected")
    for (const [index, [ctx, value]] of records.entries()) {
      const sample = await f.record(ctx, value)
      const proof = f.verify(newWrapMeta, sample)
      expect(await verifyReplacementPasskeyProof(proof)).toEqual({ rotationId, challengeId: proof.context.challengeId, assertion: proof.assertion, tag2: tag1 })
      expect(open).toHaveBeenCalledTimes(index)
      assertWiped(await dek.mock.results[index].value)
      assertWiped((await captured()).vmk)
      assertWiped((await captured()).prf)
      expect(await vault.openProtected(vault.unpackProtectedRecord(sample).sealed, vmk2, ctx)).toEqual(value)
    }
    vmk2.fill(0)
  })

  it("keeps legacy roots unpinned and proves continuity against the original DEK", async () => {
    const f = await fixture(false)
    const { tag1, newWrapMeta, proof } = await f.rotate()
    expect(vault.parseWrapMeta(newWrapMeta)).not.toHaveProperty("root_meta")
    expect(await vault.openRootMetadata(newWrapMeta, f.vmk)).toBeNull()
    const dek = vi.spyOn(vault, "unwrapProtectedDek")
    expect((await verifyReplacementPasskeyProof(proof)).tag2).toBe(tag1)
    expect(dek).toHaveBeenCalledOnce()
    assertWiped(await dek.mock.results[0].value)
    sign(proof.context)
    await expect(verifyReplacementPasskeyProof(proof)).rejects.toMatchObject({ code: "context_signature_invalid" })
  })

  it("cannot install caller pins after stripping a modern root box, even bypassing the create parser", async () => {
    const f = await fixture()
    expect(await vault.openRootMetadata(f.wrapMeta, f.vmk)).toEqual(metadata())
    const stripped = vault.parseWrapMeta(f.wrapMeta)
    delete stripped.root_meta
    const wrapMeta = JSON.stringify(stripped)
    delete f.context.daemonSignature
    f.context.oldRootSha256 = rootWrapMetaSha256(wrapMeta)
    await beginAuthorizedRotationSession({ ...f.begin(), wrapMeta })
    const injected = { ...creation(), rootMetadata: metadata(bytes(88)) }
    const { newWrapMeta } = await completeReplacementPasskeyCreation(injected)
    expect(vault.parseWrapMeta(newWrapMeta)).not.toHaveProperty("root_meta")
    expect(await vault.openRootMetadata(newWrapMeta, f.vmk)).toBeNull()
    expect(await vault.unwrapVmk(newWrapMeta, newPrf())).toEqual(f.vmk)
  })

  it("refuses old user IDs (even aliases), old credentials and the wrong RP", async () => {
    const f = await fixture()
    for (const [patch, code] of [
      [{ vaultUserHandle: oldHandle }, "rotation_user_handle_reused"],
      [{ vaultUserHandle: url(oldHandle) }, "rotation_user_handle_reused"], [{ createdCredential: oldFactor }, "invalid_payload"],
      [{ rpId: "other" }, "invalid_payload"], [{ rotationId: "another_rotation_123" }, "rotation_session_invalid"],
    ] as const) {
      await beginAuthorizedRotationSession(f.begin())
      const payload = createPayload()
      for (const id of [url(oldHandle), b64(bytes(17))]) {
        payload.authzRegistrationOptions.webauthn.user.id = id
        expect(() => assertReplacementPasskeyCreationAllowed(payload)).toThrow(/distinct/)
      }
      const create = creation()
      await expect(completeReplacementPasskeyCreation({ ...create, ...patch })).rejects.toMatchObject({ code })
      assertWiped(create.prfOutput)
      expect(hasActivePasskeyRotateSession()).toBe(false)
    }
  })

  it("fails closed on either wrong PRF and on a replacement self-check mismatch", async () => {
    const f = await fixture()
    await expect(beginAuthorizedRotationSession({ ...f.begin(), prfOutput: bytes(99) })).rejects.toThrow()
    expect(hasActivePasskeyRotateSession()).toBe(false)
    const { proof } = await f.rotate()
    await expect(verifyReplacementPasskeyProof({ ...proof, prfOutput: bytes(99) })).rejects.toThrow()
    const captured = captureKeys()
    await beginAuthorizedRotationSession(f.begin())
    const wrong = bytes(90)
    vi.mocked(vault.unwrapVmk).mockResolvedValueOnce(wrong)
    await expect(completeReplacementPasskeyCreation(creation())).rejects.toThrow(/VMK/)
    assertWiped(wrong)
    assertWiped((await captured(0)).vmk)
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it.each(["missing", "forged", "changed host"])("rejects %s daemon signatures at both taps and wipes the unwrapped VMKs", async mode => {
    const f = await fixture()
    const { proof } = await f.rotate()
    const captured = captureKeys()
    for (const c of [f.context, proof.context]) {
      if (mode === "missing") delete c.daemonSignature
      if (mode === "forged") sign(c, bytes(55))
      if (mode === "changed host") c.vaultHost = "different-host"
    }
    await expect(beginAuthorizedRotationSession(f.begin())).rejects.toMatchObject({ code: "context_signature_invalid" })
    expect(hasActivePasskeyRotateSession()).toBe(false)
    await expect(verifyReplacementPasskeyProof({ ...proof, assertion: assertion(proof.context) })).rejects.toMatchObject({ code: "context_signature_invalid" })
    for (const index of [0, 1]) {
      assertWiped((await captured(index)).vmk)
      assertWiped((await captured(index)).prf)
    }
  })

  it("rejects a daemon signature without a pin and never accepts an unrelated authorized credential", async () => {
    const f = await fixture(false)
    sign(f.context)
    await expect(beginAuthorizedRotationSession(f.begin())).rejects.toMatchObject({ code: "context_signature_invalid" })
    delete f.context.daemonSignature
    f.context.factors.push(newFactor)
    const input = f.begin()
    input.assertion.rawId = newFactor.credentialId
    input.assertion.id = url(newFactor.credentialId)
    await expect(beginAuthorizedRotationSession(input)).rejects.toMatchObject({ code: "authorization_result_invalid" })
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("rejects spliced/tampered root boxes even with new hashes and valid context signatures", async () => {
    const f = await fixture()
    const { newWrapMeta } = await f.rotate()
    const wrapMeta = vault.withRootMetadata(f.wrapMeta, vault.parseWrapMeta(newWrapMeta).root_meta!)
    f.context.oldRootSha256 = rootWrapMetaSha256(wrapMeta)
    sign(f.context)
    await expect(beginAuthorizedRotationSession({ ...f.begin(), wrapMeta })).rejects.toMatchObject({ code: "context_signature_invalid" })
    const corrupt = vault.withRootMetadata(newWrapMeta, vault.parseWrapMeta(f.wrapMeta).root_meta!)
    await expect(verifyReplacementPasskeyProof(f.verify(corrupt))).rejects.toMatchObject({ code: "context_signature_invalid" })
  })

  it("requires a protected old-root sample and a different single-copy staged root with matching credential, hash, RP and pins", async () => {
    const f = await fixture()
    const { proof, newWrapMeta } = await f.rotate()
    const { context, sampleRecord } = proof
    const parse = (patch: Record<string, unknown>) => parsePasskeyRotateVerifyPayload({ context, sampleRecord, stagedNewWrapMeta: newWrapMeta, ...patch }, location)
    expect(() => parsePasskeyRotateVerifyPayload({ context, stagedNewWrapMeta: newWrapMeta }, location)).toThrow()
    const other = await (await fixture()).record()
    for (const patch of [
      { sampleRecord: other }, { sampleRecord: { ...sampleRecord, wrap_meta: f.wrapMeta } }, { sampleRecord: { ...sampleRecord, extra: 1 } },
      { context: { ...context, protectedCount: 0 } }, { context: { ...context, newRootSha256: context.oldRootSha256 } },
      { context: { ...context, factor: oldFactor } }, { context: { ...context, origin: "https://other" } },
      { context: { ...context, rpId: "other" } }, { context: { ...context, expiresAt: new Date(0).toISOString() } },
      { context: { ...context, newRootSha256: "f".repeat(64) } },
    ]) expect(() => parse(patch)).toThrow()
    const root = JSON.parse(newWrapMeta)
    for (const patch of [{ copies: [...root.copies, ...root.copies] }, { rp_id: "other" }, { root_meta: undefined }, { scheme: vault.WRAP_SCHEME }]) {
      const stagedNewWrapMeta = JSON.stringify({ ...root, ...patch })
      expect(() => parse({ stagedNewWrapMeta, context: { ...context, newRootSha256: rootWrapMetaSha256(stagedNewWrapMeta) } })).toThrow()
    }
  })

  it("checks the real DEK and AAD, never decrypts the sample ciphertext", async () => {
    const f = await fixture()
    const { proof, tag1 } = await f.rotate()
    const { sampleRecord } = proof
    const tampered = { ...JSON.parse(sampleRecord.wrap_meta), wrapped_dek: b64(bytes(20, 48)) }
    for (const record of [
      { ...sampleRecord, wrap_meta: JSON.stringify(tampered) }, { ...sampleRecord, name: "RENAMED" },
      await f.record(undefined, undefined, bytes(33)),
    ]) await expect(verifyReplacementPasskeyProof({ ...proof, sampleRecord: record })).rejects.toThrow()
    const corruptedValue = { ...sampleRecord, ciphertext: b64(bytes(20, 48)) }
    expect((await verifyReplacementPasskeyProof({ ...proof, sampleRecord: corruptedValue })).tag2).toBe(tag1)
  })

  it("rejects wrong client data, authenticator RP hash, UV flags and credential at either tap", async () => {
    const f = await fixture()
    const { proof } = await f.rotate()
    for (const input of [f.begin(), proof]) {
      const { context, assertion: good } = input
      for (const bad of [
        assertion(context, { type: "webauthn.create" }), assertion(context, { challenge: "wrong" }), assertion(context, { origin: "https://other" }),
        { ...good, rawId: b64(bytes(88)), id: url(b64(bytes(88))) },
        { ...good, response: { ...good.response, authenticatorData: b64(bytes(5, 37)) } },
        { ...good, response: { ...good.response, authenticatorData: b64(new Uint8Array([...sha(location.hostname), 1, 0, 0, 0, 0])) } },
      ]) {
        const run = "wrapMeta" in input ? beginAuthorizedRotationSession({ ...input, assertion: bad }) : verifyReplacementPasskeyProof({ ...input, assertion: bad })
        await expect(run).rejects.toMatchObject({ code: "authorization_result_invalid" })
      }
    }
  })
})

describe("bounded single-slot custody", () => {
  it.each(["lock", "unload", "commit", "root-switch", "cancel", "supersede"])("immediately zeroizes and aborts on %s", async event => {
    const f = await fixture()
    const commit = () => commitUnlockedVmk({ vmk: f.vmk.slice(), wrapMeta: f.wrapMeta, freshSetup: false, scopeId: "test" })
    if (event === "root-switch") commit()
    const captured = captureKeys()
    await beginAuthorizedRotationSession(f.begin())
    const signal = getActivePasskeyRotateSessionSignal(rotationId)
    const { vmk } = await captured()
    expect(vmk).toEqual(f.vmk)
    if (event === "lock") lockVault()
    if (event === "unload") clearVaultOnUnload()
    if (event === "commit") commit()
    if (event === "root-switch") rememberWrapMeta((await fixture()).wrapMeta)
    if (event === "cancel") cancelPasskeyRotateSession()
    if (event === "supersede") await beginAuthorizedRotationSession(f.begin())
    expect(signal.aborted).toBe(true)
    assertWiped(vmk)
    expect(hasActivePasskeyRotateSession()).toBe(event === "supersede")
    cancelPasskeyRotateSession()
    cancelPasskeyRotateSession()
    expect(() => assertActivePasskeyRotateSession(rotationId)).toThrow()
    const create = creation()
    await expect(completeReplacementPasskeyCreation(create)).rejects.toThrow()
    assertWiped(create.prfOutput)
  })

  it.each([10_000, PASSKEY_ROTATE_SESSION_TTL_MS * 2])("expires without another request at the earlier deadline (%i)", async lifetime => {
    vi.useFakeTimers()
    const f = await fixture(true, lifetime)
    const captured = captureKeys()
    await beginAuthorizedRotationSession(f.begin())
    const signal = getActivePasskeyRotateSessionSignal(rotationId)
    vi.advanceTimersByTime(Math.min(lifetime, PASSKEY_ROTATE_SESSION_TTL_MS) - 1)
    assertActivePasskeyRotateSession(rotationId)
    vi.advanceTimersByTime(1)
    expect(signal.aborted).toBe(true)
    expect(hasActivePasskeyRotateSession()).toBe(false)
    assertWiped((await captured()).vmk)
  })

  it.each(["cancel", "lock", "unload", "commit", "root-switch"])("fences a late Tap 1 result after %s before unwrapping", async event => {
    const f = await fixture()
    const commit = () => commitUnlockedVmk({ vmk: f.vmk.slice(), wrapMeta: f.wrapMeta, freshSetup: false, scopeId: "test" })
    if (event === "root-switch") commit()
    const expectedGeneration = getPasskeyRotateGeneration()
    const unwrap = vi.spyOn(vault, "unwrapVmk")
    if (event === "cancel") cancelPasskeyRotateSession()
    if (event === "lock") lockVault()
    if (event === "unload") clearVaultOnUnload()
    if (event === "commit") commit()
    if (event === "root-switch") rememberWrapMeta((await fixture()).wrapMeta)
    expect(getPasskeyRotateGeneration()).toBeGreaterThan(expectedGeneration)
    await expect(beginAuthorizedRotationSession({ ...f.begin(), expectedGeneration })).rejects.toMatchObject({
      code: "authorization_cancelled", retryable: true,
    })
    expect(unwrap).not.toHaveBeenCalled()
    expect(hasActivePasskeyRotateSession()).toBe(false)
    await beginAuthorizedRotationSession({ ...f.begin(), expectedGeneration: getPasskeyRotateGeneration() })
    expect(hasActivePasskeyRotateSession()).toBe(true)
  })

  it("does not revive or clear a newer authorization after cancellation during unwrap", async () => {
    const f = await fixture()
    const captured = captureKeys()
    const first = beginAuthorizedRotationSession(f.begin())
    const second = beginAuthorizedRotationSession(f.begin())
    await expect(first).rejects.toMatchObject({ code: "authorization_cancelled" })
    await second
    assertWiped((await captured(0)).vmk)
    expect((await captured(1)).vmk).toEqual(f.vmk)
    expect(() => assertActivePasskeyRotateSession(rotationId, Date.parse(f.context.expiresAt))).toThrow(/expired/)
    assertWiped((await captured(1)).vmk)
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })

  it("rejects active-frame verification, wrong IDs, duplicate claims and stale async results", async () => {
    const f = await fixture()
    const { proof } = await f.rotate()
    const pending = beginAuthorizedRotationSession(f.begin())
    lockVault()
    await expect(pending).rejects.toThrow()
    expect(hasActivePasskeyRotateSession()).toBe(false)
    const captured = captureKeys()
    await beginAuthorizedRotationSession(f.begin())
    expect(() => getActivePasskeyRotateSessionSignal("another")).toThrow()
    await expect(verifyReplacementPasskeyProof(proof)).rejects.toMatchObject({ code: "rotation_fresh_sandbox_required" })
    const creating = completeReplacementPasskeyCreation(creation())
    await expect(completeReplacementPasskeyCreation(creation())).rejects.toMatchObject({ code: "rotation_session_invalid" })
    await expect(verifyReplacementPasskeyProof(proof)).rejects.toMatchObject({ code: "rotation_fresh_sandbox_required" })
    lockVault()
    assertWiped((await captured()).vmk)
    await expect(creating).rejects.toThrow()
    const verifying = verifyReplacementPasskeyProof(proof)
    lockVault()
    await expect(verifying).rejects.toThrow()
    expect(hasActivePasskeyRotateSession()).toBe(false)
  })
})
