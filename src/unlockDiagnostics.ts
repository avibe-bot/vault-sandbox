import { bytesToHex } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { stableJson } from "./operationContext"
import { PasskeyPrfWeakKeyError } from "./prfWeakKey"
import { RpcError } from "./rpc"
import {
  PASSKEY_COMPAT_DEVICE_CLASSES,
  PASSKEY_COMPAT_MAX_ENTRIES,
  VaultUnlockError,
  isValidCopyId,
  isValidDeviceClass,
  parseWrapMeta,
  validatePasskeyCompatEntryV1,
  type PasskeyCompatDeviceClass,
  type WrapMeta,
} from "./vaultCrypto"

export { PASSKEY_COMPAT_DEVICE_CLASSES, isValidDeviceClass, type PasskeyCompatDeviceClass }
import { isWebAuthnCancellationError } from "./webauthn"

const utf8 = new TextEncoder()
const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/
const LAST_COPY_STORAGE_PREFIX = "avibe:last-copy:v1:"

export const AUDITED_PASSKEY_DIAGNOSTIC_CODES = [
  "passkey_copy_switched",
  "passkey_cancelled",
  "passkey_timeout",
  "passkey_transport_error",
  "passkey_prf_unavailable",
  "passkey_prf_weak_key",
  "passkey_uv_missing",
  "passkey_wrong_credential",
  "passkey_unwrap_failed_legacy",
  "passkey_copy_auth_failed",
  "staged_passkey_unwrap_failed",
  "vault_root_corrupted",
] as const

export type PasskeyDiagnosticOutcomeCode = (typeof AUDITED_PASSKEY_DIAGNOSTIC_CODES)[number]

const AUDITED_CODE_SET = new Set<string>(AUDITED_PASSKEY_DIAGNOSTIC_CODES)

export type PasskeyDiagnosticEvent = {
  outcome_code: PasskeyDiagnosticOutcomeCode
  copy_count: number
}

export type LastCopyRecord = {
  copyId: string
  updatedAt: string
}

export type DriftSuppressionHint = {
  expectedCopyId: string
  expectedRootSha256: string
}

export type StorageLike = Pick<Storage, "getItem" | "setItem">

export type PostUnlockDriftResult = {
  copySwitched: boolean
  clearDriftSuppressionHint: boolean
  diagnostic?: PasskeyDiagnosticEvent
}

function sha256Prefix16(value: string): string {
  return bytesToHex(sha256(utf8.encode(value))).slice(0, 16)
}

/**
 * Single embedded `sandbox.avibe.bot` iframe origin storage key holding zero secrets:
 * `avibe:last-copy:v1:<sha256(vault_host)[:16]>:<sha256(cred_id)[:16]>`
 */
export function lastCopyStorageKey(vaultHost: string, credentialId: string): string {
  return `${LAST_COPY_STORAGE_PREFIX}${sha256Prefix16(vaultHost.toLowerCase())}:${sha256Prefix16(credentialId)}`
}

export function isAuditedPasskeyDiagnosticCode(value: unknown): value is PasskeyDiagnosticOutcomeCode {
  return typeof value === "string" && AUDITED_CODE_SET.has(value)
}

export function buildPasskeyDiagnosticEvent(
  outcomeCode: unknown,
  copyCount: unknown,
): PasskeyDiagnosticEvent | null {
  if (!isAuditedPasskeyDiagnosticCode(outcomeCode)) return null
  if (typeof copyCount !== "number" || !Number.isInteger(copyCount) || copyCount < 1 || copyCount > 5) {
    return null
  }
  return {
    outcome_code: outcomeCode,
    copy_count: copyCount,
  }
}

export function parseDriftSuppressionHint(value: unknown): DriftSuppressionHint {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new RpcError("invalid_payload", "driftSuppressionHint must be an object")
  }
  const proto = Object.getPrototypeOf(value)
  if (proto !== Object.prototype && proto !== null) {
    throw new RpcError("invalid_payload", "driftSuppressionHint must be a plain object")
  }
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
  if (
    keys.length !== 2 ||
    !Object.prototype.hasOwnProperty.call(record, "expectedCopyId") ||
    !Object.prototype.hasOwnProperty.call(record, "expectedRootSha256")
  ) {
    throw new RpcError("invalid_payload", "driftSuppressionHint has missing or unexpected fields")
  }
  const expectedCopyId = record.expectedCopyId
  const expectedRootSha256 = record.expectedRootSha256
  if (
    typeof expectedCopyId !== "string" ||
    (expectedCopyId !== "primary" && !isValidCopyId(expectedCopyId))
  ) {
    throw new RpcError("invalid_payload", "driftSuppressionHint.expectedCopyId is invalid")
  }
  if (typeof expectedRootSha256 !== "string" || !SHA256_HEX_PATTERN.test(expectedRootSha256)) {
    throw new RpcError("invalid_payload", "driftSuppressionHint.expectedRootSha256 is invalid")
  }
  return { expectedCopyId, expectedRootSha256 }
}

function rootProjectionSha256(wrapMeta: string | WrapMeta): string | null {
  try {
    const parsed = { ...parseWrapMeta(wrapMeta) } as Record<string, unknown>
    delete parsed.scheme
    delete parsed.record_meta
    delete parsed.dek_nonce
    delete parsed.wrapped_dek
    return bytesToHex(sha256(utf8.encode(stableJson(parsed))))
  } catch {
    return null
  }
}

export function safeCopyCountFromWrapMeta(wrapMeta: string | WrapMeta | undefined): number | null {
  if (wrapMeta === undefined) return null
  try {
    const meta = parseWrapMeta(wrapMeta)
    if (meta.copies.length !== 1) return null
    if (!Object.prototype.hasOwnProperty.call(meta, "passkey_compat") || meta.passkey_compat === undefined) {
      return 1
    }
    if (
      Array.isArray(meta.passkey_compat) &&
      meta.passkey_compat.length >= 1 &&
      meta.passkey_compat.length <= PASSKEY_COMPAT_MAX_ENTRIES
    ) {
      return 1 + meta.passkey_compat.length
    }
    return null
  } catch {
    return null
  }
}

function copyExistsInRoot(meta: WrapMeta, copyId: string): boolean {
  if (copyId === "primary") {
    return Array.isArray(meta.copies) && meta.copies.length >= 1
  }
  if (!Array.isArray(meta.passkey_compat)) return false
  for (const raw of meta.passkey_compat) {
    try {
      const entry = validatePasskeyCompatEntryV1(raw)
      if (entry.copy_id === copyId) return true
    } catch {
      // Ignore malformed/future entries when checking whether a valid copy still exists.
    }
  }
  return false
}

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.self !== window.top && typeof localStorage !== "undefined") {
      return localStorage
    }
    return null
  } catch {
    return null
  }
}

export function readLastCopyRecord(storage: StorageLike | null, key: string): LastCopyRecord | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null
    if (typeof parsed.copyId !== "string" || typeof parsed.updatedAt !== "string") return null
    if (parsed.copyId !== "primary" && !isValidCopyId(parsed.copyId)) return null
    if (!Number.isFinite(Date.parse(parsed.updatedAt))) return null
    return { copyId: parsed.copyId, updatedAt: parsed.updatedAt }
  } catch {
    // Missing, blocked, corrupted, or Safari-ITP-evicted storage is silently treated as no history.
    return null
  }
}

function writeLastCopyRecord(storage: StorageLike | null, key: string, record: LastCopyRecord): void {
  if (!storage) return
  try {
    storage.setItem(key, JSON.stringify({ copyId: record.copyId, updatedAt: record.updatedAt }))
  } catch {
    // Storage write failures (e.g. Safari ITP / private mode) must never fail unlock.
  }
}

/**
 * Evaluate post-unlock copy-switch drift detection & initiator-only one-shot suppression.
 * Emits `passkey_copy_switched` ONLY when:
 *  - prior `lastCopyId` existed in storage,
 *  - `lastCopyId !== matchedCopyId`,
 *  - `lastCopyId` STILL exists in the current root, AND
 *  - not suppressed by a matching initiator-only one-shot parent hint
 *    `(matchedCopyId === expectedCopyId && currentRootSha256 === expectedRootSha256)`.
 */
export function evaluatePostUnlockDrift(input: {
  wrapMeta: string | WrapMeta
  matchedCopyId: string
  copyCount: number
  vaultHost?: string | null
  driftSuppressionHint?: DriftSuppressionHint
  storage?: StorageLike | null
  now?: number
}): PostUnlockDriftResult {
  let meta: WrapMeta
  try {
    meta = parseWrapMeta(input.wrapMeta)
  } catch {
    return { copySwitched: false, clearDriftSuppressionHint: false }
  }
  const primaryCredId = meta.copies[0]?.credential_id
  const currentRootSha256 = rootProjectionSha256(meta)
  const hintMatched = Boolean(
    input.driftSuppressionHint &&
      currentRootSha256 !== null &&
      input.driftSuppressionHint.expectedCopyId === input.matchedCopyId &&
      input.driftSuppressionHint.expectedRootSha256 === currentRootSha256,
  )

  if (!primaryCredId || !input.vaultHost) {
    return { copySwitched: false, clearDriftSuppressionHint: hintMatched }
  }

  const storage = input.storage !== undefined ? input.storage : defaultStorage()
  const key = lastCopyStorageKey(input.vaultHost, primaryCredId)
  const prior = readLastCopyRecord(storage, key)
  const switched =
    prior !== null &&
    prior.copyId !== input.matchedCopyId &&
    copyExistsInRoot(meta, prior.copyId) &&
    !hintMatched

  const nowIso = new Date(input.now ?? Date.now()).toISOString()
  writeLastCopyRecord(storage, key, { copyId: input.matchedCopyId, updatedAt: nowIso })

  if (switched) {
    const diagnostic = buildPasskeyDiagnosticEvent("passkey_copy_switched", input.copyCount)
    return {
      copySwitched: true,
      clearDriftSuppressionHint: false,
      ...(diagnostic ? { diagnostic } : {}),
    }
  }
  return { copySwitched: false, clearDriftSuppressionHint: hintMatched }
}

/**
 * Map an unlock/setup error to one of the 11 closed failure diagnostic codes ONLY.
 * Local malformed/unsupported/runtime errors and supersession/abort errors return `null`
 * and MUST produce NO diagnostic event.
 */
export function classifyUnlockErrorForDiagnostic(
  error: unknown,
  wrapMeta?: string | WrapMeta,
  fallbackCopyCount?: number,
): PasskeyDiagnosticEvent | null {
  let code: PasskeyDiagnosticOutcomeCode | null = null
  let explicitCopyCount: number | undefined

  if (error instanceof VaultUnlockError) {
    code = error.code
    explicitCopyCount = error.copyCount
  } else if (error instanceof PasskeyPrfWeakKeyError) {
    code = "passkey_prf_weak_key"
  } else if (error instanceof RpcError && isAuditedPasskeyDiagnosticCode(error.code) && error.code !== "passkey_copy_switched") {
    code = error.code
  } else if (isWebAuthnCancellationError(error)) {
    code = "passkey_cancelled"
  } else if (error instanceof Error) {
    switch (error.message) {
      case "passkey-cancelled":
        code = "passkey_cancelled"
        break
      case "passkey-timeout":
        code = "passkey_timeout"
        break
      case "passkey-transport-error":
        code = "passkey_transport_error"
        break
      case "passkey-prf-unavailable":
        code = "passkey_prf_unavailable"
        break
      case "passkey-prf-weak-key":
        code = "passkey_prf_weak_key"
        break
      case "passkey-uv-missing":
        code = "passkey_uv_missing"
        break
      case "passkey-wrong-credential":
        code = "passkey_wrong_credential"
        break
      case "passkey-unwrap-failed-legacy":
        code = "passkey_unwrap_failed_legacy"
        break
      case "passkey-copy-auth-failed":
        code = "passkey_copy_auth_failed"
        break
      case "staged-passkey-unwrap-failed":
        code = "staged_passkey_unwrap_failed"
        break
      case "vault-root-corrupted":
        code = "vault_root_corrupted"
        break
      default:
        return null
    }
  } else {
    return null
  }

  if (!code) return null
  const copyCount = explicitCopyCount ?? safeCopyCountFromWrapMeta(wrapMeta) ?? fallbackCopyCount ?? null
  return buildPasskeyDiagnosticEvent(code, copyCount)
}
