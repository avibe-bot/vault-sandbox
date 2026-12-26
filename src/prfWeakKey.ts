import { equalBytes } from "@noble/curves/utils.js"
import { hmac } from "@noble/hashes/hmac.js"
import { sha256 } from "@noble/hashes/sha2.js"

const PRF_BYTES = 32
const EMPTY = new Uint8Array(0)
const ZERO_32 = new Uint8Array(PRF_BYTES)
const utf8 = new TextEncoder()
const WEBAUTHN_PRF_PREFIX = utf8.encode("WebAuthn PRF\x00")
const PASSKEY_KEK_INFO = utf8.encode("avault:protected-vmk:kek-passkey:v1")

export class PasskeyPrfWeakKeyError extends Error {
  readonly code = "passkey_prf_weak_key" as const
  readonly reason: string
  constructor(reason: string) {
    super("passkey-prf-weak-key")
    this.name = "PasskeyPrfWeakKeyError"
    this.reason = reason
  }
}

export type PasskeyPrfWeakKeyInput = {
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  probeOutput?: Uint8Array
  probeSalt?: Uint8Array
  credentialId?: string
  rpId?: string
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  let total = 0
  for (const part of parts) total += part.byteLength
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.byteLength
  }
  return out
}

function hkdfSha256Sync32(ikm: Uint8Array, salt: Uint8Array, info: Uint8Array): Uint8Array {
  const effectiveSalt = salt.byteLength > 0 ? salt : ZERO_32
  const prk = hmac(sha256, effectiveSalt, ikm)
  try {
    const t1Input = new Uint8Array(info.byteLength + 1)
    t1Input.set(info, 0)
    t1Input[info.byteLength] = 1
    try {
      return hmac(sha256, prk, t1Input)
    } finally {
      t1Input.fill(0)
    }
  } finally {
    prk.fill(0)
  }
}

function isConstantBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength === 0) return true
  const first = bytes[0]
  for (let i = 1; i < bytes.byteLength; i += 1) {
    if (bytes[i] !== first) return false
  }
  return true
}

function tryDecodeBase64(value: string): Uint8Array | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")
    return Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0))
  } catch {
    return null
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function webAuthnHashedPrfSalt(salt: Uint8Array): Uint8Array {
  return sha256(concatBytes(WEBAUTHN_PRF_PREFIX, salt))
}

function checkSingleSaltWeakKey(
  output: Uint8Array,
  salt: Uint8Array,
  credentialId?: string,
  rpId?: string,
): void {
  if (salt.byteLength !== PRF_BYTES) {
    throw new PasskeyPrfWeakKeyError("prf-salt-length")
  }
  if (output.byteLength !== PRF_BYTES) {
    throw new PasskeyPrfWeakKeyError("prf-output-length")
  }
  if (equalBytes(output, ZERO_32)) {
    throw new PasskeyPrfWeakKeyError("prf-output-all-zero")
  }
  if (isConstantBytes(output)) {
    throw new PasskeyPrfWeakKeyError("prf-output-constant-byte")
  }

  const hashedSalt = webAuthnHashedPrfSalt(salt)
  const saltCandidates = [salt, hashedSalt]

  // Note: HMAC-SHA256("", msg) === HMAC-SHA256(0x00*32, msg); include both empty
  // and explicit credential/RP-derived keys per Gate Deputy addendum #1.
  const degenerateKeys: Uint8Array[] = [EMPTY]
  if (credentialId !== undefined && credentialId.length > 0) {
    degenerateKeys.push(utf8.encode(credentialId))
    const rawCred = tryDecodeBase64(credentialId)
    if (rawCred && rawCred.byteLength > 0) {
      degenerateKeys.push(rawCred)
      degenerateKeys.push(utf8.encode(toBase64Url(rawCred)))
    }
  }
  if (rpId !== undefined && rpId.length > 0) {
    const rpBytes = utf8.encode(rpId)
    degenerateKeys.push(rpBytes)
    degenerateKeys.push(sha256(rpBytes))
  }

  for (const candidate of saltCandidates) {
    if (equalBytes(output, candidate)) {
      throw new PasskeyPrfWeakKeyError("prf-output-equals-salt")
    }
    if (equalBytes(output, sha256(candidate))) {
      throw new PasskeyPrfWeakKeyError("prf-output-equals-sha256-salt")
    }
    for (const key of degenerateKeys) {
      if (equalBytes(output, hmac(sha256, key, candidate))) {
        throw new PasskeyPrfWeakKeyError("prf-output-equals-degenerate-hmac")
      }
      if (equalBytes(output, hmac(sha256, candidate, key))) {
        throw new PasskeyPrfWeakKeyError("prf-output-equals-degenerate-hmac")
      }
    }
    if (equalBytes(output, hmac(sha256, candidate, ZERO_32))) {
      throw new PasskeyPrfWeakKeyError("prf-output-equals-degenerate-hmac")
    }
    if (
      equalBytes(output, hkdfSha256Sync32(ZERO_32, candidate, EMPTY)) ||
      equalBytes(output, hkdfSha256Sync32(ZERO_32, EMPTY, candidate)) ||
      equalBytes(output, hkdfSha256Sync32(ZERO_32, candidate, WEBAUTHN_PRF_PREFIX)) ||
      equalBytes(output, hkdfSha256Sync32(ZERO_32, candidate, PASSKEY_KEK_INFO)) ||
      equalBytes(output, hkdfSha256Sync32(candidate, EMPTY, EMPTY))
    ) {
      throw new PasskeyPrfWeakKeyError("prf-output-equals-degenerate-hkdf")
    }
  }
}

/**
 * Full weak-key & salt-sensitivity rejection for every new Passkey PRF wrap
 * (initial setup, Passkey Change, Recovery replacement, and passkey_compat).
 * Checks both raw `prfSalt` and WebAuthn L3 `s = SHA-256("WebAuthn PRF\x00" || salt)`.
 */
export function assertStrongPasskeyPrfOutput(input: PasskeyPrfWeakKeyInput): void {
  checkSingleSaltWeakKey(input.prfOutput, input.prfSalt, input.credentialId, input.rpId)
  if (input.probeOutput !== undefined || input.probeSalt !== undefined) {
    if (!input.probeOutput || !input.probeSalt) {
      throw new PasskeyPrfWeakKeyError("prf-probe-incomplete")
    }
    if (input.probeSalt.byteLength !== PRF_BYTES || equalBytes(input.prfSalt, input.probeSalt)) {
      throw new PasskeyPrfWeakKeyError("prf-probe-salt-invalid")
    }
    checkSingleSaltWeakKey(input.probeOutput, input.probeSalt, input.credentialId, input.rpId)
    if (equalBytes(input.prfOutput, input.probeOutput)) {
      throw new PasskeyPrfWeakKeyError("prf-output-salt-insensitive")
    }
  }
}
