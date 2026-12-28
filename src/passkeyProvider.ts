import { RpcError } from "./rpc"
import { base64ToBytes, copyBytes } from "./vaultCrypto"
import type { AuthzRegistration, SerializedCredential } from "./webauthn"

export type PasskeyProviderId =
  | "apple_passwords"
  | "1password"
  | "bitwarden"
  | "dashlane"
  | "proton_pass"
  | "keepassxc"
  | "google_password_manager"
  | "chrome_mac"
  | "security_key"
  | "unknown"

export type PasskeyIndependence = "verified" | "unverified"

export type PasskeyAttestationFlags = {
  up: boolean
  uv: boolean
  be: boolean
  bs: boolean
  at: boolean
}

export type PasskeyProviderClassification = {
  aaguid: string
  providerId: PasskeyProviderId
  independence: PasskeyIndependence
  synced: boolean
  authFlags: PasskeyAttestationFlags
}

export const ZERO_AAGUID = "00000000-0000-0000-0000-000000000000"

export const PASSKEY_PROVIDER_IDS: ReadonlySet<PasskeyProviderId> = new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "keepassxc",
  "google_password_manager",
  "chrome_mac",
  "security_key",
  "unknown",
])

export function isPasskeyProviderId(value: unknown): value is PasskeyProviderId {
  return typeof value === "string" && PASSKEY_PROVIDER_IDS.has(value as PasskeyProviderId)
}

/**
 * Authoritative closed provider registry (CONTRACT-TWO-PASSKEYS.md §2).
 * Locked identically in vault-sandbox and avibe/storage/vault_webauthn.py.
 */
export const PASSKEY_PROVIDER_REGISTRY: Readonly<Record<string, { providerId: PasskeyProviderId; synced: boolean }>> = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: true },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: true },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: true },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: true },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: true },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: true },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: false },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: true },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: false },
}

export const SYNCED_PASSKEY_PROVIDERS: ReadonlySet<PasskeyProviderId> = new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager",
])

const SECURITY_KEY_TRANSPORTS: ReadonlySet<string> = new Set(["usb", "nfc", "ble"])
const MAX_CBOR_DEPTH = 16
const MAX_ATTESTATION_BYTES = 128 * 1024
const utf8Decoder = new TextDecoder("utf-8", { fatal: true })

function readCborArg(bytes: Uint8Array, offset: number): { major: number; ai: number; arg: number; next: number } {
  if (offset >= bytes.length) throw new Error("truncated CBOR item")
  const initial = bytes[offset]
  const major = initial >>> 5
  const ai = initial & 0x1f
  let pos = offset + 1
  if (ai < 24) return { major, ai, arg: ai, next: pos }
  if (ai === 24) {
    if (pos + 1 > bytes.length) throw new Error("truncated CBOR uint8")
    return { major, ai, arg: bytes[pos], next: pos + 1 }
  }
  if (ai === 25) {
    if (pos + 2 > bytes.length) throw new Error("truncated CBOR uint16")
    return { major, ai, arg: (bytes[pos] << 8) | bytes[pos + 1], next: pos + 2 }
  }
  if (ai === 26) {
    if (pos + 4 > bytes.length) throw new Error("truncated CBOR uint32")
    const val = (((bytes[pos] << 24) >>> 0) + (bytes[pos + 1] << 16) + (bytes[pos + 2] << 8) + bytes[pos + 3])
    return { major, ai, arg: val, next: pos + 4 }
  }
  if (ai === 27) {
    if (pos + 8 > bytes.length) throw new Error("truncated CBOR uint64")
    const hi = (((bytes[pos] << 24) >>> 0) + (bytes[pos + 1] << 16) + (bytes[pos + 2] << 8) + bytes[pos + 3])
    const lo = (((bytes[pos + 4] << 24) >>> 0) + (bytes[pos + 5] << 16) + (bytes[pos + 6] << 8) + bytes[pos + 7])
    if (hi > 0x1fffff) throw new Error("CBOR integer exceeds safe range")
    return { major, ai, arg: hi * 0x100000000 + lo, next: pos + 8 }
  }
  if (ai === 31) return { major, ai, arg: -1, next: pos }
  throw new Error("unsupported CBOR additional info")
}

function skipCborItem(bytes: Uint8Array, offset: number, depth: number): number {
  if (depth > MAX_CBOR_DEPTH) throw new Error("CBOR nesting exceeds bound")
  const { major, ai, arg, next } = readCborArg(bytes, offset)
  if (major === 0 || major === 1) {
    if (ai === 31) throw new Error("invalid indefinite CBOR integer")
    return next
  }
  if (major === 2 || major === 3) {
    if (ai === 31) {
      let pos = next
      while (pos < bytes.length && bytes[pos] !== 0xff) {
        const chunk = readCborArg(bytes, pos)
        if (chunk.major !== major || chunk.ai === 31 || chunk.next + chunk.arg > bytes.length) {
          throw new Error("invalid indefinite CBOR string")
        }
        pos = chunk.next + chunk.arg
      }
      if (pos >= bytes.length || bytes[pos] !== 0xff) throw new Error("unterminated indefinite CBOR string")
      return pos + 1
    }
    if (next + arg > bytes.length) throw new Error("truncated CBOR string")
    return next + arg
  }
  if (major === 4) {
    let pos = next
    if (ai === 31) {
      while (pos < bytes.length && bytes[pos] !== 0xff) pos = skipCborItem(bytes, pos, depth + 1)
      if (pos >= bytes.length || bytes[pos] !== 0xff) throw new Error("unterminated indefinite CBOR array")
      return pos + 1
    }
    for (let i = 0; i < arg; i++) pos = skipCborItem(bytes, pos, depth + 1)
    return pos
  }
  if (major === 5) {
    let pos = next
    if (ai === 31) {
      while (pos < bytes.length && bytes[pos] !== 0xff) {
        pos = skipCborItem(bytes, pos, depth + 1)
        pos = skipCborItem(bytes, pos, depth + 1)
      }
      if (pos >= bytes.length || bytes[pos] !== 0xff) throw new Error("unterminated indefinite CBOR map")
      return pos + 1
    }
    for (let i = 0; i < arg; i++) {
      pos = skipCborItem(bytes, pos, depth + 1)
      pos = skipCborItem(bytes, pos, depth + 1)
    }
    return pos
  }
  if (major === 6) {
    if (ai === 31) throw new Error("invalid indefinite CBOR tag")
    return skipCborItem(bytes, next, depth + 1)
  }
  if (major === 7) {
    if (ai === 31) throw new Error("unexpected CBOR break")
    return next
  }
  throw new Error("invalid CBOR major type")
}

/**
 * Extract `authData` byte string from a WebAuthn CBOR `attestationObject`.
 */
export function extractAuthDataFromAttestationObject(attestationObject: Uint8Array | ArrayBuffer | string): Uint8Array {
  const bytes =
    typeof attestationObject === "string"
      ? base64ToBytes(attestationObject)
      : copyBytes(attestationObject, "attestationObject")
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_ATTESTATION_BYTES) {
    throw new Error("attestationObject length out of bounds")
  }
  const top = readCborArg(bytes, 0)
  if (top.major !== 5) throw new Error("attestationObject must be a CBOR map")

  let pos = top.next
  let authData: Uint8Array | undefined
  const readPair = (): void => {
    const keyHdr = readCborArg(bytes, pos)
    let keyName: string | undefined
    if (keyHdr.major === 3 && keyHdr.ai !== 31) {
      if (keyHdr.next + keyHdr.arg > bytes.length) throw new Error("truncated CBOR map key")
      keyName = utf8Decoder.decode(bytes.subarray(keyHdr.next, keyHdr.next + keyHdr.arg))
      pos = keyHdr.next + keyHdr.arg
    } else {
      pos = skipCborItem(bytes, pos, 1)
    }
    if (keyName === "authData") {
      if (authData !== undefined) throw new Error("duplicate authData in attestationObject")
      const valHdr = readCborArg(bytes, pos)
      if (valHdr.major !== 2 || valHdr.ai === 31 || valHdr.next + valHdr.arg > bytes.length) {
        throw new Error("attestationObject authData must be a definite byte string")
      }
      authData = bytes.slice(valHdr.next, valHdr.next + valHdr.arg)
      pos = valHdr.next + valHdr.arg
    } else {
      pos = skipCborItem(bytes, pos, 1)
    }
  }

  if (top.ai === 31) {
    while (pos < bytes.length && bytes[pos] !== 0xff) readPair()
    if (pos >= bytes.length || bytes[pos] !== 0xff) throw new Error("unterminated attestationObject CBOR map")
    pos += 1
  } else {
    for (let i = 0; i < top.arg; i++) readPair()
  }
  if (pos !== bytes.length) throw new Error("trailing bytes in attestationObject")
  if (!authData) throw new Error("attestationObject missing authData")
  return authData
}

export function formatAaguid(bytes: Uint8Array): string {
  if (bytes.byteLength !== 16) throw new Error("AAGUID must be 16 bytes")
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

export function extractAaguidFromAuthData(authData: Uint8Array): {
  aaguid: string
  authFlags: PasskeyAttestationFlags
} {
  if (authData.byteLength < 37) throw new Error("authenticatorData is shorter than 37 bytes")
  const flags = authData[32]
  const authFlags: PasskeyAttestationFlags = {
    up: (flags & 0x01) !== 0,
    uv: (flags & 0x04) !== 0,
    be: (flags & 0x08) !== 0,
    bs: (flags & 0x10) !== 0,
    at: (flags & 0x40) !== 0,
  }
  if (!authFlags.at) throw new Error("attestation authenticatorData missing AT flag")
  if (authData.byteLength < 53) throw new Error("attested credential data is truncated")
  const aaguid = formatAaguid(authData.subarray(37, 53))
  return { aaguid, authFlags }
}

export function extractAaguidFromAttestationObject(attestationObject: Uint8Array | ArrayBuffer | string): {
  aaguid: string
  authFlags: PasskeyAttestationFlags
} {
  const authData = extractAuthDataFromAttestationObject(attestationObject)
  return extractAaguidFromAuthData(authData)
}

export function classifyPasskeyProvider(input: {
  aaguid: string
  be: boolean
  transports?: readonly string[]
}): {
  aaguid: string
  providerId: PasskeyProviderId
  independence: PasskeyIndependence
  synced: boolean
} {
  const normalizedAaguid = input.aaguid.toLowerCase()
  const known = PASSKEY_PROVIDER_REGISTRY[normalizedAaguid]
  if (known) {
    return {
      aaguid: normalizedAaguid,
      providerId: known.providerId,
      independence: "verified",
      synced: known.synced,
    }
  }
  const transports = (input.transports ?? []).map((t) => String(t).toLowerCase())
  const hasHardwareTransport = transports.some((t) => SECURITY_KEY_TRANSPORTS.has(t))
  const hasInternalTransport = transports.includes("internal")
  if (!input.be && hasHardwareTransport && !hasInternalTransport) {
    return {
      aaguid: normalizedAaguid,
      providerId: "security_key",
      independence: "verified",
      synced: false,
    }
  }
  return {
    aaguid: normalizedAaguid,
    providerId: "unknown",
    independence: "unverified",
    synced: false,
  }
}

export function inspectAttestationCredential(credential: SerializedCredential): PasskeyProviderClassification {
  const response = credential.response
  const attestationObject = response?.attestationObject
  if (typeof attestationObject !== "string" || attestationObject.length === 0) {
    throw new RpcError("authorization_result_invalid", "registration attestationObject is missing")
  }
  const transports = Array.isArray(response.transports)
    ? response.transports.filter((t): t is string => typeof t === "string")
    : []
  let extracted: { aaguid: string; authFlags: PasskeyAttestationFlags }
  try {
    extracted = extractAaguidFromAttestationObject(attestationObject)
  } catch {
    throw new RpcError("authorization_result_invalid", "registration attestationObject is malformed")
  }
  const classified = classifyPasskeyProvider({
    aaguid: extracted.aaguid,
    be: extracted.authFlags.be,
    transports,
  })
  return {
    ...classified,
    authFlags: extracted.authFlags,
  }
}

export function inspectAttestationRegistration(registration: AuthzRegistration): PasskeyProviderClassification {
  const credential =
    "credential" in registration && registration.credential
      ? registration.credential
      : (registration as SerializedCredential)
  return inspectAttestationCredential(credential)
}

/**
 * Enforce independence rules between an existing/surviving passkey's provider
 * and a newly created passkey's provider (CONTRACT-TWO-PASSKEYS.md §2):
 *  - Apple Passwords beside Apple Passwords -> RpcError("passkey_same_store_apple")
 *  - Same synced cloud password manager -> RpcError("passkey_same_store")
 *  - Unknown / all-zero AAGUID -> ACCEPTED with independence: "unverified"
 */
export function assertIndependentPasskeyStore<T extends { providerId: PasskeyProviderId; independence: PasskeyIndependence }>(
  existingProviderId: PasskeyProviderId | null | undefined,
  newProvider: T,
): T {
  if (existingProviderId === "apple_passwords" && newProvider.providerId === "apple_passwords") {
    throw new RpcError(
      "passkey_same_store_apple",
      "second passkey cannot be stored in Apple Passwords alongside an existing Apple Passwords passkey",
    )
  }
  if (
    existingProviderId &&
    SYNCED_PASSKEY_PROVIDERS.has(existingProviderId) &&
    existingProviderId === newProvider.providerId
  ) {
    throw new RpcError(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager",
    )
  }
  return newProvider
}
