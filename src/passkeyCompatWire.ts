// Pure, reusable passkey_compat v1 wire & cryptographic primitives (Design v3 + Final Locked Addendum).
// Intentionally NOT exposed in sandbox.avibe.bot's main.ts RPC dispatcher; PR 3 imports this module
// into the isolated pair.sandbox.avibe.bot build.
import { bytesToHex, equalBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import { assertStrongPasskeyPrfOutput } from "./prfWeakKey"
import { parseHdRecordMetadata } from "./protectedHd"
import {
  WRAP_META_VERSION,
  WRAP_SCHEME,
  bytesToBase64,
  decodeCanonicalPaddedBase64,
  derivePasskeyCompatKek,
  isValidCopyId,
  isValidDeviceClass,
  isValidUtcIsoSeconds,
  parseWrapMeta,
  passkeyCompatAad,
  protectedRecordContextFromMetadata,
  unwrapProtectedDek,
  validatePasskeyCompatEntryV1,
  type PasskeyCompatDeviceClass,
  type PasskeyCompatEntry,
  type ProtectedRecordMetadata,
  type WrapMeta,
} from "./vaultCrypto"
import type { SerializedCredential } from "./webauthn"

const utf8 = new TextEncoder()
const utf8Fatal = new TextDecoder("utf-8", { fatal: true })

export const COMPAT_COMMIT_B_DOMAIN = "avibe:compat-sas-commit-b:v1\n"
export const COMPAT_SAS_DOMAIN = "avibe:compat-sas:v1\n"
export const COMPAT_TRANSFER_INFO_DOMAIN = "avibe:compat-vmk-transfer:v1\n"
export const COMPAT_TRANSFER_AAD_DOMAIN = "avibe:compat-vmk-transfer-aad:v1\n"
export const COMPAT_PROOF_KEY_INFO = "avibe:compat-proof-key:v1"
export const COMPAT_PROOF_DOMAIN = "avibe:compat-proof:v1\n"
export const COMPAT_CHALLENGE_DOMAINS = {
  b1: "avibe:compat-pair-b1:v1\n",
  a: "avibe:compat-pair-a:v1\n",
  b2: "avibe:compat-commit-b2:v1\n",
} as const

const MAX_JSON_BYTES = 65_536
const SHA256_HEX_RE = /^[0-9a-f]{64}$/
const TX_ID_RE = /^vpc_[A-Za-z0-9_-]{22}$/
const CHALLENGE_ID_RE = /^[A-Za-z0-9_-]{1,128}$/
const RECORD_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/
const P256_ORDER = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551")

export type PasskeyCompatContextB1 = {
  kind: "passkey_compat_b1"
  v: 1
  txId: string
  challengeId: string
  initiatorVaultHost: string
  rpId: string
  origin: string
  credentialId: string
  oldRootSha256: string
  commitB: string
  deviceClass: PasskeyCompatDeviceClass
  replaceCopyId: null
  expiresAt: string
}

export type PasskeyCompatContextA = {
  kind: "passkey_compat_a"
  v: 1
  txId: string
  challengeId: string
  helperVaultHost: string
  rpId: string
  origin: string
  credentialId: string
  oldRootSha256: string
  commitB: string
  epkA: string
  epkB: string
  rA: string
  rB: string
  deviceClass: PasskeyCompatDeviceClass
  replaceCopyId: null
  expiresAt: string
}

export type PasskeyCompatContextB2 = {
  kind: "passkey_compat_b2"
  v: 1
  txId: string
  challengeId: string
  initiatorVaultHost: string
  rpId: string
  origin: string
  credentialId: string
  oldRootSha256: string
  newRootSha256: string
  addedCopyId: string
  replaceCopyId: null
  expiresAt: string
}

export type SampleRecordDto = {
  record_name: string
  record_type: "entry" | "hd"
  wrap_meta: string
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const out = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(out).set(bytes)
  return out
}

function wipeArrayBuffer(buf: ArrayBuffer | undefined): void {
  if (buf) new Uint8Array(buf).fill(0)
}

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function exactKeys(value: unknown, keys: readonly string[], label: string): Record<string, unknown> {
  if (!isPlainObject(value)) throw new Error(`${label} must be a plain object`)
  const actual = Object.keys(value)
  if (actual.length !== keys.length || keys.some((k) => !Object.prototype.hasOwnProperty.call(value, k))) {
    throw new Error(`${label} has missing or unexpected keys`)
  }
  return value
}

function parseBoundedJsonObject(raw: string, label: string): Record<string, unknown> {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_JSON_BYTES || utf8.encode(raw).length > MAX_JSON_BYTES) {
    throw new Error(`${label} exceeds JSON bounds`)
  }
  const parsed: unknown = JSON.parse(raw)
  if (!isPlainObject(parsed)) throw new Error(`${label} must be a JSON object`)
  assertCanonicalJson(parsed)
  // Reject duplicate keys (including escaped aliases) that JSON.parse collapses.
  const colonCount = (s: string) => s.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length
  if (colonCount(raw) !== colonCount(JSON.stringify(parsed))) {
    throw new Error(`${label} contains duplicate keys`)
  }
  return parsed
}

function assertSha256Hex(value: unknown, label: string): string {
  if (typeof value !== "string" || !SHA256_HEX_RE.test(value)) {
    throw new Error(`${label} must be 64-char lowercase hex`)
  }
  return value
}

function assertTxId(value: unknown): string {
  if (typeof value !== "string" || value.length !== 26 || !TX_ID_RE.test(value)) {
    throw new Error("tx_id must be fixed 26-char vpc_<22-char base64url>")
  }
  return value
}

function assertNonEmptyText(value: unknown, max: number, label: string): string {
  if (typeof value !== "string" || value.length === 0 || value.length > max) {
    throw new Error(`${label} is invalid`)
  }
  return value
}

function assertP256UncompressedB64(value: unknown, label: string): Uint8Array {
  const bytes = decodeCanonicalPaddedBase64(value, 65, 65, label)
  if (bytes[0] !== 0x04) throw new Error(`${label} must be an uncompressed P-256 point`)
  return bytes
}

async function importP256PublicKey(uncompressed65: Uint8Array, usage: "ecdh" | "verify"): Promise<CryptoKey> {
  if (uncompressed65.byteLength !== 65 || uncompressed65[0] !== 0x04) {
    throw new Error("invalid uncompressed P-256 public key")
  }
  const buf = toArrayBuffer(uncompressed65)
  try {
    if (usage === "ecdh") {
      return await crypto.subtle.importKey("raw", buf, { name: "ECDH", namedCurve: "P-256" }, false, [])
    }
    return await crypto.subtle.importKey("raw", buf, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"])
  } finally {
    wipeArrayBuffer(buf)
  }
}

export async function validateP256PublicKeyB64(epkB64: string, label = "epk"): Promise<void> {
  const bytes = assertP256UncompressedB64(epkB64, label)
  await importP256PublicKey(bytes, "ecdh")
}

/**
 * Record-free base root projection excluding ONLY `scheme`, `record_meta`,
 * `dek_nonce`, `wrapped_dek` and retaining `root_meta`, `passkey_compat`, and
 * all other top-level keys.
 */
export function rootWrapMetaSha256(wrapMeta: string): string {
  const parsed = parseBoundedJsonObject(wrapMeta, "wrap_meta")
  const meta = parseWrapMeta(parsed as WrapMeta)
  const projection: Record<string, unknown> = { ...meta }
  delete projection.scheme
  delete projection.record_meta
  delete projection.dek_nonce
  delete projection.wrapped_dek
  return bytesToHex(sha256(utf8.encode(stableJson(projection))))
}

export function computeCommitB(input: {
  old_root_sha256: string
  credential_id: string
  epk_b: string
  r_b: string
}): string {
  assertSha256Hex(input.old_root_sha256, "old_root_sha256")
  decodeCanonicalPaddedBase64(input.credential_id, 1, 1023, "credential_id")
  assertP256UncompressedB64(input.epk_b, "epk_b")
  decodeCanonicalPaddedBase64(input.r_b, 32, 32, "r_b")
  const payload = stableJson({
    old_root_sha256: input.old_root_sha256,
    credential_id: input.credential_id,
    epk_b: input.epk_b,
    r_b: input.r_b,
  })
  return bytesToHex(sha256(utf8.encode(COMPAT_COMMIT_B_DOMAIN + payload)))
}

export function computeSasHash(input: {
  tx_id: string
  old_root_sha256: string
  credential_id: string
  epk_a: string
  r_a: string
  epk_b: string
  r_b: string
}): Uint8Array {
  assertTxId(input.tx_id)
  assertSha256Hex(input.old_root_sha256, "old_root_sha256")
  decodeCanonicalPaddedBase64(input.credential_id, 1, 1023, "credential_id")
  assertP256UncompressedB64(input.epk_a, "epk_a")
  decodeCanonicalPaddedBase64(input.r_a, 32, 32, "r_a")
  assertP256UncompressedB64(input.epk_b, "epk_b")
  decodeCanonicalPaddedBase64(input.r_b, 32, 32, "r_b")
  const payload = stableJson({
    tx_id: input.tx_id,
    old_root_sha256: input.old_root_sha256,
    credential_id: input.credential_id,
    epk_a: input.epk_a,
    r_a: input.r_a,
    epk_b: input.epk_b,
    r_b: input.r_b,
  })
  return sha256(utf8.encode(COMPAT_SAS_DOMAIN + payload))
}

export function computeSasCode(input: {
  tx_id: string
  old_root_sha256: string
  credential_id: string
  epk_a: string
  r_a: string
  epk_b: string
  r_b: string
}): string {
  const hash = computeSasHash(input)
  const view = new DataView(hash.buffer, hash.byteOffset, hash.byteLength)
  const num = view.getBigUint64(0, false) % 1_000_000n
  const digits = num.toString(10).padStart(6, "0")
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)}`
}

export async function deriveTransferKey(input: {
  ecdhSharedSecret: Uint8Array
  tx_id: string
  old_root_sha256: string
  credential_id: string
  epk_a: string
  epk_b: string
  r_a: string
  r_b: string
}): Promise<Uint8Array> {
  if (input.ecdhSharedSecret.byteLength !== 32) {
    throw new Error("ECDH shared secret must be 32 bytes")
  }
  assertTxId(input.tx_id)
  assertSha256Hex(input.old_root_sha256, "old_root_sha256")
  decodeCanonicalPaddedBase64(input.credential_id, 1, 1023, "credential_id")
  assertP256UncompressedB64(input.epk_a, "epk_a")
  assertP256UncompressedB64(input.epk_b, "epk_b")
  decodeCanonicalPaddedBase64(input.r_a, 32, 32, "r_a")
  decodeCanonicalPaddedBase64(input.r_b, 32, 32, "r_b")

  const saltBytes = sha256(utf8.encode(stableJson({ r_a: input.r_a, r_b: input.r_b })))
  const infoBytes = utf8.encode(
    COMPAT_TRANSFER_INFO_DOMAIN +
      stableJson({
        tx_id: input.tx_id,
        old_root_sha256: input.old_root_sha256,
        credential_id: input.credential_id,
        epk_a: input.epk_a,
        epk_b: input.epk_b,
      }),
  )
  let ikmBuf: ArrayBuffer | undefined
  let saltBuf: ArrayBuffer | undefined
  let infoBuf: ArrayBuffer | undefined
  try {
    ikmBuf = toArrayBuffer(input.ecdhSharedSecret)
    saltBuf = toArrayBuffer(saltBytes)
    infoBuf = toArrayBuffer(infoBytes)
    const key = await crypto.subtle.importKey("raw", ikmBuf, "HKDF", false, ["deriveBits"])
    const bits = await crypto.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt: saltBuf, info: infoBuf },
      key,
      256,
    )
    return new Uint8Array(bits)
  } finally {
    wipeArrayBuffer(ikmBuf)
    wipeArrayBuffer(saltBuf)
    wipeArrayBuffer(infoBuf)
  }
}

export function transferAad(input: {
  tx_id: string
  old_root_sha256: string
  credential_id: string
  commit_b: string
  epk_a: string
  epk_b: string
  r_a: string
  r_b: string
}): Uint8Array {
  assertTxId(input.tx_id)
  assertSha256Hex(input.old_root_sha256, "old_root_sha256")
  decodeCanonicalPaddedBase64(input.credential_id, 1, 1023, "credential_id")
  assertSha256Hex(input.commit_b, "commit_b")
  assertP256UncompressedB64(input.epk_a, "epk_a")
  assertP256UncompressedB64(input.epk_b, "epk_b")
  decodeCanonicalPaddedBase64(input.r_a, 32, 32, "r_a")
  decodeCanonicalPaddedBase64(input.r_b, 32, 32, "r_b")
  return utf8.encode(
    COMPAT_TRANSFER_AAD_DOMAIN +
      stableJson({
        tx_id: input.tx_id,
        old_root_sha256: input.old_root_sha256,
        credential_id: input.credential_id,
        commit_b: input.commit_b,
        epk_a: input.epk_a,
        epk_b: input.epk_b,
        r_a: input.r_a,
        r_b: input.r_b,
      }),
  )
}

export async function encryptVmkForTransfer(input: {
  vmk: Uint8Array
  transferKey: Uint8Array
  transferNonce: Uint8Array
  aad: Uint8Array
}): Promise<Uint8Array> {
  if (input.vmk.byteLength !== 32) throw new Error("VMK must be 32 bytes")
  if (input.transferKey.byteLength !== 32) throw new Error("transfer key must be 32 bytes")
  if (input.transferNonce.byteLength !== 12) throw new Error("transfer nonce must be 12 bytes")
  let keyBuf: ArrayBuffer | undefined
  let nonceBuf: ArrayBuffer | undefined
  let dataBuf: ArrayBuffer | undefined
  let aadBuf: ArrayBuffer | undefined
  try {
    keyBuf = toArrayBuffer(input.transferKey)
    nonceBuf = toArrayBuffer(input.transferNonce)
    dataBuf = toArrayBuffer(input.vmk)
    aadBuf = toArrayBuffer(input.aad)
    const key = await crypto.subtle.importKey("raw", keyBuf, "AES-GCM", false, ["encrypt"])
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonceBuf, additionalData: aadBuf }, key, dataBuf)
    return new Uint8Array(ct)
  } finally {
    wipeArrayBuffer(keyBuf)
    wipeArrayBuffer(nonceBuf)
    wipeArrayBuffer(dataBuf)
    wipeArrayBuffer(aadBuf)
  }
}

export async function decryptVmkFromTransfer(input: {
  encryptedVmk: Uint8Array
  transferKey: Uint8Array
  transferNonce: Uint8Array
  aad: Uint8Array
}): Promise<Uint8Array> {
  if (input.encryptedVmk.byteLength !== 48) throw new Error("encrypted VMK must be 48 bytes")
  if (input.transferKey.byteLength !== 32) throw new Error("transfer key must be 32 bytes")
  if (input.transferNonce.byteLength !== 12) throw new Error("transfer nonce must be 12 bytes")
  let keyBuf: ArrayBuffer | undefined
  let nonceBuf: ArrayBuffer | undefined
  let dataBuf: ArrayBuffer | undefined
  let aadBuf: ArrayBuffer | undefined
  try {
    keyBuf = toArrayBuffer(input.transferKey)
    nonceBuf = toArrayBuffer(input.transferNonce)
    dataBuf = toArrayBuffer(input.encryptedVmk)
    aadBuf = toArrayBuffer(input.aad)
    const key = await crypto.subtle.importKey("raw", keyBuf, "AES-GCM", false, ["decrypt"])
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonceBuf, additionalData: aadBuf }, key, dataBuf)
    const vmk = new Uint8Array(pt)
    if (vmk.byteLength !== 32) {
      vmk.fill(0)
      throw new Error("decrypted VMK length invalid")
    }
    return vmk
  } finally {
    wipeArrayBuffer(keyBuf)
    wipeArrayBuffer(nonceBuf)
    wipeArrayBuffer(dataBuf)
    wipeArrayBuffer(aadBuf)
  }
}

export async function deriveTagKey(vmk: Uint8Array): Promise<Uint8Array> {
  if (vmk.byteLength !== 32) throw new Error("VMK must be 32 bytes")
  let ikmBuf: ArrayBuffer | undefined
  let infoBuf: ArrayBuffer | undefined
  try {
    ikmBuf = toArrayBuffer(vmk)
    infoBuf = toArrayBuffer(utf8.encode(COMPAT_PROOF_KEY_INFO))
    const key = await crypto.subtle.importKey("raw", ikmBuf, "HKDF", false, ["deriveBits"])
    const bits = await crypto.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt: new ArrayBuffer(0), info: infoBuf },
      key,
      256,
    )
    return new Uint8Array(bits)
  } finally {
    wipeArrayBuffer(ikmBuf)
    wipeArrayBuffer(infoBuf)
  }
}

export async function computeCompatTag(
  vmk: Uint8Array,
  input: {
    tx_id: string
    old_root_sha256: string
    new_root_sha256: string
    added_copy_id: string
    replace_copy_id: string | null
  },
): Promise<string> {
  assertTxId(input.tx_id)
  assertSha256Hex(input.old_root_sha256, "old_root_sha256")
  assertSha256Hex(input.new_root_sha256, "new_root_sha256")
  if (!isValidCopyId(input.added_copy_id)) throw new Error("invalid added_copy_id")
  if (input.replace_copy_id !== null && !isValidCopyId(input.replace_copy_id)) {
    throw new Error("invalid replace_copy_id")
  }
  const tagKey = await deriveTagKey(vmk)
  let keyBuf: ArrayBuffer | undefined
  let msgBuf: ArrayBuffer | undefined
  try {
    keyBuf = toArrayBuffer(tagKey)
    const msg = utf8.encode(
      COMPAT_PROOF_DOMAIN +
        stableJson({
          tx_id: input.tx_id,
          old_root_sha256: input.old_root_sha256,
          new_root_sha256: input.new_root_sha256,
          added_copy_id: input.added_copy_id,
          replace_copy_id: input.replace_copy_id,
        }),
    )
    msgBuf = toArrayBuffer(msg)
    const hmacKey = await crypto.subtle.importKey("raw", keyBuf, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    const sig = await crypto.subtle.sign("HMAC", hmacKey, msgBuf)
    return bytesToHex(new Uint8Array(sig))
  } finally {
    tagKey.fill(0)
    wipeArrayBuffer(keyBuf)
    wipeArrayBuffer(msgBuf)
  }
}

const CONTEXT_B1_KEYS = [
  "kind",
  "v",
  "txId",
  "challengeId",
  "initiatorVaultHost",
  "rpId",
  "origin",
  "credentialId",
  "oldRootSha256",
  "commitB",
  "deviceClass",
  "replaceCopyId",
  "expiresAt",
] as const

const CONTEXT_A_KEYS = [
  "kind",
  "v",
  "txId",
  "challengeId",
  "helperVaultHost",
  "rpId",
  "origin",
  "credentialId",
  "oldRootSha256",
  "commitB",
  "epkA",
  "epkB",
  "rA",
  "rB",
  "deviceClass",
  "replaceCopyId",
  "expiresAt",
] as const

const CONTEXT_B2_KEYS = [
  "kind",
  "v",
  "txId",
  "challengeId",
  "initiatorVaultHost",
  "rpId",
  "origin",
  "credentialId",
  "oldRootSha256",
  "newRootSha256",
  "addedCopyId",
  "replaceCopyId",
  "expiresAt",
] as const

function validateCommonContextFields(c: Record<string, unknown>): void {
  if (c.v !== 1) throw new Error("context.v must be 1")
  assertTxId(c.txId)
  if (typeof c.challengeId !== "string" || !CHALLENGE_ID_RE.test(c.challengeId)) {
    throw new Error("context.challengeId is invalid")
  }
  assertNonEmptyText(c.rpId, 253, "context.rpId")
  assertNonEmptyText(c.origin, 512, "context.origin")
  decodeCanonicalPaddedBase64(c.credentialId, 1, 1023, "context.credentialId")
  assertSha256Hex(c.oldRootSha256, "context.oldRootSha256")
  if (c.replaceCopyId !== null) throw new Error("v1 add-only context requires replaceCopyId === null")
  if (!isValidUtcIsoSeconds(c.expiresAt)) throw new Error("context.expiresAt must be UTC ISO-8601 seconds")
}

export function validateCompatContextB1(value: unknown): PasskeyCompatContextB1 {
  const c = exactKeys(value, CONTEXT_B1_KEYS, "context_b1")
  if (c.kind !== "passkey_compat_b1") throw new Error("context_b1.kind mismatch")
  validateCommonContextFields(c)
  assertNonEmptyText(c.initiatorVaultHost, 256, "context_b1.initiatorVaultHost")
  assertSha256Hex(c.commitB, "context_b1.commitB")
  if (!isValidDeviceClass(c.deviceClass)) throw new Error("context_b1.deviceClass is invalid")
  return c as unknown as PasskeyCompatContextB1
}

export function validateCompatContextA(value: unknown): PasskeyCompatContextA {
  const c = exactKeys(value, CONTEXT_A_KEYS, "context_a")
  if (c.kind !== "passkey_compat_a") throw new Error("context_a.kind mismatch")
  validateCommonContextFields(c)
  assertNonEmptyText(c.helperVaultHost, 256, "context_a.helperVaultHost")
  assertSha256Hex(c.commitB, "context_a.commitB")
  assertP256UncompressedB64(c.epkA, "context_a.epkA")
  assertP256UncompressedB64(c.epkB, "context_a.epkB")
  decodeCanonicalPaddedBase64(c.rA, 32, 32, "context_a.rA")
  decodeCanonicalPaddedBase64(c.rB, 32, 32, "context_a.rB")
  if (!isValidDeviceClass(c.deviceClass)) throw new Error("context_a.deviceClass is invalid")
  return c as unknown as PasskeyCompatContextA
}

export function validateCompatContextB2(value: unknown): PasskeyCompatContextB2 {
  const c = exactKeys(value, CONTEXT_B2_KEYS, "context_b2")
  if (c.kind !== "passkey_compat_b2") throw new Error("context_b2.kind mismatch")
  validateCommonContextFields(c)
  assertNonEmptyText(c.initiatorVaultHost, 256, "context_b2.initiatorVaultHost")
  assertSha256Hex(c.newRootSha256, "context_b2.newRootSha256")
  if (c.newRootSha256 === c.oldRootSha256) throw new Error("context_b2.newRootSha256 must differ from oldRootSha256")
  if (!isValidCopyId(c.addedCopyId)) throw new Error("context_b2.addedCopyId is invalid")
  return c as unknown as PasskeyCompatContextB2
}

export function compatChallengeBytes(
  kind: "b1" | "a" | "b2",
  context: PasskeyCompatContextB1 | PasskeyCompatContextA | PasskeyCompatContextB2,
): Uint8Array {
  const validated =
    kind === "b1"
      ? validateCompatContextB1(context)
      : kind === "a"
        ? validateCompatContextA(context)
        : validateCompatContextB2(context)
  return sha256(utf8.encode(COMPAT_CHALLENGE_DOMAINS[kind] + stableJson(validated)))
}

function newCompatCopyId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return base64url(bytes)
}

function formatUtcIsoSeconds(date: Date): string {
  return `${date.toISOString().slice(0, 19)}Z`
}

export async function wrapPasskeyCompatEntry(input: {
  vmk: Uint8Array
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  credentialId: string
  deviceClass: PasskeyCompatDeviceClass
  copyId?: string
  nonce?: Uint8Array
  createdAt?: string
  probeOutput?: Uint8Array
  probeSalt?: Uint8Array
  rpId?: string
}): Promise<PasskeyCompatEntry> {
  if (input.vmk.byteLength !== 32) throw new Error("VMK must be 32 bytes")
  if (input.prfSalt.byteLength !== 32) throw new Error("prfSalt must be 32 bytes")
  decodeCanonicalPaddedBase64(input.credentialId, 1, 1023, "credentialId")
  if (!isValidDeviceClass(input.deviceClass)) throw new Error("invalid device_class")
  assertStrongPasskeyPrfOutput({
    prfOutput: input.prfOutput,
    prfSalt: input.prfSalt,
    ...(input.probeOutput !== undefined ? { probeOutput: input.probeOutput } : {}),
    ...(input.probeSalt !== undefined ? { probeSalt: input.probeSalt } : {}),
    credentialId: input.credentialId,
    ...(input.rpId !== undefined ? { rpId: input.rpId } : {}),
  })
  const copyId = input.copyId ?? newCompatCopyId()
  if (!isValidCopyId(copyId)) throw new Error("invalid copy_id")
  const createdAt = input.createdAt ?? formatUtcIsoSeconds(new Date())
  if (!isValidUtcIsoSeconds(createdAt)) throw new Error("invalid created_at")
  const nonce = input.nonce ? new Uint8Array(input.nonce) : crypto.getRandomValues(new Uint8Array(12))
  if (nonce.byteLength !== 12) throw new Error("nonce must be 12 bytes")

  const prfSaltB64 = bytesToBase64(input.prfSalt)
  const aad = passkeyCompatAad({
    v: 1,
    kdf: "webauthn-prf-hkdf-sha256",
    copy_id: copyId,
    credential_id: input.credentialId,
    prf_salt: prfSaltB64,
    created_at: createdAt,
    device_class: input.deviceClass,
  })
  const kek = await derivePasskeyCompatKek(input.prfOutput, input.prfSalt)
  let keyBuf: ArrayBuffer | undefined
  let nonceBuf: ArrayBuffer | undefined
  let dataBuf: ArrayBuffer | undefined
  let aadBuf: ArrayBuffer | undefined
  try {
    keyBuf = toArrayBuffer(kek)
    nonceBuf = toArrayBuffer(nonce)
    dataBuf = toArrayBuffer(input.vmk)
    aadBuf = toArrayBuffer(aad)
    const aesKey = await crypto.subtle.importKey("raw", keyBuf, "AES-GCM", false, ["encrypt"])
    const wrapped = new Uint8Array(
      await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonceBuf, additionalData: aadBuf }, aesKey, dataBuf),
    )
    return validatePasskeyCompatEntryV1({
      v: 1,
      kdf: "webauthn-prf-hkdf-sha256",
      copy_id: copyId,
      credential_id: input.credentialId,
      prf_salt: prfSaltB64,
      nonce: bytesToBase64(nonce),
      wrapped: bytesToBase64(wrapped),
      created_at: createdAt,
      device_class: input.deviceClass,
    })
  } finally {
    kek.fill(0)
    nonce.fill(0)
    wipeArrayBuffer(keyBuf)
    wipeArrayBuffer(nonceBuf)
    wipeArrayBuffer(dataBuf)
    wipeArrayBuffer(aadBuf)
  }
}

export async function unwrapPasskeyCompatEntry(
  rawEntry: unknown,
  input: { prfOutput: Uint8Array; prfSalt?: Uint8Array },
): Promise<Uint8Array> {
  const entry = validatePasskeyCompatEntryV1(rawEntry)
  const saltBytes = decodeCanonicalPaddedBase64(entry.prf_salt, 32, 32, "prf_salt")
  if (input.prfSalt !== undefined && !equalBytes(input.prfSalt, saltBytes)) {
    saltBytes.fill(0)
    throw new Error("passkey_compat prf_salt mismatch")
  }
  const kek = await derivePasskeyCompatKek(input.prfOutput, saltBytes)
  const nonce = decodeCanonicalPaddedBase64(entry.nonce, 12, 12, "nonce")
  const wrapped = decodeCanonicalPaddedBase64(entry.wrapped, 48, 48, "wrapped")
  const aad = passkeyCompatAad(entry)
  let keyBuf: ArrayBuffer | undefined
  let nonceBuf: ArrayBuffer | undefined
  let dataBuf: ArrayBuffer | undefined
  let aadBuf: ArrayBuffer | undefined
  try {
    keyBuf = toArrayBuffer(kek)
    nonceBuf = toArrayBuffer(nonce)
    dataBuf = toArrayBuffer(wrapped)
    aadBuf = toArrayBuffer(aad)
    const aesKey = await crypto.subtle.importKey("raw", keyBuf, "AES-GCM", false, ["decrypt"])
    const pt = new Uint8Array(
      await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonceBuf, additionalData: aadBuf }, aesKey, dataBuf),
    )
    if (pt.byteLength !== 32) {
      pt.fill(0)
      throw new Error("unwrapped VMK length invalid")
    }
    return pt
  } finally {
    kek.fill(0)
    saltBytes.fill(0)
    nonce.fill(0)
    wipeArrayBuffer(keyBuf)
    wipeArrayBuffer(nonceBuf)
    wipeArrayBuffer(dataBuf)
    wipeArrayBuffer(aadBuf)
  }
}

// --- Strict minimal CBOR decoder for a single COSE_Key map (RFC 8949 / RFC 8152) ---

type CborValue = number | Uint8Array | string | Map<number, CborValue>

function decodeSingleCborMap(bytes: Uint8Array): Map<number, CborValue> {
  let offset = 0
  function readUint(additional: number): number {
    if (additional < 24) return additional
    if (additional === 24) {
      if (offset + 1 > bytes.length) throw new Error("truncated CBOR uint8")
      const v = bytes[offset++]
      if (v < 24) throw new Error("non-minimal CBOR uint8")
      return v
    }
    if (additional === 25) {
      if (offset + 2 > bytes.length) throw new Error("truncated CBOR uint16")
      const v = (bytes[offset] << 8) | bytes[offset + 1]
      offset += 2
      if (v < 0x100) throw new Error("non-minimal CBOR uint16")
      return v
    }
    if (additional === 26) {
      if (offset + 4 > bytes.length) throw new Error("truncated CBOR uint32")
      const v =
        ((bytes[offset] << 24) >>> 0) +
        (bytes[offset + 1] << 16) +
        (bytes[offset + 2] << 8) +
        bytes[offset + 3]
      offset += 4
      if (v < 0x10000) throw new Error("non-minimal CBOR uint32")
      return v
    }
    throw new Error("unsupported CBOR integer encoding")
  }

  function readItem(depth: number): CborValue {
    if (depth > 4 || offset >= bytes.length) throw new Error("invalid CBOR item")
    const head = bytes[offset++]
    const major = head >>> 5
    const addl = head & 0x1f
    if (major === 0) return readUint(addl)
    if (major === 1) return -1 - readUint(addl)
    if (major === 2) {
      const len = readUint(addl)
      if (len > 4096 || offset + len > bytes.length) throw new Error("truncated CBOR bstr")
      const slice = bytes.slice(offset, offset + len)
      offset += len
      return slice
    }
    if (major === 3) {
      const len = readUint(addl)
      if (len > 256 || offset + len > bytes.length) throw new Error("truncated CBOR tstr")
      const str = utf8Fatal.decode(bytes.subarray(offset, offset + len))
      offset += len
      return str
    }
    if (major === 5) {
      const count = readUint(addl)
      if (count > 32) throw new Error("CBOR map too large")
      const map = new Map<number, CborValue>()
      for (let i = 0; i < count; i += 1) {
        const key = readItem(depth + 1)
        if (typeof key !== "number") throw new Error("COSE_Key map key must be integer")
        if (map.has(key)) throw new Error("duplicate COSE_Key map key")
        map.set(key, readItem(depth + 1))
      }
      return map
    }
    throw new Error("unsupported CBOR major type in COSE_Key")
  }

  const root = readItem(0)
  if (!(root instanceof Map)) throw new Error("COSE_Key must be a CBOR map")
  if (offset !== bytes.length) throw new Error("trailing bytes after COSE_Key CBOR map")
  return root
}

function derEcdsaToP1363(der: Uint8Array): Uint8Array {
  let offset = 0
  if (der.length < 8 || der.length > 72 || der[offset++] !== 0x30) {
    throw new Error("invalid ECDSA DER sequence")
  }
  const seqLen = der[offset++]
  if ((seqLen & 0x80) !== 0 || offset + seqLen !== der.length) {
    throw new Error("invalid ECDSA DER sequence length")
  }
  function readPositiveInt32(): Uint8Array {
    if (offset + 2 > der.length || der[offset++] !== 0x02) {
      throw new Error("invalid ECDSA DER integer tag")
    }
    const len = der[offset++]
    if (len === 0 || (len & 0x80) !== 0 || offset + len > der.length) {
      throw new Error("invalid ECDSA DER integer length")
    }
    const raw = der.subarray(offset, offset + len)
    offset += len
    // DER forbids negative integers (MSB set) and unnecessary leading zero bytes.
    if ((raw[0] & 0x80) !== 0) throw new Error("negative ECDSA DER integer")
    if (len > 1 && raw[0] === 0x00 && (raw[1] & 0x80) === 0) {
      throw new Error("non-canonical ECDSA DER leading zero")
    }
    const trimmed = raw[0] === 0x00 ? raw.subarray(1) : raw
    if (trimmed.length === 0 || trimmed.length > 32) {
      throw new Error("ECDSA DER integer out of P-256 range")
    }
    const out = new Uint8Array(32)
    out.set(trimmed, 32 - trimmed.length)
    const scalar = BigInt(`0x${bytesToHex(out)}`)
    if (scalar === 0n || scalar >= P256_ORDER) {
      throw new Error("ECDSA DER integer outside [1, n-1]")
    }
    return out
  }
  const r = readPositiveInt32()
  const s = readPositiveInt32()
  if (offset !== der.length) throw new Error("trailing bytes in ECDSA DER signature")
  const p1363 = new Uint8Array(64)
  p1363.set(r, 0)
  p1363.set(s, 32)
  return p1363
}

function rsaModulusBitLength(n: Uint8Array): number {
  if (n.length === 0 || n[0] === 0x00) {
    throw new Error("RSA modulus must be minimal unsigned big-endian without leading zero")
  }
  let topBits = 0
  let first = n[0]
  while (first > 0) {
    topBits += 1
    first >>>= 1
  }
  return (n.length - 1) * 8 + topBits
}

/**
 * Verify a serialized WebAuthn `webauthn.get` assertion against a RAM-pinned
 * COSE_Key (`ES256` / `-7` or `RS256` / `-257`), checking exact `type`,
 * `crossOrigin !== true`, exact `origin`, `rpIdHash`, `UP && UV`, `rawId`,
 * recomputed 32B `challenge`, and cryptographic signature.
 */
export async function verifyWebAuthnAssertion(input: {
  assertion: SerializedCredential
  publicKeyCoseB64: string
  expectedAlg: -7 | -257
  expectedCredentialId: string
  expectedOrigin: string
  expectedRpId: string
  expectedChallenge: Uint8Array
}): Promise<void> {
  if (input.expectedChallenge.byteLength !== 32) {
    throw new Error("expectedChallenge must be 32 bytes")
  }
  const expectedCredBytes = decodeCanonicalPaddedBase64(input.expectedCredentialId, 1, 1023, "expectedCredentialId")
  const assertionObj = exactKeys(input.assertion, ["id", "rawId", "type", "response"], "assertion")
  if (assertionObj.type !== "public-key") throw new Error("assertion.type must be public-key")
  if (assertionObj.rawId !== input.expectedCredentialId) throw new Error("assertion.rawId mismatch")
  if (assertionObj.id !== base64url(expectedCredBytes)) throw new Error("assertion.id mismatch")

  const resp = exactKeys(
    assertionObj.response,
    ["clientDataJSON", "authenticatorData", "signature", "userHandle"],
    "assertion.response",
  )
  const clientDataBytes = decodeCanonicalPaddedBase64(resp.clientDataJSON, 1, MAX_JSON_BYTES, "clientDataJSON")
  const clientDataText = utf8Fatal.decode(clientDataBytes)
  const clientData = parseBoundedJsonObject(clientDataText, "clientDataJSON")
  if (clientData.type !== "webauthn.get") throw new Error("clientData.type must be webauthn.get")
  if (clientData.crossOrigin !== undefined && clientData.crossOrigin !== false) {
    throw new Error("cross-origin WebAuthn assertion is forbidden")
  }
  if (clientData.origin !== input.expectedOrigin) throw new Error("clientData.origin mismatch")
  if (clientData.challenge !== base64url(input.expectedChallenge)) throw new Error("clientData.challenge mismatch")

  const authData = decodeCanonicalPaddedBase64(resp.authenticatorData, 37, MAX_JSON_BYTES, "authenticatorData")
  const expectedRpIdHash = sha256(utf8.encode(input.expectedRpId))
  if (!equalBytes(authData.subarray(0, 32), expectedRpIdHash)) {
    throw new Error("authenticatorData rpIdHash mismatch")
  }
  // Require both User Present (0x01) and User Verified (0x04).
  if ((authData[32] & 0x05) !== 0x05) {
    throw new Error("authenticatorData UP/UV flags missing")
  }

  const signatureBytes = decodeCanonicalPaddedBase64(resp.signature, 1, MAX_JSON_BYTES, "signature")
  if (resp.userHandle !== null) {
    decodeCanonicalPaddedBase64(resp.userHandle, 1, 64, "userHandle")
  }

  const coseBytes = decodeCanonicalPaddedBase64(input.publicKeyCoseB64, 1, MAX_JSON_BYTES, "public_key_cose")
  const coseMap = decodeSingleCborMap(coseBytes)
  const kty = coseMap.get(1)
  const alg = coseMap.get(3)
  if (alg !== input.expectedAlg) throw new Error("COSE_Key alg does not match expectedAlg")

  const clientDataHash = sha256(clientDataBytes)
  const signedData = new Uint8Array(authData.length + clientDataHash.length)
  signedData.set(authData, 0)
  signedData.set(clientDataHash, authData.length)

  if (input.expectedAlg === -7) {
    if (kty !== 2 || coseMap.get(-1) !== 1) throw new Error("COSE ES256 key requires kty=2, crv=P-256")
    const x = coseMap.get(-2)
    const y = coseMap.get(-3)
    if (!(x instanceof Uint8Array) || x.length !== 32 || !(y instanceof Uint8Array) || y.length !== 32) {
      throw new Error("COSE ES256 key requires 32-byte x and y coordinates")
    }
    const uncompressed = new Uint8Array(65)
    uncompressed[0] = 0x04
    uncompressed.set(x, 1)
    uncompressed.set(y, 33)
    const publicKey = await importP256PublicKey(uncompressed, "verify")
    const p1363Sig = derEcdsaToP1363(signatureBytes)
    const ok = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      toArrayBuffer(p1363Sig),
      toArrayBuffer(signedData),
    )
    if (!ok) throw new Error("ES256 WebAuthn signature verification failed")
    return
  }

  if (input.expectedAlg === -257) {
    if (kty !== 3) throw new Error("COSE RS256 key requires kty=3")
    const n = coseMap.get(-1)
    const e = coseMap.get(-2)
    if (!(n instanceof Uint8Array) || !(e instanceof Uint8Array)) {
      throw new Error("COSE RS256 key requires bstr modulus n and exponent e")
    }
    const bits = rsaModulusBitLength(n)
    if (bits < 2048 || bits > 8192) {
      throw new Error(`RS256 modulus size ${bits} bits is outside [2048, 8192]`)
    }
    // Strictly require e = 65537 (0x010001).
    if (e.length !== 3 || e[0] !== 0x01 || e[1] !== 0x00 || e[2] !== 0x01) {
      throw new Error("RS256 public exponent must equal 65537")
    }
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      { kty: "RSA", alg: "RS256", n: base64url(n), e: base64url(e), ext: false },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    )
    const ok = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      toArrayBuffer(signatureBytes),
      toArrayBuffer(signedData),
    )
    if (!ok) throw new Error("RS256 WebAuthn signature verification failed")
    return
  }

  throw new Error("unsupported WebAuthn COSE algorithm")
}

function parseSampleRecordMetadata(
  recordType: "entry" | "hd",
  rawMeta: unknown,
): ProtectedRecordMetadata | undefined {
  if (recordType === "hd") {
    if (rawMeta === undefined) throw new Error("HD sample_record requires hd-seed record_meta")
    return parseHdRecordMetadata(rawMeta)
  }
  // Entry sample: preserve absent legacy record_meta (`undefined` -> `record: null` in AAD).
  if (rawMeta === undefined) return undefined
  if (!isPlainObject(rawMeta)) throw new Error("sample_record record_meta must be a plain object")
  if (rawMeta.kind === "hd-seed") {
    throw new Error("entry sample_record cannot carry hd-seed record_meta")
  }
  if (rawMeta.kind === "static") {
    if (rawMeta.curve !== undefined || Object.keys(rawMeta).length !== 1) {
      throw new Error("invalid static record_meta")
    }
    return { kind: "static" }
  }
  if (rawMeta.kind === "keypair") {
    const keys = Object.keys(rawMeta)
    if (keys.some((k) => k !== "kind" && k !== "public_key" && k !== "curve")) {
      throw new Error("invalid keypair record_meta keys")
    }
    if (typeof rawMeta.public_key !== "string" || rawMeta.public_key.length === 0) {
      throw new Error("keypair record_meta requires public_key")
    }
    if (rawMeta.curve !== undefined && rawMeta.curve !== "ed25519") {
      throw new Error("invalid keypair record_meta curve")
    }
    return {
      kind: "keypair",
      public_key: rawMeta.public_key,
      ...(rawMeta.curve === "ed25519" ? { curve: "ed25519" } : {}),
    }
  }
  throw new Error("unsupported sample_record record_meta kind")
}

/**
 * Dedicated metadata-only DEK verifier for `sample_record = { record_name, record_type, wrap_meta }`.
 * Verifies & unwraps the DEK against `avault:protected-record:aad:v2` binding the exact
 * `record_name` (including `NAME.field` form), preserves absent legacy `record_meta`,
 * forbids `ciphertext`/`nonce` payload fields, and NEVER calls full HD envelope payload validation.
 */
export async function verifySampleRecordDek(input: {
  sampleRecord: unknown
  vmk: Uint8Array
  expectedOldRootSha256?: string
}): Promise<{ ok: true; recordName: string; recordType: "entry" | "hd"; rootSha256: string }> {
  if (input.vmk.byteLength !== 32) throw new Error("VMK must be 32 bytes")
  const dto = exactKeys(input.sampleRecord, ["record_name", "record_type", "wrap_meta"], "sample_record")
  if (typeof dto.record_name !== "string" || !RECORD_NAME_RE.test(dto.record_name)) {
    throw new Error("sample_record.record_name is invalid")
  }
  if (dto.record_type !== "entry" && dto.record_type !== "hd") {
    throw new Error("sample_record.record_type must be 'entry' or 'hd'")
  }
  if (typeof dto.wrap_meta !== "string") {
    throw new Error("sample_record.wrap_meta must be a string")
  }

  const parsed = parseBoundedJsonObject(dto.wrap_meta, "sample_record.wrap_meta")
  if (parsed.v !== WRAP_META_VERSION || parsed.scheme !== WRAP_SCHEME) {
    throw new Error("sample_record.wrap_meta has invalid version or scheme")
  }
  decodeCanonicalPaddedBase64(parsed.dek_nonce, 12, 12, "sample_record.dek_nonce")
  decodeCanonicalPaddedBase64(parsed.wrapped_dek, 48, 48, "sample_record.wrapped_dek")
  const rootSha256 = rootWrapMetaSha256(dto.wrap_meta)
  if (input.expectedOldRootSha256 !== undefined && rootSha256 !== input.expectedOldRootSha256) {
    throw new Error("sample_record root_sha256 mismatch")
  }

  const recordMetadata = parseSampleRecordMetadata(dto.record_type, parsed.record_meta)
  const recordContext = protectedRecordContextFromMetadata(dto.record_name, recordMetadata)
  const dek = await unwrapProtectedDek(
    {
      ciphertext: "",
      nonce: "",
      dek_nonce: parsed.dek_nonce as string,
      wrapped_dek: parsed.wrapped_dek as string,
    },
    input.vmk,
    recordContext,
  )
  try {
    if (dek.byteLength !== 32) throw new Error("unwrapped DEK length invalid")
    return { ok: true, recordName: dto.record_name, recordType: dto.record_type, rootSha256 }
  } finally {
    dek.fill(0)
  }
}
