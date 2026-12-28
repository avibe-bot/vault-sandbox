import { Aes256Gcm, CipherSuite, HkdfSha256 } from "@hpke/core"
import { DhkemX25519HkdfSha256 } from "@hpke/dhkem-x25519"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1, schnorr } from "@noble/curves/secp256k1.js"
import { bytesToHex, equalBytes, hexToBytes } from "@noble/curves/utils.js"
import { ripemd160 } from "@noble/hashes/legacy.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { copyExactMessage, type ExactMessageInput } from "./exactMessage"
import { parseHdRecordMetadata, parseHdWrapJson, validateHdEnvelopeFields, type HdRecordMetadata } from "./protectedHd"
import { hasHdRecordMetadata } from "./protectedHdRaw"
import { RpcError, type PasskeyAuthFlags, type PasskeyErrorDiagnostics } from "./rpc"

export const BLIND_BOX_SCHEME = "hpke-x25519-hkdfsha256-aes256gcm-v1"
export const BLIND_BOX_HPKE_INFO = "avault:blind-box:v1"
export const BLIND_BOX_AAD_DOMAIN = "avault:blind-box:aad:v1"
export const WRAP_SCHEME = "machine-aesgcm-v1"
export const WRAP_META_VERSION = 1
export const MAX_PASSKEY_COPIES = 2
export const PASSKEY_PROBE_SALT_DOMAIN = "avault:passkey-probe-salt:v1\0"
export const PASSKEY_PROBE_FP_DOMAIN = "avault:passkey-probe-fp:v1\0"
export const SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE = "ecdsa-secp256k1-recoverable"
export const SIGN_SCHEME_ED25519 = "ed25519"
export const SIGN_SCHEME_ECDSA_SECP256K1_DER = "ecdsa-secp256k1-der"
export const SIGN_SCHEME_SCHNORR_SECP256K1_BIP340 = "schnorr-secp256k1-bip340"
// BIP86 Taproot key-path signing is enabled only for the bounded Bitcoin approval context.
export const SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH = "schnorr-secp256k1-bip341-keypath"

const KEY_BYTES = 32
const NONCE_BYTES = 12
const PASSKEY_PRF_SALT_BYTES = 32
const PASSKEY_HKDF_INFO = "avault:protected-vmk:kek-passkey:v1"
export const ROOT_UNLOCK_PROOF_KEY_INFO = "avibe:vault:root-unlock-proof-key:v1"
export const ROOT_UNLOCK_PROOF_DOMAIN = "avibe:vault:root-unlock-proof:v1\n"
const SECRET_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
// A record is one encrypted value. A secret's default field is the record named by the bare secret
// name; an extra field is the record `<secret>.<field>`. Envelopes, blind boxes, and operation hashes
// bind the record name. Keypair records never carry a field.
const RECORD_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/
const ROOT_META_AAD = "avault:protected-root-meta:v1"

const textEncoder = new TextEncoder()
const textDecoder = new TextDecoder()

type BytesLike = Uint8Array | ArrayBuffer | ArrayBufferView | ArrayLike<number>
type HexOrBytes = BytesLike | string

export type PasskeyWrapFactor = {
  kind: "passkey"
  prfOutput: BytesLike
  prfSalt: BytesLike
  credentialId?: string
}

export type PasskeyUnlockFactor = {
  kind: "passkey"
  prfOutput: BytesLike
  prfSalt?: BytesLike
  credentialId?: string
  credentialIdBytes?: BytesLike
  uv?: boolean
  authFlags?: PasskeyAuthFlags
}

export type PasskeyPrfCopy = {
  kind: "passkey"
  kdf: "webauthn-prf-hkdf-sha256"
  prf_salt: string
  nonce: string
  wrapped: string
  credential_id?: string
}

export type WrapMeta = {
  v: typeof WRAP_META_VERSION
  copies: PasskeyPrfCopy[]
  rp_id?: string
  vault_user_handle?: string
  root_meta?: RootMetaBox
  record_meta?: ProtectedRecordMetadata
  [key: string]: unknown
}

export type BlindBox = {
  scheme: typeof BLIND_BOX_SCHEME
  enc: string
  ct: string
}

export type AvaultPublicKey = {
  public_key: string
  fingerprint?: string
}

export type ProtectedSealed = {
  ciphertext: string
  nonce: string
  dek_nonce: string
  wrapped_dek: string
}

export type WrappedProtectedDek = Pick<ProtectedSealed, "dek_nonce" | "wrapped_dek">

export type UnwrapVmkMatchResult = {
  vmk: Uint8Array
  copyIndex: number
  credentialId?: string
  otherCopyCorrupt: boolean
}

export type ProtectedRecordContext = {
  name: string
  kind?: ProtectedRecordKind | "hd-seed"
  hd?: HdRecordMetadata
  publicKey?: string
  curve?: SigningCurve
  scheme?: typeof WRAP_SCHEME
  version?: typeof WRAP_META_VERSION
}

export type ProtectedRecordKind = "static" | "keypair"

export type SigningCurve = "secp256k1" | "ed25519"

export type ProtectedRecordMetadata = HdRecordMetadata | {
  kind: ProtectedRecordKind
  public_key?: string
  // Absent means the original secp256k1 format. Never add a default to its AAD.
  curve?: "ed25519"
}

export type ProtectedRecordEnvelope = { ciphertext: string; nonce: string; wrap_meta: string }

export type SignatureScheme =
  | typeof SIGN_SCHEME_ED25519
  | typeof SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE
  | typeof SIGN_SCHEME_ECDSA_SECP256K1_DER
  | typeof SIGN_SCHEME_SCHNORR_SECP256K1_BIP340
  | typeof SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH

export function parseSignatureScheme(value: unknown): SignatureScheme {
  switch (value) {
    case SIGN_SCHEME_ED25519:
    case SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE:
    case SIGN_SCHEME_ECDSA_SECP256K1_DER:
    case SIGN_SCHEME_SCHNORR_SECP256K1_BIP340:
    case SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH:
      return value
    default:
      throw new Error("unsupported signing scheme")
  }
}

export function parseSigningCurve(value: unknown): SigningCurve {
  if (value === undefined || value === "secp256k1") return "secp256k1"
  if (value === "ed25519") return value
  throw new Error("unsupported signing curve")
}

function assertDigestScheme(scheme: SignatureScheme): void {
  parseSignatureScheme(scheme)
  if (scheme === SIGN_SCHEME_ED25519) throw new Error("Ed25519 requires exact-message signing, not a digest")
}

export type SignatureResult = {
  scheme: SignatureScheme
  signature: string
  recovery_id: number | null
}

export type SignDigestOptions = {
  schnorrAuxRand?: HexOrBytes
}

export type BlindBoxApproval = {
  nonce: BytesLike
  expiresAtUnix: number | bigint
}

export type BlindBoxOperationHashField = string | BytesLike

export type StandardCreateBlindBoxContext = {
  purpose: "seal"
  name: string
}

export type ProtectedDekDeliveryBlindBoxContext = {
  purpose: "agent-deliver"
  name: string
  grantId: string
  ttlSecs: number | bigint
  approvalNonce: BytesLike
  approvalExpiresAtUnix: number | bigint
  operationHash: HexOrBytes
}

export type ProtectedDekReleaseBlindBoxContext =
  | ProtectedDekDeliveryBlindBoxContext
  | {
      purpose: "agent-sign"
      name: string
      grantId: string
      signScheme: SignatureScheme
      digest: HexOrBytes
      ttlSecs: number | bigint
      approvalNonce: BytesLike
      approvalExpiresAtUnix: number | bigint
      operationHash: HexOrBytes
    }

export type StandardRevealBlindBoxContext = {
  purpose: "standard-reveal"
  name: string
  requestId: string
  operationHash: HexOrBytes
}

export type StandardUpgradeKeypairBlindBoxContext = {
  purpose: "standard-upgrade-keypair"
  name: string
  requestId: string
  curve: SigningCurve
  operationHash: HexOrBytes
}

export type StandardUpgradeHdSeedBlindBoxContext = {
  purpose: "standard-upgrade-hd-seed"
  name: string
  requestId: string
  operationHash: HexOrBytes
}

export type BlindBoxContext =
  | StandardCreateBlindBoxContext
  | StandardRevealBlindBoxContext
  | StandardUpgradeKeypairBlindBoxContext
  | StandardUpgradeHdSeedBlindBoxContext
  | ProtectedDekReleaseBlindBoxContext

export type ProtectedDekReleaseOperation =
  | {
      kind: "agent-deliver"
      grantId: string
      ttlSecs: number | bigint
      approval: BlindBoxApproval
      operationHash: HexOrBytes
    }
  | {
      kind: "agent-sign"
      grantId: string
      signatureScheme: SignatureScheme
      digest: HexOrBytes
      ttlSecs: number | bigint
      approval: BlindBoxApproval
      operationHash: HexOrBytes
    }

export type SigningKeyMaterial = {
  privateKey: Uint8Array
  publicKey: string
}

export type SigningAddresses = {
  eth?: string
  btc_legacy?: string
  btc_segwit?: string
  btc_taproot?: string
  solana?: string
}

export type RootMetaBox = {
  v: 1
  nonce: string
  ciphertext: string
}

export type VaultRootMetadata = {
  daemon?: {
    verificationKeys?: Array<{
      alg: "ed25519"
      keyId: string
      publicKey: string
    }>
  }
}

export type WebAuthnPrfExtensionInput = {
  prf: {
    eval: {
      first: ArrayBuffer
    }
  }
}

export type PasskeyPrfSalt = {
  prfSalt: Uint8Array
  credentialId?: string
}

function toUint8Array(value: BytesLike, field = "bytes"): Uint8Array {
  if (value instanceof Uint8Array) {
    return new Uint8Array(value)
  }
  if (value instanceof ArrayBuffer) {
    return new Uint8Array(value.slice(0))
  }
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength))
  }
  if (typeof value === "object" && value !== null && typeof value.length === "number") {
    return Uint8Array.from(value)
  }
  throw new TypeError(`${field} must be bytes`)
}

function toArrayBuffer(value: BytesLike): ArrayBuffer {
  const bytes = toUint8Array(value)
  const out = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(out).set(bytes)
  bytes.fill(0)
  return out
}

function utf8(value: string): Uint8Array {
  return textEncoder.encode(value)
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`
  const record = value as Record<string, unknown>
  return `{${Object.keys(record)
    .sort()
    .filter((key) => record[key] !== undefined)
    .map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`)
    .join(",")}}`
}

function randomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length)
  crypto.getRandomValues(out)
  return out
}

export function bytesToBase64(value: BytesLike): string {
  const bytes = toUint8Array(value)
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  bytes.fill(0)
  return btoa(binary)
}

export function base64ToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
}

export function bytesFromHex(value: string): Uint8Array {
  return hexToBytes(value.startsWith("0x") ? value.slice(2) : value)
}

function bytesFromHexOrBase64(value: string): Uint8Array {
  if (/^(0x)?[0-9a-fA-F]+$/.test(value) && (value.startsWith("0x") ? value.length % 2 === 0 : value.length % 2 === 0)) {
    return bytesFromHex(value)
  }
  return base64ToBytes(value)
}

export function bytesToHexString(value: BytesLike): string {
  return bytesToHex(toUint8Array(value))
}

export function copyBytes(value: BytesLike, field = "bytes"): Uint8Array {
  return toUint8Array(value, field)
}

function assertLength(bytes: Uint8Array, length: number, field: string): void {
  if (bytes.length !== length) {
    throw new Error(`${field} must be ${length} bytes`)
  }
}

function wipeArrayBuffer(buffer: ArrayBuffer | undefined): void {
  if (buffer) {
    new Uint8Array(buffer).fill(0)
  }
}

async function aesgcmEncrypt(
  key: BytesLike,
  nonce: BytesLike,
  data: BytesLike,
  additionalData?: BytesLike,
): Promise<Uint8Array> {
  let keyBuffer: ArrayBuffer | undefined
  let nonceBuffer: ArrayBuffer | undefined
  let dataBuffer: ArrayBuffer | undefined
  let additionalDataBuffer: ArrayBuffer | undefined
  try {
    keyBuffer = toArrayBuffer(key)
    nonceBuffer = toArrayBuffer(nonce)
    dataBuffer = toArrayBuffer(data)
    additionalDataBuffer = additionalData ? toArrayBuffer(additionalData) : undefined
    const cryptoKey = await crypto.subtle.importKey("raw", keyBuffer, "AES-GCM", false, ["encrypt"])
    const ct = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: nonceBuffer,
        ...(additionalDataBuffer ? { additionalData: additionalDataBuffer } : {}),
      },
      cryptoKey,
      dataBuffer,
    )
    return new Uint8Array(ct)
  } finally {
    wipeArrayBuffer(keyBuffer)
    wipeArrayBuffer(nonceBuffer)
    wipeArrayBuffer(dataBuffer)
    wipeArrayBuffer(additionalDataBuffer)
  }
}

async function aesgcmDecrypt(
  key: BytesLike,
  nonce: BytesLike,
  data: BytesLike,
  additionalData?: BytesLike,
): Promise<Uint8Array> {
  let keyBuffer: ArrayBuffer | undefined
  let nonceBuffer: ArrayBuffer | undefined
  let dataBuffer: ArrayBuffer | undefined
  let additionalDataBuffer: ArrayBuffer | undefined
  try {
    keyBuffer = toArrayBuffer(key)
    nonceBuffer = toArrayBuffer(nonce)
    dataBuffer = toArrayBuffer(data)
    additionalDataBuffer = additionalData ? toArrayBuffer(additionalData) : undefined
    const cryptoKey = await crypto.subtle.importKey("raw", keyBuffer, "AES-GCM", false, ["decrypt"])
    const pt = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: nonceBuffer,
        ...(additionalDataBuffer ? { additionalData: additionalDataBuffer } : {}),
      },
      cryptoKey,
      dataBuffer,
    )
    return new Uint8Array(pt)
  } finally {
    wipeArrayBuffer(keyBuffer)
    wipeArrayBuffer(nonceBuffer)
    wipeArrayBuffer(dataBuffer)
    wipeArrayBuffer(additionalDataBuffer)
  }
}

async function hkdfSha256(ikm: BytesLike, salt: BytesLike, info: BytesLike, length: number): Promise<Uint8Array> {
  let ikmBuffer: ArrayBuffer | undefined
  let saltBuffer: ArrayBuffer | undefined
  let infoBuffer: ArrayBuffer | undefined
  try {
    ikmBuffer = toArrayBuffer(ikm)
    saltBuffer = toArrayBuffer(salt)
    infoBuffer = toArrayBuffer(info)
    const key = await crypto.subtle.importKey("raw", ikmBuffer, "HKDF", false, ["deriveBits"])
    const bits = await crypto.subtle.deriveBits(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: saltBuffer,
        info: infoBuffer,
      },
      key,
      length * 8,
    )
    return new Uint8Array(bits)
  } finally {
    wipeArrayBuffer(ikmBuffer)
    wipeArrayBuffer(saltBuffer)
    wipeArrayBuffer(infoBuffer)
  }
}

export async function derivePasskeyKek(prfOutput: BytesLike, prfSalt: BytesLike): Promise<Uint8Array> {
  const output = toUint8Array(prfOutput, "passkey PRF output")
  try {
    const salt = toUint8Array(prfSalt, "passkey PRF salt")
    try {
      if (output.length === 0) {
        throw new Error("passkey PRF output is empty")
      }
      assertLength(salt, PASSKEY_PRF_SALT_BYTES, "passkey PRF salt")
      return await hkdfSha256(output, salt, utf8(PASSKEY_HKDF_INFO), KEY_BYTES)
    } finally {
      salt.fill(0)
    }
  } finally {
    output.fill(0)
  }
}

export function newVmk(): Uint8Array {
  return randomBytes(KEY_BYTES)
}

export function newPasskeyPrfSalt(): Uint8Array {
  return randomBytes(PASSKEY_PRF_SALT_BYTES)
}

export function webAuthnPrfExtensionInput(prfSalt: BytesLike): WebAuthnPrfExtensionInput {
  const salt = toUint8Array(prfSalt, "passkey PRF salt")
  try {
    assertLength(salt, PASSKEY_PRF_SALT_BYTES, "passkey PRF salt")
    return { prf: { eval: { first: toArrayBuffer(salt) } } }
  } finally {
    salt.fill(0)
  }
}

export function parseWrapMeta(wrapMeta: string | WrapMeta): WrapMeta {
  const parsed = typeof wrapMeta === "string" ? JSON.parse(wrapMeta) : wrapMeta
  if (parsed?.v !== WRAP_META_VERSION || !Array.isArray(parsed.copies)) {
    throw new Error("invalid protected wrap_meta")
  }
  return parsed as WrapMeta
}

export async function buildPasskeyCopy(
  vmk: BytesLike,
  factor: PasskeyWrapFactor,
  options?: { forbiddenNonces?: BytesLike[] },
): Promise<PasskeyPrfCopy> {
  let vmkBytes: Uint8Array | undefined
  let kek: Uint8Array | undefined
  let prfSalt: Uint8Array | undefined
  try {
    vmkBytes = toUint8Array(vmk, "VMK")
    assertLength(vmkBytes, KEY_BYTES, "VMK")
    const forbidden = (options?.forbiddenNonces ?? []).map((n) => toUint8Array(n, "forbidden nonce"))
    let nonce = randomBytes(NONCE_BYTES)
    if (forbidden.some((old) => equalBytes(old, nonce))) {
      nonce = randomBytes(NONCE_BYTES)
    }
    if (forbidden.some((old) => equalBytes(old, nonce))) {
      throw new Error("fresh passkey copy nonce collided with forbidden nonce")
    }
    prfSalt = toUint8Array(factor.prfSalt, "passkey PRF salt")
    assertLength(prfSalt, PASSKEY_PRF_SALT_BYTES, "passkey PRF salt")
    kek = await derivePasskeyKek(factor.prfOutput, prfSalt)
    const wrapped = await aesgcmEncrypt(kek, nonce, vmkBytes)
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: bytesToBase64(prfSalt),
      nonce: bytesToBase64(nonce),
      wrapped: bytesToBase64(wrapped),
      ...(factor.credentialId ? { credential_id: factor.credentialId } : {}),
    }
  } finally {
    kek?.fill(0)
    prfSalt?.fill(0)
    vmkBytes?.fill(0)
  }
}

export async function buildWrapMeta(vmk: BytesLike, factors: PasskeyWrapFactor[]): Promise<string> {
  const vmkBytes = toUint8Array(vmk, "VMK")
  try {
    assertLength(vmkBytes, KEY_BYTES, "VMK")
    if (factors.length === 0) {
      throw new Error("at least one protected unlock factor is required")
    }
    if (factors.length > MAX_PASSKEY_COPIES) {
      throw new Error("too many protected unlock factors")
    }
    if (factors.length > 1) {
      const firstSalt = toUint8Array(factors[0].prfSalt, "passkey PRF salt")
      assertLength(firstSalt, PASSKEY_PRF_SALT_BYTES, "passkey PRF salt")
      const seenCreds: Uint8Array[] = []
      for (const factor of factors) {
        const salt = toUint8Array(factor.prfSalt, "passkey PRF salt")
        assertLength(salt, PASSKEY_PRF_SALT_BYTES, "passkey PRF salt")
        if (!equalBytes(salt, firstSalt)) {
          throw new Error("mismatched passkey PRF salt across copies")
        }
        if (factor.credentialId !== undefined) {
          const credBytes = base64ToBytes(factor.credentialId)
          if (credBytes.length === 0) throw new Error("invalid passkey credential_id")
          if (seenCreds.some((seen) => equalBytes(seen, credBytes))) {
            throw new Error("duplicate passkey credential_id across copies")
          }
          seenCreds.push(credBytes)
        }
      }
    }
    const copies: PasskeyPrfCopy[] = []
    const usedNonces: Uint8Array[] = []
    for (const factor of factors) {
      const copy = await buildPasskeyCopy(vmkBytes, factor, { forbiddenNonces: usedNonces })
      usedNonces.push(base64ToBytes(copy.nonce))
      copies.push(copy)
    }
    return JSON.stringify({ v: WRAP_META_VERSION, copies } satisfies WrapMeta)
  } finally {
    vmkBytes.fill(0)
  }
}

class CopyDecryptAuthError extends Error {
  constructor() {
    super("passkey copy authentication failed")
    this.name = "CopyDecryptAuthError"
  }
}

async function unwrapPasskeyCopy(copy: PasskeyPrfCopy, factor: PasskeyUnlockFactor): Promise<Uint8Array> {
  const prfSalt = base64ToBytes(copy.prf_salt)
  if (factor.prfSalt && bytesToBase64(factor.prfSalt) !== copy.prf_salt) {
    prfSalt.fill(0)
    throw new Error("passkey PRF salt does not match copy")
  }
  const nonce = base64ToBytes(copy.nonce)
  const wrapped = base64ToBytes(copy.wrapped)
  const kek = await derivePasskeyKek(factor.prfOutput, prfSalt)
  try {
    return await aesgcmDecrypt(kek, nonce, wrapped)
  } catch (error) {
    // Narrow OperationError classification strictly to subtle.decrypt() itself,
    // never HKDF derivation or base64 decoding.
    if (typeof error === "object" && error !== null && (error as { name?: unknown }).name === "OperationError") {
      throw new CopyDecryptAuthError()
    }
    throw error
  } finally {
    kek.fill(0)
    prfSalt.fill(0)
  }
}

function isReadablePasskeyCopy(copy: unknown): copy is PasskeyPrfCopy {
  if (typeof copy !== "object" || copy === null) return false
  const candidate = copy as {
    kind?: unknown
    prf_salt?: unknown
    nonce?: unknown
    wrapped?: unknown
    credential_id?: unknown
  }
  if (
    candidate.kind !== "passkey" ||
    typeof candidate.prf_salt !== "string" ||
    typeof candidate.nonce !== "string" ||
    typeof candidate.wrapped !== "string"
  ) {
    return false
  }
  try {
    if (
      base64ToBytes(candidate.prf_salt).length !== PASSKEY_PRF_SALT_BYTES ||
      base64ToBytes(candidate.nonce).length !== NONCE_BYTES ||
      base64ToBytes(candidate.wrapped).length !== KEY_BYTES + 16
    ) {
      return false
    }
    // Empty string or null credential_id is treated as absent/legacy on read/unlock.
    if (candidate.credential_id !== undefined && candidate.credential_id !== null && candidate.credential_id !== "") {
      if (typeof candidate.credential_id !== "string") return false
      if (base64ToBytes(candidate.credential_id).length === 0) return false
    }
    return true
  } catch {
    return false
  }
}

function isWellSizedPasskeyCopy(copy: unknown): copy is PasskeyPrfCopy {
  if (!isReadablePasskeyCopy(copy)) return false
  const candidate = copy as { credential_id?: unknown }
  if (candidate.credential_id !== undefined) {
    if (typeof candidate.credential_id !== "string" || candidate.credential_id.length === 0) return false
  }
  return true
}

function hasCorruptSiblingCopy(copies: unknown[], unlockedIndex: number): boolean {
  if (copies.length <= 1) return false
  const unlocked = copies[unlockedIndex]
  if (!isReadablePasskeyCopy(unlocked)) return true
  const unlockedSalt = base64ToBytes(unlocked.prf_salt)
  const seenNonces: Uint8Array[] = [base64ToBytes(unlocked.nonce)]
  const hasUnlockedCred = typeof unlocked.credential_id === "string" && unlocked.credential_id.length > 0
  const seenCredIds: Uint8Array[] = hasUnlockedCred ? [base64ToBytes(unlocked.credential_id as string)] : []
  for (let i = 0; i < copies.length; i++) {
    if (i === unlockedIndex) continue
    const other = copies[i]
    if (!isWellSizedPasskeyCopy(other)) return true
    const otherSalt = base64ToBytes(other.prf_salt)
    if (!equalBytes(otherSalt, unlockedSalt)) return true
    const otherNonce = base64ToBytes(other.nonce)
    if (seenNonces.some((seen) => equalBytes(seen, otherNonce))) return true
    seenNonces.push(otherNonce)
    if (other.credential_id !== undefined) {
      const otherCred = base64ToBytes(other.credential_id)
      if (seenCredIds.some((seen) => equalBytes(seen, otherCred))) return true
      seenCredIds.push(otherCred)
    } else {
      // A sibling without credential_id beside a second copy is incomplete/legacy.
      return true
    }
  }
  return !hasUnlockedCred
}

function credentialMatch(copy: PasskeyPrfCopy, factor: PasskeyUnlockFactor): boolean | undefined {
  if (typeof copy.credential_id !== "string" || copy.credential_id.length === 0 || (!factor.credentialId && factor.credentialIdBytes === undefined)) return undefined
  try {
    const stored = base64ToBytes(copy.credential_id)
    const returned =
      factor.credentialIdBytes !== undefined
        ? toUint8Array(factor.credentialIdBytes, "credentialId")
        : base64ToBytes(factor.credentialId as string)
    if (stored.length === 0 || returned.length === 0) return undefined
    return equalBytes(returned, stored)
  } catch {
    return undefined
  }
}

export async function unwrapVmkWithMatch(
  wrapMeta: string | WrapMeta,
  factor: PasskeyUnlockFactor,
): Promise<UnwrapVmkMatchResult> {
  const meta = parseWrapMeta(wrapMeta)

  // Key tried first, checks only name the error:
  // 1) Try copies whose credential_id byte-matches factor.credentialId first.
  // 2) Then try legacy copies without credential_id.
  // 3) Then try every remaining copy (so swapped credential_id labels or a
  //    corrupt sibling copy never block a key that cryptographically fits).
  const matchedIndices: number[] = []
  const legacyIndices: number[] = []
  const otherIndices: number[] = []
  for (const [index, copy] of meta.copies.entries()) {
    if (typeof copy !== "object" || copy === null || copy.kind !== "passkey") continue
    if (credentialMatch(copy, factor) === true) matchedIndices.push(index)
    else if (!copy.credential_id) legacyIndices.push(index)
    else otherIndices.push(index)
  }

  let sawValidCopyAuthError = false
  let matchedAuthErrorIndex: number | null = null
  let sawAnyStoredCredentialId = false
  for (const index of [...matchedIndices, ...legacyIndices, ...otherIndices]) {
    const copy = meta.copies[index]
    try {
      const vmk = await unwrapPasskeyCopy(copy, factor)
      try {
        assertLength(vmk, KEY_BYTES, "VMK")
        return {
          vmk,
          copyIndex: index,
          ...(typeof copy.credential_id === "string" && copy.credential_id.length > 0 ? { credentialId: copy.credential_id } : {}),
          otherCopyCorrupt: hasCorruptSiblingCopy(meta.copies, index),
        }
      } catch (error) {
        vmk.fill(0)
        throw error
      }
    } catch (error) {
      if (error instanceof CopyDecryptAuthError && isReadablePasskeyCopy(copy)) {
        sawValidCopyAuthError = true
        const match = credentialMatch(copy, factor)
        if (match !== undefined) sawAnyStoredCredentialId = true
        if (match === true && matchedAuthErrorIndex === null) matchedAuthErrorIndex = index
      }
      // Corrupt copy or wrong factor for this copy; try the remaining copies.
    }
  }

  if (sawValidCopyAuthError) {
    // Only reached after EVERY copy failed to unwrap. A matched copy wins over
    // unmatched siblings so PRF drift on copy[0] is never misclassified as
    // passkey_wrong_credential because of copy[1].
    const diagnostics: PasskeyErrorDiagnostics = {
      ...(factor.authFlags ? { auth_flags: factor.authFlags } : {}),
      factor_match: matchedAuthErrorIndex !== null ? "matched" : sawAnyStoredCredentialId ? "unmatched" : "unknown",
      ...(matchedAuthErrorIndex !== null ? { copy_index: matchedAuthErrorIndex } : {}),
    }
    const code = diagnostics.factor_match === "unmatched"
      ? "passkey_wrong_credential"
      : (factor.authFlags?.uv ?? factor.uv) === false ? "passkey_uv_missing" : "passkey_prf_mismatch"
    throw new RpcError(code, undefined, false, diagnostics)
  }
  throw new Error("no protected VMK copy could be unwrapped")
}

export async function unwrapVmk(wrapMeta: string | WrapMeta, factor: PasskeyUnlockFactor): Promise<Uint8Array> {
  return (await unwrapVmkWithMatch(wrapMeta, factor)).vmk
}

/**
 * Derive the domain-separated 32-byte WebAuthn `eval.first` probe salt inside
 * the sandbox, preventing salt-confusion attacks against the VMK PRF salt `S`.
 */
export function computePasskeyProbeSalt(probeSalt: BytesLike, vmkPrfSalt?: BytesLike): Uint8Array {
  const probeBytes = toUint8Array(probeSalt, "passkey probe salt")
  let vmkSaltBytes: Uint8Array | undefined
  try {
    assertLength(probeBytes, PASSKEY_PRF_SALT_BYTES, "passkey probe salt")
    const prefix = utf8(PASSKEY_PROBE_SALT_DOMAIN)
    const input = new Uint8Array(prefix.length + probeBytes.length)
    let evalProbe: Uint8Array
    try {
      input.set(prefix, 0)
      input.set(probeBytes, prefix.length)
      evalProbe = sha256(input)
    } finally {
      input.fill(0)
    }
    if (vmkPrfSalt !== undefined) {
      vmkSaltBytes = toUint8Array(vmkPrfSalt, "VMK PRF salt")
      assertLength(vmkSaltBytes, PASSKEY_PRF_SALT_BYTES, "VMK PRF salt")
      if (equalBytes(probeBytes, vmkSaltBytes) || equalBytes(evalProbe, vmkSaltBytes)) {
        evalProbe.fill(0)
        throw new Error("passkey probe salt collides with VMK PRF salt")
      }
    }
    return evalProbe
  } finally {
    probeBytes.fill(0)
    vmkSaltBytes?.fill(0)
  }
}

/**
 * Compute domain-separated 64-hex SHA-256 fingerprint of a Standard UV PRF probe:
 * SHA-256("avault:passkey-probe-fp:v1\0" || u32be(credId.length) || credId || evalProbe || prfProbeOut).
 */
export function computePasskeyProbeFingerprint(
  credentialId: string | BytesLike,
  evalProbe: BytesLike,
  prfProbeOut: BytesLike,
): string {
  const credBytes = typeof credentialId === "string" ? base64ToBytes(credentialId) : toUint8Array(credentialId, "credentialId")
  const evalBytes = toUint8Array(evalProbe, "evalProbe")
  const prfBytes = toUint8Array(prfProbeOut, "prfProbeOut")
  const prefix = utf8(PASSKEY_PROBE_FP_DOMAIN)
  let input: Uint8Array | undefined
  try {
    if (credBytes.length === 0 || credBytes.length > 0xffffffff) {
      throw new Error("credentialId must be non-empty")
    }
    assertLength(evalBytes, PASSKEY_PRF_SALT_BYTES, "evalProbe")
    if (prfBytes.length === 0) {
      throw new Error("prfProbeOut must be non-empty")
    }
    input = new Uint8Array(prefix.length + 4 + credBytes.length + evalBytes.length + prfBytes.length)
    let offset = 0
    input.set(prefix, offset)
    offset += prefix.length
    new DataView(input.buffer, input.byteOffset + offset, 4).setUint32(0, credBytes.length, false)
    offset += 4
    input.set(credBytes, offset)
    offset += credBytes.length
    input.set(evalBytes, offset)
    offset += evalBytes.length
    input.set(prfBytes, offset)
    return bytesToHex(sha256(input))
  } finally {
    input?.fill(0)
    prfBytes.fill(0)
    evalBytes.fill(0)
  }
}

/**
 * Constant-time verification of a Standard UV PRF probe fingerprint.
 * Always wipes `prfProbeOut` in `finally`.
 */
export function verifyPasskeyProbeFingerprint(
  expectedFp: string,
  credentialId: string | BytesLike,
  evalProbe: BytesLike,
  prfProbeOut: Uint8Array,
): boolean {
  try {
    if (typeof expectedFp !== "string" || !/^[0-9a-f]{64}$/.test(expectedFp)) {
      return false
    }
    const actualFp = computePasskeyProbeFingerprint(credentialId, evalProbe, prfProbeOut)
    return equalBytes(hexToBytes(actualFp), hexToBytes(expectedFp))
  } finally {
    if (prfProbeOut instanceof Uint8Array) {
      prfProbeOut.fill(0)
    }
  }
}

export function passkeyPrfSalts(wrapMeta: string | WrapMeta): Uint8Array[] {
  return passkeyPrfSaltEntries(wrapMeta).map((entry) => entry.prfSalt)
}

export function indexedPasskeyPrfSaltEntries(
  wrapMeta: string | WrapMeta,
): Array<{ copyIndex: number; entry: PasskeyPrfSalt }> {
  const entries: Array<{ copyIndex: number; entry: PasskeyPrfSalt }> = []
  const copies = parseWrapMeta(wrapMeta).copies
  for (let copyIndex = 0; copyIndex < copies.length; copyIndex++) {
    const copy = copies[copyIndex]
    if (!isReadablePasskeyCopy(copy)) continue
    entries.push({
      copyIndex,
      entry: {
        prfSalt: base64ToBytes(copy.prf_salt),
        ...(typeof copy.credential_id === "string" && copy.credential_id.length > 0
          ? { credentialId: copy.credential_id }
          : {}),
      },
    })
  }
  return entries
}

export function passkeyPrfSaltEntries(wrapMeta: string | WrapMeta): PasskeyPrfSalt[] {
  return indexedPasskeyPrfSaltEntries(wrapMeta).map((item) => item.entry)
}

/**
 * Canonical SHA-256 hex digest of the base wrap_meta (excluding record fields),
 * matching Avibe's `vault_policy.identity_hash(vault_setup.base_wrap_meta(...))`.
 */
export function wrapMetaRootSha256(wrapMeta: string | WrapMeta): string {
  const root = { ...parseWrapMeta(wrapMeta) } as Record<string, unknown>
  for (const field of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete root[field]
  return bytesToHex(sha256(utf8(stableJson(root))))
}

async function deriveRootUnlockProofBytes(vmk: BytesLike, rootSha256: string): Promise<Uint8Array> {
  if (typeof rootSha256 !== "string" || !/^[0-9a-f]{64}$/.test(rootSha256)) {
    throw new Error("rootSha256 must be 64 lowercase hex characters")
  }
  const vmkBytes = toUint8Array(vmk, "VMK")
  let ikmBuffer: ArrayBuffer | undefined
  try {
    assertLength(vmkBytes, KEY_BYTES, "VMK")
    ikmBuffer = toArrayBuffer(vmkBytes)
    const material = await crypto.subtle.importKey("raw", ikmBuffer, "HKDF", false, ["deriveKey"])
    const hmacKey = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: utf8(ROOT_UNLOCK_PROOF_KEY_INFO),
      },
      material,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      false,
      ["sign"],
    )
    const mac = await crypto.subtle.sign("HMAC", hmacKey, toArrayBuffer(utf8(ROOT_UNLOCK_PROOF_DOMAIN + rootSha256)))
    return new Uint8Array(mac)
  } finally {
    vmkBytes.fill(0)
    wipeArrayBuffer(ikmBuffer)
  }
}

/**
 * Derive a root-bound unlock proof after real AES-GCM unwrap of `vmk` from the
 * active `wrapMeta`. Wipes intermediate proof bytes in `finally`.
 */
export async function computeRootUnlockProof(
  vmk: BytesLike,
  wrapMeta: string | WrapMeta,
): Promise<{ rootSha256: string; rootUnlockProof: string }> {
  const rootSha256 = wrapMetaRootSha256(wrapMeta)
  let proofBytes: Uint8Array | undefined
  try {
    proofBytes = await deriveRootUnlockProofBytes(vmk, rootSha256)
    return { rootSha256, rootUnlockProof: bytesToHex(proofBytes) }
  } finally {
    proofBytes?.fill(0)
  }
}

/**
 * Derive the SHA-256 commitment `hex(SHA-256(proofBytes))` during revoke without
 * ever emitting `proofBytes`. Wipes `proofBytes` immediately in `finally`.
 */
export async function computeRollbackClearCommitment(
  vmk: BytesLike,
  wrapMeta: string | WrapMeta,
): Promise<{ rootSha256: string; rollbackClearCommitment: string }> {
  const rootSha256 = wrapMetaRootSha256(wrapMeta)
  let proofBytes: Uint8Array | undefined
  try {
    proofBytes = await deriveRootUnlockProofBytes(vmk, rootSha256)
    return { rootSha256, rollbackClearCommitment: bytesToHex(sha256(proofBytes)) }
  } finally {
    proofBytes?.fill(0)
  }
}

export function withWrapMetaMetadata(
  wrapMeta: string,
  metadata: { rpId: string; vaultUserHandle: string },
): string {
  const meta = parseWrapMeta(wrapMeta)
  return JSON.stringify({
    ...meta,
    rp_id: metadata.rpId,
    vault_user_handle: metadata.vaultUserHandle,
  } satisfies WrapMeta)
}

export function baseVmkWrapMeta(wrapMeta: string): string {
  const parsed = parseWrapMeta(wrapMeta)
  delete parsed.dek_nonce
  delete parsed.wrapped_dek
  delete parsed.record_meta
  return JSON.stringify(parsed)
}

function protectedRecordMetadata(context: ProtectedRecordContext): ProtectedRecordMetadata | undefined {
  if (context.kind === "hd-seed") {
    if (context.publicKey !== undefined || context.curve !== undefined || !context.hd) throw new Error("invalid protected HD context")
    return parseHdRecordMetadata(context.hd)
  }
  if (context.hd !== undefined) throw new Error("protected HD table requires HD metadata")
  if (!context.kind) {
    if (context.curve !== undefined) throw new Error("protected record curve requires keypair metadata")
    return undefined
  }
  const curve = parseSigningCurve(context.curve)
  if (context.kind === "static") {
    if (context.curve !== undefined) throw new Error("static protected records cannot carry a curve")
    return { kind: "static" }
  }
  if (context.kind === "keypair") {
    if (typeof context.publicKey !== "string" || context.publicKey.length === 0) {
      throw new Error("keypair protected record requires a public key")
    }
    if (curve === "ed25519") normalizeEd25519PublicKey(context.publicKey)
    return {
      kind: "keypair", public_key: context.publicKey.toLowerCase(),
      ...(curve === "ed25519" ? { curve } : {}),
    }
  }
  throw new Error("unsupported protected record kind")
}

function normalizeRecordMetadata(value: unknown): ProtectedRecordMetadata | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "object" || value === null) {
    throw new Error("protected record metadata is invalid")
  }
  const record = value as Record<string, unknown>
  if (record.kind === "hd-seed") return parseHdRecordMetadata(record)
  if (record.curve !== undefined && record.curve !== "ed25519") {
    throw new Error("protected record metadata curve is invalid")
  }
  if (record.kind === "static") {
    if (record.curve !== undefined) throw new Error("static protected records cannot carry a curve")
    return { kind: "static" }
  }
  if (record.kind === "keypair") {
    return protectedRecordMetadata({ kind: "keypair", name: "metadata", publicKey: record.public_key as string, curve: record.curve })
  }
  throw new Error("protected record metadata kind is invalid")
}

export function protectedRecordContextFromMetadata(
  name: string,
  metadata: ProtectedRecordMetadata | undefined,
): ProtectedRecordContext {
  if (metadata?.kind === "hd-seed") return { name, kind: "hd-seed", hd: parseHdRecordMetadata(metadata) }
  return {
    name,
    ...(metadata ? { kind: metadata.kind } : {}),
    ...(metadata?.public_key ? { publicKey: metadata.public_key } : {}),
    ...(metadata?.curve ? { curve: metadata.curve } : {}),
  }
}

function protectedRecordAad(context: ProtectedRecordContext): Uint8Array {
  return utf8(
    stableJson({
      domain: "avault:protected-record:aad:v2",
      name: context.kind === "keypair" || context.kind === "hd-seed" ? validateSecretName(context.name) : validateRecordName(context.name),
      scheme: context.scheme ?? WRAP_SCHEME,
      version: context.version ?? WRAP_META_VERSION,
      record: protectedRecordMetadata(context) ?? null,
    }),
  )
}

export function protectedRecordAadHex(context: ProtectedRecordContext): string {
  return bytesToHex(protectedRecordAad(context))
}

export async function sealProtected(
  value: BytesLike,
  vmk: BytesLike,
  context: ProtectedRecordContext,
): Promise<ProtectedSealed> {
  const vmkBytes = toUint8Array(vmk, "VMK")
  const dek = randomBytes(KEY_BYTES)
  let valueBytes: Uint8Array | undefined
  try {
    assertLength(vmkBytes, KEY_BYTES, "VMK")
    valueBytes = toUint8Array(value, "value")
    const aad = protectedRecordAad(context)
    const valueNonce = randomBytes(NONCE_BYTES)
    const ciphertext = await aesgcmEncrypt(dek, valueNonce, valueBytes, aad)
    const dekNonce = randomBytes(NONCE_BYTES)
    const wrappedDek = await aesgcmEncrypt(vmkBytes, dekNonce, dek, aad)
    return {
      ciphertext: bytesToBase64(ciphertext),
      nonce: bytesToBase64(valueNonce),
      dek_nonce: bytesToBase64(dekNonce),
      wrapped_dek: bytesToBase64(wrappedDek),
    }
  } finally {
    dek.fill(0)
    vmkBytes.fill(0)
    valueBytes?.fill(0)
  }
}

export async function unwrapProtectedDek(
  sealed: ProtectedSealed,
  vmk: BytesLike,
  context: ProtectedRecordContext,
): Promise<Uint8Array> {
  const vmkBytes = toUint8Array(vmk, "VMK")
  try {
    assertLength(vmkBytes, KEY_BYTES, "VMK")
    const dek = await aesgcmDecrypt(
      vmkBytes,
      base64ToBytes(sealed.dek_nonce),
      base64ToBytes(sealed.wrapped_dek),
      protectedRecordAad(context),
    )
    try {
      assertLength(dek, KEY_BYTES, "DEK")
      return dek
    } catch (error) {
      dek.fill(0)
      throw error
    }
  } finally {
    vmkBytes.fill(0)
  }
}

/**
 * Re-wrap a Protected record's 32-byte DEK from `oldVmk` to `newVmk` with a
 * fresh 12-byte random `dek_nonce`, without ever decrypting record plaintext.
 */
export async function rewrapProtectedDek(
  sealed: WrappedProtectedDek,
  oldVmk: BytesLike,
  newVmk: BytesLike,
  context: ProtectedRecordContext,
): Promise<WrappedProtectedDek> {
  let oldVmkBytes: Uint8Array | undefined
  let newVmkBytes: Uint8Array | undefined
  let dek: Uint8Array | undefined
  try {
    oldVmkBytes = toUint8Array(oldVmk, "old VMK")
    newVmkBytes = toUint8Array(newVmk, "new VMK")
    assertLength(oldVmkBytes, KEY_BYTES, "old VMK")
    assertLength(newVmkBytes, KEY_BYTES, "new VMK")
    const oldDekNonce = base64ToBytes(sealed.dek_nonce)
    assertLength(oldDekNonce, NONCE_BYTES, "DEK nonce")
    const oldWrappedDek = base64ToBytes(sealed.wrapped_dek)
    assertLength(oldWrappedDek, KEY_BYTES + 16, "wrapped DEK")
    const aad = protectedRecordAad(context)
    dek = await aesgcmDecrypt(oldVmkBytes, oldDekNonce, oldWrappedDek, aad)
    assertLength(dek, KEY_BYTES, "DEK")
    let newDekNonce = randomBytes(NONCE_BYTES)
    if (equalBytes(newDekNonce, oldDekNonce)) {
      newDekNonce = randomBytes(NONCE_BYTES)
    }
    if (equalBytes(newDekNonce, oldDekNonce)) {
      throw new Error("fresh DEK nonce collided with previous nonce")
    }
    const newWrappedDek = await aesgcmEncrypt(newVmkBytes, newDekNonce, dek, aad)
    return {
      dek_nonce: bytesToBase64(newDekNonce),
      wrapped_dek: bytesToBase64(newWrappedDek),
    }
  } finally {
    dek?.fill(0)
    oldVmkBytes?.fill(0)
    newVmkBytes?.fill(0)
  }
}

export async function openProtected(
  sealed: ProtectedSealed,
  vmk: BytesLike,
  context: ProtectedRecordContext,
): Promise<Uint8Array> {
  const dek = await unwrapProtectedDek(sealed, vmk, context)
  try {
    return await aesgcmDecrypt(
      dek,
      base64ToBytes(sealed.nonce),
      base64ToBytes(sealed.ciphertext),
      protectedRecordAad(context),
    )
  } finally {
    dek.fill(0)
  }
}

export function packProtectedRecord(
  sealed: ProtectedSealed,
  vmkWrapMeta: string,
  context?: ProtectedRecordContext,
): ProtectedRecordEnvelope {
  const meta = parseWrapMeta(vmkWrapMeta)
  if ("dek_nonce" in meta || "wrapped_dek" in meta) {
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK")
  }
  if ("scheme" in meta && meta.scheme !== WRAP_SCHEME) {
    throw new Error("protected wrap_meta has unsupported scheme")
  }
  const recordMeta = context ? protectedRecordMetadata(context) : undefined
  return {
    ciphertext: sealed.ciphertext,
    nonce: sealed.nonce,
    wrap_meta: JSON.stringify({
      ...meta,
      scheme: WRAP_SCHEME,
      ...(recordMeta ? { record_meta: recordMeta } : {}),
      dek_nonce: sealed.dek_nonce,
      wrapped_dek: sealed.wrapped_dek,
    }),
  }
}

export function unpackProtectedRecord(envelope: ProtectedRecordEnvelope): {
  sealed: ProtectedSealed
  vmkWrapMeta: string
  recordMetadata?: ProtectedRecordMetadata
} {
  const boundedHd = hasHdRecordMetadata(envelope.wrap_meta)
  const parsed = parseWrapMeta(boundedHd ? parseHdWrapJson(envelope.wrap_meta) as WrapMeta : envelope.wrap_meta)
  if (parsed.record_meta?.kind === "hd-seed") {
    const bounded = boundedHd ? parsed : parseHdWrapJson(envelope.wrap_meta)
    validateHdEnvelopeFields(envelope, bounded)
  }
  const { dek_nonce, wrapped_dek, record_meta, ...vmkMeta } = parsed
  if (typeof dek_nonce !== "string" || typeof wrapped_dek !== "string") {
    throw new Error("protected record wrap_meta is missing the wrapped DEK")
  }
  const recordMetadata = normalizeRecordMetadata(record_meta)
  return {
    sealed: { ciphertext: envelope.ciphertext, nonce: envelope.nonce, dek_nonce, wrapped_dek },
    vmkWrapMeta: JSON.stringify(vmkMeta),
    ...(recordMetadata ? { recordMetadata } : {}),
  }
}

function rootMetadataAad(wrapMeta: string | WrapMeta): Uint8Array {
  const base = { ...parseWrapMeta(wrapMeta) } as Record<string, unknown>
  delete base.root_meta
  delete base.dek_nonce
  delete base.wrapped_dek
  delete base.record_meta
  delete base.scheme
  return utf8(stableJson({ domain: ROOT_META_AAD, vault: base }))
}

export async function protectRootMetadata(
  vmk: BytesLike,
  metadata: VaultRootMetadata,
  wrapMeta: string | WrapMeta,
  options?: { forbiddenNonces?: BytesLike[] },
): Promise<RootMetaBox> {
  const forbidden = (options?.forbiddenNonces ?? []).map((n) => toUint8Array(n, "forbidden root_meta nonce"))
  let nonce = randomBytes(NONCE_BYTES)
  for (let attempt = 0; attempt < 8 && forbidden.some((old) => equalBytes(old, nonce)); attempt++) {
    nonce = randomBytes(NONCE_BYTES)
  }
  if (forbidden.some((old) => equalBytes(old, nonce))) {
    throw new Error("fresh root_meta nonce collided with forbidden nonce")
  }
  const plaintext = utf8(JSON.stringify(metadata))
  try {
    const ciphertext = await aesgcmEncrypt(vmk, nonce, plaintext, rootMetadataAad(wrapMeta))
    return { v: 1, nonce: bytesToBase64(nonce), ciphertext: bytesToBase64(ciphertext) }
  } finally {
    plaintext.fill(0)
  }
}

export async function openRootMetadata(wrapMeta: string | WrapMeta, vmk: BytesLike): Promise<VaultRootMetadata | null> {
  const box = parseWrapMeta(wrapMeta).root_meta
  if (!box) return null
  if (box.v !== 1 || typeof box.nonce !== "string" || typeof box.ciphertext !== "string") {
    throw new Error("invalid protected root metadata")
  }
  const plaintext = await aesgcmDecrypt(vmk, base64ToBytes(box.nonce), base64ToBytes(box.ciphertext), rootMetadataAad(wrapMeta))
  try {
    const parsed = JSON.parse(textDecoder.decode(plaintext)) as VaultRootMetadata
    if (typeof parsed !== "object" || parsed === null) throw new Error("invalid protected root metadata")
    return parsed
  } finally {
    plaintext.fill(0)
  }
}

export function withRootMetadata(wrapMeta: string, rootMeta: RootMetaBox): string {
  const meta = parseWrapMeta(wrapMeta)
  return JSON.stringify({ ...meta, root_meta: rootMeta } satisfies WrapMeta)
}

function hpkeSuite(): CipherSuite {
  return new CipherSuite({
    kem: new DhkemX25519HkdfSha256(),
    kdf: new HkdfSha256(),
    aead: new Aes256Gcm(),
  })
}

function publicKeyBytes(publicKey: AvaultPublicKey | string): Uint8Array {
  return base64ToBytes(typeof publicKey === "string" ? publicKey : publicKey.public_key)
}

async function publicKeyFingerprint(publicKeyRaw: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", toArrayBuffer(publicKeyRaw))
  return bytesToHex(new Uint8Array(digest))
}

export async function avaultPublicKeyFingerprint(publicKey: AvaultPublicKey | string): Promise<string> {
  return publicKeyFingerprint(publicKeyBytes(publicKey))
}

function requirePinnedPublicKey(publicKey: AvaultPublicKey): AvaultPublicKey & { fingerprint: string } {
  if (!publicKey.fingerprint) {
    throw new Error("protected DEK release requires a pinned avault public key fingerprint")
  }
  return publicKey as AvaultPublicKey & { fingerprint: string }
}

async function requireValidPinnedPublicKey(publicKey: AvaultPublicKey): Promise<AvaultPublicKey & { fingerprint: string }> {
  const pinned = requirePinnedPublicKey(publicKey)
  const rawPublicKey = publicKeyBytes(pinned)
  assertLength(rawPublicKey, KEY_BYTES, "avault public key")
  const actual = await publicKeyFingerprint(rawPublicKey)
  if (actual !== pinned.fingerprint.toLowerCase()) {
    throw new Error("avault public key fingerprint mismatch")
  }
  return pinned
}

export async function sealBlindBox(
  plaintext: BytesLike | string,
  publicKey: AvaultPublicKey | string,
  context: BlindBoxContext,
): Promise<BlindBox> {
  const suite = hpkeSuite()
  const publicKeyRaw = publicKeyBytes(publicKey)
  assertLength(publicKeyRaw, KEY_BYTES, "avault public key")
  if (typeof publicKey !== "string" && publicKey.fingerprint) {
    const actual = await avaultPublicKeyFingerprint(publicKey)
    if (actual !== publicKey.fingerprint.toLowerCase()) {
      throw new Error("avault public key fingerprint mismatch")
    }
  }

  const recipientPublicKey = await suite.kem.deserializePublicKey(publicKeyRaw)
  const pt = typeof plaintext === "string" ? utf8(plaintext) : toUint8Array(plaintext, "plaintext")
  try {
    const sealed = await suite.seal(
      { recipientPublicKey, info: utf8(BLIND_BOX_HPKE_INFO) },
      pt,
      blindBoxAad(context),
    )
    return {
      scheme: BLIND_BOX_SCHEME,
      enc: bytesToBase64(new Uint8Array(sealed.enc)),
      ct: bytesToBase64(new Uint8Array(sealed.ct)),
    }
  } finally {
    pt.fill(0)
  }
}

export type StandardUpgradeKeypair = {
  publicKeyB64: string
  publicKeySha256: string
  openRaw: (box: BlindBox, requestId: string, recordName: string) => Promise<Uint8Array>
  openKeypairRaw: (
    box: BlindBox,
    requestId: string,
    secretName: string,
    curve: SigningCurve,
    expectedPublicKeyHex: string,
  ) => Promise<Uint8Array>
  openHdSeedRaw: (
    box: BlindBox,
    requestId: string,
    secretName: string,
    expectedAccount0: { evm: string; bitcoin: string; solana: string },
  ) => Promise<Uint8Array>
  destroy: () => void
}

/**
 * Generate a one-time ephemeral X25519 keypair inside the sandbox for
 * Standard-to-Protected conversion (`avault rebox`). The private key never
 * leaves this closure; callers must call `destroy()` immediately after use
 * (best-effort buffer wipe; JS/WebCrypto engines do not guarantee hardware
 * memory erasure).
 */
export async function generateStandardUpgradeKeypair(): Promise<StandardUpgradeKeypair> {
  const suite = hpkeSuite()
  const keyPair = await suite.kem.generateKeyPair()
  let privateKey: CryptoKey | null = keyPair.privateKey
  const publicKeyRaw = new Uint8Array(await suite.kem.serializePublicKey(keyPair.publicKey))
  assertLength(publicKeyRaw, KEY_BYTES, "standard upgrade public key")
  const publicKeyB64 = bytesToBase64(publicKeyRaw)
  const publicKeySha256 = bytesToHex(new Uint8Array(await crypto.subtle.digest("SHA-256", toArrayBuffer(publicKeyRaw))))

  const openWithContext = async (box: BlindBox, context: BlindBoxContext): Promise<Uint8Array> => {
    if (!privateKey) {
      throw new Error("standard upgrade keypair has been destroyed")
    }
    if (box.scheme !== BLIND_BOX_SCHEME) {
      throw new Error("unsupported blind-box scheme")
    }
    const enc = base64ToBytes(box.enc)
    const ct = base64ToBytes(box.ct)
    const plainBuf = await suite.open(
      {
        recipientKey: privateKey,
        enc: toArrayBuffer(enc),
        info: utf8(BLIND_BOX_HPKE_INFO),
      },
      toArrayBuffer(ct),
      toArrayBuffer(blindBoxAad(context)),
    )
    return new Uint8Array(plainBuf)
  }

  return {
    publicKeyB64,
    publicKeySha256,
    async openRaw(box: BlindBox, requestId: string, recordName: string): Promise<Uint8Array> {
      const context = await standardRevealBlindBoxContext(requestId, recordName, publicKeyRaw)
      return openWithContext(box, context)
    },
    async openKeypairRaw(
      box: BlindBox,
      requestId: string,
      secretName: string,
      curve: SigningCurve,
      expectedPublicKeyHex: string,
    ): Promise<Uint8Array> {
      const context = await standardUpgradeKeypairBlindBoxContext(
        requestId,
        secretName,
        curve,
        expectedPublicKeyHex,
        publicKeyRaw,
      )
      return openWithContext(box, context)
    },
    async openHdSeedRaw(
      box: BlindBox,
      requestId: string,
      secretName: string,
      expectedAccount0: { evm: string; bitcoin: string; solana: string },
    ): Promise<Uint8Array> {
      const context = await standardUpgradeHdSeedBlindBoxContext(
        requestId,
        secretName,
        expectedAccount0,
        publicKeyRaw,
      )
      return openWithContext(box, context)
    },
    destroy(): void {
      const rawPrivate = (privateKey as { key?: unknown } | null)?.key
      if (rawPrivate instanceof Uint8Array) {
        rawPrivate.fill(0)
      }
      privateKey = null
      publicKeyRaw.fill(0)
    },
  }
}

function validateSecretName(name: string): string {
  if (typeof name !== "string" || !SECRET_NAME_PATTERN.test(name)) {
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$")
  }
  return name
}

function validateRecordName(name: string): string {
  if (typeof name !== "string" || !RECORD_NAME_PATTERN.test(name)) {
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$")
  }
  return name
}

function validateNonEmpty(value: string, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} is required`)
  }
  return value
}

function normalizeDigest(digest: BytesLike | string): Uint8Array {
  const bytes = typeof digest === "string" ? bytesFromHex(digest) : toUint8Array(digest, "digest")
  assertLength(bytes, KEY_BYTES, "digest")
  return bytes
}

function normalizePrivateKey(privateKey: BytesLike | string): Uint8Array {
  const bytes = typeof privateKey === "string" ? bytesFromHex(privateKey) : toUint8Array(privateKey, "private key")
  try {
    assertLength(bytes, KEY_BYTES, "private key")
    if (!secp256k1.utils.isValidSecretKey(bytes)) {
      throw new Error("invalid secp256k1 private key")
    }
    return bytes
  } catch (error) {
    bytes.fill(0)
    throw error
  }
}

function normalizeHexOrBytes(value: HexOrBytes, field: string): Uint8Array {
  return typeof value === "string" ? bytesFromHex(value) : toUint8Array(value, field)
}

function normalizeOperationHash(value: HexOrBytes): Uint8Array {
  const bytes = normalizeHexOrBytes(value, "operation hash")
  assertLength(bytes, KEY_BYTES, "operation hash")
  return bytes
}

function normalizeU64(value: number | bigint, field: string): bigint {
  if (typeof value === "number" && (!Number.isSafeInteger(value) || value < 0)) {
    throw new Error(`${field} out of bounds`)
  }
  const normalized = typeof value === "bigint" ? value : BigInt(value)
  if (normalized < 0n || normalized > 0xffff_ffff_ffff_ffffn) {
    throw new Error(`${field} out of bounds`)
  }
  return normalized
}

function u64Be(value: number | bigint, field: string): Uint8Array {
  const normalized = normalizeU64(value, field)
  const out = new Uint8Array(8)
  new DataView(out.buffer).setBigUint64(0, normalized, false)
  return out
}

function approvalExpiryBytes(value: number | bigint): Uint8Array {
  return u64Be(value, "approval expiry")
}

function normalizeApproval(approval: BlindBoxApproval): {
  approvalNonce: Uint8Array
  approvalExpiresAtUnix: bigint
} {
  const approvalNonce = toUint8Array(approval.nonce, "approval nonce")
  if (approvalNonce.length < 16 || approvalNonce.length > 128) {
    throw new Error("approval nonce must be 16..128 bytes")
  }
  return { approvalNonce, approvalExpiresAtUnix: normalizeU64(approval.expiresAtUnix, "approval expiry") }
}

function pushLengthPrefixed(out: number[], value: BytesLike): void {
  const bytes = toUint8Array(value)
  if (bytes.length > 0xffff_ffff) {
    throw new Error("blind-box AAD field is too large")
  }
  out.push((bytes.length >>> 24) & 0xff, (bytes.length >>> 16) & 0xff, (bytes.length >>> 8) & 0xff, bytes.length & 0xff)
  out.push(...bytes)
}

function normalizeBlindBoxContext(context: BlindBoxContext): BlindBoxContext {
  switch (context.purpose) {
    case "seal":
      return standardCreateBlindBoxContext(context.name)
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: validateRecordName(context.name),
        requestId: validateNonEmpty(context.requestId, "request id"),
        operationHash: normalizeOperationHash(context.operationHash),
      }
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: validateSecretName(context.name),
        requestId: validateNonEmpty(context.requestId, "request id"),
        curve: parseSigningCurve(context.curve),
        operationHash: normalizeOperationHash(context.operationHash),
      }
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: validateSecretName(context.name),
        requestId: validateNonEmpty(context.requestId, "request id"),
        operationHash: normalizeOperationHash(context.operationHash),
      }
    case "agent-deliver": {
      const approval = normalizeApproval({
        nonce: context.approvalNonce,
        expiresAtUnix: context.approvalExpiresAtUnix,
      })
      return {
        purpose: "agent-deliver",
        name: validateRecordName(context.name),
        grantId: validateNonEmpty(context.grantId, "grant id"),
        ttlSecs: normalizeU64(context.ttlSecs, "ttl seconds"),
        approvalNonce: approval.approvalNonce,
        approvalExpiresAtUnix: approval.approvalExpiresAtUnix,
        operationHash: normalizeOperationHash(context.operationHash),
      }
    }
    case "agent-sign": {
      assertDigestScheme(context.signScheme)
      const approval = normalizeApproval({
        nonce: context.approvalNonce,
        expiresAtUnix: context.approvalExpiresAtUnix,
      })
      return {
        purpose: "agent-sign",
        name: validateSecretName(context.name),
        grantId: validateNonEmpty(context.grantId, "grant id"),
        signScheme: context.signScheme,
        digest: normalizeDigest(context.digest),
        ttlSecs: normalizeU64(context.ttlSecs, "ttl seconds"),
        approvalNonce: approval.approvalNonce,
        approvalExpiresAtUnix: approval.approvalExpiresAtUnix,
        operationHash: normalizeOperationHash(context.operationHash),
      }
    }
    default:
      throw new Error("unsupported blind-box context purpose")
  }
}

export function standardCreateBlindBoxContext(name: string): StandardCreateBlindBoxContext {
  return { purpose: "seal", name: validateRecordName(name) }
}

async function normalizeAndCheckOperationHash(
  expectedFields: BlindBoxOperationHashField[],
  suppliedHash: HexOrBytes,
): Promise<Uint8Array> {
  const supplied = normalizeOperationHash(suppliedHash)
  const computed = await blindBoxOperationHash(expectedFields)
  if (bytesToHex(supplied) !== bytesToHex(computed)) {
    throw new Error("operation hash does not match release operation fields")
  }
  return supplied
}

async function assertAgentDeliverReleaseHash(context: ProtectedDekDeliveryBlindBoxContext): Promise<void> {
  const supplied = normalizeOperationHash(context.operationHash)
  const computed = await blindBoxAgentDeliverOperationHash(context.name, context.ttlSecs)
  if (bytesToHex(supplied) !== bytesToHex(computed)) {
    throw new Error("operation hash does not match release operation fields")
  }
}

export async function protectedDekReleaseBlindBoxContext(
  name: string,
  operation: ProtectedDekReleaseOperation,
): Promise<ProtectedDekReleaseBlindBoxContext> {
  // Signing keys are keypair records, which have no fields; delivery releases any static record.
  const normalizedName = operation.kind === "agent-sign" ? validateSecretName(name) : validateRecordName(name)
  const approval = normalizeApproval(operation.approval)

  switch (operation.kind) {
    case "agent-deliver": {
      const ttlSecs = normalizeU64(operation.ttlSecs, "ttl seconds")
      return {
        purpose: "agent-deliver",
        name: normalizedName,
        grantId: validateNonEmpty(operation.grantId, "grant id"),
        ttlSecs,
        approvalNonce: approval.approvalNonce,
        approvalExpiresAtUnix: approval.approvalExpiresAtUnix,
        operationHash: await normalizeAndCheckOperationHash(
          ["agent-deliver", normalizedName, u64Be(ttlSecs, "ttl seconds")],
          operation.operationHash,
        ),
      }
    }
    case "agent-sign": {
      assertDigestScheme(operation.signatureScheme)
      const digest = normalizeDigest(operation.digest)
      const ttlSecs = normalizeU64(operation.ttlSecs, "ttl seconds")
      return {
        purpose: "agent-sign",
        name: normalizedName,
        grantId: validateNonEmpty(operation.grantId, "grant id"),
        signScheme: operation.signatureScheme,
        digest,
        ttlSecs,
        approvalNonce: approval.approvalNonce,
        approvalExpiresAtUnix: approval.approvalExpiresAtUnix,
        operationHash: await normalizeAndCheckOperationHash(
          ["agent-sign", operation.signatureScheme, digest, u64Be(ttlSecs, "ttl seconds")],
          operation.operationHash,
        ),
      }
    }
    default:
      throw new Error("unsupported blind-box release operation")
  }
}

export async function blindBoxOperationHash(fields: BlindBoxOperationHashField[]): Promise<Uint8Array> {
  const encoded: number[] = []
  for (const field of fields) {
    pushLengthPrefixed(encoded, typeof field === "string" ? utf8(field) : toUint8Array(field))
  }
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(encoded)))
}

export async function blindBoxAgentDeliverOperationHash(name: string, ttlSecs: number | bigint): Promise<Uint8Array> {
  return blindBoxOperationHash(["agent-deliver", validateRecordName(name), u64Be(ttlSecs, "ttl seconds")])
}

export async function blindBoxAgentSignOperationHash(
  signScheme: SignatureScheme,
  digest: HexOrBytes,
  ttlSecs: number | bigint,
): Promise<Uint8Array> {
  assertDigestScheme(signScheme)
  return blindBoxOperationHash(["agent-sign", signScheme, normalizeDigest(digest), u64Be(ttlSecs, "ttl seconds")])
}

export async function blindBoxStandardRevealOperationHash(
  requestId: string,
  name: string,
  recipientPublicKey: BytesLike | string,
): Promise<Uint8Array> {
  const pubkeyBytes =
    typeof recipientPublicKey === "string"
      ? base64ToBytes(recipientPublicKey)
      : toUint8Array(recipientPublicKey, "recipient public key")
  assertLength(pubkeyBytes, KEY_BYTES, "recipient public key")
  return blindBoxOperationHash([
    "standard-reveal",
    validateNonEmpty(requestId, "request id"),
    validateRecordName(name),
    pubkeyBytes,
  ])
}

export async function standardRevealBlindBoxContext(
  requestId: string,
  name: string,
  recipientPublicKey: BytesLike | string,
): Promise<StandardRevealBlindBoxContext> {
  const normalizedName = validateRecordName(name)
  const normalizedRequestId = validateNonEmpty(requestId, "request id")
  return {
    purpose: "standard-reveal",
    name: normalizedName,
    requestId: normalizedRequestId,
    operationHash: await blindBoxStandardRevealOperationHash(
      normalizedRequestId,
      normalizedName,
      recipientPublicKey,
    ),
  }
}

export async function blindBoxStandardUpgradeKeypairOperationHash(
  requestId: string,
  name: string,
  curve: SigningCurve,
  expectedPublicKey: HexOrBytes,
  recipientPublicKey: BytesLike | string,
): Promise<Uint8Array> {
  const normalizedCurve = parseSigningCurve(curve)
  const expectedPkBytes = normalizeHexOrBytes(expectedPublicKey, "expected public key")
  assertLength(expectedPkBytes, normalizedCurve === "ed25519" ? 32 : 33, "expected public key")
  const pubkeyBytes =
    typeof recipientPublicKey === "string"
      ? base64ToBytes(recipientPublicKey)
      : toUint8Array(recipientPublicKey, "recipient public key")
  assertLength(pubkeyBytes, KEY_BYTES, "recipient public key")
  return blindBoxOperationHash([
    "standard-upgrade-keypair",
    validateNonEmpty(requestId, "request id"),
    validateSecretName(name),
    normalizedCurve,
    expectedPkBytes,
    pubkeyBytes,
  ])
}

export async function standardUpgradeKeypairBlindBoxContext(
  requestId: string,
  name: string,
  curve: SigningCurve,
  expectedPublicKey: HexOrBytes,
  recipientPublicKey: BytesLike | string,
): Promise<StandardUpgradeKeypairBlindBoxContext> {
  const normalizedName = validateSecretName(name)
  const normalizedRequestId = validateNonEmpty(requestId, "request id")
  const normalizedCurve = parseSigningCurve(curve)
  return {
    purpose: "standard-upgrade-keypair",
    name: normalizedName,
    requestId: normalizedRequestId,
    curve: normalizedCurve,
    operationHash: await blindBoxStandardUpgradeKeypairOperationHash(
      normalizedRequestId,
      normalizedName,
      normalizedCurve,
      expectedPublicKey,
      recipientPublicKey,
    ),
  }
}

export async function blindBoxStandardUpgradeHdSeedOperationHash(
  requestId: string,
  name: string,
  expectedAccount0: { evm: HexOrBytes; bitcoin: HexOrBytes; solana: HexOrBytes },
  recipientPublicKey: BytesLike | string,
): Promise<Uint8Array> {
  const evmBytes = normalizeHexOrBytes(expectedAccount0.evm, "expected account0 evm public key")
  const btcBytes = normalizeHexOrBytes(expectedAccount0.bitcoin, "expected account0 bitcoin public key")
  const solBytes = normalizeHexOrBytes(expectedAccount0.solana, "expected account0 solana public key")
  assertLength(evmBytes, 33, "expected account0 evm public key")
  assertLength(btcBytes, 33, "expected account0 bitcoin public key")
  assertLength(solBytes, 32, "expected account0 solana public key")
  const pubkeyBytes =
    typeof recipientPublicKey === "string"
      ? base64ToBytes(recipientPublicKey)
      : toUint8Array(recipientPublicKey, "recipient public key")
  assertLength(pubkeyBytes, KEY_BYTES, "recipient public key")
  return blindBoxOperationHash([
    "standard-upgrade-hd-seed",
    validateNonEmpty(requestId, "request id"),
    validateSecretName(name),
    "hd-seed",
    evmBytes,
    btcBytes,
    solBytes,
    pubkeyBytes,
  ])
}

export async function standardUpgradeHdSeedBlindBoxContext(
  requestId: string,
  name: string,
  expectedAccount0: { evm: HexOrBytes; bitcoin: HexOrBytes; solana: HexOrBytes },
  recipientPublicKey: BytesLike | string,
): Promise<StandardUpgradeHdSeedBlindBoxContext> {
  const normalizedName = validateSecretName(name)
  const normalizedRequestId = validateNonEmpty(requestId, "request id")
  return {
    purpose: "standard-upgrade-hd-seed",
    name: normalizedName,
    requestId: normalizedRequestId,
    operationHash: await blindBoxStandardUpgradeHdSeedOperationHash(
      normalizedRequestId,
      normalizedName,
      expectedAccount0,
      recipientPublicKey,
    ),
  }
}

export function blindBoxAad(context: BlindBoxContext): Uint8Array {
  const normalized = normalizeBlindBoxContext(context)
  const release = normalized.purpose === "agent-deliver" || normalized.purpose === "agent-sign" ? normalized : null
  const rebox =
    normalized.purpose === "standard-reveal" ||
    normalized.purpose === "standard-upgrade-keypair" ||
    normalized.purpose === "standard-upgrade-hd-seed"
      ? normalized
      : null
  const empty = new Uint8Array()
  const out: number[] = [...utf8(BLIND_BOX_AAD_DOMAIN)]
  pushLengthPrefixed(out, utf8(normalized.purpose))
  pushLengthPrefixed(out, utf8(normalized.name))
  pushLengthPrefixed(out, utf8(WRAP_SCHEME))
  pushLengthPrefixed(out, new Uint8Array([WRAP_META_VERSION]))
  pushLengthPrefixed(out, release ? utf8(release.grantId) : rebox ? utf8(rebox.requestId) : empty)
  pushLengthPrefixed(out, empty)
  pushLengthPrefixed(
    out,
    normalized.purpose === "agent-sign"
      ? utf8(normalized.signScheme)
      : normalized.purpose === "standard-upgrade-keypair"
        ? utf8(normalized.curve)
        : normalized.purpose === "standard-upgrade-hd-seed"
          ? utf8("hd-seed")
          : empty,
  )
  pushLengthPrefixed(out, normalized.purpose === "agent-sign" ? normalizeDigest(normalized.digest) : empty)
  pushLengthPrefixed(out, release ? toUint8Array(release.approvalNonce, "approval nonce") : empty)
  pushLengthPrefixed(out, release ? approvalExpiryBytes(release.approvalExpiresAtUnix) : empty)
  pushLengthPrefixed(
    out,
    release
      ? normalizeOperationHash(release.operationHash)
      : rebox
        ? normalizeOperationHash(rebox.operationHash)
        : empty,
  )
  return new Uint8Array(out)
}

export function blindBoxAadHex(context: BlindBoxContext): string {
  return bytesToHex(blindBoxAad(context))
}

export async function releaseProtectedDek(
  sealed: ProtectedSealed,
  vmk: BytesLike,
  publicKey: AvaultPublicKey,
  recordContext: ProtectedRecordContext,
  context: ProtectedDekDeliveryBlindBoxContext,
): Promise<BlindBox> {
  if (recordContext.kind !== undefined && recordContext.kind !== "static") {
    throw new Error("protected DEK release requires a static protected record")
  }
  if (validateRecordName(recordContext.name) !== validateRecordName(context.name)) {
    throw new Error("protected DEK release context name does not match record name")
  }
  await assertAgentDeliverReleaseHash(context)
  const pinnedPublicKey = await requireValidPinnedPublicKey(publicKey)
  const dek = await unwrapProtectedDek(sealed, vmk, recordContext)
  try {
    return await sealBlindBox(dek, pinnedPublicKey, context)
  } finally {
    dek.fill(0)
  }
}

export function generateSigningKey(curve: SigningCurve = "secp256k1"): SigningKeyMaterial {
  if (parseSigningCurve(curve) === "ed25519") {
    const privateKey = ed25519.utils.randomSecretKey()
    try {
      return { privateKey, publicKey: bytesToHex(ed25519.getPublicKey(privateKey)) }
    } catch (error) {
      privateKey.fill(0)
      throw error
    }
  }
  const privateKey = secp256k1.utils.randomSecretKey()
  return { privateKey, publicKey: bytesToHex(secp256k1.getPublicKey(privateKey, true)) }
}

export function importSigningKey(privateKey: BytesLike | string): SigningKeyMaterial {
  const key = normalizePrivateKey(privateKey)
  return { privateKey: key, publicKey: bytesToHex(secp256k1.getPublicKey(key, true)) }
}

function scalarBytes(value: bigint): Uint8Array {
  return bytesFromHex(value.toString(16).padStart(KEY_BYTES * 2, "0"))
}
export function signDigest(
  privateKey: HexOrBytes,
  digest: HexOrBytes,
  scheme: SignatureScheme,
  options: SignDigestOptions = {},
): SignatureResult {
  assertDigestScheme(scheme)
  if (!options || typeof options !== "object" || Array.isArray(options)
    || Object.keys(options).some((field) => field !== "schnorrAuxRand")) {
    throw new Error("unsupported signing option; script trees are not supported")
  }
  const key = normalizePrivateKey(privateKey)
  let aux: Uint8Array | undefined
  try {
    const msg = normalizeDigest(digest)
    if (scheme === SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE) {
      const recovered = secp256k1.sign(msg, key, { prehash: false, lowS: true, format: "recovered" })
      return {
        scheme,
        signature: bytesToHex(recovered.slice(1)),
        recovery_id: recovered[0] ?? null,
      }
    }
    if (scheme === SIGN_SCHEME_ECDSA_SECP256K1_DER) {
      return {
        scheme,
        signature: bytesToHex(secp256k1.sign(msg, key, { prehash: false, lowS: true, format: "der" })),
        recovery_id: null,
      }
    }
    if (scheme === SIGN_SCHEME_SCHNORR_SECP256K1_BIP340) {
      aux = options.schnorrAuxRand !== undefined
        ? normalizeHexOrBytes(options.schnorrAuxRand, "schnorr aux randomness")
        : crypto.getRandomValues(new Uint8Array(KEY_BYTES))
      assertLength(aux, KEY_BYTES, "schnorr aux randomness")
      const signature = schnorr.sign(msg, key, aux)
      if (!schnorr.verify(signature, msg, schnorr.getPublicKey(key))) throw new Error("signing self-verification failed")
      return { scheme, signature: bytesToHex(signature), recovery_id: null }
    }
    if (scheme === SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH) {
      // BIP86 uses the even-Y representative for the internal key, then tweaks
      // that scalar with the empty-tree TapTweak. The final secret is negated
      // again when Q has odd Y, matching the x-only BIP340 verification key.
      const internalPublic = secp256k1.getPublicKey(key, true)
      const outputPublic = taprootOutput(internalPublic.slice(1))
      let scalar = BigInt(`0x${bytesToHex(key)}`)
      if (internalPublic[0] === 3) scalar = SECP256K1_N - scalar
      const tweak = BigInt(`0x${bytesToHex(schnorr.utils.taggedHash("TapTweak", internalPublic.slice(1)))}`)
      if (tweak >= SECP256K1_N) throw new Error("invalid taproot tweak")
      let tweaked = (scalar + tweak) % SECP256K1_N
      if (tweaked === 0n) throw new Error("invalid taproot signing key")
      let taprootKey = scalarBytes(tweaked)
      try {
        if (outputPublic.toBytes(true)[0] === 3) {
          tweaked = SECP256K1_N - tweaked
          taprootKey.fill(0)
          taprootKey = scalarBytes(tweaked)
        }
        aux = options.schnorrAuxRand !== undefined
          ? normalizeHexOrBytes(options.schnorrAuxRand, "schnorr aux randomness")
          : crypto.getRandomValues(new Uint8Array(KEY_BYTES))
        assertLength(aux, KEY_BYTES, "schnorr aux randomness")
        const signature = schnorr.sign(msg, taprootKey, aux)
        if (!schnorr.verify(signature, msg, outputPublic.toBytes(true).slice(1))) throw new Error("Taproot signing self-verification failed")
        return { scheme, signature: bytesToHex(signature), recovery_id: null }
      } finally {
        taprootKey.fill(0)
      }
    }
    throw new Error("unsupported signing scheme")
  } finally {
    aux?.fill(0)
    key.fill(0)
  }
}

export async function signProtectedDigest(
  sealedKey: ProtectedSealed,
  vmk: BytesLike,
  context: ProtectedRecordContext,
  digest: BytesLike | string,
  scheme: SignatureScheme,
  options: SignDigestOptions = {},
): Promise<SignatureResult> {
  if (context.kind !== "keypair" || !context.publicKey) {
    throw new Error("protected signing requires a keypair protected record")
  }
  assertDigestScheme(scheme)
  if (parseSigningCurve(context.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record")
  const privateKey = await openProtected(sealedKey, vmk, context)
  try {
    const actualPublicKey = bytesToHex(secp256k1.getPublicKey(privateKey, true))
    if (actualPublicKey !== context.publicKey.toLowerCase()) {
      throw new Error("protected signing key does not match record public key")
    }
    return signDigest(privateKey, digest, scheme, options)
  } finally {
    privateKey.fill(0)
  }
}

/** Exact bytes only: this is a bounded crypto primitive, not a Solana structure verifier. */
export function signEd25519Message(privateKey: HexOrBytes, message: ExactMessageInput): SignatureResult {
  const bytes = copyExactMessage(message)
  const key = normalizeHexOrBytes(privateKey, "Ed25519 seed")
  try {
    assertLength(key, KEY_BYTES, "Ed25519 seed")
    const signature = ed25519.sign(bytes, key)
    if (!ed25519.verify(signature, bytes, ed25519.getPublicKey(key), { zip215: false })) {
      throw new Error("Ed25519 signing self-verification failed")
    }
    return { scheme: SIGN_SCHEME_ED25519, signature: bytesToHex(signature), recovery_id: null }
  } finally {
    key.fill(0)
  }
}

function normalizeEd25519PublicKey(publicKey: string): Uint8Array {
  if (!/^[0-9a-fA-F]{64}$/.test(publicKey)) throw new Error("expected a 32-byte Ed25519 public key")
  const key = bytesFromHex(publicKey)
  if (!ed25519.utils.isValidPublicKey(key, false)) throw new Error("invalid Ed25519 public key")
  return key
}

/** Custody primitive only. RPC must verify structure/display and fresh R3 before calling. */
export async function signProtectedEd25519Message(
  sealedKey: ProtectedSealed,
  vmk: BytesLike,
  context: ProtectedRecordContext,
  message: ExactMessageInput,
): Promise<SignatureResult> {
  if (context.kind !== "keypair" || context.curve !== "ed25519" || !context.publicKey) {
    throw new Error("exact-message signing requires an Ed25519 keypair protected record")
  }
  const messageBytes = copyExactMessage(message)
  if (messageBytes.length === 0) throw new Error("protected Ed25519 message must not be empty")
  normalizeEd25519PublicKey(context.publicKey)
  const privateKey = await openProtected(sealedKey, vmk, context)
  try {
    assertLength(privateKey, KEY_BYTES, "Ed25519 seed")
    if (bytesToHex(ed25519.getPublicKey(privateKey)) !== context.publicKey.toLowerCase()) {
      throw new Error("protected signing key does not match record public key")
    }
    return signEd25519Message(privateKey, messageBytes)
  } finally {
    privateKey.fill(0)
  }
}

export function deriveSolanaAddress(publicKey: string): string {
  return base58(normalizeEd25519PublicKey(publicKey))
}

export function verifyDaemonBindingSignature(input: {
  rootMetadata: VaultRootMetadata | null
  keyId: string
  signature: string
  message: string
}): boolean {
  const key = input.rootMetadata?.daemon?.verificationKeys?.find(
    (candidate) => candidate.alg === "ed25519" && candidate.keyId === input.keyId,
  )
  if (!key) {
    throw new Error("daemon verification key is not pinned")
  }
  return ed25519.verify(bytesFromHexOrBase64(input.signature), utf8(input.message), bytesFromHexOrBase64(key.publicKey))
}

function normalizeCompressedPublicKey(publicKeyHex: string): Uint8Array {
  const raw = bytesFromHex(publicKeyHex.trim())
  if (raw.length === 33 && (raw[0] === 0x02 || raw[0] === 0x03) && secp256k1.utils.isValidPublicKey(raw)) {
    return raw
  }
  if (raw.length === 65 && raw[0] === 0x04 && secp256k1.utils.isValidPublicKey(raw)) {
    return secp256k1.Point.fromBytes(raw).toBytes(true)
  }
  throw new Error("expected a valid secp256k1 public key")
}

const B58_CHARSET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
const BECH32_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l"
const BECH32_CONST = 1
const BECH32M_CONST = 0x2bc830a3
const SECP256K1_N = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141")

function hash160(data: Uint8Array): Uint8Array {
  return ripemd160(sha256(data))
}

export function b58check(payload: Uint8Array): string {
  const checksum = sha256(sha256(payload)).slice(0, 4)
  const data = new Uint8Array(payload.length + checksum.length)
  data.set(payload)
  data.set(checksum, payload.length)
  return base58(data)
}

function base58(data: Uint8Array): string {
  let n = BigInt(`0x${bytesToHex(data)}`)
  let out = ""
  while (n > 0n) {
    const rem = Number(n % 58n)
    n /= 58n
    out = B58_CHARSET[rem] + out
  }
  let pad = 0
  for (const byte of data) {
    if (byte !== 0) break
    pad += 1
  }
  return "1".repeat(pad) + out
}

function bech32Polymod(values: number[]): number {
  const generators = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3]
  let chk = 1
  for (const value of values) {
    const top = chk >>> 25
    chk = ((chk & 0x1ffffff) << 5) ^ value
    for (let i = 0; i < 5; i += 1) {
      if ((top >>> i) & 1) chk ^= generators[i]
    }
  }
  return chk
}

function hrpExpand(hrp: string): number[] {
  return [...hrp].map((c) => c.charCodeAt(0) >>> 5).concat([0], [...hrp].map((c) => c.charCodeAt(0) & 31))
}

function bech32Checksum(hrp: string, data: number[], constant: number): number[] {
  const values = hrpExpand(hrp).concat(data)
  const polymod = bech32Polymod(values.concat([0, 0, 0, 0, 0, 0])) ^ constant
  return [0, 1, 2, 3, 4, 5].map((i) => (polymod >>> (5 * (5 - i))) & 31)
}

function convertBits(data: Uint8Array, fromBits: number, toBits: number): number[] {
  let acc = 0
  let bits = 0
  const ret: number[] = []
  const maxv = (1 << toBits) - 1
  for (const value of data) {
    acc = (acc << fromBits) | value
    bits += fromBits
    while (bits >= toBits) {
      bits -= toBits
      ret.push((acc >>> bits) & maxv)
    }
  }
  if (bits) ret.push((acc << (toBits - bits)) & maxv)
  return ret
}

export function segwitEncode(hrp: string, witver: number, witprog: Uint8Array): string {
  const constant = witver === 0 ? BECH32_CONST : BECH32M_CONST
  const data = [witver].concat(convertBits(witprog, 8, 5))
  return `${hrp}1${data.concat(bech32Checksum(hrp, data, constant)).map((d) => BECH32_CHARSET[d]).join("")}`
}

export function eip55(addrHex: string): string {
  const lower = addrHex.toLowerCase()
  const digest = bytesToHex(keccak_256(utf8(lower)))
  return [...lower].map((c, i) => (/[a-f]/.test(c) && Number.parseInt(digest[i], 16) >= 8 ? c.toUpperCase() : c)).join("")
}

function taprootOutput(xBytes: Uint8Array): InstanceType<typeof secp256k1.Point> {
  // Empty script tree only. Do not reduce a hash >= n; zero is a valid tweak.
  const tweak = BigInt(`0x${bytesToHex(schnorr.utils.taggedHash("TapTweak", xBytes))}`)
  if (tweak >= SECP256K1_N) throw new Error("invalid taproot tweak")
  const internal = secp256k1.Point.fromBytes(new Uint8Array([0x02, ...xBytes]))
  const output = tweak === 0n ? internal : internal.add(secp256k1.Point.BASE.multiply(tweak))
  if (output.equals(secp256k1.Point.ZERO)) throw new Error("invalid taproot output key")
  return output
}

export function taprootOutputKeyXOnly(publicKeyHex: string): Uint8Array {
  return taprootOutput(normalizeCompressedPublicKey(publicKeyHex).slice(1)).toBytes(true).slice(1)
}

export function deriveSigningAddresses(publicKeyHex: string): SigningAddresses {
  const compressed = normalizeCompressedPublicKey(publicKeyHex)
  const point = secp256k1.Point.fromBytes(compressed)
  const uncompressed = point.toBytes(false).slice(1)
  const ethDigest = keccak_256(uncompressed)
  const hash = hash160(compressed)
  const p2pkhPayload = new Uint8Array(21)
  p2pkhPayload[0] = 0
  p2pkhPayload.set(hash, 1)
  const xBytes = point.toBytes(false).slice(1, 33)
  const output = taprootOutput(xBytes)
  return {
    eth: `0x${eip55(bytesToHex(ethDigest.slice(-20)))}`,
    btc_legacy: b58check(p2pkhPayload),
    btc_segwit: segwitEncode("bc", 0, hash),
    btc_taproot: segwitEncode("bc", 1, output.toBytes(false).slice(1, 33)),
  }
}
