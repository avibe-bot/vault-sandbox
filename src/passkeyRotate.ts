import { ed25519 } from "@noble/curves/ed25519.js"
import { bytesToHex, equalBytes, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import { assertStrongPasskeyPrfOutput } from "./prfWeakKey"
import { RpcError } from "./rpc"
import {
  WRAP_SCHEME,
  base64ToBytes,
  baseVmkWrapMeta,
  buildWrapMeta,
  bytesToBase64,
  openRootMetadata,
  parseWrapMeta,
  protectRootMetadata,
  protectedRecordContextFromMetadata,
  unpackProtectedRecord,
  unwrapProtectedDek,
  unwrapVmk,
  validatePasskeyCompatArray,
  verifyDaemonBindingSignature,
  withRootMetadata,
  withWrapMetaMetadata,
  type ProtectedRecordEnvelope,
  type VaultRootMetadata,
  type WrapMeta,
} from "./vaultCrypto"
import { onVaultLifecycleReset } from "./vaultLifecycle"
import type { SerializedCredential } from "./webauthn"

export const PASSKEY_ROTATE_AUTHORIZE_PURPOSE = "vault-passkey-rotate-authorize"
export const PASSKEY_ROTATE_AUTHORIZE_DOMAIN = "avibe:vault:passkey-rotate:v1\n"
export const PASSKEY_ROTATE_VERIFY_PURPOSE = "vault-passkey-rotate-verify"
export const PASSKEY_ROTATE_VERIFY_DOMAIN = "avibe:vault:passkey-rotate-verify:v1\n"
export const PASSKEY_ROTATE_CONTEXT_SIG_DOMAIN = "avibe:vault:passkey-rotate-context:v1\n"
export const PASSKEY_ROTATE_PROOF_DOMAIN = "avibe:vault:passkey-rotate-proof:v1"
const PASSKEY_ROTATE_PROOF_KEY_INFO = "avibe:vault:passkey-rotate-proof-key:v1"
export const PASSKEY_ROTATE_SESSION_TTL_MS = 5 * 60 * 1000
export const PASSKEY_ROTATE_HANDOFF_TTL_MS = 30 * 1000

type Factor = { factorId: string; credentialId: string }
type RotationContext = {
  v: 1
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
  factor: Factor
}
export type PasskeyRotateLocation = Pick<Location, "hostname" | "origin">
export type PasskeyRotateAuthorizePayload = { context: PasskeyRotateAuthorizeContext; wrapMeta: string }
export type PasskeyRotateCreatePayload = {
  rotationId: string
  serverNonce: string
  vaultUserHandle: string
  authzRegistrationOptions: Record<string, unknown>
}
export type PasskeyRotateVerifyPayload = {
  context: PasskeyRotateVerifyContext
  stagedNewWrapMeta: string
  sampleRecord: ProtectedRecordEnvelope & { name: string }
}
type PrfInput = { prfOutput: Uint8Array; prfSalt: Uint8Array; now?: number }
type AssertionInput = PrfInput & { assertion: SerializedCredential }
type SignedContext = PasskeyRotateAuthorizeContext | PasskeyRotateVerifyContext

const utf8 = new TextEncoder()
const MAX_JSON = 65_536
const SHA256_HEX = /^[0-9a-f]{64}$/
const TOKEN = /^[A-Za-z0-9_-]{16,128}$/
const ID = /^[A-Za-z0-9_-]{1,128}$/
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

const KNOWN_RECORD_ENVELOPE_KEYS = new Set(["scheme", "record_meta", "dek_nonce", "wrapped_dek"])

function validateRootFields(meta: WrapMeta, staged: boolean): WrapMeta {
  const allowed = new Set([
    "v",
    "copies",
    "rp_id",
    "vault_user_handle",
    "root_meta",
    ...(!staged ? ["scheme", "passkey_compat"] : []),
  ])
  for (const required of ["v", "copies"]) {
    if (!Object.hasOwn(meta, required)) invalid("missing rotation root field")
  }
  for (const key of Object.keys(meta)) {
    if (allowed.has(key)) continue
    // Explicitly distinguish staged-forbidden passkey_compat or record fields from unrecognized top-level extension keys.
    if (key === "passkey_compat" || KNOWN_RECORD_ENVELOPE_KEYS.has(key)) {
      invalid(`unexpected rotation root field: ${key}`)
    }
    throw new RpcError("unsupported_root_extension", `unsupported root extension key: ${key}`)
  }
  if (meta.scheme !== undefined && meta.scheme !== WRAP_SCHEME) invalid("unexpected wrap scheme")
  if (meta.copies.length !== 1) invalid("rotation requires exactly one VMK copy")
  const copy = exact(meta.copies[0], ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"])
  if (copy.kind !== "passkey" || copy.kdf !== "webauthn-prf-hkdf-sha256") invalid("unexpected VMK copy")
  base64(copy.credential_id, 1, 1023)
  base64(copy.nonce, 12)
  base64(copy.wrapped, 48)
  base64(copy.prf_salt, 32)
  if (!staged && meta.passkey_compat !== undefined) {
    validatePasskeyCompatArray(meta.passkey_compat, meta.copies[0])
  }
  if (meta.rp_id !== undefined) text(meta.rp_id, 253)
  if (meta.vault_user_handle !== undefined) {
    if (staged) handleBytes(meta.vault_user_handle)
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

function oldBaseRoot(raw: string): WrapMeta {
  return validateRootFields(parseWrapMeta(parseJson(raw) as WrapMeta), false)
}

function stagedBaseRoot(raw: string): WrapMeta {
  return validateRootFields(parseWrapMeta(parseJson(raw) as WrapMeta), true)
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
  { rotationId, serverNonce, newWrapMeta }: { rotationId: string; serverNonce: string; newWrapMeta: string },
): Promise<string> {
  if (vmk.length !== 32) invalid("invalid VMK length")
  const canonicalNewBase = checked(() => {
    parseJson(newWrapMeta)
    return stagedBaseRoot(baseVmkWrapMeta(newWrapMeta))
  })
  const message = stableJson({ domain: PASSKEY_ROTATE_PROOF_DOMAIN, rotationId, serverNonce, newWrapMeta: canonicalNewBase })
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
  ], ["daemonSignature"])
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
  if (typeof c.protectedCount !== "number" || !Number.isSafeInteger(c.protectedCount) || c.protectedCount < 1) {
    invalid("rotation requires a protected record")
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
  }
  return c as SignedContext
}

export function parsePasskeyRotateAuthorizePayload(value: unknown, location: PasskeyRotateLocation, now = Date.now()): PasskeyRotateAuthorizePayload {
  return checked(() => {
    const p = exact(value, ["context", "wrapMeta"])
    const context = parseContext(p.context, location, PASSKEY_ROTATE_AUTHORIZE_PURPOSE, now) as PasskeyRotateAuthorizeContext
    const wrapMeta = text(p.wrapMeta, MAX_JSON)
    const meta = oldBaseRoot(wrapMeta)
    if ((meta.rp_id !== undefined && meta.rp_id !== location.hostname) || rootWrapMetaSha256(wrapMeta) !== context.oldRootSha256 ||
        !context.factors.some(f => f.credentialId === meta.copies[0].credential_id)) invalid("old rotation root mismatch")
    return { context, wrapMeta }
  })
}

export function parsePasskeyRotateCreatePayload(value: unknown): PasskeyRotateCreatePayload {
  return checked(() => {
    const p = exact(snapshot(value), ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"])
    text(p.rotationId, 128, TOKEN)
    text(p.serverNonce, 128, TOKEN)
    handleBytes(p.vaultUserHandle)
    object(p.authzRegistrationOptions)
    return p as PasskeyRotateCreatePayload
  })
}

export function parsePasskeyRotateVerifyPayload(value: unknown, location: PasskeyRotateLocation, now = Date.now()): PasskeyRotateVerifyPayload {
  return checked(() => {
    const p = exact(value, ["context", "stagedNewWrapMeta", "sampleRecord"])
    const context = parseContext(p.context, location, PASSKEY_ROTATE_VERIFY_PURPOSE, now) as PasskeyRotateVerifyContext
    const stagedNewWrapMeta = text(p.stagedNewWrapMeta, MAX_JSON)
    const meta = stagedBaseRoot(stagedNewWrapMeta)
    if (meta.rp_id !== location.hostname || rootWrapMetaSha256(stagedNewWrapMeta) !== context.newRootSha256 ||
        meta.copies[0].credential_id !== context.factor.credentialId) invalid("staged rotation root mismatch")
    const record = exact(p.sampleRecord, ["name", "ciphertext", "nonce", "wrap_meta"])
    const sampleRecord = {
      name: text(record.name, 321, /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/),
      ciphertext: text(record.ciphertext, 1_500_000), nonce: text(record.nonce, 16), wrap_meta: text(record.wrap_meta, MAX_JSON),
    }
    base64(sampleRecord.nonce, 12)
    base64(sampleRecord.ciphertext, 16, 1024 * 1024 + 16)
    const packed = parseJson(sampleRecord.wrap_meta)
    const unpacked = unpackProtectedRecord(sampleRecord)
    base64(unpacked.sealed.dek_nonce, 12)
    base64(unpacked.sealed.wrapped_dek, 48)
    const old = oldBaseRoot(unpacked.vmkWrapMeta)
    if (rootWrapMetaSha256(unpacked.vmkWrapMeta) !== context.oldRootSha256 || (old.rp_id && old.rp_id !== location.hostname) ||
        (old.root_meta && !meta.root_meta) || old.copies[0].credential_id === context.factor.credentialId ||
        stableJson(packed.record_meta) !== stableJson(unpacked.recordMetadata)) invalid("invalid rotation sample or root transition")
    return { context, stagedNewWrapMeta, sampleRecord }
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
  rpId: string
  vaultHost: string
  oldCredentialId: string
  oldVaultUserHandle?: string
  oldUserId: string | null
  oldVmk: Uint8Array | null
  existingRootMeta: VaultRootMetadata | null
  phase: "authorizing" | "authorized" | "creating"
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

/** Call before credentials.create: supplied WebAuthn user.id overrides the root scope. */
export function assertReplacementPasskeyCreationAllowed(payload: PasskeyRotateCreatePayload, now?: number): void {
  const session = authorized(payload.rotationId, now)
  distinctHandle(session, payload.vaultUserHandle)
  const options = payload.authzRegistrationOptions
  const webauthn = Object.hasOwn(options, "webauthn") ? object(options.webauthn) : options
  distinctHandle(session, text(object(webauthn.user).id, 88))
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
  const { context, wrapMeta } = parsePasskeyRotateAuthorizePayload(
    { context: input.context, wrapMeta: input.wrapMeta }, sandboxLocation(input.context), now,
  )
  const meta = parseWrapMeta(wrapMeta)
  const oldCredentialId = meta.copies[0].credential_id!
  const assertion = validateAssertion(input.assertion, context, oldCredentialId)
  const session: RotationSession = {
    rotationId: context.rotationId, rpId: context.rpId, vaultHost: context.vaultHost, oldCredentialId,
    oldVaultUserHandle: meta.vault_user_handle, oldUserId: assertion.response.userHandle as string | null,
    oldVmk: null, existingRootMeta: null, phase: "authorizing", controller: new AbortController(),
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
    const vmk = await unwrapVmk(wrapMeta, {
      kind: "passkey",
      prfOutput,
      prfSalt: input.prfSalt,
      credentialId: oldCredentialId,
      uv: true,
    })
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

type ReplacementInput = Omit<PasskeyRotateCreatePayload, "authzRegistrationOptions"> & PrfInput & {
  rpId: string
  createdCredential: { credentialId: string }
}

/** Tap 2 consumes the slot and the supplied PRF output, including on failure. */
export async function completeReplacementPasskeyCreation(input: ReplacementInput) {
  const { rotationId, serverNonce, vaultUserHandle, rpId, prfOutput, prfSalt, now } = input
  // Consume the available slot on *any* attempted completion, even a wrong ID.
  // A concurrent duplicate cannot take ownership away from the original claimant.
  const claimed = active?.phase === "authorized" ? active : null
  let temporary: Uint8Array | undefined
  try {
    const session = authorized(rotationId, now)
    session.phase = "creating"
    const vmk = session.oldVmk!
    distinctHandle(session, vaultUserHandle)
    text(serverNonce, 128, TOKEN)
    const credentialId = input.createdCredential.credentialId
    checked(() => base64(credentialId, 1, 1023))
    if (rpId !== session.rpId || credentialId === session.oldCredentialId) invalid("replacement credential or RP mismatch")
    // A stripped root is indistinguishable from a legacy root. Only re-seal
    // pins authenticated by the original VMK, never ones supplied by the caller.
    const metadata = session.existingRootMeta
    const factor = { kind: "passkey" as const, prfOutput, prfSalt, credentialId }
    assertStrongPasskeyPrfOutput({ prfOutput, prfSalt, credentialId, rpId })
    const base = await buildWrapMeta(vmk, [factor])
    assertCurrent(session, now)
    let newWrapMeta = withWrapMetaMetadata(base, { rpId, vaultUserHandle })
    if (metadata) {
      const box = await protectRootMetadata(vmk, metadata, newWrapMeta)
      assertCurrent(session, now)
      newWrapMeta = withRootMetadata(newWrapMeta, box)
      const reopened = await openRootMetadata(newWrapMeta, vmk)
      assertCurrent(session, now)
      if (stableJson(reopened) !== stableJson(metadata)) invalid("replacement metadata did not authenticate")
    }
    temporary = await unwrapVmk(newWrapMeta, factor)
    assertCurrent(session, now)
    if (!equalBytes(temporary, vmk)) invalid("replacement VMK did not authenticate")
    temporary.fill(0)
    const tag1 = await computePasskeyRotateProofTag(vmk, { rotationId, serverNonce, newWrapMeta })
    assertCurrent(session, now)
    return { rotationId, newWrapMeta, tag1 }
  } finally {
    if (claimed) destroy(claimed, "rotation creation finished")
    temporary?.fill(0)
    prfOutput.fill(0)
  }
}

/** Tap 3 never consults a cached VMK or opens the sample's value ciphertext. */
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
  try {
    vmk2 = await unwrapVmk(
      stagedNewWrapMeta,
      {
        kind: "passkey",
        prfOutput,
        prfSalt: input.prfSalt,
        credentialId: context.factor.credentialId,
        uv: true,
      },
      { stagedVerification: true },
    )
    check()
    await authenticatedMetadata(context, stagedNewWrapMeta, vmk2)
    check()
    const unpacked = unpackProtectedRecord(sampleRecord)
    const recordContext = protectedRecordContextFromMetadata(sampleRecord.name, unpacked.recordMetadata)
    const dek = await unwrapProtectedDek(unpacked.sealed, vmk2, recordContext)
    try { check() } finally { dek.fill(0) }
    const { rotationId, challengeId, serverNonce } = context
    const tag2 = await computePasskeyRotateProofTag(vmk2, { rotationId, serverNonce, newWrapMeta: stagedNewWrapMeta })
    check()
    return { rotationId, challengeId, assertion, tag2 }
  } finally {
    vmk2?.fill(0)
    prfOutput.fill(0)
  }
}
