import { ed25519 } from "@noble/curves/ed25519.js"
import { bytesToHex, equalBytes, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import {
  assertIndependentPasskeyStore,
  inspectAttestationRegistration,
  isPasskeyProviderId,
  type PasskeyProviderClassification,
  type PasskeyProviderId,
} from "./passkeyProvider"
import { RpcError } from "./rpc"
import {
  WRAP_SCHEME,
  base64ToBytes,
  baseVmkWrapMeta,
  buildPasskeyCopy,
  buildWrapMeta,
  bytesToBase64,
  newVmk,
  openProtected,
  openRootMetadata,
  parseWrapMeta,
  protectRootMetadata,
  protectedRecordContextFromMetadata,
  rewrapProtectedDek,
  unpackProtectedRecord,
  unwrapProtectedDek,
  unwrapVmk,
  verifyDaemonBindingSignature,
  withRootMetadata,
  withWrapMetaMetadata,
  type PasskeyPrfCopy,
  type ProtectedRecordEnvelope,
  type ProtectedRecordMetadata,
  type VaultRootMetadata,
  type WrapMeta,
} from "./vaultCrypto"
import { onVaultLifecycleReset } from "./vaultLifecycle"
import { serializedAssertionFactor, type AuthzRegistration, type SerializedCredential } from "./webauthn"

export const PASSKEY_ROTATE_AUTHORIZE_PURPOSE = "vault-passkey-rotate-authorize"
export const PASSKEY_ROTATE_AUTHORIZE_DOMAIN = "avibe:vault:passkey-rotate:v1\n"
export const PASSKEY_ROTATE_VERIFY_PURPOSE = "vault-passkey-rotate-verify"
export const PASSKEY_ROTATE_VERIFY_DOMAIN = "avibe:vault:passkey-rotate-verify:v1\n"
export const PASSKEY_ROTATE_CONTEXT_SIG_DOMAIN = "avibe:vault:passkey-rotate-context:v1\n"
export const PASSKEY_ROTATE_PROOF_DOMAIN = "avibe:vault:passkey-rotate-proof:v1"
export const PASSKEY_ROTATE_PROOF_DOMAIN_V2 = "avibe:vault:passkey-rotate-proof:v2"
const PASSKEY_ROTATE_PROOF_KEY_INFO = "avibe:vault:passkey-rotate-proof-key:v1"
export const PASSKEY_ROTATE_SESSION_TTL_MS = 5 * 60 * 1000
export const PASSKEY_ROTATE_HANDOFF_TTL_MS = 30 * 1000
export const EMPTY_REWRAPPED_RECORDS_DIGEST = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"

export type PasskeyRotateMode = "add" | "replace"

type Factor = { factorId: string; credentialId: string }
type RotationContext = {
  v: 1
  mode?: PasskeyRotateMode
  rotationId: string
  challengeId: string
  nonce: string
  expiresAt: string
  rpId: string
  origin: string
  vaultHost: string
  protectedCount: number
  oldRootSha256: string
  daemonSignature?: { alg: "ed25519"; keyId: string; value: string }
}
export type PasskeyRotateAuthorizeContext = RotationContext & {
  purpose: typeof PASSKEY_ROTATE_AUTHORIZE_PURPOSE
  factors: Factor[]
}
export type PasskeyRotateVerifyContext = RotationContext & {
  purpose: typeof PASSKEY_ROTATE_VERIFY_PURPOSE
  serverNonce: string
  newRootSha256: string
  rewrappedDigest?: string
  factor: Factor
}
export type PasskeyRotateLocation = Pick<Location, "hostname" | "origin">

export type PasskeyRotateRecordInput = {
  record_key: string
  name: string
  field: string | null
  dek_nonce: string
  wrapped_dek: string
  record_meta?: ProtectedRecordMetadata | null
}

export type PasskeyRotateRewrappedRecord = {
  record_key: string
  name: string
  field: string | null
  dek_nonce: string
  wrapped_dek: string
}

export type PasskeyRotateSampleRecord = ProtectedRecordEnvelope & { name: string }
export type PasskeyRotateRevokeSampleRecord = PasskeyRotateSampleRecord & { record_key?: string }

export type PasskeyRotateAuthorizePayload = {
  context: PasskeyRotateAuthorizeContext
  wrapMeta: string
  existingProviderId?: PasskeyProviderId | null
}
export type PasskeyRotateCreatePayload = {
  rotationId: string
  serverNonce: string
  vaultUserHandle: string
  authzRegistrationOptions: Record<string, unknown>
  records?: PasskeyRotateRecordInput[]
  existingProviderId?: PasskeyProviderId | null
  allowLegacyAppleConfirm?: boolean
}
export type PasskeyRotateVerifyPayload = {
  context: PasskeyRotateVerifyContext
  stagedNewWrapMeta: string
  sampleRecord: PasskeyRotateSampleRecord | null
}
export type PasskeyRotateRevokePayload = {
  rotationId: string
  records: PasskeyRotateRecordInput[]
  sampleRecord?: PasskeyRotateRevokeSampleRecord | null
  vaultUserHandle?: string
}
export type PasskeyRotateRevokeResult = {
  rotation_id: string
  new_wrap_meta: string
  rewrapped_records: PasskeyRotateRewrappedRecord[]
  rewrapped_digest: string
}

type PrfInput = { prfOutput: Uint8Array; prfSalt: Uint8Array; now?: number }
type AssertionInput = PrfInput & { assertion: SerializedCredential }
type SignedContext = PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext

const utf8 = new TextEncoder()
const MAX_JSON = 65_536
const MAX_ROTATE_RECORDS = 4_096
const MAX_RECORDS_JSON = 4 * 1024 * 1024
const SHA256_HEX = /^[0-9a-f]{64}$/
const TOKEN = /^[A-Za-z0-9_-]{16,128}$/
const ID = /^[A-Za-z0-9_-]{1,128}$/
const SECRET_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
const RECORD_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/
const FIELD_NAME_PATTERN = /^[a-z][a-z0-9_]{0,63}$/
const CONTROL = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/

function invalid(message: string): never {
  throw new RpcError("invalid_payload", message)
}

function checked<T>(parse: () => T): T {
  try { return parse() } catch (error) {
    if (error instanceof RpcError) throw error
    invalid("invalid passkey rotation payload")
  }
}

function text(value: unknown, max: number, pattern?: RegExp): string {
  if (typeof value !== "string" || !value.length || value.length > max || CONTROL.test(value) || (pattern && !pattern.test(value))) {
    invalid("invalid passkey rotation field")
  }
  return value
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)) {
    invalid("expected a plain object")
  }
  return value as Record<string, unknown>
}

function exact(value: unknown, required: string[], optional: string[] = []): Record<string, unknown> {
  const row = object(value)
  if (required.some(key => !Object.hasOwn(row, key)) || Object.keys(row).some(key => !required.includes(key) && !optional.includes(key))) {
    invalid("missing or unexpected rotation fields")
  }
  return row
}

// Bound the walk *before* recursive canonicalization, including repeated references
// in structured clones. Snapshot validated inputs before any WebCrypto await.
function snapshot<T>(value: T, limit = MAX_JSON): T {
  let remaining = limit
  function visit(item: unknown, depth: number): void {
    if (depth > 16 || --remaining < 0) invalid("rotation JSON exceeds bounds")
    if (typeof item === "string") {
      remaining -= item.length
      if (remaining < 0 || CONTROL.test(item)) invalid("invalid rotation string")
    } else if (item && typeof item === "object") {
      if (Array.isArray(item)) {
        if (item.length > remaining || Object.keys(item).length !== item.length) invalid("invalid rotation array")
      } else object(item)
      for (const [key, child] of Object.entries(item)) {
        remaining -= key.length
        if (CONTROL.test(key) || ["__proto__", "prototype", "constructor"].includes(key)) invalid("unsafe rotation field")
        visit(child, depth + 1)
      }
    }
  }
  visit(value, 0)
  assertCanonicalJson(value)
  const wire = JSON.stringify(value)
  if (utf8.encode(wire).length > limit) invalid("rotation JSON exceeds byte limit")
  return JSON.parse(wire)
}

function parseJson(raw: string): Record<string, unknown> {
  if (raw.length > MAX_JSON || utf8.encode(raw).length > MAX_JSON) invalid("rotation JSON exceeds byte limit")
  const parsed = object(snapshot(JSON.parse(raw)))
  // JSON.parse silently collapses duplicate keys, including escaped aliases.
  // Count object separators outside strings before and after that projection.
  const fields = (json: string) => json.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length
  if (fields(raw) !== fields(JSON.stringify(parsed))) invalid("duplicate rotation field")
  return parsed
}

function base64(value: unknown, min: number, max = min): Uint8Array {
  const encoded = text(value, Math.ceil(max / 3) * 4)
  const bytes = base64ToBytes(encoded)
  if (bytes.length < min || bytes.length > max || bytesToBase64(bytes) !== encoded) invalid("invalid base64 field")
  return bytes
}

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function credentialIdsEqual(a: string, b: string): boolean {
  try {
    const bytesA = base64ToBytes(a)
    const bytesB = base64ToBytes(b)
    return bytesA.length > 0 && equalBytes(bytesA, bytesB)
  } catch {
    return false
  }
}

function handleBytes(value: unknown): Uint8Array {
  const encoded = text(value, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/)
  if (/[+/]/.test(encoded) && /[-_]/.test(encoded)) invalid("mixed user handle alphabets")
  const bytes = base64ToBytes(encoded)
  const standard = encoded.replace(/-/g, "+").replace(/_/g, "/")
  const canonical = bytesToBase64(bytes)
  if (!bytes.length || bytes.length > 64 || (standard !== canonical && standard !== canonical.replace(/=+$/, ""))) {
    invalid("invalid user handle")
  }
  return bytes
}

function parseOptionalProviderId(value: unknown): PasskeyProviderId | null | undefined {
  if (value === undefined || value === null) return value
  if (!isPasskeyProviderId(value)) invalid("invalid existingProviderId")
  return value
}

function parseRotateMode(value: unknown): PasskeyRotateMode | undefined {
  if (value === undefined) return undefined
  if (value === "add" || value === "replace") return value
  invalid("invalid rotation mode")
}

function rootMetadata(value: unknown): VaultRootMetadata {
  const root = exact(snapshot(value), ["daemon"])
  const { verificationKeys } = exact(root.daemon, ["verificationKeys"])
  if (!Array.isArray(verificationKeys) || !verificationKeys.length || verificationKeys.length > 32) invalid("invalid daemon keys")
  const ids = new Set<string>()
  for (const entry of verificationKeys) {
    const key = exact(entry, ["alg", "keyId", "publicKey"])
    const id = text(key.keyId, 256)
    if (key.alg !== "ed25519" || ids.has(id)) invalid("invalid daemon key")
    ids.add(id)
    const encoded = text(key.publicKey, 66)
    const bytes = /^(?:0x)?[a-fA-F0-9]{64}$/.test(encoded) ? hexToBytes(encoded.replace(/^0x/, "")) : base64(encoded, 32)
    const point = ed25519.Point.fromBytes(bytes)
    if (point.isSmallOrder() || !point.isTorsionFree()) invalid("invalid daemon key point")
  }
  return root as VaultRootMetadata
}

function baseRoot(
  raw: string,
  staged: boolean,
  options: { minCopies?: number; maxCopies?: number; requireEncodedHandle?: boolean } = {},
): WrapMeta {
  const meta = parseWrapMeta(parseJson(raw) as WrapMeta)
  exact(meta, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...(!staged ? ["scheme"] : [])])
  if (meta.scheme !== undefined && meta.scheme !== WRAP_SCHEME) invalid("unexpected wrap scheme")
  const minCopies = options.minCopies ?? 1
  const maxCopies = options.maxCopies ?? 1
  if (meta.copies.length < minCopies || meta.copies.length > maxCopies) {
    invalid(`rotation requires ${minCopies === maxCopies ? minCopies : `${minCopies}-${maxCopies}`} VMK copies`)
  }
  let sharedSalt: Uint8Array | undefined
  const seenCredIds: Uint8Array[] = []
  const seenNonces: Uint8Array[] = []
  for (const rawCopy of meta.copies) {
    const copy = exact(rawCopy, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"])
    if (copy.kind !== "passkey" || copy.kdf !== "webauthn-prf-hkdf-sha256") invalid("unexpected VMK copy")
    const credBytes = base64(copy.credential_id, 1, 1023)
    const nonceBytes = base64(copy.nonce, 12)
    base64(copy.wrapped, 48)
    const saltBytes = base64(copy.prf_salt, 32)
    if (!sharedSalt) {
      sharedSalt = saltBytes
    } else if (!equalBytes(saltBytes, sharedSalt)) {
      invalid("mismatched passkey PRF salt across copies")
    }
    if (seenCredIds.some((seen) => equalBytes(seen, credBytes))) invalid("duplicate credential_id in rotation root")
    if (seenNonces.some((seen) => equalBytes(seen, nonceBytes))) invalid("duplicate nonce in rotation root")
    seenCredIds.push(credBytes)
    seenNonces.push(nonceBytes)
  }
  if (meta.rp_id !== undefined) text(meta.rp_id, 253)
  if (meta.vault_user_handle !== undefined) {
    const requireEncoded = options.requireEncodedHandle ?? staged
    if (requireEncoded) handleBytes(meta.vault_user_handle)
    else text(meta.vault_user_handle, 256) // Older scopes were labels, not necessarily encoded IDs.
  }
  if (meta.root_meta !== undefined) {
    const box = exact(meta.root_meta, ["v", "nonce", "ciphertext"])
    if (box.v !== 1) invalid("invalid root metadata box")
    base64(box.nonce, 12)
    base64(box.ciphertext, 16, MAX_JSON)
  }
  return meta
}

function recordAadName(name: string, field: string | null): string {
  if (field === null) {
    return text(name, 321, RECORD_NAME_PATTERN)
  }
  text(field, 64, FIELD_NAME_PATTERN)
  if (name.includes(".")) {
    const full = text(name, 321, RECORD_NAME_PATTERN)
    if (!full.endsWith(`.${field}`)) invalid("record field does not match dotted record name")
    return full
  }
  const secretName = text(name, 256, SECRET_NAME_PATTERN)
  return `${secretName}.${field}`
}

function parseRecordInputList(value: unknown): PasskeyRotateRecordInput[] {
  if (!Array.isArray(value) || value.length > MAX_ROTATE_RECORDS) {
    invalid("rotation records must be a bounded array")
  }
  const seenKeys = new Set<string>()
  const parsed: PasskeyRotateRecordInput[] = []
  for (const item of value) {
    const row = exact(item, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"])
    const record_key = text(row.record_key, 256)
    if (seenKeys.has(record_key)) invalid("duplicate record_key in rotation records")
    seenKeys.add(record_key)
    const field = row.field === null ? null : text(row.field, 64, FIELD_NAME_PATTERN)
    const name = text(row.name, 321, RECORD_NAME_PATTERN)
    const aadName = recordAadName(name, field)
    base64(row.dek_nonce, 12)
    base64(row.wrapped_dek, 48)
    let record_meta: ProtectedRecordMetadata | null | undefined
    if (row.record_meta === undefined || row.record_meta === null) {
      record_meta = row.record_meta
    } else {
      const metaSnap = snapshot(row.record_meta, MAX_JSON)
      // Validate record_meta structure via protectedRecordContextFromMetadata
      protectedRecordContextFromMetadata(aadName, metaSnap as ProtectedRecordMetadata)
      record_meta = metaSnap as ProtectedRecordMetadata
    }
    parsed.push({
      record_key,
      name,
      field,
      dek_nonce: row.dek_nonce as string,
      wrapped_dek: row.wrapped_dek as string,
      ...(record_meta !== undefined ? { record_meta } : {}),
    })
  }
  return parsed
}

export function canonicalizeRewrappedRecords(records: PasskeyRotateRewrappedRecord[]): PasskeyRotateRewrappedRecord[] {
  return [...records]
    .map((r) => ({
      record_key: r.record_key,
      name: r.name,
      field: r.field,
      dek_nonce: r.dek_nonce,
      wrapped_dek: r.wrapped_dek,
    }))
    .sort((a, b) => (a.record_key < b.record_key ? -1 : a.record_key > b.record_key ? 1 : 0))
}

export function computeRewrappedRecordsDigest(records: PasskeyRotateRewrappedRecord[]): string {
  const sorted = canonicalizeRewrappedRecords(records)
  return bytesToHex(sha256(utf8.encode(stableJson(sorted))))
}

export function rootWrapMetaSha256(wrapMeta: string): string {
  return checked(() => {
    const root = parseWrapMeta(parseJson(wrapMeta) as WrapMeta)
    for (const field of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete root[field]
    return bytesToHex(sha256(utf8.encode(stableJson(root))))
  })
}

function unsignedJson(context: SignedContext): string {
  const { daemonSignature: _signature, ...unsigned } = context
  return stableJson(unsigned)
}

export function passkeyRotateAuthorizeChallengeBytes(context: PasskeyRotateAuthorizeContext): Uint8Array {
  return sha256(utf8.encode(PASSKEY_ROTATE_AUTHORIZE_DOMAIN + unsignedJson(context)))
}

export function passkeyRotateVerifyChallengeBytes(context: PasskeyRotateVerifyContext): Uint8Array {
  return sha256(utf8.encode(PASSKEY_ROTATE_VERIFY_DOMAIN + unsignedJson(context)))
}

export async function computePasskeyRotateProofTag(
  vmk: Uint8Array,
  {
    rotationId,
    serverNonce,
    newWrapMeta,
    mode,
    rewrappedDigest,
  }: {
    rotationId: string
    serverNonce: string
    newWrapMeta: string
    mode?: PasskeyRotateMode
    rewrappedDigest?: string
  },
): Promise<string> {
  if (vmk.length !== 32) invalid("invalid VMK length")
  const canonicalNewBase = checked(() => {
    parseJson(newWrapMeta)
    const baseStr = baseVmkWrapMeta(newWrapMeta)
    const rawParsed = parseWrapMeta(baseStr)
    const maxCopies = mode === undefined ? 1 : 2
    const minCopies = mode === "add" ? 2 : 1
    const requireEncodedHandle = mode === undefined || (mode === "replace" && rawParsed.copies.length === 1)
    return baseRoot(baseStr, true, { minCopies, maxCopies, requireEncodedHandle })
  })
  let message: string
  if (mode === "replace") {
    text(rewrappedDigest, 64, SHA256_HEX)
    message = stableJson({
      domain: PASSKEY_ROTATE_PROOF_DOMAIN_V2,
      mode,
      rotationId,
      serverNonce,
      newWrapMeta: canonicalNewBase,
      rewrappedDigest,
    })
  } else {
    if (rewrappedDigest !== undefined) invalid("rewrappedDigest is only valid for replace mode")
    message = stableJson({
      domain: PASSKEY_ROTATE_PROOF_DOMAIN,
      rotationId,
      serverNonce,
      newWrapMeta: canonicalNewBase,
    })
  }
  const material = await crypto.subtle.importKey("raw", vmk, "HKDF", false, ["deriveKey"])
  const key = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: utf8.encode(PASSKEY_ROTATE_PROOF_KEY_INFO) },
    material, { name: "HMAC", hash: "SHA-256", length: 256 }, false, ["sign"],
  )
  return bytesToHex(new Uint8Array(await crypto.subtle.sign("HMAC", key, utf8.encode(message))))
}

function assertFresh(expires: number, now = Date.now()): void {
  if (!Number.isFinite(now) || !Number.isFinite(expires) || expires <= now) {
    throw new RpcError("context_expired", "passkey rotation expired", true)
  }
}

export function passkeyRotateRemainingMs(expiresAt: string, now = Date.now(), maxMs = PASSKEY_ROTATE_SESSION_TTL_MS): number {
  const expiry = Date.parse(expiresAt)
  assertFresh(expiry, now)
  return Math.min(maxMs, expiry - now)
}

function parseContext(value: unknown, location: PasskeyRotateLocation, purpose: SignedContext["purpose"], now: number): SignedContext {
  const c = exact(snapshot(value), [
    "v", "purpose", "rotationId", "challengeId", "nonce", "expiresAt", "rpId", "origin", "vaultHost", "protectedCount", "oldRootSha256",
    ...(purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]),
  ], [
    "daemonSignature",
    "mode",
    ...(purpose === PASSKEY_ROTATE_VERIFY_PURPOSE ? ["rewrappedDigest"] : []),
  ])
  const mode = parseRotateMode(c.mode)
  if (c.v !== 1 || c.purpose !== purpose || text(c.rpId, 253) !== location.hostname || text(c.origin, 512) !== location.origin) {
    invalid("rotation purpose, version, origin or RP mismatch")
  }
  text(c.vaultHost, 256)
  text(c.rotationId, 128, TOKEN)
  text(c.challengeId, 128, ID)
  if (!TOKEN.test(text(c.nonce, 128))) base64(c.nonce, 32)
  const expiry = Date.parse(text(c.expiresAt, 32))
  if (!Number.isFinite(expiry) || new Date(expiry).toISOString() !== c.expiresAt) invalid("invalid rotation expiry")
  assertFresh(expiry, now)
  const minProtectedCount = mode === undefined ? 1 : 0
  if (typeof c.protectedCount !== "number" || !Number.isSafeInteger(c.protectedCount) || c.protectedCount < minProtectedCount) {
    invalid("invalid rotation protectedCount")
  }
  text(c.oldRootSha256, 64, SHA256_HEX)
  if (c.daemonSignature !== undefined) {
    const sig = exact(c.daemonSignature, ["alg", "keyId", "value"])
    if (sig.alg !== "ed25519") invalid("invalid daemon signature algorithm")
    text(sig.keyId, 256)
    text(sig.value, 130)
  }
  function factor(entry: unknown): string {
    const f = exact(entry, ["factorId", "credentialId"])
    text(f.factorId, 128, ID)
    base64(f.credentialId, 1, 1023)
    return f.credentialId as string
  }
  if (purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE) {
    if (!Array.isArray(c.factors) || !c.factors.length || c.factors.length > 32) invalid("invalid factor set")
    if (new Set(c.factors.map(factor)).size !== c.factors.length || new Set(c.factors.map(f => f.factorId)).size !== c.factors.length) {
      invalid("duplicate rotation factor")
    }
  } else {
    factor(c.factor)
    text(c.serverNonce, 128, TOKEN)
    if (text(c.newRootSha256, 64, SHA256_HEX) === c.oldRootSha256) invalid("rotation requires a different root")
    if (mode === "replace") {
      text(c.rewrappedDigest, 64, SHA256_HEX)
      if (c.protectedCount === 0 && c.rewrappedDigest !== EMPTY_REWRAPPED_RECORDS_DIGEST) {
        invalid("empty replace rotation must carry empty rewrappedDigest")
      }
    } else if (c.rewrappedDigest !== undefined) {
      invalid("rewrappedDigest is only valid in replace mode")
    }
  }
  return c as SignedContext
}

function parseSampleRecord(raw: unknown): PasskeyRotateSampleRecord {
  const record = exact(raw, ["name", "ciphertext", "nonce", "wrap_meta"])
  const sampleRecord = {
    name: text(record.name, 321, RECORD_NAME_PATTERN),
    ciphertext: text(record.ciphertext, 1_500_000),
    nonce: text(record.nonce, 16),
    wrap_meta: text(record.wrap_meta, MAX_JSON),
  }
  base64(sampleRecord.nonce, 12)
  base64(sampleRecord.ciphertext, 16, 1024 * 1024 + 16)
  return sampleRecord
}

function parseRevokeSampleRecord(raw: unknown): PasskeyRotateRevokeSampleRecord {
  const record = exact(raw, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"])
  const sampleRecord: PasskeyRotateRevokeSampleRecord = {
    name: text(record.name, 321, RECORD_NAME_PATTERN),
    ciphertext: text(record.ciphertext, 1_500_000),
    nonce: text(record.nonce, 16),
    wrap_meta: text(record.wrap_meta, MAX_JSON),
    ...(record.record_key !== undefined ? { record_key: text(record.record_key, 256) } : {}),
  }
  base64(sampleRecord.nonce, 12)
  base64(sampleRecord.ciphertext, 16, 1024 * 1024 + 16)
  return sampleRecord
}

export function parsePasskeyRotateAuthorizePayload(value: unknown, location: PasskeyRotateLocation, now = Date.now()): PasskeyRotateAuthorizePayload {
  return checked(() => {
    const p = exact(value, ["context", "wrapMeta"], ["existingProviderId"])
    const context = parseContext(p.context, location, PASSKEY_ROTATE_AUTHORIZE_PURPOSE, now) as PasskeyRotateAuthorizeContext
    if (context.mode === undefined && Object.hasOwn(p, "existingProviderId")) {
      invalid("existingProviderId is not valid on legacy rotation")
    }
    const existingProviderId = parseOptionalProviderId(p.existingProviderId)
    const wrapMeta = text(p.wrapMeta, MAX_JSON)
    const maxCopies = context.mode === "replace" ? 2 : 1
    const meta = baseRoot(wrapMeta, false, { minCopies: 1, maxCopies })
    if ((meta.rp_id !== undefined && meta.rp_id !== location.hostname) || rootWrapMetaSha256(wrapMeta) !== context.oldRootSha256) {
      invalid("old rotation root mismatch")
    }
    if (context.mode === "replace" && meta.copies.length === 2) {
      if (context.factors.length !== 1) invalid("2-key replace requires exactly one authorizing surviving factor")
      const survivingId = context.factors[0].credentialId
      if (!meta.copies.some((copy) => copy.credential_id === survivingId)) {
        invalid("authorizing factor does not match any copy in 2-key root")
      }
    } else if (!context.factors.some((f) => f.credentialId === meta.copies[0].credential_id)) {
      invalid("old rotation root mismatch")
    }
    return {
      context,
      wrapMeta,
      ...(existingProviderId !== undefined ? { existingProviderId } : {}),
    }
  })
}

export function parsePasskeyRotateCreatePayload(value: unknown): PasskeyRotateCreatePayload {
  return checked(() => {
    const raw = exact(
      value,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "allowLegacyAppleConfirm"],
    )
    const rotationId = text(raw.rotationId, 128, TOKEN)
    const serverNonce = text(raw.serverNonce, 128, TOKEN)
    const vaultUserHandle = text(raw.vaultUserHandle, 88)
    handleBytes(vaultUserHandle)
    const authzRegistrationOptions = object(snapshot(raw.authzRegistrationOptions, MAX_JSON))
    const existingProviderId = parseOptionalProviderId(raw.existingProviderId)
    if (raw.allowLegacyAppleConfirm !== undefined && typeof raw.allowLegacyAppleConfirm !== "boolean") {
      invalid("allowLegacyAppleConfirm must be a boolean")
    }
    const allowLegacyAppleConfirm = raw.allowLegacyAppleConfirm as boolean | undefined
    const records = raw.records !== undefined ? parseRecordInputList(snapshot(raw.records, MAX_RECORDS_JSON)) : undefined
    return {
      rotationId,
      serverNonce,
      vaultUserHandle,
      authzRegistrationOptions,
      ...(records !== undefined ? { records } : {}),
      ...(existingProviderId !== undefined ? { existingProviderId } : {}),
      ...(allowLegacyAppleConfirm !== undefined ? { allowLegacyAppleConfirm } : {}),
    }
  })
}

export function parsePasskeyRotateVerifyPayload(value: unknown, location: PasskeyRotateLocation, now = Date.now()): PasskeyRotateVerifyPayload {
  return checked(() => {
    const p = exact(value, ["context", "stagedNewWrapMeta", "sampleRecord"])
    const context = parseContext(p.context, location, PASSKEY_ROTATE_VERIFY_PURPOSE, now) as PasskeyRotateVerifyContext
    const mode = context.mode
    const stagedNewWrapMeta = text(p.stagedNewWrapMeta, MAX_JSON)
    const minCopies = mode === "add" ? 2 : 1
    const maxCopies = mode === undefined ? 1 : 2
    const rawStaged = parseWrapMeta(parseJson(stagedNewWrapMeta) as WrapMeta)
    const requireEncodedHandle = mode === undefined || (mode === "replace" && rawStaged.copies.length === 1)
    const meta = baseRoot(stagedNewWrapMeta, true, { minCopies, maxCopies, requireEncodedHandle })
    if (meta.rp_id !== location.hostname || rootWrapMetaSha256(stagedNewWrapMeta) !== context.newRootSha256) {
      invalid("staged rotation root mismatch")
    }
    if (mode === "add") {
      if (meta.copies[1].credential_id !== context.factor.credentialId) {
        invalid("staged add root second copy does not match verification factor")
      }
    } else if (mode === "replace") {
      if (!meta.copies.some((copy) => copy.credential_id === context.factor.credentialId)) {
        invalid("staged replace root does not contain verification factor")
      }
    } else if (meta.copies[0].credential_id !== context.factor.credentialId) {
      invalid("staged rotation root mismatch")
    }

    if (context.protectedCount === 0) {
      if (p.sampleRecord !== null) invalid("sampleRecord must be null when protectedCount is 0")
      return { context, stagedNewWrapMeta, sampleRecord: null }
    }
    if (p.sampleRecord === null) invalid("sampleRecord is required when protectedCount > 0")
    const sampleRecord = parseSampleRecord(p.sampleRecord)
    const packed = parseJson(sampleRecord.wrap_meta)
    const unpacked = unpackProtectedRecord(sampleRecord)
    base64(unpacked.sealed.dek_nonce, 12)
    base64(unpacked.sealed.wrapped_dek, 48)
    const sampleRootHash = rootWrapMetaSha256(unpacked.vmkWrapMeta)
    const sampleBase = baseRoot(unpacked.vmkWrapMeta, false, { minCopies: 1, maxCopies: mode === undefined ? 1 : 2 })

    if (mode === "replace") {
      // In VMK-renewing replace, sampleRecord carries the staged VMK_new-wrapped DEK
      // (either spliced with stagedNewWrapMeta or alongside the old base metadata).
      if (
        (sampleRootHash !== context.newRootSha256 && sampleRootHash !== context.oldRootSha256) ||
        (sampleRootHash === context.oldRootSha256 &&
          sampleBase.copies.some((copy) => copy.credential_id === context.factor.credentialId)) ||
        (sampleBase.rp_id && sampleBase.rp_id !== location.hostname) ||
        (sampleBase.root_meta && !meta.root_meta) ||
        stableJson(packed.record_meta) !== stableJson(unpacked.recordMetadata)
      ) {
        invalid("invalid replace rotation sample or root transition")
      }
    } else if (mode === "add") {
      if (
        sampleRootHash !== context.oldRootSha256 ||
        sampleBase.copies.length !== 1 ||
        (sampleBase.rp_id && sampleBase.rp_id !== location.hostname) ||
        (sampleBase.root_meta && !meta.root_meta) ||
        sampleBase.copies[0].credential_id !== meta.copies[0].credential_id ||
        sampleBase.copies[0].credential_id === context.factor.credentialId ||
        stableJson(packed.record_meta) !== stableJson(unpacked.recordMetadata)
      ) {
        invalid("invalid add rotation sample or root transition")
      }
    } else {
      if (
        sampleRootHash !== context.oldRootSha256 ||
        (sampleBase.rp_id && sampleBase.rp_id !== location.hostname) ||
        (sampleBase.root_meta && !meta.root_meta) ||
        sampleBase.copies[0].credential_id === context.factor.credentialId ||
        stableJson(packed.record_meta) !== stableJson(unpacked.recordMetadata)
      ) {
        invalid("invalid rotation sample or root transition")
      }
    }
    return { context, stagedNewWrapMeta, sampleRecord }
  })
}

export function parsePasskeyRotateRevokePayload(value: unknown): PasskeyRotateRevokePayload {
  return checked(() => {
    const raw = exact(value, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"])
    const rotationId = text(raw.rotationId, 128, TOKEN)
    const records = parseRecordInputList(snapshot(raw.records, MAX_RECORDS_JSON))
    const sampleRecord =
      raw.sampleRecord === undefined || raw.sampleRecord === null
        ? raw.sampleRecord
        : parseRevokeSampleRecord(raw.sampleRecord)
    const vaultUserHandle = raw.vaultUserHandle !== undefined ? text(raw.vaultUserHandle, 256) : undefined
    return {
      rotationId,
      records,
      ...(sampleRecord !== undefined ? { sampleRecord } : {}),
      ...(vaultUserHandle !== undefined ? { vaultUserHandle } : {}),
    }
  })
}

function sandboxLocation(context: RotationContext): PasskeyRotateLocation {
  // In the browser always re-bind to the actual sandbox, even for a caller
  // bypassing the RPC parser. Pure unit tests have no global Location.
  return globalThis.location ?? { hostname: context.rpId, origin: context.origin }
}

function validateAssertion(value: SerializedCredential, context: SignedContext, credentialId: string): SerializedCredential {
  try {
    const assertion = snapshot(value, MAX_JSON * 4)
    exact(assertion, ["type", "id", "rawId", "response"])
    const response = exact(assertion.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"])
    const client = parseJson(new TextDecoder("utf-8", { fatal: true }).decode(base64(response.clientDataJSON, 1, MAX_JSON)))
    const challenge = context.purpose === PASSKEY_ROTATE_AUTHORIZE_PURPOSE
      ? passkeyRotateAuthorizeChallengeBytes(context) : passkeyRotateVerifyChallengeBytes(context)
    const auth = base64(response.authenticatorData, 37, MAX_JSON)
    if (assertion.type !== "public-key" || assertion.rawId !== credentialId || assertion.id !== base64url(base64(credentialId, 1, 1023)) ||
        client.type !== "webauthn.get" || client.origin !== context.origin || client.challenge !== base64url(challenge) ||
        (auth[32] & 5) !== 5 || !equalBytes(auth.subarray(0, 32), sha256(utf8.encode(context.rpId)))) {
      invalid("rotation assertion binding mismatch")
    }
    base64(response.signature, 1, MAX_JSON)
    if (response.userHandle !== null) base64(response.userHandle, 1, 64)
    return assertion
  } catch {
    throw new RpcError("authorization_result_invalid", "invalid passkey rotation assertion")
  }
}

async function authenticatedMetadata(context: SignedContext, wrapMeta: string, vmk: Uint8Array): Promise<VaultRootMetadata | null> {
  const sig = context.daemonSignature
  try {
    const opened = await openRootMetadata(wrapMeta, vmk)
    if (!opened && !sig) return null
    if (opened && sig && verifyDaemonBindingSignature({
      rootMetadata: rootMetadata(opened), keyId: sig.keyId, signature: sig.value,
      message: PASSKEY_ROTATE_CONTEXT_SIG_DOMAIN + unsignedJson(context),
    })) return opened
  } catch {
    // Authentication failures (including a corrupt box or missing pin) are indistinguishable to the parent.
  }
  throw new RpcError("context_signature_invalid", "rotation daemon signature is invalid")
}

// The slot stays reachable during both async transitions, so a reset can wipe
// custody immediately. A stale continuation must never publish or erase a successor.
type RotationSession = {
  rotationId: string
  mode?: PasskeyRotateMode
  rpId: string
  vaultHost: string
  oldWrapMeta: string
  oldCopies: PasskeyPrfCopy[]
  oldCredentialId: string
  authorizingCopyIndex: number
  authorizingCopyNonce: string
  oldPrfSalt: Uint8Array | null
  authorizingPrfOutput: Uint8Array | null
  existingProviderId: PasskeyProviderId | null
  oldVaultUserHandle?: string
  oldUserId: string | null
  oldVmk: Uint8Array | null
  existingRootMeta: VaultRootMetadata | null
  protectedCount: number
  phase: "authorizing" | "authorized" | "creating" | "revoking"
  expiresAtMs: number
  controller: AbortController
  timer?: ReturnType<typeof setTimeout>
}
let active: RotationSession | null = null
let generation = 0

/** Capture after the initial lock, before starting the Tap 1 WebAuthn request. */
export function getPasskeyRotateGeneration(): number {
  return generation
}

function destroy(session: RotationSession, reason: string): void {
  if (active === session) active = null
  clearTimeout(session.timer)
  session.oldVmk?.fill(0)
  session.oldVmk = null
  session.authorizingPrfOutput?.fill(0)
  session.authorizingPrfOutput = null
  session.oldPrfSalt?.fill(0)
  session.oldPrfSalt = null
  session.controller.abort(new RpcError("authorization_cancelled", reason, true))
}

export function cancelPasskeyRotateSession(reason = "passkey rotation cancelled"): void {
  ++generation
  if (active) destroy(active, reason)
}

onVaultLifecycleReset(() => cancelPasskeyRotateSession("vault lifecycle reset"))

export function hasActivePasskeyRotateSession(): boolean {
  return active !== null
}

function assertCurrent(session: RotationSession, now = Date.now()): void {
  if (active !== session || session.controller.signal.aborted) {
    throw new RpcError("authorization_cancelled", "passkey rotation cancelled", true)
  }
  if (!Number.isFinite(now) || now >= session.expiresAtMs) {
    destroy(session, "passkey rotation expired")
    throw new RpcError("context_expired", "passkey rotation expired", true)
  }
}

function authorized(rotationId: string, now?: number): RotationSession {
  const session = active
  if (!session || session.rotationId !== rotationId || session.phase !== "authorized") {
    throw new RpcError("rotation_session_invalid", "no matching authorized rotation", true)
  }
  assertCurrent(session, now)
  return session
}

export function assertActivePasskeyRotateSession(rotationId: string, now?: number): void {
  authorized(rotationId, now)
}

export function getActivePasskeyRotateSessionSignal(rotationId: string): AbortSignal {
  return authorized(rotationId).controller.signal
}

export function getActivePasskeyRotateVaultHost(rotationId: string, now?: number): string {
  return authorized(rotationId, now).vaultHost
}

export function getActivePasskeyRotateRemainingMs(rotationId: string, now = Date.now()): number {
  const session = authorized(rotationId, now)
  return Math.max(1, session.expiresAtMs - now)
}

export function getActivePasskeyRotateMode(rotationId: string, now?: number): PasskeyRotateMode | undefined {
  return authorized(rotationId, now).mode
}

/**
 * Returns the shared base64 `prf_salt` (`S_old`) for operations that must
 * preserve the root's salt (`add` and 2-key `replace`), or `undefined` when
 * the popup should generate a fresh random 32B salt (legacy and 1-key `replace`).
 */
export function getActivePasskeyRotatePrfSalt(rotationId: string, now?: number): string | undefined {
  const session = authorized(rotationId, now)
  if ((session.mode === "add" || (session.mode === "replace" && session.oldCopies.length === 2)) && session.oldPrfSalt) {
    return bytesToBase64(session.oldPrfSalt)
  }
  return undefined
}

function distinctHandle(session: RotationSession, handle: string): void {
  const next = checked(() => handleBytes(handle))
  const old = session.oldVaultUserHandle
  // Compare bytes, not padding or alphabet. A historical root label need not
  // be base64; WebAuthn's assertion userHandle identifies the resident account.
  let decodedOld: Uint8Array | undefined
  if (old) {
    try { decodedOld = base64ToBytes(old) } catch { /* legacy text scope */ }
  }
  if ((old && (old === handle || equalBytes(utf8.encode(old), next))) || (decodedOld && equalBytes(decodedOld, next)) ||
      (session.oldUserId && equalBytes(base64ToBytes(session.oldUserId), next))) {
    throw new RpcError("rotation_user_handle_reused", "replacement requires a distinct user handle")
  }
}

function decodeDescriptorCredentialId(value: unknown): Uint8Array {
  const encoded = text(value, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/)
  if (/[+/]/.test(encoded) && /[-_]/.test(encoded)) invalid("mixed excludeCredentials id alphabets")
  const bytes = base64ToBytes(encoded)
  const standard = encoded.replace(/-/g, "+").replace(/_/g, "/")
  const canonical = bytesToBase64(bytes)
  if (!bytes.length || bytes.length > 1023 || (standard !== canonical && standard !== canonical.replace(/=+$/, ""))) {
    invalid("invalid excludeCredentials id encoding")
  }
  return bytes
}

/** Call before credentials.create: supplied WebAuthn user.id overrides the root scope. */
export function assertReplacementPasskeyCreationAllowed(payload: PasskeyRotateCreatePayload, now?: number): void {
  const session = authorized(payload.rotationId, now)
  if (session.mode === undefined) {
    if (
      payload.records !== undefined ||
      payload.existingProviderId !== undefined ||
      payload.allowLegacyAppleConfirm !== undefined
    ) {
      invalid("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm")
    }
  }
  if (session.mode !== "replace" && payload.records !== undefined) {
    invalid("records are only accepted in replace mode")
  }
  if (
    session.existingProviderId !== null &&
    payload.existingProviderId !== undefined &&
    payload.existingProviderId !== session.existingProviderId
  ) {
    invalid("existingProviderId mismatch between authorize and create")
  }
  const retainsVaultUserHandle = session.mode === "add" || (session.mode === "replace" && session.oldCopies.length === 2)
  if (!retainsVaultUserHandle) {
    distinctHandle(session, payload.vaultUserHandle)
  } else if (!session.oldVaultUserHandle) {
    distinctHandle(session, payload.vaultUserHandle)
  }
  const options = payload.authzRegistrationOptions
  const webauthn = Object.hasOwn(options, "webauthn") ? object(options.webauthn) : options
  distinctHandle(session, text(object(webauthn.user).id, 88))
  if (session.mode === "add" || (session.mode === "replace" && session.oldCopies.length === 2)) {
    const exclude = webauthn.excludeCredentials
    if (!Array.isArray(exclude) || exclude.length !== 1) {
      invalid("excludeCredentials must contain strictly the single surviving/existing credential")
    }
    const entry = object(exclude[0])
    if (entry.type !== "public-key") {
      invalid("excludeCredentials entry must have type public-key")
    }
    const excludedBytes = checked(() => decodeDescriptorCredentialId(entry.id))
    const expectedBytes = base64ToBytes(session.oldCredentialId)
    if (!equalBytes(excludedBytes, expectedBytes)) {
      invalid("excludeCredentials id must match the surviving/existing credential")
    }
  } else if (session.mode === "replace" && session.oldCopies.length === 1) {
    const exclude = webauthn.excludeCredentials
    if (exclude !== undefined && (!Array.isArray(exclude) || exclude.length !== 0)) {
      invalid("1-key replace must not exclude existing credentials")
    }
  }
}

/** Tap 1. The caller owns the original WebAuthn PRF buffer and must wipe it too. */
export async function beginAuthorizedRotationSession(
  input: PasskeyRotateAuthorizePayload & AssertionInput & { expectedGeneration?: number },
) {
  // Reject late prompt results before copying the PRF or unwrapping any VMK.
  // Once the slot is installed, assertCurrent fences every async continuation.
  if (input.expectedGeneration !== undefined && input.expectedGeneration !== generation) {
    throw new RpcError("authorization_cancelled", "passkey rotation cancelled", true)
  }
  const now = input.now ?? Date.now()
  const { context, wrapMeta, existingProviderId } = parsePasskeyRotateAuthorizePayload(
    {
      context: input.context,
      wrapMeta: input.wrapMeta,
      ...(input.existingProviderId !== undefined ? { existingProviderId: input.existingProviderId } : {}),
    },
    sandboxLocation(input.context),
    now,
  )
  const meta = parseWrapMeta(wrapMeta)
  let authorizingCopyIndex = 0
  if (context.mode === "replace" && meta.copies.length === 2) {
    const targetCredId = context.factors[0].credentialId
    authorizingCopyIndex = meta.copies.findIndex((copy) => copy.credential_id === targetCredId)
    if (authorizingCopyIndex < 0) invalid("authorizing factor not found in 2-key root")
  }
  const authorizingCopy = meta.copies[authorizingCopyIndex]
  const oldCredentialId = authorizingCopy.credential_id!
  const assertion = validateAssertion(input.assertion, context, oldCredentialId)
  const needsSharedSaltAndPrf = context.mode === "add" || (context.mode === "replace" && meta.copies.length === 2)

  const session: RotationSession = {
    rotationId: context.rotationId,
    ...(context.mode !== undefined ? { mode: context.mode } : {}),
    rpId: context.rpId,
    vaultHost: context.vaultHost,
    oldWrapMeta: wrapMeta,
    oldCopies: meta.copies.map((copy) => ({ ...copy })),
    oldCredentialId,
    authorizingCopyIndex,
    authorizingCopyNonce: authorizingCopy.nonce,
    oldPrfSalt: needsSharedSaltAndPrf ? base64ToBytes(authorizingCopy.prf_salt) : null,
    authorizingPrfOutput: needsSharedSaltAndPrf ? new Uint8Array(input.prfOutput) : null,
    existingProviderId: existingProviderId ?? null,
    oldVaultUserHandle: meta.vault_user_handle,
    oldUserId: assertion.response.userHandle as string | null,
    oldVmk: null,
    existingRootMeta: null,
    protectedCount: context.protectedCount,
    phase: "authorizing",
    controller: new AbortController(),
    expiresAtMs: Math.min(now + PASSKEY_ROTATE_SESSION_TTL_MS, Date.parse(context.expiresAt)),
  }
  const prfOutput = new Uint8Array(input.prfOutput)
  const previous = active
  ++generation
  active = session
  if (previous) destroy(previous, "rotation superseded")
  try {
    assertCurrent(session, input.now)
    session.timer = setTimeout(() => destroy(session, "passkey rotation expired"), session.expiresAtMs - (input.now ?? Date.now()))
    const vmk = await unwrapVmk(wrapMeta, { kind: "passkey", prfOutput, prfSalt: input.prfSalt, ...serializedAssertionFactor(assertion) })
    session.oldVmk = vmk
    assertCurrent(session, input.now)
    session.existingRootMeta = await authenticatedMetadata(context, wrapMeta, vmk)
    assertCurrent(session, input.now)
    session.phase = "authorized"
    return { rotationId: context.rotationId, challengeId: context.challengeId, assertion }
  } catch (error) {
    destroy(session, "rotation authorization failed")
    throw error
  } finally {
    prfOutput.fill(0)
  }
}

async function rewrapAllRecords(
  records: PasskeyRotateRecordInput[],
  oldVmk: Uint8Array,
  newVmkBytes: Uint8Array,
  session: RotationSession,
  now?: number,
): Promise<{ rewrappedRecords: PasskeyRotateRewrappedRecord[]; rewrappedDigest: string }> {
  if (session.protectedCount === 0) {
    if (records.length !== 0) invalid("records must be empty when protectedCount is 0")
    return { rewrappedRecords: [], rewrappedDigest: EMPTY_REWRAPPED_RECORDS_DIGEST }
  }
  if (records.length < session.protectedCount) {
    invalid("rotation records count is smaller than protectedCount")
  }
  const rewrapped: PasskeyRotateRewrappedRecord[] = []
  for (const rec of records) {
    const aadName = recordAadName(rec.name, rec.field)
    const ctx = protectedRecordContextFromMetadata(aadName, rec.record_meta ?? undefined)
    const next = await rewrapProtectedDek(
      { dek_nonce: rec.dek_nonce, wrapped_dek: rec.wrapped_dek },
      oldVmk,
      newVmkBytes,
      ctx,
    )
    assertCurrent(session, now)
    rewrapped.push({
      record_key: rec.record_key,
      name: rec.name,
      field: rec.field,
      dek_nonce: next.dek_nonce,
      wrapped_dek: next.wrapped_dek,
    })
  }
  const sorted = canonicalizeRewrappedRecords(rewrapped)
  const digest = computeRewrappedRecordsDigest(sorted)
  return { rewrappedRecords: sorted, rewrappedDigest: digest }
}

type ReplacementInput = Omit<PasskeyRotateCreatePayload, "authzRegistrationOptions"> & PrfInput & {
  rpId: string
  createdCredential: { credentialId: string }
  createdRegistration?: AuthzRegistration
}

export type ReplacementCreationResult = {
  rotationId: string
  newWrapMeta: string
  tag1: string
  rewrappedRecords?: PasskeyRotateRewrappedRecord[]
  rewrappedDigest?: string
  provider?: PasskeyProviderClassification
}

function inspectBoundRegistration(registration: AuthzRegistration, credentialId: string): PasskeyProviderClassification {
  const regCred =
    "credential" in registration && registration.credential
      ? registration.credential
      : (registration as SerializedCredential)
  if (typeof regCred.rawId !== "string" || !credentialIdsEqual(regCred.rawId, credentialId)) {
    throw new RpcError("authorization_result_invalid", "registration rawId does not match created credentialId")
  }
  return inspectAttestationRegistration(registration)
}

/** Tap 2 consumes the slot and the supplied PRF output, including on failure. */
export async function completeReplacementPasskeyCreation(input: ReplacementInput): Promise<ReplacementCreationResult> {
  const { rotationId, serverNonce, vaultUserHandle, rpId, prfOutput, prfSalt, now } = input
  // Consume the available slot on *any* attempted completion, even a wrong ID.
  // A concurrent duplicate cannot take ownership away from the original claimant.
  const claimed = active?.phase === "authorized" ? active : null
  let temporary: Uint8Array | undefined
  let temporary2: Uint8Array | undefined
  let vmkNew: Uint8Array | undefined
  try {
    const session = authorized(rotationId, now)
    session.phase = "creating"
    const oldVmk = session.oldVmk!
    text(serverNonce, 128, TOKEN)
    const credentialId = input.createdCredential.credentialId
    checked(() => base64(credentialId, 1, 1023))
    if (rpId !== session.rpId) invalid("replacement RP mismatch")
    if (session.oldCopies.some((copy) => copy.credential_id !== undefined && credentialIdsEqual(copy.credential_id, credentialId))) {
      invalid("replacement credential matches an existing credential")
    }

    if (
      session.existingProviderId !== null &&
      input.existingProviderId !== undefined &&
      input.existingProviderId !== session.existingProviderId
    ) {
      invalid("existingProviderId mismatch between authorize and create")
    }
    const effectiveExistingProviderId = input.existingProviderId ?? session.existingProviderId

    // --- Path A: Legacy 1-key rotation (mode === undefined) ---
    if (session.mode === undefined) {
      if (
        input.records !== undefined ||
        input.existingProviderId !== undefined ||
        input.allowLegacyAppleConfirm !== undefined
      ) {
        invalid("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm")
      }
      distinctHandle(session, vaultUserHandle)
      const metadata = session.existingRootMeta
      const factor = { kind: "passkey" as const, prfOutput, prfSalt, credentialId }
      const base = await buildWrapMeta(oldVmk, [factor])
      assertCurrent(session, now)
      let newWrapMeta = withWrapMetaMetadata(base, { rpId, vaultUserHandle })
      if (metadata) {
        const box = await protectRootMetadata(oldVmk, metadata, newWrapMeta)
        assertCurrent(session, now)
        newWrapMeta = withRootMetadata(newWrapMeta, box)
        const reopened = await openRootMetadata(newWrapMeta, oldVmk)
        assertCurrent(session, now)
        if (stableJson(reopened) !== stableJson(metadata)) invalid("replacement metadata did not authenticate")
      }
      temporary = await unwrapVmk(newWrapMeta, factor)
      assertCurrent(session, now)
      if (!equalBytes(temporary, oldVmk)) invalid("replacement VMK did not authenticate")
      temporary.fill(0)
      temporary = undefined
      const tag1 = await computePasskeyRotateProofTag(oldVmk, { rotationId, serverNonce, newWrapMeta })
      assertCurrent(session, now)
      return { rotationId, newWrapMeta, tag1 }
    }

    // Explicit mode ("add" | "replace") MUST supply createdRegistration so
    // AAGUID / provider-independence checks can never be skipped.
    if (!input.createdRegistration) {
      throw new RpcError("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation")
    }

    // --- Path B: Mode "add" (1 -> 2, VMK unchanged) ---
    if (session.mode === "add") {
      if (input.records !== undefined) invalid("add mode does not accept records")
      if (!session.oldPrfSalt || !session.authorizingPrfOutput || session.oldCopies.length !== 1) {
        invalid("add session state is incomplete")
      }
      if (prfSalt.length !== 32 || !equalBytes(prfSalt, session.oldPrfSalt)) {
        invalid("add passkey must use the existing shared prf_salt")
      }
      if (equalBytes(prfOutput, session.authorizingPrfOutput)) {
        throw new RpcError("passkey_same_store", "second passkey returned identical PRF output")
      }
      const provider = assertIndependentPasskeyStore(
        effectiveExistingProviderId,
        inspectBoundRegistration(input.createdRegistration, credentialId),
        { allowLegacyAppleConfirm: input.allowLegacyAppleConfirm === true },
      )
      const copy0 = { ...session.oldCopies[0] }
      const copy0Nonce = base64ToBytes(copy0.nonce)
      const copy1 = await buildPasskeyCopy(
        oldVmk,
        { kind: "passkey", prfOutput, prfSalt: session.oldPrfSalt, credentialId },
        { forbiddenNonces: [copy0Nonce] },
      )
      assertCurrent(session, now)
      const base = JSON.stringify({ v: 1, copies: [copy0, copy1] } satisfies WrapMeta)
      const retainedHandle = session.oldVaultUserHandle ?? vaultUserHandle
      if (!session.oldVaultUserHandle) distinctHandle(session, retainedHandle)
      let newWrapMeta = withWrapMetaMetadata(base, { rpId, vaultUserHandle: retainedHandle })
      if (session.existingRootMeta) {
        const box = await protectRootMetadata(oldVmk, session.existingRootMeta, newWrapMeta)
        assertCurrent(session, now)
        newWrapMeta = withRootMetadata(newWrapMeta, box)
        const reopened = await openRootMetadata(newWrapMeta, oldVmk)
        assertCurrent(session, now)
        if (stableJson(reopened) !== stableJson(session.existingRootMeta)) invalid("add metadata did not authenticate")
      }
      // Self-test unwrap BOTH copies against VMK before wiping authorizingPrfOutput.
      temporary = await unwrapVmk(newWrapMeta, {
        kind: "passkey",
        prfOutput: session.authorizingPrfOutput,
        prfSalt: session.oldPrfSalt,
        credentialId: copy0.credential_id,
      })
      assertCurrent(session, now)
      if (!equalBytes(temporary, oldVmk)) invalid("existing copy VMK self-test failed")
      temporary.fill(0)
      temporary = undefined

      temporary2 = await unwrapVmk(newWrapMeta, {
        kind: "passkey",
        prfOutput,
        prfSalt: session.oldPrfSalt,
        credentialId,
      })
      assertCurrent(session, now)
      if (!equalBytes(temporary2, oldVmk)) invalid("new copy VMK self-test failed")
      temporary2.fill(0)
      temporary2 = undefined

      if (rootWrapMetaSha256(newWrapMeta) === rootWrapMetaSha256(session.oldWrapMeta)) {
        invalid("add rotation did not produce a new root")
      }
      const tag1 = await computePasskeyRotateProofTag(oldVmk, { rotationId, serverNonce, newWrapMeta, mode: "add" })
      assertCurrent(session, now)
      return {
        rotationId,
        newWrapMeta,
        tag1,
        ...(provider ? { provider } : {}),
      }
    }

    // --- Path C: Mode "replace" (1 -> 1 or 2 -> 2, VMK-renewing) ---
    const parsedRecords = input.records !== undefined ? parseRecordInputList(input.records) : []
    vmkNew = newVmk()
    if (equalBytes(vmkNew, oldVmk)) {
      vmkNew.fill(0)
      vmkNew = newVmk()
    }
    if (equalBytes(vmkNew, oldVmk)) invalid("fresh VMK collided with old VMK")

    const isTwoKey = session.oldCopies.length === 2
    let provider: PasskeyProviderClassification
    let base: string
    let nextVaultUserHandle: string

    if (isTwoKey) {
      if (!session.oldPrfSalt || !session.authorizingPrfOutput) {
        invalid("2-key replace session state is incomplete")
      }
      if (prfSalt.length !== 32 || !equalBytes(prfSalt, session.oldPrfSalt)) {
        invalid("2-key replace must keep the existing shared prf_salt")
      }
      if (equalBytes(prfOutput, session.authorizingPrfOutput)) {
        throw new RpcError("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey")
      }
      provider = assertIndependentPasskeyStore(
        effectiveExistingProviderId,
        inspectBoundRegistration(input.createdRegistration, credentialId),
        { allowLegacyAppleConfirm: input.allowLegacyAppleConfirm === true },
      )
      const oldSurvivingNonce = base64ToBytes(session.authorizingCopyNonce)
      const copySurvivingNew = await buildPasskeyCopy(
        vmkNew,
        {
          kind: "passkey",
          prfOutput: session.authorizingPrfOutput,
          prfSalt: session.oldPrfSalt,
          credentialId: session.oldCredentialId,
        },
        { forbiddenNonces: [oldSurvivingNonce] },
      )
      assertCurrent(session, now)
      const survivingNewNonce = base64ToBytes(copySurvivingNew.nonce)
      if (equalBytes(survivingNewNonce, oldSurvivingNonce)) {
        invalid("surviving copy nonce did not change during VMK renewal")
      }
      const copyNew = await buildPasskeyCopy(
        vmkNew,
        { kind: "passkey", prfOutput, prfSalt: session.oldPrfSalt, credentialId },
        { forbiddenNonces: [oldSurvivingNonce, survivingNewNonce] },
      )
      assertCurrent(session, now)
      base = JSON.stringify({ v: 1, copies: [copySurvivingNew, copyNew] } satisfies WrapMeta)
      nextVaultUserHandle = session.oldVaultUserHandle ?? vaultUserHandle
      if (!session.oldVaultUserHandle) distinctHandle(session, nextVaultUserHandle)
    } else {
      distinctHandle(session, vaultUserHandle)
      const oldSalt = base64ToBytes(session.oldCopies[0].prf_salt)
      if (prfSalt.length !== 32 || equalBytes(prfSalt, oldSalt)) {
        invalid("1-key replace requires a fresh 32-byte prf_salt")
      }
      provider = inspectBoundRegistration(input.createdRegistration, credentialId)
      base = await buildWrapMeta(vmkNew, [{ kind: "passkey", prfOutput, prfSalt, credentialId }])
      assertCurrent(session, now)
      nextVaultUserHandle = vaultUserHandle
    }

    let newWrapMeta = withWrapMetaMetadata(base, { rpId, vaultUserHandle: nextVaultUserHandle })
    if (session.existingRootMeta) {
      const box = await protectRootMetadata(vmkNew, session.existingRootMeta, newWrapMeta)
      assertCurrent(session, now)
      newWrapMeta = withRootMetadata(newWrapMeta, box)
      const reopened = await openRootMetadata(newWrapMeta, vmkNew)
      assertCurrent(session, now)
      if (stableJson(reopened) !== stableJson(session.existingRootMeta)) invalid("replacement metadata did not authenticate")
    }

    // Self-test unwrap ALL copies under vmkNew BEFORE wiping authorizingPrfOutput.
    if (isTwoKey) {
      temporary = await unwrapVmk(newWrapMeta, {
        kind: "passkey",
        prfOutput: session.authorizingPrfOutput!,
        prfSalt: session.oldPrfSalt!,
        credentialId: session.oldCredentialId,
      })
      assertCurrent(session, now)
      if (!equalBytes(temporary, vmkNew)) invalid("surviving copy VMK_new self-test failed")
      temporary.fill(0)
      temporary = undefined
    }
    temporary2 = await unwrapVmk(newWrapMeta, {
      kind: "passkey",
      prfOutput,
      prfSalt: isTwoKey ? session.oldPrfSalt! : prfSalt,
      credentialId,
    })
    assertCurrent(session, now)
    if (!equalBytes(temporary2, vmkNew)) invalid("new copy VMK_new self-test failed")
    temporary2.fill(0)
    temporary2 = undefined

    if (rootWrapMetaSha256(newWrapMeta) === rootWrapMetaSha256(session.oldWrapMeta)) {
      invalid("replace rotation did not produce a new root")
    }

    const { rewrappedRecords, rewrappedDigest } = await rewrapAllRecords(parsedRecords, oldVmk, vmkNew, session, now)
    const tag1 = await computePasskeyRotateProofTag(vmkNew, {
      rotationId,
      serverNonce,
      newWrapMeta,
      mode: "replace",
      rewrappedDigest,
    })
    assertCurrent(session, now)
    return {
      rotationId,
      newWrapMeta,
      rewrappedRecords,
      rewrappedDigest,
      tag1,
      ...(provider ? { provider } : {}),
    }
  } finally {
    if (claimed) destroy(claimed, "rotation creation finished")
    vmkNew?.fill(0)
    temporary?.fill(0)
    temporary2?.fill(0)
    prfOutput.fill(0)
  }
}

/**
 * Halfway revoke (`2 -> 1`, VMK-renewing, zero extra WebAuthn tap).
 * Valid ONLY from an `authorized` 2-key `replace` session.
 * Consumes the session and wipes all key material in `finally`.
 */
export async function completeRevokePasskeyRotation(
  input: PasskeyRotateRevokePayload & { now?: number },
): Promise<PasskeyRotateRevokeResult> {
  const claimed = active?.phase === "authorized" ? active : null
  let vmkNew: Uint8Array | undefined
  let temporary: Uint8Array | undefined
  let decryptedSample: Uint8Array | undefined
  try {
    const parsed = parsePasskeyRotateRevokePayload({
      rotationId: input.rotationId,
      records: input.records,
      ...(input.sampleRecord !== undefined ? { sampleRecord: input.sampleRecord } : {}),
      ...(input.vaultUserHandle !== undefined ? { vaultUserHandle: input.vaultUserHandle } : {}),
    })
    const session = authorized(parsed.rotationId, input.now)
    if (session.mode !== "replace" || session.oldCopies.length !== 2 || !session.authorizingPrfOutput || !session.oldPrfSalt) {
      throw new RpcError("rotation_session_invalid", "revoke requires an authorized 2-key replace session")
    }
    session.phase = "revoking"
    const oldVmk = session.oldVmk!

    if (session.protectedCount === 0) {
      if (parsed.sampleRecord !== undefined && parsed.sampleRecord !== null) {
        invalid("sampleRecord must be null when protectedCount is 0")
      }
    } else if (!parsed.sampleRecord) {
      invalid("sampleRecord is required for revoke self-test when protectedCount > 0")
    }

    vmkNew = newVmk()
    if (equalBytes(vmkNew, oldVmk)) {
      vmkNew.fill(0)
      vmkNew = newVmk()
    }
    if (equalBytes(vmkNew, oldVmk)) invalid("fresh VMK collided with old VMK")

    const oldSurvivingNonce = base64ToBytes(session.authorizingCopyNonce)
    const copySurvivingNew = await buildPasskeyCopy(
      vmkNew,
      {
        kind: "passkey",
        prfOutput: session.authorizingPrfOutput,
        prfSalt: session.oldPrfSalt,
        credentialId: session.oldCredentialId,
      },
      { forbiddenNonces: [oldSurvivingNonce] },
    )
    assertCurrent(session, input.now)
    if (equalBytes(base64ToBytes(copySurvivingNew.nonce), oldSurvivingNonce)) {
      invalid("surviving copy nonce did not change during revoke VMK renewal")
    }

    const base = JSON.stringify({ v: 1, copies: [copySurvivingNew] } satisfies WrapMeta)
    const retainedHandle = session.oldVaultUserHandle ?? parsed.vaultUserHandle
    let newWrapMeta = retainedHandle
      ? withWrapMetaMetadata(base, { rpId: session.rpId, vaultUserHandle: retainedHandle })
      : JSON.stringify({ ...parseWrapMeta(base), rp_id: session.rpId } satisfies WrapMeta)

    if (session.existingRootMeta) {
      const box = await protectRootMetadata(vmkNew, session.existingRootMeta, newWrapMeta)
      assertCurrent(session, input.now)
      newWrapMeta = withRootMetadata(newWrapMeta, box)
      const reopened = await openRootMetadata(newWrapMeta, vmkNew)
      assertCurrent(session, input.now)
      if (stableJson(reopened) !== stableJson(session.existingRootMeta)) {
        invalid("revoke metadata did not authenticate")
      }
    }

    // Self-test unwrap of the surviving copy -> VMK_new.
    temporary = await unwrapVmk(newWrapMeta, {
      kind: "passkey",
      prfOutput: session.authorizingPrfOutput,
      prfSalt: session.oldPrfSalt,
      credentialId: session.oldCredentialId,
    })
    assertCurrent(session, input.now)
    if (!equalBytes(temporary, vmkNew)) invalid("surviving copy revoke VMK_new self-test failed")
    temporary.fill(0)
    temporary = undefined

    if (rootWrapMetaSha256(newWrapMeta) === rootWrapMetaSha256(session.oldWrapMeta)) {
      invalid("revoke did not produce a new root")
    }

    const { rewrappedRecords, rewrappedDigest } = await rewrapAllRecords(
      parsed.records,
      oldVmk,
      vmkNew,
      session,
      input.now,
    )

    // Self-test unwrap + decrypt sampleRecord under VMK_new when protectedCount > 0.
    if (session.protectedCount > 0 && parsed.sampleRecord) {
      const sample = parsed.sampleRecord
      const unpacked = unpackProtectedRecord(sample)
      if (rootWrapMetaSha256(unpacked.vmkWrapMeta) !== rootWrapMetaSha256(session.oldWrapMeta)) {
        invalid("revoke sampleRecord does not match old root")
      }
      let matchedInput: PasskeyRotateRecordInput | undefined
      if (sample.record_key !== undefined) {
        matchedInput = parsed.records.find((r) => r.record_key === sample.record_key)
      } else {
        matchedInput = parsed.records.find(
          (r) =>
            recordAadName(r.name, r.field) === sample.name &&
            r.dek_nonce === unpacked.sealed.dek_nonce &&
            r.wrapped_dek === unpacked.sealed.wrapped_dek,
        )
      }
      if (!matchedInput) invalid("revoke sampleRecord does not match any rewrapped record")
      if (
        matchedInput.dek_nonce !== unpacked.sealed.dek_nonce ||
        matchedInput.wrapped_dek !== unpacked.sealed.wrapped_dek ||
        recordAadName(matchedInput.name, matchedInput.field) !== sample.name
      ) {
        invalid("revoke sampleRecord metadata mismatch")
      }
      const matchedRewrapped = rewrappedRecords.find((r) => r.record_key === matchedInput!.record_key)
      if (!matchedRewrapped) invalid("revoke rewrapped record missing for sampleRecord")
      const recordContext = protectedRecordContextFromMetadata(sample.name, unpacked.recordMetadata)
      decryptedSample = await openProtected(
        {
          ciphertext: sample.ciphertext,
          nonce: sample.nonce,
          dek_nonce: matchedRewrapped.dek_nonce,
          wrapped_dek: matchedRewrapped.wrapped_dek,
        },
        vmkNew,
        recordContext,
      )
      assertCurrent(session, input.now)
      decryptedSample.fill(0)
      decryptedSample = undefined
    }

    return {
      rotation_id: session.rotationId,
      new_wrap_meta: newWrapMeta,
      rewrapped_records: rewrappedRecords,
      rewrapped_digest: rewrappedDigest,
    }
  } finally {
    if (claimed) destroy(claimed, "rotation revoke finished")
    decryptedSample?.fill(0)
    temporary?.fill(0)
    vmkNew?.fill(0)
  }
}

/** Tap 3 never consults a cached VMK. Legacy/add check DEK only; replace verifies real ciphertext under VMK_new. */
export async function verifyReplacementPasskeyProof(input: PasskeyRotateVerifyPayload & AssertionInput) {
  if (hasActivePasskeyRotateSession()) {
    throw new RpcError("rotation_fresh_sandbox_required", "verify in a fresh sandbox")
  }
  const epoch = generation
  const { context, stagedNewWrapMeta, sampleRecord } = parsePasskeyRotateVerifyPayload({
    context: input.context, stagedNewWrapMeta: input.stagedNewWrapMeta, sampleRecord: input.sampleRecord,
  }, sandboxLocation(input.context), input.now)
  const assertion = validateAssertion(input.assertion, context, context.factor.credentialId)
  const check = () => {
    if (epoch !== generation) throw new RpcError("authorization_cancelled", "rotation verification cancelled", true)
    assertFresh(Date.parse(context.expiresAt), input.now)
  }
  const prfOutput = new Uint8Array(input.prfOutput)
  let vmk2: Uint8Array | undefined
  let plaintext: Uint8Array | undefined
  try {
    vmk2 = await unwrapVmk(stagedNewWrapMeta, { kind: "passkey", prfOutput, prfSalt: input.prfSalt, ...serializedAssertionFactor(assertion) })
    check()
    await authenticatedMetadata(context, stagedNewWrapMeta, vmk2)
    check()
    if (sampleRecord !== null) {
      const unpacked = unpackProtectedRecord(sampleRecord)
      const recordContext = protectedRecordContextFromMetadata(sampleRecord.name, unpacked.recordMetadata)
      if (context.mode === "replace") {
        // VMK-renewing replace: prove VMK_new + staged rewrapped DEK decrypts real ciphertext.
        plaintext = await openProtected(unpacked.sealed, vmk2, recordContext)
        try { check() } finally {
          plaintext.fill(0)
          plaintext = undefined
        }
      } else {
        // Legacy & add (VMK unchanged): prove VMK unwraps the existing DEK without decrypting plaintext.
        const dek = await unwrapProtectedDek(unpacked.sealed, vmk2, recordContext)
        try { check() } finally { dek.fill(0) }
      }
    }
    const { rotationId, challengeId, serverNonce, mode, rewrappedDigest } = context
    const tag2 = await computePasskeyRotateProofTag(vmk2, {
      rotationId,
      serverNonce,
      newWrapMeta: stagedNewWrapMeta,
      ...(mode !== undefined ? { mode } : {}),
      ...(rewrappedDigest !== undefined ? { rewrappedDigest } : {}),
    })
    check()
    return { rotationId, challengeId, assertion, tag2 }
  } finally {
    plaintext?.fill(0)
    vmk2?.fill(0)
    prfOutput.fill(0)
  }
}
