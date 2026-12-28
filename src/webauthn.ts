import type { PasskeyAuthFlags } from "./rpc"
import {
  base64ToBytes,
  bytesToBase64,
  copyBytes,
  webAuthnPrfExtensionInput,
  type PasskeyPrfSalt,
} from "./vaultCrypto"

const WEBAUTHN_RP_NAME = "Avibe Vault"
const DEFAULT_USER_NAME = "avibe-vault"

type JsonRecord = Record<string, unknown>

export type SerializedCredential = {
  id: string
  rawId: string
  type: string
  response: Record<string, unknown>
}

export type AuthzRegistration =
  | SerializedCredential
  | {
      challenge_id: string
      credential: SerializedCredential
    }

export type CreationOptionsResult = {
  options: PublicKeyCredentialCreationOptions
  challengeId?: string
}

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === "object" && value !== null ? (value as JsonRecord) : null
}

function bufferSource(bytes: Uint8Array): ArrayBuffer {
  const out = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(out).set(bytes)
  return out
}

function randomChallenge(): ArrayBuffer {
  return bufferSource(crypto.getRandomValues(new Uint8Array(32)))
}

function tryDecodeBase64(value: string): Uint8Array | null {
  try {
    return base64ToBytes(value)
  } catch {
    return null
  }
}

function bytesFromUnknown(value: unknown, fallbackText?: string): ArrayBuffer {
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
    return bufferSource(copyBytes(value))
  }
  if (typeof value === "string") {
    const decoded = tryDecodeBase64(value)
    return bufferSource(decoded ?? new TextEncoder().encode(value))
  }
  if (Array.isArray(value)) {
    return bufferSource(Uint8Array.from(value))
  }
  if (fallbackText !== undefined) {
    return bufferSource(new TextEncoder().encode(fallbackText))
  }
  throw new Error("webauthn bytes are missing")
}

function suppliedOptionsRecord(value: unknown): JsonRecord {
  if (typeof value !== "object" || value === null ||
      (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)) {
    throw new Error("invalid webauthn creation options object")
  }
  return value as JsonRecord
}

function suppliedUserId(value: unknown): ArrayBuffer {
  // The daemon's JSON wire ID is base64/base64url, never text or a lossy array.
  // Bound before decoding (64 bytes need at most 88 encoded characters).
  if (typeof value !== "string" || value.length === 0 || value.length > 88 ||
      !/^[A-Za-z0-9+/_-]+={0,2}$/.test(value) || (/[+/]/.test(value) && /[-_]/.test(value))) {
    throw new Error("invalid webauthn user.id encoding")
  }
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const decoded = tryDecodeBase64(normalized)
  if (!decoded || decoded.byteLength === 0 || decoded.byteLength > 64) {
    throw new Error("webauthn user.id must be 1-64 bytes")
  }
  const canonical = bytesToBase64(decoded)
  if (normalized !== canonical && normalized !== canonical.replace(/=+$/, "")) {
    throw new Error("invalid webauthn user.id encoding")
  }
  return bufferSource(decoded)
}

function userHandleBytes(vaultUserHandle: string): ArrayBuffer {
  const bytes = bytesFromUnknown(vaultUserHandle)
  if (bytes.byteLength === 0 || bytes.byteLength > 64) {
    throw new Error("vault user handle must be 1-64 bytes")
  }
  return bytes
}

function credentialDescriptors(value: unknown): PublicKeyCredentialDescriptor[] | undefined {
  if (!Array.isArray(value)) return undefined
  return value.map((entry) => {
    const record = asRecord(entry)
    if (!record || record.type !== "public-key") {
      throw new Error("invalid WebAuthn credential descriptor")
    }
    return {
      type: "public-key",
      id: bytesFromUnknown(record.id),
      ...(Array.isArray(record.transports) ? { transports: record.transports as AuthenticatorTransport[] } : {}),
    }
  })
}

function pubKeyCredParams(value: unknown): PublicKeyCredentialParameters[] {
  if (!Array.isArray(value) || value.length === 0) {
    return [
      { type: "public-key", alg: -7 },
      { type: "public-key", alg: -257 },
    ]
  }
  return value.map((entry) => {
    const record = asRecord(entry)
    if (!record || record.type !== "public-key" || typeof record.alg !== "number") {
      throw new Error("invalid WebAuthn pubKeyCredParams")
    }
    return { type: "public-key", alg: record.alg }
  })
}

function authenticatorSelection(value: unknown): AuthenticatorSelectionCriteria {
  const record = asRecord(value) ?? {}
  return {
    ...record,
    residentKey: "required",
    userVerification: "required",
  } as AuthenticatorSelectionCriteria
}

function attestation(value: unknown): AttestationConveyancePreference | undefined {
  if (value === "none" || value === "indirect" || value === "direct" || value === "enterprise") return value
  return undefined
}

function extensions(value: unknown, prfSalt?: Uint8Array): AuthenticationExtensionsClientInputs {
  const record = asRecord(value) ?? {}
  const prf = asRecord(record.prf) ?? {}
  return {
    ...record,
    prf: prfSalt ? { ...prf, eval: { first: bufferSource(prfSalt) } } : prf,
  } as AuthenticationExtensionsClientInputs
}

export function rpId(): string {
  return window.location.hostname
}

export function passkeyCreationOptions(input: {
  rpId: string
  vaultUserHandle: string
  displayName: string
  authzCreationOptions?: unknown
  prfSalt?: Uint8Array
}): CreationOptionsResult {
  const raw = input.authzCreationOptions === undefined ? undefined : suppliedOptionsRecord(input.authzCreationOptions)
  const json = raw && Object.prototype.hasOwnProperty.call(raw, "webauthn") ? suppliedOptionsRecord(raw.webauthn) : raw
  const challengeId = typeof raw?.challenge_id === "string" ? raw.challenge_id : undefined
  const rpRecord = asRecord(json?.rp)
  const serverRpId = typeof rpRecord?.id === "string" ? rpRecord.id : undefined
  if (serverRpId && serverRpId !== input.rpId) {
    throw new Error("webauthn rp_id does not match sandbox host")
  }

  if (!json) {
    return {
      options: {
        rp: { name: WEBAUTHN_RP_NAME, id: input.rpId },
        user: {
          id: userHandleBytes(input.vaultUserHandle),
          name: input.vaultUserHandle || DEFAULT_USER_NAME,
          displayName: input.displayName || WEBAUTHN_RP_NAME,
        },
        challenge: randomChallenge(),
        pubKeyCredParams: pubKeyCredParams(undefined),
        authenticatorSelection: authenticatorSelection(undefined),
        extensions: extensions(undefined, input.prfSalt),
      },
    }
  }

  const user = suppliedOptionsRecord(json.user)
  return {
    options: {
      rp: {
        name: typeof rpRecord?.name === "string" ? rpRecord.name : WEBAUTHN_RP_NAME,
        id: input.rpId,
      },
      user: {
        id: suppliedUserId(user.id),
        name: typeof user.name === "string" ? user.name : input.vaultUserHandle || DEFAULT_USER_NAME,
        displayName: typeof user.displayName === "string" ? user.displayName : input.displayName || WEBAUTHN_RP_NAME,
      },
      challenge: bytesFromUnknown(json.challenge),
      pubKeyCredParams: pubKeyCredParams(json.pubKeyCredParams),
      authenticatorSelection: authenticatorSelection(json.authenticatorSelection),
      extensions: extensions(json.extensions, input.prfSalt),
      ...(credentialDescriptors(json.excludeCredentials)
        ? { excludeCredentials: credentialDescriptors(json.excludeCredentials) }
        : {}),
      ...(typeof json.timeout === "number" ? { timeout: json.timeout } : {}),
      ...(attestation(json.attestation) ? { attestation: attestation(json.attestation) } : {}),
    },
    ...(challengeId ? { challengeId } : {}),
  }
}

function singlePasskeyEntry(entries: PasskeyPrfSalt[]): PasskeyPrfSalt {
  if (entries.length === 0) throw new Error("passkey-not-configured")
  if (entries.length > 1) throw new Error("passkey-multiple-not-supported")
  return entries[0]
}

export function passkeyPrfAssertionOptions(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  challenge?: Uint8Array,
): PublicKeyCredentialRequestOptions {
  const entry = singlePasskeyEntry(entries)
  const options: PublicKeyCredentialRequestOptions = {
    challenge: challenge ? bufferSource(challenge) : randomChallenge(),
    rpId: currentRpId,
    userVerification: "required",
    extensions: webAuthnPrfExtensionInput(entry.prfSalt) as AuthenticationExtensionsClientInputs,
  }
  if (entry.credentialId) {
    options.allowCredentials = [
      {
        type: "public-key",
        id: bufferSource(base64ToBytes(entry.credentialId)),
      },
    ]
  }
  return options
}

export function passkeyUserVerificationOptions(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  challenge: Uint8Array,
): PublicKeyCredentialRequestOptions {
  const options: PublicKeyCredentialRequestOptions = {
    challenge: bufferSource(challenge),
    rpId: currentRpId,
    userVerification: "required",
  }
  const descriptors = entries
    .filter((entry) => entry.credentialId)
    .map((entry) => ({ type: "public-key" as const, id: bufferSource(base64ToBytes(entry.credentialId as string)) }))
  if (descriptors.length > 0) options.allowCredentials = descriptors
  return options
}

export function passkeyAssertionOptionsFromJson(webauthn: unknown, currentRpId = rpId()): PublicKeyCredentialRequestOptions {
  const record = asRecord(webauthn)
  if (!record) throw new Error("webauthn assertion options are missing")
  const suppliedRp = typeof record.rpId === "string" ? record.rpId : typeof record.rp_id === "string" ? record.rp_id : undefined
  if (suppliedRp && suppliedRp !== currentRpId) {
    throw new Error("webauthn rpId does not match sandbox host")
  }
  return {
    challenge: bytesFromUnknown(record.challenge),
    rpId: currentRpId,
    userVerification: "required",
    ...(credentialDescriptors(record.allowCredentials) ? { allowCredentials: credentialDescriptors(record.allowCredentials) } : {}),
    ...(typeof record.timeout === "number" ? { timeout: record.timeout } : {}),
  }
}

function credentialRequestOptions(publicKey: PublicKeyCredentialRequestOptions, abortSignal?: AbortSignal): CredentialRequestOptions {
  return {
    publicKey,
    ...(abortSignal ? { signal: abortSignal } : {}),
  }
}

function serializeCredentialBase(credential: PublicKeyCredential): Pick<SerializedCredential, "id" | "rawId" | "type"> {
  return {
    id: credential.id,
    rawId: bytesToBase64(credential.rawId),
    type: credential.type,
  }
}

export function serializeAttestationCredential(credential: PublicKeyCredential): SerializedCredential {
  const response = credential.response as AuthenticatorAttestationResponse
  const transports = typeof response.getTransports === "function" ? response.getTransports() : []
  return {
    ...serializeCredentialBase(credential),
    response: {
      clientDataJSON: bytesToBase64(response.clientDataJSON),
      attestationObject: bytesToBase64(response.attestationObject),
      transports,
    },
  }
}

export function serializeAssertionCredential(credential: PublicKeyCredential): SerializedCredential {
  const response = credential.response as AuthenticatorAssertionResponse
  return {
    ...serializeCredentialBase(credential),
    response: {
      clientDataJSON: bytesToBase64(response.clientDataJSON),
      authenticatorData: bytesToBase64(response.authenticatorData),
      signature: bytesToBase64(response.signature),
      userHandle: response.userHandle ? bytesToBase64(response.userHandle) : null,
    },
  }
}

export function readPasskeyPrfResult(credential: PublicKeyCredential | null): Uint8Array {
  const ext = credential?.getClientExtensionResults() as
    | { prf?: { results?: { first?: ArrayBuffer | ArrayBufferView | ArrayLike<number> } } }
    | undefined
  const first = ext?.prf?.results?.first
  if (!first) throw new Error("passkey-prf-unavailable")
  const prfOutput = copyBytes(first, "passkey PRF output")
  if (prfOutput.byteLength === 0) throw new Error("passkey-prf-unavailable")
  return prfOutput
}

function assertionFlags(data: Uint8Array): PasskeyAuthFlags | undefined {
  if (data.byteLength < 33) return undefined
  const flags = data[32]
  return { up: (flags & 0x01) !== 0, uv: (flags & 0x04) !== 0, be: (flags & 0x08) !== 0, bs: (flags & 0x10) !== 0 }
}

function readAssertionFlags(credential: PublicKeyCredential): PasskeyAuthFlags | undefined {
  try {
    const data = (credential.response as AuthenticatorAssertionResponse).authenticatorData
    if (!(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) return undefined
    return assertionFlags(copyBytes(data))
  } catch {
    // Diagnostic metadata must never throw or block an otherwise valid unlock.
    return undefined
  }
}

// Bound upgrade and rotation results already carry the validated assertion.
// Derive diagnostics from that assertion, not a second set of popup fields.
export function serializedAssertionFactor(assertion: SerializedCredential) {
  const credentialId = assertion.rawId
  try {
    const data = assertion.response.authenticatorData
    const authFlags = typeof data === "string" ? assertionFlags(base64ToBytes(data)) : undefined
    return { credentialId, ...(authFlags ? { authFlags, uv: authFlags.uv } : {}) }
  } catch {
    return { credentialId }
  }
}

type PasskeyPrfResult = {
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  credentialId: string
  uv?: boolean
  authFlags?: PasskeyAuthFlags
}

export async function assertPasskeyPrf(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  abortSignal?: AbortSignal,
): Promise<PasskeyPrfResult> {
  const assertion = (await navigator.credentials.get(
    credentialRequestOptions(passkeyPrfAssertionOptions(entries, currentRpId), abortSignal),
  )) as PublicKeyCredential | null
  if (!assertion) throw new Error("passkey-cancelled")
  const prfOutput = readPasskeyPrfResult(assertion)
  try {
    const credentialId = bytesToBase64(assertion.rawId)
    const authFlags = readAssertionFlags(assertion)
    const used = entries.find((entry) => entry.credentialId === credentialId)
    return {
      prfOutput,
      prfSalt: used?.prfSalt ?? entries[0].prfSalt,
      credentialId,
      ...(authFlags ? { authFlags, uv: authFlags.uv } : {}),
    }
  } catch (error) {
    prfOutput.fill(0)
    throw error
  }
}

/**
 * Run a single WebAuthn UV+PRF assertion bound to an explicit server challenge,
 * returning both the serialized WebAuthn assertion and the PRF output.
 */
export async function assertPasskeyPrfWithAssertion(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  challenge: Uint8Array,
  abortSignal?: AbortSignal,
  timeout?: number,
): Promise<PasskeyPrfResult & { assertion: SerializedCredential }> {
  const publicKey = passkeyPrfAssertionOptions(entries, currentRpId, challenge)
  if (timeout !== undefined) publicKey.timeout = timeout
  const credential = (await navigator.credentials.get(
    credentialRequestOptions(publicKey, abortSignal),
  )) as PublicKeyCredential | null
  if (!credential) throw new Error("passkey-cancelled")
  const assertion = serializeAssertionCredential(credential)
  const used = entries.find((entry) => entry.credentialId === assertion.rawId)
  return {
    prfOutput: readPasskeyPrfResult(credential),
    prfSalt: used?.prfSalt ?? entries[0].prfSalt,
    ...serializedAssertionFactor(assertion),
    assertion,
  }
}

export async function confirmWithPasskeyUv(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  challenge: Uint8Array,
  abortSignal?: AbortSignal,
): Promise<void> {
  const options = credentialRequestOptions(passkeyUserVerificationOptions(entries, currentRpId, challenge), abortSignal)
  let assertion: Credential | null
  try {
    assertion = await navigator.credentials.get(options)
  } catch (error) {
    // UV-only confirmation has no unlock factor. Never forward browser text.
    throw new Error(isWebAuthnCancellationError(error) ? "passkey-cancelled" : "passkey-verification-failed")
  }
  if (!assertion) throw new Error("passkey-cancelled")
}

export async function produceAssertionCredential(webauthn: unknown): Promise<SerializedCredential> {
  const assertion = (await navigator.credentials.get({
    publicKey: passkeyAssertionOptionsFromJson(webauthn),
  })) as PublicKeyCredential | null
  if (!assertion) throw new Error("passkey-cancelled")
  return serializeAssertionCredential(assertion)
}

const CROSS_ORIGIN_ANCESTOR_WEBAUTHN_ERROR = /ancestor|not the same as its|cross-?origin|different origin/i

function errorName(error: unknown): string {
  return typeof (error as { name?: unknown } | null)?.name === "string" ? ((error as { name: string }).name) : ""
}

function errorMessage(error: unknown): string {
  if (error instanceof Error || typeof (error as { message?: unknown } | null)?.message === "string") {
    return (error as { message: string }).message
  }
  return typeof error === "string" ? error : ""
}

export function isCrossOriginAncestorWebAuthnError(error: unknown): boolean {
  const name = errorName(error)
  return name === "SecurityError" || name === "NotSupportedError" || CROSS_ORIGIN_ANCESTOR_WEBAUTHN_ERROR.test(errorMessage(error))
}

export function isWebAuthnCancellationError(error: unknown): boolean {
  return errorName(error) === "NotAllowedError" && !isCrossOriginAncestorWebAuthnError(error)
}

export function createPasskeyCredential(input: {
  rpId: string
  vaultUserHandle: string
  displayName: string
  authzCreationOptions?: unknown
}): Promise<{ credentialId: string; authzRegistration?: AuthzRegistration }> {
  const { options, challengeId } = passkeyCreationOptions(input)
  const created = navigator.credentials.create({
    publicKey: options,
  }) as Promise<PublicKeyCredential | null>
  return created.then((credential) => {
    if (!credential) throw new Error("passkey-cancelled")
    const credentialId = bytesToBase64(credential.rawId)
    const serialized = serializeAttestationCredential(credential)
    const shouldReturnRegistration = input.authzCreationOptions !== undefined
    return {
      credentialId,
      ...(shouldReturnRegistration
        ? { authzRegistration: challengeId ? { challenge_id: challengeId, credential: serialized } : serialized }
        : {}),
    }
  })
}

/**
 * Create a new Passkey credential and obtain its PRF output for `prfSalt`.
 * Prefers WebAuthn L3 create-time PRF evaluation (single tap); if the
 * authenticator reports PRF without create-time results, falls back to a PRF
 * assertion for that exact new credential.
 */
export async function createPasskeyCredentialWithPrf(input: {
  rpId: string
  vaultUserHandle: string
  displayName: string
  authzCreationOptions: unknown
  prfSalt: Uint8Array
  abortSignal?: AbortSignal
}): Promise<{
  credentialId: string
  authzRegistration: AuthzRegistration
  prfOutput: Uint8Array
  prfSalt: Uint8Array
}> {
  const { options, challengeId } = passkeyCreationOptions({
    rpId: input.rpId,
    vaultUserHandle: input.vaultUserHandle,
    displayName: input.displayName,
    authzCreationOptions: input.authzCreationOptions,
    prfSalt: input.prfSalt,
  })
  const credential = (await navigator.credentials.create({
    publicKey: options,
    ...(input.abortSignal ? { signal: input.abortSignal } : {}),
  })) as PublicKeyCredential | null
  if (!credential) throw new Error("passkey-cancelled")
  const credentialId = bytesToBase64(credential.rawId)
  const serialized = serializeAttestationCredential(credential)
  const authzRegistration: AuthzRegistration = challengeId
    ? { challenge_id: challengeId, credential: serialized }
    : serialized
  const ext = typeof credential.getClientExtensionResults === "function"
    ? (credential.getClientExtensionResults() as
        | { prf?: { enabled?: boolean; results?: { first?: ArrayBuffer | ArrayBufferView | ArrayLike<number> } } }
        | undefined)
    : undefined
  const first = ext?.prf?.results?.first
  if (first) {
    const prfOutput = copyBytes(first, "passkey PRF output")
    if (prfOutput.byteLength === 0) throw new Error("passkey-prf-unavailable")
    return { credentialId, authzRegistration, prfOutput, prfSalt: input.prfSalt }
  }
  if (ext?.prf?.enabled === false) {
    throw new Error("passkey-prf-unavailable")
  }
  const prf = await assertPasskeyPrf([{ credentialId, prfSalt: input.prfSalt }], input.rpId, input.abortSignal)
  return { credentialId, authzRegistration, prfOutput: prf.prfOutput, prfSalt: prf.prfSalt }
}
