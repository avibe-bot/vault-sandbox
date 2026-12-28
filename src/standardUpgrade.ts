import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import { RpcError } from "./rpc"
import {
  BLIND_BOX_SCHEME,
  base64ToBytes,
  bytesToBase64,
  generateStandardUpgradeKeypair,
  openProtected,
  packProtectedRecord,
  protectedRecordContextFromMetadata,
  sealProtected,
  unpackProtectedRecord,
  type BlindBox,
  type ProtectedRecordEnvelope,
  type StandardUpgradeKeypair,
} from "./vaultCrypto"
import {
  assertPasskeyPrfWithAssertion,
  serializeAssertionCredential,
  type SerializedCredential,
} from "./webauthn"
import { onVaultLifecycleReset, sameVaultRoot } from "./vaultLifecycle"

// Frozen producer/consumer contract v1 for Standard-to-Protected secret conversion.
// The sandbox owns the ephemeral X25519 keypair, enforces that the signed server
// context binds that exact sandbox-generated recipient key before prompting the
// Passkey, opens avault rebox blind boxes into raw Uint8Array buffers inside this
// origin only, seals under VMK, and byte-for-byte self-verifies every sealed
// envelope before zeroing plaintext and returning ciphertext envelopes.
export const STANDARD_UPGRADE_PURPOSE = "vault-standard-upgrade" as const
export const STANDARD_UPGRADE_DOMAIN = "avibe:vault:standard-upgrade:v1\n"
export const MAX_STANDARD_UPGRADE_CONTEXT_BYTES = 65_536
export const MAX_STANDARD_UPGRADE_FIELDS = 128
export const STANDARD_UPGRADE_SESSION_TTL_MS = 5 * 60 * 1000

const ID = /^[A-Za-z0-9_-]{1,80}$/
const SHA256_HEX = /^[0-9a-f]{64}$/
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/
const SECRET_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/
const FIELD_NAME = /^[a-z][a-z0-9_]{0,63}$/

export type StandardUpgradeContext = {
  v: 1
  purpose: typeof STANDARD_UPGRADE_PURPOSE
  challengeId: string
  nonce: string
  expiresAt: string
  rpId: string
  origin: string
  target: {
    secretId: string
    name: string
    fields: string[]
  }
  recipientPublicKeySha256: string
  factors: Array<{ factorId: string; credentialId: string }>
}

export type StandardUpgradePrfUnlock = {
  credentialId: string
  credentialIds?: string[]
  prfSalt: string
}

export type StandardUpgradeLocation = Pick<Location, "origin" | "hostname">

export type StandardUpgradeAuthorizePayload = {
  upgradeSessionId: string
  context: StandardUpgradeContext
  wrapMeta: string
}

export type StandardUpgradeBlindBoxItem = {
  field: string
  name: string
  blindBox: BlindBox
}

export type StandardUpgradeCompletePayload = {
  upgradeSessionId: string
  requestId: string
  wrapMeta: string
  items: StandardUpgradeBlindBoxItem[]
}

export type StandardUpgradeSealedItem = {
  field: string
  name: string
  envelope: ProtectedRecordEnvelope
}

type AuthorizedUpgradeBinding = {
  requestId: string
  secretName: string
  fields: readonly string[]
  wrapMeta: string
}

type ActiveStandardUpgradeSession = {
  id: string
  keypair: StandardUpgradeKeypair
  createdAt: number
  controller: AbortController
  unlockingWrapMeta: string | null
  authorized: AuthorizedUpgradeBinding | null
}

let activeSession: ActiveStandardUpgradeSession | null = null
const completingSessions = new Map<string, ActiveStandardUpgradeSession>()
let invalidationGeneration = 0

function assertSessionNotCancelled(session: ActiveStandardUpgradeSession): void {
  if (!session.controller.signal.aborted) return
  const reason = session.controller.signal.reason
  if (reason instanceof RpcError) throw reason
  throw new RpcError("authorization_cancelled", "upgrade session cancelled", true)
}

function destroySession(session: ActiveStandardUpgradeSession, reason = "upgrade session cancelled"): void {
  if (!session.controller.signal.aborted) {
    session.controller.abort(new RpcError("authorization_cancelled", reason, true))
  }
  try {
    session.keypair.destroy()
  } finally {
    if (activeSession === session) activeSession = null
    if (completingSessions.get(session.id) === session) completingSessions.delete(session.id)
  }
}

function destroyCompletingSessions(reason = "upgrade session cancelled"): void {
  for (const session of [...completingSessions.values()]) {
    destroySession(session, reason)
  }
}

onVaultLifecycleReset((event) => {
  if (event.kind === "commit" || event.kind === "root-switch") {
    let invalidated = false
    if (
      activeSession &&
      (activeSession.unlockingWrapMeta === null || !sameVaultRoot(activeSession.unlockingWrapMeta, event.wrapMeta))
    ) {
      invalidated = true
      destroySession(activeSession, "vault root changed")
    }
    for (const session of [...completingSessions.values()]) {
      if (!session.authorized || !sameVaultRoot(session.authorized.wrapMeta, event.wrapMeta)) {
        invalidated = true
        destroySession(session, "vault root changed")
      }
    }
    if (invalidated) invalidationGeneration += 1
    return
  }
  invalidationGeneration += 1
  const reason = event.kind === "unload" ? "sandbox unloaded" : "vault locked"
  if (activeSession) destroySession(activeSession, reason)
  destroyCompletingSessions(reason)
})

function invalid(detail: string): never {
  throw new RpcError("standard_upgrade_context_invalid", detail)
}

function exact(value: unknown, keys: readonly string[], path: string): Record<string, unknown> {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    invalid(`${path} must be an object`)
  }
  const record = value as Record<string, unknown>
  if (Object.keys(record).length !== keys.length || !keys.every((key) => Object.hasOwn(record, key))) {
    invalid(`${path} has missing or unknown fields`)
  }
  return record
}

function labelText(value: unknown, path: string, maxChars: number): string {
  if (typeof value !== "string" || value.length === 0 || [...value].length > maxChars || CONTROL_CHARS.test(value)) {
    invalid(`${path} must be a valid nonempty label`)
  }
  return value
}

function id(value: unknown, path: string): string {
  if (typeof value !== "string" || !ID.test(value)) invalid(`${path} is not a valid ID`)
  return value
}

export function standardUpgradeBase64(value: unknown, min: number, max: number): Uint8Array {
  if (
    typeof value !== "string" ||
    value.length > 4 * Math.ceil(max / 3) ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)
  ) {
    invalid("noncanonical base64")
  }
  const bytes = base64ToBytes(value)
  if (bytes.length < min || bytes.length > max || bytesToBase64(bytes) !== value) {
    invalid("base64 length or padding is invalid")
  }
  return bytes
}

export function standardUpgradeContextMessage(context: StandardUpgradeContext): string {
  return STANDARD_UPGRADE_DOMAIN + stableJson(context)
}

export function standardUpgradeChallenge(context: StandardUpgradeContext): Uint8Array {
  return sha256(new TextEncoder().encode(standardUpgradeContextMessage(context)))
}

/** Local fail-closed expiry hint; the server's exact 120-second expiry is authoritative. */
export function standardUpgradeRemainingMs(context: StandardUpgradeContext, now = Date.now()): number {
  const remaining = Date.parse(context.expiresAt) - now
  if (!Number.isFinite(remaining)) invalid("invalid upgrade expiry")
  if (remaining <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  if (remaining > 150_000) throw new RpcError("standard_upgrade_context_clock_skew", "check this device's clock and retry", true)
  return remaining
}

export function parseStandardUpgradeContext(
  value: unknown,
  location: StandardUpgradeLocation,
  now = Date.now(),
): StandardUpgradeContext {
  try {
    const json = JSON.stringify(value)
    if (json === undefined || json.length > MAX_STANDARD_UPGRADE_CONTEXT_BYTES) {
      invalid("upgrade context exceeds its size bound")
    }
    assertCanonicalJson(value)
    const c = exact(
      value,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context",
    )
    if (c.v !== 1 || c.purpose !== STANDARD_UPGRADE_PURPOSE) invalid("unsupported upgrade context version or purpose")
    if (c.origin !== location.origin || c.rpId !== location.hostname) invalid("upgrade origin or RP does not match this sandbox")
    const expiresAt = labelText(c.expiresAt, "expiresAt", 32)
    const expiry = Date.parse(expiresAt)
    if (
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(expiresAt) ||
      !Number.isFinite(expiry) ||
      new Date(expiry).toISOString() !== expiresAt
    ) {
      invalid("upgrade expiry must be an exact UTC millisecond date")
    }
    standardUpgradeBase64(c.nonce, 32, 32)
    if (typeof c.recipientPublicKeySha256 !== "string" || !SHA256_HEX.test(c.recipientPublicKeySha256)) {
      invalid("recipientPublicKeySha256 must be 64 lowercase hex characters")
    }
    const target = exact(c.target, ["secretId", "name", "fields"], "target")
    const secretId = id(target.secretId, "target.secretId")
    const name = labelText(target.name, "target.name", 256)
    if (!SECRET_NAME.test(name)) invalid("target.name must be a valid vault secret name")
    if (!Array.isArray(target.fields) || target.fields.length === 0 || target.fields.length > MAX_STANDARD_UPGRADE_FIELDS) {
      invalid("target.fields must contain 1 to 128 fields")
    }
    let previousField = ""
    const fields = target.fields.map((entry, index) => {
      const field = labelText(entry, `target.fields[${index}]`, 64)
      if (!FIELD_NAME.test(field)) invalid(`target.fields[${index}] is not a valid field name`)
      if (field <= previousField) invalid("target.fields must be strictly sorted and unique")
      previousField = field
      return field
    })
    if (!Array.isArray(c.factors) || c.factors.length === 0) invalid("upgrade factors must be nonempty")
    const seen = new Set<string>()
    let previousFactor = ""
    const factors = c.factors.map((entry) => {
      const f = exact(entry, ["factorId", "credentialId"], "factor")
      const factorId = id(f.factorId, "factorId")
      standardUpgradeBase64(f.credentialId, 1, 1023)
      const credentialId = f.credentialId as string
      if (factorId <= previousFactor || seen.has(credentialId)) {
        invalid("upgrade factors must have unique credentials and sorted unique IDs")
      }
      previousFactor = factorId
      seen.add(credentialId)
      return { factorId, credentialId }
    })
    const context: StandardUpgradeContext = {
      v: 1,
      purpose: STANDARD_UPGRADE_PURPOSE,
      challengeId: id(c.challengeId, "challengeId"),
      nonce: c.nonce as string,
      expiresAt,
      rpId: c.rpId as string,
      origin: c.origin as string,
      target: { secretId, name, fields },
      recipientPublicKeySha256: c.recipientPublicKeySha256,
      factors,
    }
    if (new TextEncoder().encode(stableJson(context)).length > MAX_STANDARD_UPGRADE_CONTEXT_BYTES) {
      invalid("upgrade context exceeds its UTF-8 size bound")
    }
    standardUpgradeRemainingMs(context, now)
    return context
  } catch (error) {
    if (error instanceof RpcError) throw error
    invalid("upgrade context is not canonical JSON")
  }
}

export function parseAuthorizeStandardUpgradePayload(
  value: unknown,
  location: StandardUpgradeLocation,
  now = Date.now(),
): StandardUpgradeAuthorizePayload {
  const record = exact(value, ["upgradeSessionId", "context", "wrapMeta"], "payload")
  const upgradeSessionId = id(record.upgradeSessionId, "upgradeSessionId")
  if (typeof record.wrapMeta !== "string" || record.wrapMeta.length === 0) {
    throw new RpcError("invalid_payload", "wrapMeta must be a non-empty string")
  }
  const context = parseStandardUpgradeContext(record.context, location, now)
  return { upgradeSessionId, context, wrapMeta: record.wrapMeta }
}

export function parseCompleteStandardUpgradePayload(value: unknown): StandardUpgradeCompletePayload {
  const record = exact(value, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload")
  const upgradeSessionId = id(record.upgradeSessionId, "upgradeSessionId")
  const requestId = id(record.requestId, "requestId")
  if (typeof record.wrapMeta !== "string" || record.wrapMeta.length === 0) {
    throw new RpcError("invalid_payload", "wrapMeta must be a non-empty string")
  }
  if (!Array.isArray(record.items) || record.items.length === 0 || record.items.length > MAX_STANDARD_UPGRADE_FIELDS) {
    throw new RpcError("invalid_payload", "items must contain 1 to 128 blind-box entries")
  }
  const items: StandardUpgradeBlindBoxItem[] = record.items.map((entry, index) => {
    const item = exact(entry, ["field", "name", "blindBox"], `items[${index}]`)
    const field = labelText(item.field, `items[${index}].field`, 64)
    if (!FIELD_NAME.test(field)) invalid(`items[${index}].field is invalid`)
    const name = labelText(item.name, `items[${index}].name`, 320)
    const box = exact(item.blindBox, ["scheme", "enc", "ct"], `items[${index}].blindBox`)
    if (box.scheme !== BLIND_BOX_SCHEME) {
      throw new RpcError("invalid_payload", `items[${index}].blindBox has unsupported scheme`)
    }
    standardUpgradeBase64(box.enc, 32, 32)
    standardUpgradeBase64(box.ct, 16, 1024 * 1024)
    return {
      field,
      name,
      blindBox: {
        scheme: BLIND_BOX_SCHEME,
        enc: box.enc as string,
        ct: box.ct as string,
      },
    }
  })
  return { upgradeSessionId, requestId, wrapMeta: record.wrapMeta, items }
}

export function parseCancelStandardUpgradePayload(value: unknown): { upgradeSessionId?: string } {
  if (value === undefined || value === null) return {}
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new RpcError("invalid_payload", "cancel payload must be an object")
  }
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
  if (keys.length === 0) return {}
  if (keys.length !== 1 || !Object.hasOwn(record, "upgradeSessionId")) {
    throw new RpcError("invalid_payload", "cancel payload has unknown fields")
  }
  return { upgradeSessionId: id(record.upgradeSessionId, "upgradeSessionId") }
}

export function parseStandardUpgradePrfUnlock(value: unknown): StandardUpgradePrfUnlock {
  if (value === null || typeof value !== "object" || Array.isArray(value)
    || (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)) {
    invalid("prfUnlock must be an object")
  }
  const raw = value as Record<string, unknown>
  const hasList = Object.hasOwn(raw, "credentialIds")
  const record = exact(value, hasList ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock")
  standardUpgradeBase64(record.credentialId, 1, 1023)
  standardUpgradeBase64(record.prfSalt, 16, 128)
  let credentialIds: string[] | undefined
  if (hasList) {
    if (!Array.isArray(record.credentialIds) || record.credentialIds.length === 0 || record.credentialIds.length > 2) {
      invalid("prfUnlock.credentialIds must contain 1 or 2 credentials")
    }
    const seen = new Set<string>()
    credentialIds = record.credentialIds.map((entry) => {
      standardUpgradeBase64(entry, 1, 1023)
      const cred = entry as string
      if (seen.has(cred)) invalid("duplicate credentialId in prfUnlock.credentialIds")
      seen.add(cred)
      return cred
    })
    if (!seen.has(record.credentialId as string)) invalid("prfUnlock.credentialId must appear in credentialIds")
  }
  return {
    credentialId: record.credentialId as string,
    ...(credentialIds ? { credentialIds } : {}),
    prfSalt: record.prfSalt as string,
  }
}

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function standardUpgradeAssertionOptions(context: StandardUpgradeContext): PublicKeyCredentialRequestOptions {
  const remaining = standardUpgradeRemainingMs(context)
  const timeout = Math.min(120_000, Math.floor(remaining))
  if (timeout <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  return {
    challenge: new Uint8Array(standardUpgradeChallenge(context)).buffer,
    rpId: context.rpId,
    userVerification: "required",
    timeout,
    allowCredentials: context.factors.map((factor) => ({
      type: "public-key",
      id: new Uint8Array(standardUpgradeBase64(factor.credentialId, 1, 1023)).buffer,
    })),
  }
}

export function validateStandardUpgradeAssertion(value: unknown, context: StandardUpgradeContext): SerializedCredential {
  try {
    const c = exact(value, ["id", "rawId", "type", "response"], "assertion")
    const rawId = standardUpgradeBase64(c.rawId, 1, 1023)
    if (
      c.type !== "public-key" ||
      c.id !== base64url(rawId) ||
      !context.factors.some((factor) => factor.credentialId === c.rawId)
    ) {
      invalid("assertion does not identify a frozen factor")
    }
    const response = exact(c.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response")
    const clientBytes = standardUpgradeBase64(response.clientDataJSON, 1, MAX_STANDARD_UPGRADE_CONTEXT_BYTES)
    const client = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(clientBytes)) as Record<string, unknown>
    if (
      client.type !== "webauthn.get" ||
      client.challenge !== base64url(standardUpgradeChallenge(context)) ||
      client.origin !== context.origin ||
      (client.crossOrigin !== undefined && client.crossOrigin !== false)
    ) {
      invalid("assertion client data does not bind this upgrade context")
    }
    const auth = standardUpgradeBase64(response.authenticatorData, 37, MAX_STANDARD_UPGRADE_CONTEXT_BYTES)
    const expectedRpHash = sha256(new TextEncoder().encode(context.rpId))
    if ((auth[32] & 5) !== 5 || !auth.slice(0, 32).every((byte, index) => byte === expectedRpHash[index])) {
      invalid("assertion RP or UP/UV flags are invalid")
    }
    standardUpgradeBase64(response.signature, 1, MAX_STANDARD_UPGRADE_CONTEXT_BYTES)
    if (response.userHandle !== null) standardUpgradeBase64(response.userHandle, 0, MAX_STANDARD_UPGRADE_CONTEXT_BYTES)
    standardUpgradeRemainingMs(context)
    return { id: c.id as string, rawId: c.rawId as string, type: "public-key", response: { ...response } }
  } catch (error) {
    if (error instanceof RpcError && error.code !== "standard_upgrade_context_invalid") throw error
    throw new RpcError("authorization_result_invalid", "invalid standard upgrade assertion")
  }
}

/**
 * Direct call before the first await preserves transient user activation for WebAuthn.
 * When `prfUnlock` is supplied (Protected Vault currently locked), one passkey touch
 * produces both the server-verifiable UV assertion over the upgrade challenge AND
 * the PRF output needed to unwrap VMK in sandbox memory.
 */
export async function requestStandardUpgradeAssertion(
  context: StandardUpgradeContext,
  signal: AbortSignal,
  prfUnlock?: StandardUpgradePrfUnlock,
): Promise<
  | { kind: "assertion"; assertion: SerializedCredential }
  | { kind: "standard-upgrade-unlock"; assertion: SerializedCredential; prfOutput: string; prfSalt: string }
> {
  if (signal.aborted) throw signal.reason
  if (!prfUnlock) {
    const assertion = (await navigator.credentials.get({
      publicKey: standardUpgradeAssertionOptions(context),
      signal,
    })) as PublicKeyCredential | null
    if (signal.aborted) throw signal.reason
    if (!assertion) throw new Error("passkey-cancelled")
    return { kind: "assertion", assertion: validateStandardUpgradeAssertion(serializeAssertionCredential(assertion), context) }
  }
  const unlockCredIds = prfUnlock.credentialIds ?? [prfUnlock.credentialId]
  if (unlockCredIds.some((credId) => !context.factors.some((factor) => factor.credentialId === credId))) {
    throw new RpcError("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set")
  }
  const remaining = standardUpgradeRemainingMs(context)
  const timeout = Math.min(120_000, Math.floor(remaining))
  if (timeout <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  const prfSaltBytes = standardUpgradeBase64(prfUnlock.prfSalt, 16, 128)
  const res = await assertPasskeyPrfWithAssertion(
    unlockCredIds.map((credentialId) => ({ credentialId, prfSalt: prfSaltBytes })),
    context.rpId,
    standardUpgradeChallenge(context),
    signal,
    timeout,
  )
  try {
    if (signal.aborted) throw signal.reason
    const validated = validateStandardUpgradeAssertion(res.assertion, context)
    return {
      kind: "standard-upgrade-unlock",
      assertion: validated,
      prfOutput: bytesToBase64(res.prfOutput),
      prfSalt: bytesToBase64(res.prfSalt),
    }
  } finally {
    res.prfOutput.fill(0)
    prfSaltBytes.fill(0)
  }
}

function constantBytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i]
  return diff === 0
}

/**
 * Seal one upgraded field under VMK and immediately re-open and compare every byte
 * against `plaintext` before returning. Fails closed if reopening throws or any byte differs.
 */
export async function sealAndVerifyUpgradedField(input: {
  name: string
  plaintext: Uint8Array
  vmk: Uint8Array
  wrapMeta: string
  transformEnvelopeForTest?: (envelope: ProtectedRecordEnvelope) => ProtectedRecordEnvelope
}): Promise<ProtectedRecordEnvelope> {
  const recordContext = { name: input.name, kind: "static" as const }
  const sealed = await sealProtected(input.plaintext, input.vmk, recordContext)
  const rawEnvelope = packProtectedRecord(sealed, input.wrapMeta, recordContext)
  const envelope = input.transformEnvelopeForTest ? input.transformEnvelopeForTest(rawEnvelope) : rawEnvelope
  let reopened: Uint8Array | undefined
  try {
    const unpacked = unpackProtectedRecord(envelope)
    reopened = await openProtected(
      unpacked.sealed,
      input.vmk,
      protectedRecordContextFromMetadata(input.name, unpacked.recordMetadata),
    )
    if (!constantBytesEqual(reopened, input.plaintext)) {
      throw new RpcError("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification")
    }
    return envelope
  } catch (error) {
    if (error instanceof RpcError && error.code === "upgrade_self_verify_failed") throw error
    throw new RpcError("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification")
  } finally {
    reopened?.fill(0)
  }
}

function makeSessionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return `upg_${base64url(bytes)}`
}

function destroyActiveSession(reason = "upgrade session cancelled"): void {
  if (!activeSession) return
  destroySession(activeSession, reason)
}

export function clearAllStandardUpgradeSessions(): void {
  invalidationGeneration += 1
  destroyActiveSession("vault locked")
  destroyCompletingSessions("vault locked")
}

export async function beginStandardUpgradeSession(now = Date.now()): Promise<{
  upgradeSessionId: string
  recipientPublicKey: string
  recipientPublicKeySha256: string
}> {
  const generation = ++invalidationGeneration
  destroyActiveSession("upgrade session superseded")
  const keypair = await generateStandardUpgradeKeypair()
  if (invalidationGeneration !== generation) {
    keypair.destroy()
    throw new RpcError("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", true)
  }
  destroyActiveSession("upgrade session superseded")
  const upgradeSessionId = makeSessionId()
  activeSession = {
    id: upgradeSessionId,
    keypair,
    createdAt: now,
    controller: new AbortController(),
    unlockingWrapMeta: null,
    authorized: null,
  }
  return {
    upgradeSessionId,
    recipientPublicKey: keypair.publicKeyB64,
    recipientPublicKeySha256: keypair.publicKeySha256,
  }
}

function requireActiveSession(upgradeSessionId: string, now = Date.now()): ActiveStandardUpgradeSession {
  if (!activeSession || activeSession.id !== upgradeSessionId) {
    throw new RpcError("upgrade_session_invalid", "no active sandbox upgrade session matches this id")
  }
  if (now - activeSession.createdAt > STANDARD_UPGRADE_SESSION_TTL_MS) {
    invalidationGeneration += 1
    destroySession(activeSession, "upgrade session expired")
    throw new RpcError("upgrade_session_expired", "sandbox upgrade session expired", true)
  }
  return activeSession
}

export function getStandardUpgradeSessionSignal(upgradeSessionId: string, now = Date.now()): AbortSignal {
  return requireActiveSession(upgradeSessionId, now).controller.signal
}

export async function withStandardUpgradeSessionUnlocking<T>(
  upgradeSessionId: string,
  wrapMeta: string,
  operation: () => Promise<T>,
  now = Date.now(),
): Promise<T> {
  const session = requireActiveSession(upgradeSessionId, now)
  session.unlockingWrapMeta = wrapMeta
  try {
    return await operation()
  } finally {
    session.unlockingWrapMeta = null
  }
}

/**
 * Security Requirement #1: verify BEFORE prompting the Passkey that the signed
 * context's recipientPublicKeySha256 equals this sandbox session's own ephemeral
 * public key digest. A parent-supplied keypair MUST be rejected here.
 */
export function assertStandardUpgradeSessionRecipient(
  upgradeSessionId: string,
  context: StandardUpgradeContext,
  now = Date.now(),
): void {
  const session = requireActiveSession(upgradeSessionId, now)
  if (session.authorized !== null) {
    throw new RpcError("upgrade_session_used", "this sandbox upgrade session was already authorized")
  }
  if (context.recipientPublicKeySha256 !== session.keypair.publicKeySha256) {
    throw new RpcError(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key",
    )
  }
}

export function markStandardUpgradeSessionAuthorized(
  upgradeSessionId: string,
  context: StandardUpgradeContext,
  wrapMeta: string,
  now = Date.now(),
): void {
  const session = requireActiveSession(upgradeSessionId, now)
  if (context.recipientPublicKeySha256 !== session.keypair.publicKeySha256) {
    throw new RpcError(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key",
    )
  }
  session.authorized = {
    requestId: context.challengeId,
    secretName: context.target.name,
    fields: [...context.target.fields],
    wrapMeta,
  }
}

export async function completeStandardUpgradeSession(input: {
  upgradeSessionId: string
  requestId: string
  items: StandardUpgradeBlindBoxItem[]
  vmk: Uint8Array
  wrapMeta: string
  now?: number
  transformEnvelopeForTest?: (envelope: ProtectedRecordEnvelope, item: StandardUpgradeBlindBoxItem) => ProtectedRecordEnvelope
}): Promise<{ envelopes: StandardUpgradeSealedItem[] }> {
  const session = requireActiveSession(input.upgradeSessionId, input.now)
  // Detach synchronously from the active slot before any await so concurrent
  // completions on the same session id fail closed and subsequent begins use a
  // fresh slot, while keeping this in-flight completion reachable by cancel/lock.
  activeSession = null
  completingSessions.set(session.id, session)
  try {
    assertSessionNotCancelled(session)
    const bound = session.authorized
    if (!bound) {
      throw new RpcError("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized")
    }
    if (!sameVaultRoot(input.wrapMeta, bound.wrapMeta)) {
      throw new RpcError("upgrade_root_mismatch", "vault root does not match the authorized upgrade session")
    }
    if (input.requestId !== bound.requestId) {
      throw new RpcError("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge")
    }
    if (input.items.length !== bound.fields.length) {
      throw new RpcError("upgrade_fields_mismatch", "blind-box item count does not match authorized fields")
    }
    const expectedFields = new Set(bound.fields)
    const seenFields = new Set<string>()
    const seenRecordNames = new Set<string>()
    let defaultRecordUsed = false
    for (const item of input.items) {
      if (!expectedFields.has(item.field) || seenFields.has(item.field)) {
        throw new RpcError("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set")
      }
      seenFields.add(item.field)
      const isDefaultRecord = item.name === bound.secretName
      const isFieldRecord = item.name === `${bound.secretName}.${item.field}`
      if (!isDefaultRecord && !isFieldRecord) {
        throw new RpcError("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret")
      }
      if (isDefaultRecord) {
        if (defaultRecordUsed) {
          throw new RpcError("upgrade_record_name_mismatch", "multiple items claimed the default secret record name")
        }
        defaultRecordUsed = true
      }
      if (seenRecordNames.has(item.name)) {
        throw new RpcError("upgrade_record_name_mismatch", "duplicate blind-box record name")
      }
      seenRecordNames.add(item.name)
    }

    const envelopes: StandardUpgradeSealedItem[] = []
    for (const item of input.items) {
      assertSessionNotCancelled(session)
      let plaintext: Uint8Array | undefined
      try {
        try {
          plaintext = await session.keypair.openRaw(item.blindBox, input.requestId, item.name)
        } catch (error) {
          assertSessionNotCancelled(session)
          throw error
        }
        assertSessionNotCancelled(session)
        const envelope = await sealAndVerifyUpgradedField({
          name: item.name,
          plaintext,
          vmk: input.vmk,
          wrapMeta: input.wrapMeta,
          ...(input.transformEnvelopeForTest
            ? { transformEnvelopeForTest: (env: ProtectedRecordEnvelope) => input.transformEnvelopeForTest!(env, item) }
            : {}),
        })
        assertSessionNotCancelled(session)
        envelopes.push({ field: item.field, name: item.name, envelope })
      } finally {
        plaintext?.fill(0)
      }
    }
    assertSessionNotCancelled(session)
    return { envelopes }
  } finally {
    destroySession(session, "upgrade session completed")
  }
}

export function cancelStandardUpgradeSession(upgradeSessionId?: string): void {
  if (upgradeSessionId === undefined) {
    invalidationGeneration += 1
    destroyActiveSession("upgrade session cancelled")
    destroyCompletingSessions("upgrade session cancelled")
    return
  }
  const activeMatch = activeSession && activeSession.id === upgradeSessionId ? activeSession : null
  const completingMatch = completingSessions.get(upgradeSessionId) ?? null
  if (!activeMatch && !completingMatch) return
  invalidationGeneration += 1
  if (activeMatch) destroySession(activeMatch, "upgrade session cancelled")
  if (completingMatch && completingMatch !== activeMatch) {
    destroySession(completingMatch, "upgrade session cancelled")
  }
}
