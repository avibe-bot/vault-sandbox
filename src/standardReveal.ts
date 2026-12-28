import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import { RpcError } from "./rpc"
import { base64ToBytes, bytesToBase64, webAuthnPrfExtensionInput } from "./vaultCrypto"
import {
  computeStandardUvEvalProbe,
  evaluateStandardUvPrfProbe,
  parseStandardUvPrfProbe,
  serializeAssertionCredential,
  type SerializedCredential,
  type StandardUvPrfProbe,
  type StandardUvPrfProbeResult,
} from "./webauthn"

// Frozen producer/consumer contract v1 for Standard-tier owner reveal.
// The server issues an exact context bound to the secret, requested fields, and
// viewer's ephemeral X25519 public key digest; this sandbox validates it,
// prompts for a UV WebAuthn assertion on sandbox.avibe.bot, and returns the
// serialized assertion for server-side verification and single-use consumption.
export const STANDARD_REVEAL_PURPOSE = "vault-standard-reveal" as const
export const STANDARD_REVEAL_DOMAIN = "avibe:vault:standard-reveal:v1\n"
export const MAX_STANDARD_REVEAL_CONTEXT_BYTES = 65_536
export const MAX_STANDARD_REVEAL_FIELDS = 128
const ID = /^[A-Za-z0-9_-]{1,80}$/
const SHA256_HEX = /^[0-9a-f]{64}$/
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/

export type StandardRevealContext = {
  v: 1
  purpose: typeof STANDARD_REVEAL_PURPOSE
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

export type StandardRevealLocation = Pick<Location, "origin" | "hostname">

function invalid(detail: string): never {
  throw new RpcError("standard_reveal_context_invalid", detail)
}

function exact(value: unknown, keys: readonly string[], path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)
    || (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)) invalid(`${path} must be an object`)
  const record = value as Record<string, unknown>
  if (Object.keys(record).length !== keys.length || !keys.every((key) => Object.hasOwn(record, key))) invalid(`${path} has missing or unknown fields`)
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

export function standardRevealBase64(value: unknown, min: number, max: number): Uint8Array {
  if (typeof value !== "string" || value.length > 4 * Math.ceil(max / 3)
    || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) invalid("noncanonical base64")
  const bytes = base64ToBytes(value)
  if (bytes.length < min || bytes.length > max || bytesToBase64(bytes) !== value) invalid("base64 length or padding is invalid")
  return bytes
}

export function standardRevealContextMessage(context: StandardRevealContext): string {
  return STANDARD_REVEAL_DOMAIN + stableJson(context)
}

export function standardRevealChallenge(context: StandardRevealContext): Uint8Array {
  return sha256(new TextEncoder().encode(standardRevealContextMessage(context)))
}

/** Local fail-closed expiry hint; the server's exact 120-second expiry is authoritative. */
export function standardRevealRemainingMs(context: StandardRevealContext, now = Date.now()): number {
  const remaining = Date.parse(context.expiresAt) - now
  if (!Number.isFinite(remaining)) invalid("invalid reveal expiry")
  if (remaining <= 0) throw new RpcError("standard_reveal_context_expired", "reveal authorization has expired", true)
  if (remaining > 150_000) throw new RpcError("standard_reveal_context_clock_skew", "check this device's clock and retry", true)
  return remaining
}

export function parseStandardRevealContext(value: unknown, location: StandardRevealLocation, now = Date.now()): StandardRevealContext {
  try {
    const json = JSON.stringify(value)
    if (json === undefined || json.length > MAX_STANDARD_REVEAL_CONTEXT_BYTES) invalid("reveal context exceeds its size bound")
    assertCanonicalJson(value)
    const c = exact(
      value,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context",
    )
    if (c.v !== 1 || c.purpose !== STANDARD_REVEAL_PURPOSE) invalid("unsupported reveal context version or purpose")
    if (c.origin !== location.origin || c.rpId !== location.hostname) invalid("reveal origin or RP does not match this sandbox")
    const expiresAt = labelText(c.expiresAt, "expiresAt", 32)
    const expiry = Date.parse(expiresAt)
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(expiresAt)
      || !Number.isFinite(expiry) || new Date(expiry).toISOString() !== expiresAt) invalid("reveal expiry must be an exact UTC millisecond date")
    standardRevealBase64(c.nonce, 32, 32)
    if (typeof c.recipientPublicKeySha256 !== "string" || !SHA256_HEX.test(c.recipientPublicKeySha256)) {
      invalid("recipientPublicKeySha256 must be 64 lowercase hex characters")
    }
    const target = exact(c.target, ["secretId", "name", "fields"], "target")
    const secretId = id(target.secretId, "target.secretId")
    const name = labelText(target.name, "target.name", 256)
    if (!Array.isArray(target.fields) || target.fields.length === 0 || target.fields.length > MAX_STANDARD_REVEAL_FIELDS) {
      invalid("target.fields must contain 1 to 128 fields")
    }
    let previousField = ""
    const fields = target.fields.map((entry, index) => {
      const field = labelText(entry, `target.fields[${index}]`, 128)
      if (field <= previousField) invalid("target.fields must be strictly sorted and unique")
      previousField = field
      return field
    })
    if (!Array.isArray(c.factors) || c.factors.length === 0) invalid("reveal factors must be nonempty")
    const seen = new Set<string>()
    let previousFactor = ""
    const factors = c.factors.map((entry) => {
      const f = exact(entry, ["factorId", "credentialId"], "factor")
      const factorId = id(f.factorId, "factorId")
      standardRevealBase64(f.credentialId, 1, 1023)
      const credentialId = f.credentialId as string
      if (factorId <= previousFactor || seen.has(credentialId)) invalid("reveal factors must have unique credentials and sorted unique IDs")
      previousFactor = factorId
      seen.add(credentialId)
      return { factorId, credentialId }
    })
    const context: StandardRevealContext = {
      v: 1,
      purpose: STANDARD_REVEAL_PURPOSE,
      challengeId: id(c.challengeId, "challengeId"),
      nonce: c.nonce as string,
      expiresAt,
      rpId: c.rpId as string,
      origin: c.origin as string,
      target: { secretId, name, fields },
      recipientPublicKeySha256: c.recipientPublicKeySha256,
      factors,
    }
    if (new TextEncoder().encode(stableJson(context)).length > MAX_STANDARD_REVEAL_CONTEXT_BYTES) {
      invalid("reveal context exceeds its UTF-8 size bound")
    }
    standardRevealRemainingMs(context, now)
    return context
  } catch (error) {
    if (error instanceof RpcError) throw error
    invalid("reveal context is not canonical JSON")
  }
}

export function parseStandardRevealPayload(value: unknown, location: StandardRevealLocation): StandardRevealContext {
  return parseStandardRevealContext(exact(value, ["context"], "payload").context, location)
}

export type StandardRevealRpcPayload = {
  context: StandardRevealContext
  prfProbe?: StandardUvPrfProbe
}

export function parseStandardRevealRpcPayload(value: unknown, location: StandardRevealLocation): StandardRevealRpcPayload {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    invalid("payload must be an object")
  }
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
  const hasProbe = Object.hasOwn(record, "prfProbe")
  const allowed = hasProbe ? ["context", "prfProbe"] : ["context"]
  if (keys.length !== allowed.length || !allowed.every((k) => Object.hasOwn(record, k))) {
    invalid("payload has missing or unknown fields")
  }
  const context = parseStandardRevealContext(record.context, location)
  if (!hasProbe) return { context }
  const prfProbe = parseStandardUvPrfProbe(
    record.prfProbe,
    context.factors.map((factor) => factor.credentialId),
  )
  return { context, prfProbe }
}

/** Exact WebAuthn options, called synchronously inside the tap gesture: no VMK state. */
export function standardRevealAssertionOptions(
  context: StandardRevealContext,
  prfProbe?: StandardUvPrfProbe,
): PublicKeyCredentialRequestOptions {
  const remaining = standardRevealRemainingMs(context)
  const timeout = Math.min(120_000, Math.floor(remaining))
  if (timeout <= 0) throw new RpcError("standard_reveal_context_expired", "reveal authorization has expired", true)
  const options: PublicKeyCredentialRequestOptions = {
    challenge: new Uint8Array(standardRevealChallenge(context)).buffer,
    rpId: context.rpId,
    userVerification: "required",
    timeout,
    allowCredentials: context.factors.map((factor) => ({
      type: "public-key",
      id: new Uint8Array(standardRevealBase64(factor.credentialId, 1, 1023)).buffer,
    })),
  }
  if (prfProbe) {
    const evalProbe = computeStandardUvEvalProbe(prfProbe)
    try {
      options.extensions = webAuthnPrfExtensionInput(evalProbe) as AuthenticationExtensionsClientInputs
    } finally {
      evalProbe.fill(0)
    }
  }
  return options
}

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function validateStandardRevealAssertion(value: unknown, context: StandardRevealContext): SerializedCredential {
  try {
    const c = exact(value, ["id", "rawId", "type", "response"], "assertion")
    const rawId = standardRevealBase64(c.rawId, 1, 1023)
    if (c.type !== "public-key" || c.id !== base64url(rawId) || !context.factors.some((factor) => factor.credentialId === c.rawId)) {
      invalid("assertion does not identify a frozen factor")
    }
    const response = exact(c.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response")
    const clientBytes = standardRevealBase64(response.clientDataJSON, 1, MAX_STANDARD_REVEAL_CONTEXT_BYTES)
    const client = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(clientBytes)) as Record<string, unknown>
    if (client.type !== "webauthn.get" || client.challenge !== base64url(standardRevealChallenge(context)) || client.origin !== context.origin
      || (client.crossOrigin !== undefined && client.crossOrigin !== false)) {
      invalid("assertion client data does not bind this reveal context")
    }
    const auth = standardRevealBase64(response.authenticatorData, 37, MAX_STANDARD_REVEAL_CONTEXT_BYTES)
    const expectedRpHash = sha256(new TextEncoder().encode(context.rpId))
    if ((auth[32] & 5) !== 5 || !auth.slice(0, 32).every((byte, index) => byte === expectedRpHash[index])) {
      invalid("assertion RP or UP/UV flags are invalid")
    }
    standardRevealBase64(response.signature, 1, MAX_STANDARD_REVEAL_CONTEXT_BYTES)
    if (response.userHandle !== null) standardRevealBase64(response.userHandle, 0, MAX_STANDARD_REVEAL_CONTEXT_BYTES)
    standardRevealRemainingMs(context)
    return { id: c.id as string, rawId: c.rawId as string, type: "public-key", response: { ...response } }
  } catch (error) {
    if (error instanceof RpcError && error.code !== "standard_reveal_context_invalid") throw error
    throw new RpcError("authorization_result_invalid", "invalid standard reveal assertion")
  }
}

/** Direct call before the first await preserves transient user activation for WebAuthn. */
export async function requestStandardRevealAssertionWithProbe(
  context: StandardRevealContext,
  signal: AbortSignal,
  prfProbe?: StandardUvPrfProbe,
): Promise<{ assertion: SerializedCredential; prfProbe?: StandardUvPrfProbeResult }> {
  if (signal.aborted) throw signal.reason
  const evalProbe = prfProbe ? computeStandardUvEvalProbe(prfProbe) : undefined
  try {
    const publicKey = standardRevealAssertionOptions(context)
    if (evalProbe) {
      publicKey.extensions = webAuthnPrfExtensionInput(evalProbe) as AuthenticationExtensionsClientInputs
    }
    const credential = (await navigator.credentials.get({ publicKey, signal })) as PublicKeyCredential | null
    if (signal.aborted) throw signal.reason
    if (!credential) throw new Error("passkey-cancelled")
    const serialized = serializeAssertionCredential(credential)
    // UV=0 guard runs BEFORE drift classification or assertion validation so missing UV
    // always surfaces as passkey_uv_missing rather than false drift.
    let probeResult: StandardUvPrfProbeResult | undefined
    if (prfProbe && evalProbe) {
      probeResult = evaluateStandardUvPrfProbe(credential, serialized, prfProbe, evalProbe)
    }
    const validated = validateStandardRevealAssertion(serialized, context)
    return { assertion: validated, ...(probeResult ? { prfProbe: probeResult } : {}) }
  } finally {
    evalProbe?.fill(0)
  }
}

export async function requestStandardRevealAssertion(context: StandardRevealContext, signal: AbortSignal): Promise<SerializedCredential> {
  return (await requestStandardRevealAssertionWithProbe(context, signal)).assertion
}
