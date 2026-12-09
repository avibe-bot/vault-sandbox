/**
 * RFC 6238 TOTP / RFC 4226 HOTP computation strictly inside the vault-sandbox origin
 * using WebCrypto HMAC-SHA1 / HMAC-SHA256 / HMAC-SHA512 (zero third-party dependencies).
 *
 * Raw TOTP seeds never leave the sandbox DOM or RPC boundary; callers must invoke
 * `spec.secret.fill(0)` (or `disposeTotpSpec(spec)`) when the secure window settles.
 */

export type TotpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512"

export type TotpSpec = {
  secret: Uint8Array
  algorithm: TotpAlgorithm
  digits: 6 | 8
  period: number
}

export type TotpCode = {
  code: string
  period: number
  remainingSeconds: number
  expiresAtUnix: number
}

export const DEFAULT_TOTP_PERIOD_SECS = 30
export const DEFAULT_TOTP_DIGITS = 6 as const
export const MAX_TOTP_PERIOD_SECS = 300
export const MAX_TOTP_SECRET_BYTES = 512
export const MAX_TOTP_INPUT_BYTES = 4096

function parseAlgorithm(raw: string): TotpAlgorithm {
  const upper = raw.trim().toUpperCase()
  if (upper === "SHA1" || upper === "SHA-1") return "SHA-1"
  if (upper === "SHA256" || upper === "SHA-256") return "SHA-256"
  if (upper === "SHA512" || upper === "SHA-512") return "SHA-512"
  throw new Error("unsupported TOTP algorithm")
}

function decodeBase32Char(code: number): number {
  // Strict ASCII RFC 4648 Base32 (no Unicode case-folding like "ß" -> "SS").
  if (code >= 0x41 && code <= 0x5a) return code - 0x41 // A-Z
  if (code >= 0x61 && code <= 0x7a) return code - 0x61 // a-z
  if (code >= 0x32 && code <= 0x37) return code - 0x32 + 26 // 2-7
  return -1
}

export function decodeBase32(raw: string): Uint8Array {
  const values: number[] = []
  let seenPadding = false
  try {
    for (let i = 0; i < raw.length; i += 1) {
      const code = raw.charCodeAt(i)
      if (code === 0x20 || code === 0x2d || code === 0x09 || code === 0x0d || code === 0x0a) continue
      if (code === 0x3d) { // '='
        seenPadding = true
        continue
      }
      if (seenPadding) throw new Error("invalid Base32 padding")
      const val = decodeBase32Char(code)
      if (val < 0) throw new Error("invalid Base32 character in TOTP secret")
      values.push(val)
    }
    if (values.length === 0) throw new Error("TOTP Base32 secret is empty")
    const rem = values.length % 8
    if (rem === 1 || rem === 3 || rem === 6) throw new Error("invalid Base32 length")
    const expectedBytes = Math.floor((values.length * 5) / 8)
    if (expectedBytes === 0) throw new Error("TOTP Base32 secret decoded to zero bytes")
    if (expectedBytes > MAX_TOTP_SECRET_BYTES) throw new Error("TOTP secret exceeds maximum length")

    const out = new Uint8Array(expectedBytes)
    let outLen = 0
    let buffer = 0
    let bits = 0

    for (let i = 0; i < values.length; i += 1) {
      buffer = (buffer << 5) | values[i]
      bits += 5
      if (bits >= 8) {
        bits -= 8
        out[outLen++] = (buffer >>> bits) & 0xff
      }
    }
    return out.subarray(0, outLen)
  } finally {
    values.fill(0)
  }
}

/** Parse either an `otpauth://totp/...` URI or a raw RFC 4648 Base32 secret. */
export function parseTotpSpec(raw: string): TotpSpec {
  if (raw.length > MAX_TOTP_INPUT_BYTES) throw new Error("TOTP seed input exceeds maximum length")
  const trimmed = raw.trim()
  if (!trimmed) throw new Error("TOTP seed input is empty")

  if (trimmed.slice(0, 10).toLowerCase() === "otpauth://") {
    const rest = trimmed.slice(10)
    const qIndex = rest.indexOf("?")
    if (qIndex < 0) throw new Error("otpauth URI is missing query parameters")
    const kind = rest.slice(0, qIndex).split("/")[0]?.toLowerCase()
    if (kind !== "totp") throw new Error("only otpauth://totp URIs are supported")

    const hashIndex = rest.indexOf("#", qIndex + 1)
    const query = hashIndex >= 0 ? rest.slice(qIndex + 1, hashIndex) : rest.slice(qIndex + 1)
    const params = new URLSearchParams(query)
    const rawSecret = params.get("secret")
    if (!rawSecret) throw new Error("otpauth URI is missing secret parameter")

    const rawAlg = params.get("algorithm")
    const algorithm: TotpAlgorithm = rawAlg && rawAlg.trim() ? parseAlgorithm(rawAlg) : "SHA-1"

    const rawDigits = params.get("digits")
    let digits: 6 | 8 = DEFAULT_TOTP_DIGITS
    if (rawDigits !== null && rawDigits.trim() !== "") {
      const parsedDigits = Number(rawDigits.trim())
      if (parsedDigits !== 6 && parsedDigits !== 8) throw new Error("TOTP digits must be 6 or 8")
      digits = parsedDigits
    }

    const rawPeriod = params.get("period")
    let period = DEFAULT_TOTP_PERIOD_SECS
    if (rawPeriod !== null && rawPeriod.trim() !== "") {
      const parsedPeriod = Number(rawPeriod.trim())
      if (!Number.isInteger(parsedPeriod) || parsedPeriod < 1 || parsedPeriod > MAX_TOTP_PERIOD_SECS) {
        throw new Error(`TOTP period must be between 1 and ${MAX_TOTP_PERIOD_SECS} seconds`)
      }
      period = parsedPeriod
    }

    return {
      secret: decodeBase32(rawSecret),
      algorithm,
      digits,
      period,
    }
  }

  return {
    secret: decodeBase32(trimmed),
    algorithm: "SHA-1",
    digits: DEFAULT_TOTP_DIGITS,
    period: DEFAULT_TOTP_PERIOD_SECS,
  }
}

export function disposeTotpSpec(spec: TotpSpec | null | undefined): void {
  spec?.secret.fill(0)
}

/** Format 6/8 digits for readable display (`482 917` / `4829 1703`). Clipboard copies unspaced digits. */
export function formatTotpCode(code: string): string {
  const half = Math.floor(code.length / 2)
  return half > 0 ? `${code.slice(0, half)} ${code.slice(half)}` : code
}

/** Compute the RFC 6238 TOTP code at the given Unix timestamp (seconds). */
export async function generateTotpAt(spec: TotpSpec, unixSeconds: number): Promise<TotpCode> {
  if (!Number.isFinite(unixSeconds) || unixSeconds < 0) {
    throw new Error("TOTP timestamp must be a non-negative finite number")
  }
  const wholeSeconds = Math.floor(unixSeconds)
  const counter = BigInt(Math.floor(wholeSeconds / spec.period))
  const counterBuf = new ArrayBuffer(8)
  new DataView(counterBuf).setBigUint64(0, counter, false)

  const keyBytes = new Uint8Array(spec.secret.byteLength)
  keyBytes.set(spec.secret)
  let macBytes: Uint8Array | undefined
  try {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "HMAC", hash: { name: spec.algorithm } },
      false,
      ["sign"],
    )
    const sig = await crypto.subtle.sign("HMAC", cryptoKey, counterBuf)
    macBytes = new Uint8Array(sig)
    const offset = macBytes[macBytes.length - 1] & 0x0f
    const binary =
      ((macBytes[offset] & 0x7f) << 24) |
      ((macBytes[offset + 1] & 0xff) << 16) |
      ((macBytes[offset + 2] & 0xff) << 8) |
      (macBytes[offset + 3] & 0xff)
    const modulus = 10 ** spec.digits
    const code = String((binary >>> 0) % modulus).padStart(spec.digits, "0")
    const remainingSeconds = spec.period - (wholeSeconds % spec.period)
    return {
      code,
      period: spec.period,
      remainingSeconds,
      expiresAtUnix: wholeSeconds + remainingSeconds,
    }
  } finally {
    keyBytes.fill(0)
    macBytes?.fill(0)
  }
}
