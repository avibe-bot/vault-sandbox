import { equalBytes } from "@noble/curves/utils.js"
import { assertStrongPasskeyPrfOutput } from "./prfWeakKey"
import {
  base64ToBytes,
  bytesToBase64,
  copyBytes,
  newPasskeyPrfSalt,
  VaultUnlockError,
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

function extensions(
  value: unknown,
  prfSalt?: Uint8Array,
  probeSalt?: Uint8Array,
): AuthenticationExtensionsClientInputs {
  const record = asRecord(value) ?? {}
  const prf = asRecord(record.prf) ?? {}
  if (!prfSalt) {
    return { ...record, prf } as AuthenticationExtensionsClientInputs
  }
  const evalInput: { first: ArrayBuffer; second?: ArrayBuffer } = { first: bufferSource(prfSalt) }
  if (probeSalt) {
    if (probeSalt.byteLength !== 32 || equalBytes(prfSalt, probeSalt)) {
      throw new Error("passkey PRF probe salt must be 32 bytes distinct from primary salt")
    }
    evalInput.second = bufferSource(probeSalt)
  }
  return {
    ...record,
    prf: { ...prf, eval: evalInput },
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
  probeSalt?: Uint8Array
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
        extensions: extensions(undefined, input.prfSalt, input.probeSalt),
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
      extensions: extensions(json.extensions, input.prfSalt, input.probeSalt),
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
  probeSalt?: Uint8Array,
): PublicKeyCredentialRequestOptions {
  const entry = singlePasskeyEntry(entries)
  const options: PublicKeyCredentialRequestOptions = {
    challenge: challenge ? bufferSource(challenge) : randomChallenge(),
    rpId: currentRpId,
    userVerification: "required",
    extensions: webAuthnPrfExtensionInput(entry.prfSalt, probeSalt) as AuthenticationExtensionsClientInputs,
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

export class PasskeyTimeoutError extends VaultUnlockError {
  constructor(message = "passkey-timeout") {
    super("passkey_timeout", message, { retryable: true })
    this.name = "PasskeyTimeoutError"
  }
}

const WEBAUTHN_TRANSPORT_ERROR_NAMES = new Set([
  "AbortError",
  "UnknownError",
  "InvalidStateError",
  "NetworkError",
  "NotReadableError",
  "NotSupportedError",
  "SecurityError",
  "ConstraintError",
])

function classifyWebAuthnGetError(error: unknown, abortSignal?: AbortSignal): unknown {
  if (abortSignal?.aborted) {
    const reason = (abortSignal as AbortSignal & { reason?: unknown }).reason
    if (reason instanceof Error) return reason
  }
  if (error instanceof VaultUnlockError) return error
  if (isWebAuthnCancellationError(error)) {
    return new VaultUnlockError("passkey_cancelled", "passkey-cancelled", { retryable: true })
  }
  const name = errorName(error)
  if (WEBAUTHN_TRANSPORT_ERROR_NAMES.has(name)) {
    return new VaultUnlockError("passkey_transport_error", errorMessage(error) || "passkey-transport-error", {
      retryable: true,
    })
  }
  return error
}

export function readAssertionUv(credential: PublicKeyCredential | null): boolean | undefined {
  if (!credential) return undefined
  const response = (credential as { response?: { authenticatorData?: unknown } }).response
  if (!response || response.authenticatorData === undefined || response.authenticatorData === null) {
    return undefined
  }
  const authData = copyBytes(response.authenticatorData as ArrayBuffer | ArrayBufferView | ArrayLike<number>, "authenticatorData")
  if (authData.byteLength < 33) return false
  return (authData[32] & 0x04) !== 0
}

export function readPasskeyPrfResult(credential: PublicKeyCredential | null): Uint8Array {
  const ext = credential?.getClientExtensionResults() as
    | { prf?: { results?: { first?: ArrayBuffer | ArrayBufferView | ArrayLike<number> } } }
    | undefined
  const first = ext?.prf?.results?.first
  if (!first) throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  const prfOutput = copyBytes(first, "passkey PRF output")
  if (prfOutput.byteLength === 0) throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  return prfOutput
}

function readPasskeyPrfPair(
  credential: PublicKeyCredential | null,
  requireSecond: boolean,
  strictLength: "exact32" | "nonEmpty" | "deferToWeakKey" = "exact32",
): { first: Uint8Array; second?: Uint8Array } {
  const ext = credential?.getClientExtensionResults() as
    | {
        prf?: {
          results?: {
            first?: ArrayBuffer | ArrayBufferView | ArrayLike<number>
            second?: ArrayBuffer | ArrayBufferView | ArrayLike<number>
          }
        }
      }
    | undefined
  const firstRaw = ext?.prf?.results?.first
  if (!firstRaw) throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  const first = copyBytes(firstRaw, "passkey PRF output")
  if (first.byteLength === 0 || (strictLength === "exact32" && first.byteLength !== 32)) {
    first.fill(0)
    throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  }
  if (!requireSecond) return { first }
  const secondRaw = ext?.prf?.results?.second
  if (!secondRaw) {
    first.fill(0)
    throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  }
  const second = copyBytes(secondRaw, "passkey PRF probe output")
  if (second.byteLength === 0 || (strictLength === "exact32" && second.byteLength !== 32)) {
    first.fill(0)
    second.fill(0)
    throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
  }
  return { first, second }
}

function distinctProbeSalt(primarySalt: Uint8Array): Uint8Array {
  let probe = newPasskeyPrfSalt()
  while (equalBytes(probe, primarySalt)) {
    probe.fill(0)
    probe = newPasskeyPrfSalt()
  }
  return probe
}

export async function assertPasskeyPrf(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  abortSignal?: AbortSignal,
  options?: { probeSalt?: Uint8Array; checkWeakKey?: boolean; requireUv?: boolean },
): Promise<{
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  credentialId: string
  uv?: boolean
  probeOutput?: Uint8Array
}> {
  let assertion: PublicKeyCredential | null
  try {
    assertion = (await navigator.credentials.get(
      credentialRequestOptions(
        passkeyPrfAssertionOptions(entries, currentRpId, undefined, options?.probeSalt),
        abortSignal,
      ),
    )) as PublicKeyCredential | null
  } catch (error) {
    throw classifyWebAuthnGetError(error, abortSignal)
  }
  if (!assertion) throw new VaultUnlockError("passkey_cancelled", "passkey-cancelled", { retryable: true })
  const uv = readAssertionUv(assertion)
  // On strict new-wrap / explicit requireUv paths, enforce UV === true before returning.
  // On ordinary unlock paths, propagate uv into unwrapVmkWithCopy so working vaults never
  // lock out and uv === false is classified as passkey_uv_missing only if all copies fail.
  const strictNewWrap = options?.checkWeakKey === true
  if ((strictNewWrap || options?.requireUv === true) && uv === false) {
    throw new VaultUnlockError("passkey_uv_missing", "passkey-uv-missing")
  }
  const { first: prfOutput, second: probeOutput } = readPasskeyPrfPair(
    assertion,
    options?.probeSalt !== undefined,
    strictNewWrap ? "deferToWeakKey" : "nonEmpty",
  )
  const credentialId = bytesToBase64(assertion.rawId)
  const used = entries.find((entry) => entry.credentialId === credentialId)
  const prfSalt = used?.prfSalt ?? entries[0].prfSalt
  if (strictNewWrap) {
    try {
      assertStrongPasskeyPrfOutput({
        prfOutput,
        prfSalt,
        ...(probeOutput && options.probeSalt ? { probeOutput, probeSalt: options.probeSalt } : {}),
        credentialId,
        rpId: currentRpId,
      })
    } catch (error) {
      prfOutput.fill(0)
      probeOutput?.fill(0)
      throw error
    }
  }
  return {
    prfOutput,
    prfSalt,
    credentialId,
    ...(uv !== undefined ? { uv } : {}),
    ...(probeOutput ? { probeOutput } : {}),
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
): Promise<{
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  credentialId: string
  uv?: boolean
  assertion: SerializedCredential
}> {
  const publicKey = passkeyPrfAssertionOptions(entries, currentRpId, challenge)
  if (timeout !== undefined) publicKey.timeout = timeout
  let credential: PublicKeyCredential | null
  try {
    credential = (await navigator.credentials.get(
      credentialRequestOptions(publicKey, abortSignal),
    )) as PublicKeyCredential | null
  } catch (error) {
    throw classifyWebAuthnGetError(error, abortSignal)
  }
  if (!credential) throw new VaultUnlockError("passkey_cancelled", "passkey-cancelled", { retryable: true })
  const uv = readAssertionUv(credential)
  if (uv === false) {
    throw new VaultUnlockError("passkey_uv_missing", "passkey-uv-missing")
  }
  const { first: prfOutput } = readPasskeyPrfPair(credential, false, "exact32")
  const credentialId = bytesToBase64(credential.rawId)
  const used = entries.find((entry) => entry.credentialId === credentialId)
  return {
    prfOutput,
    prfSalt: used?.prfSalt ?? entries[0].prfSalt,
    credentialId,
    ...(uv !== undefined ? { uv } : {}),
    assertion: serializeAssertionCredential(credential),
  }
}

export async function confirmWithPasskeyUv(
  entries: PasskeyPrfSalt[],
  currentRpId: string,
  challenge: Uint8Array,
  abortSignal?: AbortSignal,
): Promise<void> {
  const assertion = (await navigator.credentials.get(
    credentialRequestOptions(passkeyUserVerificationOptions(entries, currentRpId, challenge), abortSignal),
  )) as PublicKeyCredential | null
  if (!assertion) throw new Error("passkey-cancelled")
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
 * Prefers WebAuthn L3 create-time two-salt PRF evaluation (single tap); if the
 * authenticator reports PRF without create-time results, falls back once to a
 * two-salt PRF assertion for that exact new credential. Partial or weak results
 * fail closed without silently falling back.
 */
export async function createPasskeyCredentialWithPrf(input: {
  rpId: string
  vaultUserHandle: string
  displayName: string
  authzCreationOptions: unknown
  prfSalt: Uint8Array
  probeSalt?: Uint8Array
  abortSignal?: AbortSignal
}): Promise<{
  credentialId: string
  authzRegistration: AuthzRegistration
  prfOutput: Uint8Array
  prfSalt: Uint8Array
}> {
  const probeSalt = input.probeSalt ? copyBytes(input.probeSalt, "passkey PRF probe salt") : distinctProbeSalt(input.prfSalt)
  try {
    const { options, challengeId } = passkeyCreationOptions({
      rpId: input.rpId,
      vaultUserHandle: input.vaultUserHandle,
      displayName: input.displayName,
      authzCreationOptions: input.authzCreationOptions,
      prfSalt: input.prfSalt,
      probeSalt,
    })
    let credential: PublicKeyCredential | null
    try {
      credential = (await navigator.credentials.create({
        publicKey: options,
        ...(input.abortSignal ? { signal: input.abortSignal } : {}),
      })) as PublicKeyCredential | null
    } catch (error) {
      throw classifyWebAuthnGetError(error, input.abortSignal)
    }
    if (!credential) throw new VaultUnlockError("passkey_cancelled", "passkey-cancelled", { retryable: true })
    const credentialId = bytesToBase64(credential.rawId)
    const serialized = serializeAttestationCredential(credential)
    const authzRegistration: AuthzRegistration = challengeId
      ? { challenge_id: challengeId, credential: serialized }
      : serialized
    const ext = typeof credential.getClientExtensionResults === "function"
      ? (credential.getClientExtensionResults() as
          | {
              prf?: {
                enabled?: boolean
                results?: {
                  first?: ArrayBuffer | ArrayBufferView | ArrayLike<number>
                  second?: ArrayBuffer | ArrayBufferView | ArrayLike<number>
                }
              }
            }
          | undefined)
      : undefined
    if (ext?.prf?.enabled === false) {
      throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
    }
    const results = ext?.prf?.results
    const hasFirst = results?.first !== undefined
    const hasSecond = results?.second !== undefined
    if (!hasFirst && !hasSecond) {
      // Empty create-time PRF results: fall back once to two-salt get() assertion.
      const prf = await assertPasskeyPrf(
        [{ credentialId, prfSalt: input.prfSalt }],
        input.rpId,
        input.abortSignal,
        { probeSalt, checkWeakKey: true },
      )
      prf.probeOutput?.fill(0)
      return { credentialId, authzRegistration, prfOutput: prf.prfOutput, prfSalt: prf.prfSalt }
    }
    // Partial create-time PRF result (only one of first/second returned): fail cleanly without fallback.
    if (!hasFirst || !hasSecond) {
      throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
    }
    const prfOutput = copyBytes(results.first!, "passkey PRF output")
    const probeOutput = copyBytes(results.second!, "passkey PRF probe output")
    try {
      if (prfOutput.byteLength === 0 || probeOutput.byteLength === 0) {
        throw new VaultUnlockError("passkey_prf_unavailable", "passkey-prf-unavailable")
      }
      assertStrongPasskeyPrfOutput({
        prfOutput,
        prfSalt: input.prfSalt,
        probeOutput,
        probeSalt,
        credentialId,
        rpId: input.rpId,
      })
      return { credentialId, authzRegistration, prfOutput, prfSalt: input.prfSalt }
    } catch (error) {
      prfOutput.fill(0)
      throw error
    } finally {
      probeOutput.fill(0)
    }
  } finally {
    probeSalt.fill(0)
  }
}
