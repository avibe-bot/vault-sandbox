import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { fromRlp, toRlp } from "viem"
import { assertCanonicalJson } from "./canonicalJson"
import {
  BITCOIN_NETWORKS,
  concat,
  outputAddress,
  u32Bytes,
  u64Bytes,
  type BitcoinNetwork,
} from "./bitcoin"
import { bitcoinKeyScripts } from "./bitcoinEcdsa"
import { copyExactMessage } from "./exactMessage"
import { RpcError } from "./rpc"
import { AGENT_OPERATION_DOMAIN, evmReviewFromSerializedBytes } from "./signingContext"
import type { SigningReview } from "./signingReview"
import { evmSigningReview, solanaSigningReview } from "./signingReviewFacts"
import { base58Encode } from "./solana/base58"
import { parseSolanaMessage } from "./solana/message"
import {
  base64ToBytes,
  bytesFromHex,
  deriveSigningAddresses,
  eip55,
  SIGN_SCHEME_ECDSA_SECP256K1_DER,
  SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE,
  SIGN_SCHEME_ED25519,
  SIGN_SCHEME_SCHNORR_SECP256K1_BIP340,
  SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH,
  type SignatureScheme,
} from "./vaultCrypto"
import {
  formatByteSize,
  type ArbitraryCardDetailRow,
  type ArbitraryCardListedKey,
  type ArbitraryCardRow,
  type ArbitrarySignCard,
  type CardText,
} from "./arbitrarySignUi"
import type { HdSigningIdentity } from "./protectedHdSign"
import type { SigningPayload } from "./signingPayload"

export const MAX_CHAIN_MESSAGE_BYTES = 65_536
export const MAX_ARBITRARY_CONTENT_BYTES = 262_144
const MAX_CONTENT_NAME_CHARS = 128
const MAX_HASH_TAG_CHARS = 64
const MAX_PREVIOUS_KEYS_ENVELOPE_BYTES = 65_536

export const EIP191_CONTEXT_KIND = "eip-191-personal-sign-v1" as const
export const BITCOIN_MESSAGE_CONTEXT_KIND = "bitcoin-message-v1" as const
export const SOLANA_OFFCHAIN_CONTEXT_KIND = "solana-offchain-message-v1" as const
export const ARBITRARY_CONTENT_CONTEXT_KIND = "arbitrary-content-v1" as const
export const RAW_DIGEST_CONTEXT_KIND = "raw-digest-v1" as const

export const PROGRAM_LAYER_KEYS_PREFIX = "avibe:program-layer:keys:v1\n"
const PROGRAM_LAYER_ANY_PREFIX = "avibe:program-layer:"

export type SignReviewTier =
  | "understood"
  | "arbitrary-content"
  | "partial-tx-caution"
  | "eip7702-delegation"
  | "eip712-raw-hash"
  | "eip191-validator-data"
  | "hash-like-content"
  | "digest-only"

export type Eip191PersonalSignContext = {
  kind: typeof EIP191_CONTEXT_KIND
  messageHex: string
  digestAlgorithm: "eip191-personal-sign"
  digest: string
}

export type BitcoinMessageStandard = "bip322-simple" | "bip137"
export type BitcoinMessageAddressType = "p2pkh" | "p2wpkh" | "p2tr"
export type BitcoinMessageDigestAlgorithm =
  | "bip322-simple-p2tr"
  | "bip322-simple-p2wpkh"
  | "bip137-bitcoin-message"

export type BitcoinMessageSigningContext = {
  kind: typeof BITCOIN_MESSAGE_CONTEXT_KIND
  standard: BitcoinMessageStandard
  network: BitcoinNetwork
  addressType: BitcoinMessageAddressType
  messageHex: string
  digestAlgorithm: BitcoinMessageDigestAlgorithm
  digest: string
}

export type SolanaOffchainMessageContext = {
  kind: typeof SOLANA_OFFCHAIN_CONTEXT_KIND
  messageHex: string
}

export type ArbitraryHashAlgorithm = "sha256" | "keccak256" | "sha256d" | "bip340-tagged" | "raw-ed25519"

export type ArbitraryContentSigningContext = {
  kind: typeof ARBITRARY_CONTENT_CONTEXT_KIND
  contentHex: string
  hashAlgorithm: ArbitraryHashAlgorithm
  tag?: string
  contentName?: string
  /** Optional previous root-signed `keys.json` envelope; only trusted after verifying its ECDSA DER signature under this exact root key. */
  previousSignedKeysEnvelope?: string
  digest?: string
}

export type RawDigestSigningContext = {
  kind: typeof RAW_DIGEST_CONTEXT_KIND
  digest: string
}

export type ArbitraryOrMessageSigningContext =
  | Eip191PersonalSignContext
  | BitcoinMessageSigningContext
  | SolanaOffchainMessageContext
  | ArbitraryContentSigningContext
  | RawDigestSigningContext

export type AgentDisplayMeta = {
  why?: string
  chat?: string
  file?: string
}

const LOWER_HEX = /^[0-9a-f]*$/
const DIGEST_HEX = /^[0-9a-f]{64}$/
const HASH_TEXT_RE = /^(?:0x)?[0-9a-fA-F]{64}$/
const COMPRESSED_SECP256K1_PK = /^(02|03)[0-9a-f]{64}$/
const PRINTABLE_ASCII = /^[\x20-\x7e]+$/
const BASE58_PUBKEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const utf8Encoder = new TextEncoder()
const utf8StrictDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }) // Preserve leading U+FEFF bytes so nothing signed vanishes unseen.

const EIP191_PREFIX_BYTES = utf8Encoder.encode("\x19Ethereum Signed Message:\n")
const BIP137_PREFIX_BYTES = utf8Encoder.encode("\x18Bitcoin Signed Message:\n")
// Official Solana Off-Chain Message prefix: raw byte 0xff followed by ASCII "solana offchain" (16 bytes).
const SOLANA_OFFCHAIN_HEADER = concat(new Uint8Array([0xff]), utf8Encoder.encode("solana offchain"))
const PROGRAM_LAYER_KEYS_PREFIX_BYTES = utf8Encoder.encode(PROGRAM_LAYER_KEYS_PREFIX)
const PROGRAM_LAYER_ANY_PREFIX_BYTES = utf8Encoder.encode(PROGRAM_LAYER_ANY_PREFIX)

/** Known BIP-340/341/322/Elements doubled tag hashes (Deputy #3 & Steward #4). */
const KNOWN_DOUBLED_TAG_PREFIXES: ReadonlyArray<{ tag: string; prefix: Uint8Array }> = [
  "TapSighash",
  "TapSighash/elements",
  "TapLeaf",
  "TapLeaf/elements",
  "TapBranch",
  "TapBranch/elements",
  "TapTweak",
  "TapTweak/elements",
  "BIP0322-signed-message",
  "BIP0340/challenge",
].map((tag) => {
  const h = sha256(utf8Encoder.encode(tag))
  return { tag, prefix: concat(h, h) }
})

export function isArbitraryOrMessageContext(value: unknown): value is ArbitraryOrMessageSigningContext {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const kind = (value as { kind?: unknown }).kind
  return (
    kind === EIP191_CONTEXT_KIND
    || kind === BITCOIN_MESSAGE_CONTEXT_KIND
    || kind === SOLANA_OFFCHAIN_CONTEXT_KIND
    || kind === ARBITRARY_CONTENT_CONTEXT_KIND
    || kind === RAW_DIGEST_CONTEXT_KIND
  )
}

export function isHighCautionTier(tier: SignReviewTier): boolean {
  return (
    tier === "digest-only"
    || tier === "eip712-raw-hash"
    || tier === "eip7702-delegation"
    || tier === "eip191-validator-data"
    || tier === "hash-like-content"
    || tier === "partial-tx-caution"
  )
}

function fail(message: string): never {
  throw new RpcError("invalid_payload", message)
}

function asObject(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(`${label} must be an object`)
  return value as Record<string, unknown>
}

function exactKeys(record: Record<string, unknown>, required: readonly string[], optional: readonly string[], label: string): void {
  const allowed = new Set([...required, ...optional])
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) fail(`${label} carries unsupported field: ${key}`)
  }
  for (const key of required) {
    if (!Object.hasOwn(record, key)) fail(`${label} is missing required field: ${key}`)
  }
}

function parseHexBytes(value: unknown, label: string, maxBytes: number, allowEmpty: boolean): string {
  if (typeof value !== "string") fail(`${label} must be a lowercase hexadecimal string`)
  if (value.length > maxBytes * 2) fail(`${label} exceeds the ${maxBytes}-byte limit`)
  if ((!allowEmpty && value.length === 0) || value.length % 2 !== 0 || !LOWER_HEX.test(value)) {
    fail(`${label} must be ${allowEmpty ? "" : "non-empty "}even lowercase hexadecimal`)
  }
  return value
}

function parseDigest(value: unknown, label: string): string {
  if (typeof value !== "string" || !DIGEST_HEX.test(value)) {
    fail(`${label} must be 32 lowercase hexadecimal bytes`)
  }
  return value
}

function doubleSha256(bytes: Uint8Array): Uint8Array {
  return sha256(sha256(bytes))
}

function taggedHash(tag: string, payload: Uint8Array): Uint8Array {
  const tagHash = sha256(utf8Encoder.encode(tag))
  return sha256(concat(tagHash, tagHash, payload))
}

function encodeCompactSize(length: number): Uint8Array {
  if (!Number.isSafeInteger(length) || length < 0) fail("invalid CompactSize length")
  if (length < 0xfd) return new Uint8Array([length])
  if (length <= 0xffff) return new Uint8Array([0xfd, length & 0xff, (length >>> 8) & 0xff])
  if (length <= 0xffffffff) {
    return new Uint8Array([0xfe, length & 0xff, (length >>> 8) & 0xff, (length >>> 16) & 0xff, (length >>> 24) & 0xff])
  }
  fail("CompactSize length exceeds u32")
}

function readCompactSize(bytes: Uint8Array, offset: number): [number, number] | null {
  if (offset >= bytes.length) return null
  const first = bytes[offset]
  if (first < 0xfd) return [first, offset + 1]
  if (first === 0xfd) {
    if (offset + 3 > bytes.length) return null
    const val = bytes[offset + 1] | (bytes[offset + 2] << 8)
    return val >= 0xfd ? [val, offset + 3] : null
  }
  if (first === 0xfe) {
    if (offset + 5 > bytes.length) return null
    const val = ((bytes[offset + 1]) | (bytes[offset + 2] << 8) | (bytes[offset + 3] << 16) | (bytes[offset + 4] << 24)) >>> 0
    return val > 0xffff ? [val, offset + 5] : null
  }
  return null
}

function startsWithBytes(bytes: Uint8Array, prefix: Uint8Array): boolean {
  if (bytes.length < prefix.length) return false
  for (let i = 0; i < prefix.length; i += 1) {
    if (bytes[i] !== prefix[i]) return false
  }
  return true
}

export function computeEip191Digest(messageBytes: Uint8Array): string {
  const lengthAscii = utf8Encoder.encode(String(messageBytes.length))
  return bytesToHex(keccak_256(concat(EIP191_PREFIX_BYTES, lengthAscii, messageBytes)))
}

export function computeBip137Digest(messageBytes: Uint8Array): string {
  return bytesToHex(doubleSha256(concat(BIP137_PREFIX_BYTES, encodeCompactSize(messageBytes.length), messageBytes)))
}

/**
 * Exact BIP-322 simple virtual transaction sighash for witness-bearing address
 * types ONLY: P2TR (BIP-341 SIGHASH_DEFAULT) and P2WPKH (BIP-143 SIGHASH_ALL).
 * P2PKH has no witness stack and uses BIP-137 instead (Deputy 63568).
 * Both virtual transactions (`to_spend` and `to_sign`) are built strictly inside
 * the sandbox from `(publicKey, addressType, messageBytes)` (1-input simple only).
 */
export function computeBip322SimpleDigest(
  messageBytes: Uint8Array,
  publicKeyHex: string,
  addressType: "p2wpkh" | "p2tr",
): string {
  const scripts = bitcoinKeyScripts(publicKeyHex)
  const spk = scripts[addressType]
  const messageHash = taggedHash("BIP0322-signed-message", messageBytes)
  const scriptSig = concat(new Uint8Array([0x00, 0x20]), messageHash)
  const toSpend = concat(
    u32Bytes(0),
    new Uint8Array([1]),
    new Uint8Array(32),
    new Uint8Array([0xff, 0xff, 0xff, 0xff]),
    encodeCompactSize(scriptSig.length),
    scriptSig,
    u32Bytes(0),
    new Uint8Array([1]),
    u64Bytes(0n),
    encodeCompactSize(spk.length),
    spk,
    u32Bytes(0),
  )
  const toSpendHashLe = doubleSha256(toSpend)
  const outpoint = concat(toSpendHashLe, u32Bytes(0))
  const opReturnOutput = concat(u64Bytes(0n), new Uint8Array([1, 0x6a]))

  if (addressType === "p2tr") {
    const scriptEncoded = concat(encodeCompactSize(spk.length), spk)
    const sigMsg = concat(
      new Uint8Array([0x00, 0x00]),
      u32Bytes(0),
      u32Bytes(0),
      sha256(outpoint),
      sha256(u64Bytes(0n)),
      sha256(scriptEncoded),
      sha256(u32Bytes(0)),
      sha256(opReturnOutput),
      new Uint8Array([0x00]),
      u32Bytes(0),
    )
    return bytesToHex(taggedHash("TapSighash", sigMsg))
  }

  const scriptCode = scripts.p2pkh
  const encodedScriptCode = concat(encodeCompactSize(scriptCode.length), scriptCode)
  const preimage = concat(
    u32Bytes(0),
    doubleSha256(outpoint),
    doubleSha256(u32Bytes(0)),
    outpoint,
    encodedScriptCode,
    u64Bytes(0n),
    u32Bytes(0),
    doubleSha256(opReturnOutput),
    u32Bytes(0),
    u32Bytes(1),
  )
  return bytesToHex(doubleSha256(preimage))
}

export type EscapedTextResult = {
  text: string
  lineCount: number
  hasEscapedChars: boolean
}

function isInvisibleOrBidiCodePoint(code: number): boolean {
  return (
    code === 0x00ad
    || code === 0x034f
    || code === 0x061c
    || code === 0x115f
    || code === 0x1160
    || code === 0x17b4
    || code === 0x17b5
    || code === 0x180e
    || (code >= 0x200b && code <= 0x200f)
    || (code >= 0x2028 && code <= 0x202f)
    || (code >= 0x2060 && code <= 0x206f)
    || code === 0x3164
    || code === 0xfeff
    || code === 0xffa0
    || (code >= 0xfff9 && code <= 0xfffb)
    || (code >= 0xe0000 && code <= 0xe007f)
  )
}

export function escapeAndInspectText(raw: string): EscapedTextResult {
  let out = ""
  let hasEscapedChars = false
  let lines = raw.length === 0 ? 0 : 1
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.codePointAt(i)!
    const ch = String.fromCodePoint(code)
    if (code > 0xffff) i += 1
    if (code === 0x0a) lines += 1
    const isCrlf = code === 0x0d && raw.charCodeAt(i + 1) === 0x0a
    if (code !== 0x09 && code !== 0x0a && !isCrlf && (code <= 0x1f || (code >= 0x7f && code <= 0x9f) || isInvisibleOrBidiCodePoint(code))) {
      hasEscapedChars = true
      if (code === 0x0d) out += "\\r"
      else if (code <= 0xffff) out += `\\u${code.toString(16).padStart(4, "0")}`
      else out += `\\u{${code.toString(16)}}`
    } else {
      out += ch
    }
  }
  return { text: out, lineCount: lines, hasEscapedChars }
}

/**
 * Gate Deputy #5: ONE strict definition of "readable text" across A and B:
 * valid UTF-8 and ZERO control characters (C0 0x00..0x1f, DEL 0x7f, C1 0x80..0x9f)
 * except tab (`\t`), line feed (`\n`), and `\r` strictly as part of CRLF (`\r\n`).
 * Returns the exact decoded text (invisible/bidi chars kept intact so the UI
 * highlights them inline as `U+XXXX` pills without losing any code points).
 */
export function decodeReadableText(bytes: Uint8Array): { raw: string; inspected: EscapedTextResult } | null {
  if (bytes.length === 0) return { raw: "", inspected: { text: "", lineCount: 0, hasEscapedChars: false } }
  let decoded: string
  try {
    decoded = utf8StrictDecoder.decode(bytes)
  } catch {
    return null
  }
  for (let i = 0; i < decoded.length; i += 1) {
    const code = decoded.charCodeAt(i)
    if (code === 0x09 || code === 0x0a) continue
    if (code === 0x0d && decoded.charCodeAt(i + 1) === 0x0a) continue
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return null
  }
  return { raw: decoded, inspected: escapeAndInspectText(decoded) }
}

/**
 * Gate Deputy #1 & #5: 32 raw bytes, OR text whose trimmed body is 64 hex digits
 * (uppercase or lowercase, optional `0x` prefix) ALWAYS escalates to Card C.
 */
export function isHashShapedContent(bytes: Uint8Array, readable: { raw: string } | null): boolean {
  if (bytes.length === 32) return true
  if (readable !== null && HASH_TEXT_RE.test(readable.raw.trim())) return true
  return false
}

/**
 * Gate Deputy #7, 63830 #6 & Designer 63900 #6: extract ONLY the canonical
 * ASCII/Punycode host (preserving non-default port such as `localhost:3000`,
 * stripping optional `http://` or `https://`, flagging userinfo before `@`,
 * and converting IDN to `xn--...`).
 */
export function extractCanonicalSignInHost(rawDomain: string): { host: string; hadUserInfoOrSpoof: boolean } | null {
  const trimmed = rawDomain.trim()
  if (!trimmed) return null
  const hasScheme = /^https?:\/\//i.test(trimmed)
  const withoutScheme = hasScheme ? trimmed.replace(/^https?:\/\//i, "") : trimmed
  if (!withoutScheme || /[\s/\\?#]/.test(withoutScheme)) return null
  try {
    const parsed = new URL(hasScheme ? trimmed : `https://${withoutScheme}`)
    if (!parsed.hostname) return null
    const host = parsed.host.toLowerCase()
    const hadUserInfoOrSpoof = Boolean(parsed.username || parsed.password || withoutScheme.includes("@"))
    return { host, hadUserInfoOrSpoof }
  } catch {
    return null
  }
}

export type SignInFields = {
  chain: "ethereum" | "solana"
  host: string
  rawDomain: string
  hadUserInfoOrSpoof: boolean
  address: string
  statement?: string
  uri: string
  uriHost?: string
  uriHostMismatch: boolean
  version?: string
  chainId?: string
  nonce?: string
  issuedAt?: string
  expirationTime?: string
}

/**
 * Strict structural parser for Sign-In with Ethereum (EIP-4361) and Sign-In
 * with Solana (SIWS, raw text without header — Deputy #7).
 */
export function parseSignInMessage(raw: string): { status: "matched"; fields: SignInFields } | { status: "partial"; chain: "ethereum" | "solana" } | { status: "none" } {
  const normalized = raw.replace(/\r\n/g, "\n")
  const lines = normalized.split("\n")
  const ethSuffix = " wants you to sign in with your Ethereum account:"
  const solSuffix = " wants you to sign in with your Solana account:"
  const first = lines[0] ?? ""
  const isEth = first.endsWith(ethSuffix)
  const isSol = first.endsWith(solSuffix)
  if (!isEth && !isSol) {
    if (normalized.includes("wants you to sign in with your Ethereum account")) return { status: "partial", chain: "ethereum" }
    if (normalized.includes("wants you to sign in with your Solana account")) return { status: "partial", chain: "solana" }
    return { status: "none" }
  }
  const chain: "ethereum" | "solana" = isEth ? "ethereum" : "solana"
  const rawDomain = first.slice(0, -(isEth ? ethSuffix.length : solSuffix.length))
  const hostInfo = extractCanonicalSignInHost(rawDomain)
  if (!hostInfo) return { status: "partial", chain }

  const address = (lines[1] ?? "").trim()
  if (chain === "ethereum" ? !/^0x[0-9a-fA-F]{40}$/.test(address) : !BASE58_PUBKEY.test(address)) {
    return { status: "partial", chain }
  }
  if (lines.length < 3 || lines[2] !== "") return { status: "partial", chain }

  let cursor = 3
  let statement: string | undefined
  const keyStart = (line: string) => /^(?:URI|Version|Chain ID|Nonce|Issued At|Expiration Time|Not Before|Request ID|Resources):/.test(line)
  if (cursor < lines.length && !keyStart(lines[cursor])) {
    const stmtLines: string[] = []
    while (cursor < lines.length && lines[cursor] !== "") {
      stmtLines.push(lines[cursor])
      cursor += 1
    }
    statement = stmtLines.join("\n")
    if (cursor < lines.length && lines[cursor] === "") cursor += 1
  }

  const fields: Record<string, string> = {}
  for (let i = cursor; i < lines.length; i += 1) {
    const line = lines[i]
    if (line === "Resources:") break
    if (line === "") continue
    const sep = line.indexOf(": ")
    if (sep <= 0) return { status: "partial", chain }
    const k = line.slice(0, sep)
    const v = line.slice(sep + 2)
    if (!v || Object.hasOwn(fields, k)) return { status: "partial", chain }
    fields[k] = v
  }

  if (chain === "ethereum") {
    if (!fields["URI"] || fields["Version"] !== "1" || !fields["Chain ID"] || !/^[0-9]+$/.test(fields["Chain ID"]) || !fields["Nonce"] || !fields["Issued At"]) {
      return { status: "partial", chain }
    }
  } else {
    // SIWS fields are optional in the Solana Sign-In spec, except statement or at least one standard field.
    if (!statement && !fields["URI"] && !fields["Nonce"] && !fields["Issued At"]) {
      return { status: "partial", chain }
    }
  }

  let uriHostMismatch = false
  let uriHost: string | undefined
  if (fields["URI"]) {
    try {
      uriHost = new URL(fields["URI"]).host.toLowerCase()
      if (uriHost !== hostInfo.host) uriHostMismatch = true
    } catch {
      return { status: "partial", chain }
    }
  }

  return {
    status: "matched",
    fields: {
      chain,
      host: hostInfo.host,
      rawDomain,
      hadUserInfoOrSpoof: hostInfo.hadUserInfoOrSpoof,
      address,
      ...(statement ? { statement } : {}),
      uri: fields["URI"] ?? "",
      ...(uriHost ? { uriHost } : {}),
      uriHostMismatch,
      ...(fields["Version"] ? { version: fields["Version"] } : {}),
      ...(fields["Chain ID"] ? { chainId: fields["Chain ID"] } : {}),
      ...(fields["Nonce"] ? { nonce: fields["Nonce"] } : {}),
      ...(fields["Issued At"] ? { issuedAt: fields["Issued At"] } : {}),
      ...(fields["Expiration Time"] ? { expirationTime: fields["Expiration Time"] } : {}),
    },
  }
}

export function parseSiweMessage(raw: string): SignInFields | null {
  const res = parseSignInMessage(raw)
  return res.status === "matched" && res.fields.chain === "ethereum" ? res.fields : null
}

export type ParsedSolanaOffchain = {
  version: number
  format: number
  messageBytes: Uint8Array
}

export function parseSolanaOffchainMessage(bytes: Uint8Array): ParsedSolanaOffchain | null {
  if (bytes.length < SOLANA_OFFCHAIN_HEADER.length + 4) return null
  if (!startsWithBytes(bytes, SOLANA_OFFCHAIN_HEADER)) return null
  const offset = SOLANA_OFFCHAIN_HEADER.length
  const version = bytes[offset]
  const format = bytes[offset + 1]
  if (version !== 0 || (format !== 0 && format !== 1 && format !== 2)) return null
  const declaredLen = bytes[offset + 2] | (bytes[offset + 3] << 8)
  const payload = bytes.subarray(offset + 4)
  if (payload.length !== declaredLen) return null
  if ((format === 0 || format === 1) && declaredLen > 1232) return null
  if (format === 0) {
    for (const b of payload) {
      if (b < 0x20 || b > 0x7e) return null
    }
  } else {
    try {
      utf8StrictDecoder.decode(payload)
    } catch {
      return null
    }
  }
  return { version, format, messageBytes: payload }
}

export type ProgramLayerKeysStatement = {
  version: number
  keys: Array<{ key_id: string; public_key: string }>
}

/**
 * Gate Deputy #6: strict canonical round-trip check so Python and the sandbox
 * can NEVER read two different key lists from the same bytes (ends duplicate
 * JSON keys, unknown fields, non-canonical spacing, or unsorted key lists).
 */
function parseCanonicalProgramLayerKeysJson(rawBytes: Uint8Array): ProgramLayerKeysStatement | null {
  try {
    const rawStr = utf8StrictDecoder.decode(rawBytes)
    const parsed = JSON.parse(rawStr) as Record<string, unknown>
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
    const allowed = new Set(["schema_version", "kind", "version", "keys"])
    if (Object.keys(parsed).length !== 4 || Object.keys(parsed).some((k) => !allowed.has(k))) return null
    if (parsed.schema_version !== 1 || parsed.kind !== "keys") return null
    if (typeof parsed.version !== "number" || !Number.isSafeInteger(parsed.version) || parsed.version < 1) return null
    if (!Array.isArray(parsed.keys) || parsed.keys.length > 32) return null
    const seenIds = new Set<string>()
    const keys: Array<{ key_id: string; public_key: string }> = []
    for (const entry of parsed.keys) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null
      const obj = entry as Record<string, unknown>
      if (Object.keys(obj).length !== 2 || typeof obj.key_id !== "string" || typeof obj.public_key !== "string") return null
      if (obj.key_id.length === 0 || obj.key_id.length > 64 || !PRINTABLE_ASCII.test(obj.key_id) || seenIds.has(obj.key_id)) return null
      const pk = obj.public_key.toLowerCase()
      if (!COMPRESSED_SECP256K1_PK.test(pk)) return null
      secp256k1.Point.fromBytes(hexToBytes(pk)).assertValidity()
      seenIds.add(obj.key_id)
      keys.push({ key_id: obj.key_id, public_key: pk })
    }
    // Re-serialize in Python's exact `json.dumps(..., sort_keys=True, separators=(",", ":"))` form
    // and compare byte-for-byte (also matching sorted key_id order from `scripts/program_layer.py:512`).
    const sortedKeys = [...keys].sort((a, b) => (a.key_id < b.key_id ? -1 : a.key_id > b.key_id ? 1 : 0))
    const canonical = JSON.stringify({
      keys: sortedKeys.map((k) => ({ key_id: k.key_id, public_key: k.public_key })),
      kind: "keys",
      schema_version: 1,
      version: parsed.version,
    })
    if (canonical !== rawStr) return null
    return { version: parsed.version, keys: sortedKeys }
  } catch {
    return null
  }
}

export function inspectProgramLayerKeysPreimage(
  bytes: Uint8Array,
): { status: "matched"; statement: ProgramLayerKeysStatement; rawJson: string } | { status: "partial" } | { status: "none" } {
  if (!startsWithBytes(bytes, PROGRAM_LAYER_ANY_PREFIX_BYTES)) return { status: "none" }
  if (!startsWithBytes(bytes, PROGRAM_LAYER_KEYS_PREFIX_BYTES)) return { status: "partial" }
  const payloadBytes = bytes.subarray(PROGRAM_LAYER_KEYS_PREFIX_BYTES.length)
  const statement = parseCanonicalProgramLayerKeysJson(payloadBytes)
  if (!statement) return { status: "partial" }
  return { status: "matched", statement, rawJson: utf8StrictDecoder.decode(payloadBytes) }
}

export function verifyPreviousProgramLayerKeysEnvelope(
  envelopeRaw: string,
  rootPublicKeyHex: string,
): ProgramLayerKeysStatement | null {
  try {
    if (envelopeRaw.length === 0 || envelopeRaw.length > MAX_PREVIOUS_KEYS_ENVELOPE_BYTES) return null
    const env = JSON.parse(envelopeRaw) as Record<string, unknown>
    if (!env || typeof env !== "object" || Array.isArray(env)) return null
    if (env.schema_version !== 1 || typeof env.payload !== "string" || typeof env.signature !== "string") return null
    if (!/^[0-9a-fA-F]+$/.test(env.signature) || env.signature.length % 2 !== 0) return null
    const payloadBytes = base64ToBytes(env.payload)
    const digest = sha256(concat(PROGRAM_LAYER_KEYS_PREFIX_BYTES, payloadBytes))
    const sigBytes = hexToBytes(env.signature.toLowerCase())
    const pubBytes = hexToBytes(rootPublicKeyHex)
    if (!secp256k1.verify(sigBytes, digest, pubBytes, { prehash: false, lowS: true, format: "der" })) {
      return null
    }
    return parseCanonicalProgramLayerKeysJson(payloadBytes)
  } catch {
    return null
  }
}

export type Eip7702Authorization = {
  chainId: bigint
  contractAddress: string
  nonce: bigint
}

function parseRlpQuantityHex(item: string): bigint | null {
  if (item === "0x") return 0n
  if (!/^0x[0-9a-fA-F]+$/.test(item) || item.length % 2 !== 0) return null
  if (item.startsWith("0x00")) return null // non-canonical leading zero byte
  if (item.length > 66) return null
  return BigInt(item)
}

/**
 * Steward 63551 & Deputy 63568 #1: dedicated reader for EIP-7702 authorization
 * `0x05 || rlp([chain_id, address, nonce])`.
 * ALWAYS receives Card C (heaviest warning) even when cleanly parsed!
 */
export function parseEip7702Authorization(bytes: Uint8Array): Eip7702Authorization | null {
  if (bytes.length < 24 || bytes[0] !== 0x05) return null
  const rest = bytes.subarray(1)
  if (readRlpListTotalLength(rest) !== rest.length) return null
  const restHex = `0x${bytesToHex(rest)}` as `0x${string}`
  let decoded: unknown
  try {
    decoded = fromRlp(restHex, "hex")
  } catch {
    return null
  }
  if (!Array.isArray(decoded) || decoded.length !== 3) return null
  const [chainHex, addrHex, nonceHex] = decoded
  if (typeof chainHex !== "string" || typeof addrHex !== "string" || typeof nonceHex !== "string") return null
  // Canonical RLP round-trip check.
  try {
    if (toRlp([chainHex as `0x${string}`, addrHex as `0x${string}`, nonceHex as `0x${string}`]).toLowerCase() !== restHex.toLowerCase()) {
      return null
    }
  } catch {
    return null
  }
  const chainId = parseRlpQuantityHex(chainHex)
  const nonce = parseRlpQuantityHex(nonceHex)
  if (chainId === null || nonce === null || nonce >= (1n << 64n)) return null
  if (!/^0x[0-9a-fA-F]{40}$/.test(addrHex)) return null
  return {
    chainId,
    contractAddress: `0x${eip55(addrHex.slice(2).toLowerCase())}`,
    nonce,
  }
}

function readRlpListTotalLength(bytes: Uint8Array): number | null {
  if (bytes.length === 0 || bytes[0] < 0xc0) return null
  if (bytes[0] <= 0xf7) return 1 + (bytes[0] - 0xc0)
  const lenOfLen = bytes[0] - 0xf7
  if (1 + lenOfLen > bytes.length || lenOfLen > 4) return null
  if (bytes[1] === 0) return null
  let payloadLen = 0
  for (let i = 0; i < lenOfLen; i += 1) {
    payloadLen = payloadLen * 256 + bytes[1 + i]
  }
  if (payloadLen <= 55) return null
  return 1 + lenOfLen + payloadLen
}

/**
 * 3-state EVM transaction / EIP-2718 / EIP-7702 / RLP reader (Steward 63551 & Deputy 63568 #1, #2):
 * NEVER checks `isUtf8` first! Even a valid UTF-8 legacy RLP transaction without chainId is caught.
 */
function inspectEvmBytes(
  bytes: Uint8Array,
):
  | { status: "matched-tx"; evm: NonNullable<ReturnType<typeof evmReviewFromSerializedBytes>> }
  | { status: "eip7702"; auth: Eip7702Authorization }
  | { status: "partial" }
  | { status: "none" } {
  if (bytes.length === 0) return { status: "none" }
  const auth = parseEip7702Authorization(bytes)
  if (auth) return { status: "eip7702", auth }
  const full = evmReviewFromSerializedBytes(bytes)
  if (full) return { status: "matched-tx", evm: full }
  // Steward 63551 & Deputy 63568 #1: ANY single byte 0x00..0x7f followed by a well-formed
  // canonical RLP list filling the rest of the bytes counts as "begins like an EVM one" -> C!
  // Also catch damaged/truncated known EIP-2718/7702 typed envelopes (0x01..0x05 followed by RLP list marker >= 0xc0).
  if (bytes.length >= 2 && bytes[0] < 0x80) {
    const rest = bytes.subarray(1)
    if (readRlpListTotalLength(rest) === rest.length) {
      try {
        const restHex = `0x${bytesToHex(rest)}` as `0x${string}`
        const parsed = fromRlp(restHex, "hex")
        if (Array.isArray(parsed) && toRlp(parsed as never).toLowerCase() === restHex.toLowerCase()) {
          return { status: "partial" }
        }
      } catch {
        if (bytes[0] >= 0x01 && bytes[0] <= 0x05) return { status: "partial" }
      }
    } else if (bytes[0] >= 0x01 && bytes[0] <= 0x05 && bytes[1] >= 0xc0 && bytes.length >= 16) {
      return { status: "partial" }
    }
  }
  // Deputy 63568 #2: Legacy RLP list (NO UTF-8 exemption!). Check exact canonical RLP list
  // of 6..12 items (unsigned legacy tx has 6 or 9 items) — catches UTF-8-valid legacy payments
  // like `0xe9 80 84 ...` while ordinary Chinese/UTF-8 prose never parses as a canonical 6..12-item RLP list!
  if (bytes[0] >= 0xc0 && readRlpListTotalLength(bytes) === bytes.length) {
    try {
      const hex = `0x${bytesToHex(bytes)}` as `0x${string}`
      const parsed = fromRlp(hex, "hex")
      if (Array.isArray(parsed) && parsed.length >= 6 && parsed.length <= 12 && toRlp(parsed as never).toLowerCase() === hex.toLowerCase()) {
        return { status: "partial" }
      }
    } catch {
      // Not a canonical RLP list.
    }
  }
  return { status: "none" }
}

/**
 * 3-state `0x19` reader (Deputy 63568 #4 & Steward 63551):
 * EVERYTHING beginning with `0x19` that is NOT an exact readable EIP-191 personal message is C!
 */
function inspect0x19Bytes(
  bytes: Uint8Array,
):
  | { status: "eip191-matched"; message: Uint8Array }
  | { status: "eip712-raw" }
  | { status: "eip191-validator"; validatorAddress: string }
  | { status: "other-0x19" }
  | { status: "none" } {
  if (bytes.length === 0 || bytes[0] !== 0x19) return { status: "none" }
  if (bytes.length === 66 && bytes[1] === 0x01) return { status: "eip712-raw" }
  if (bytes.length >= 22 && bytes[1] === 0x00) {
    const validatorAddress = `0x${eip55(bytesToHex(bytes.subarray(2, 22)))}`
    return { status: "eip191-validator", validatorAddress }
  }
  if (startsWithBytes(bytes, EIP191_PREFIX_BYTES)) {
    const start = EIP191_PREFIX_BYTES.length
    // Codex PRRT_kwDOTQav-c7LCvYv: check candidate decimal length prefixes against the remaining byte
    // count instead of greedily eating all ASCII digits (which would swallow a numeric message like "123").
    let lenDigits = ""
    for (let pos = start; pos < bytes.length && lenDigits.length < 10; pos += 1) {
      const b = bytes[pos]
      if (b < 0x30 || b > 0x39) break
      lenDigits += String.fromCharCode(b)
      if (lenDigits.length > 1 && lenDigits.startsWith("0")) break
      const declared = Number(lenDigits)
      const bodyStart = pos + 1
      if (Number.isSafeInteger(declared) && bytes.length - bodyStart === declared) {
        return { status: "eip191-matched", message: bytes.subarray(bodyStart) }
      }
    }
  }
  return { status: "other-0x19" }
}

function tryExtractBip137Raw(bytes: Uint8Array): { status: "matched"; message: Uint8Array } | { status: "partial" } | { status: "none" } {
  if (!startsWithBytes(bytes, BIP137_PREFIX_BYTES)) return { status: "none" }
  const cs = readCompactSize(bytes, BIP137_PREFIX_BYTES.length)
  if (!cs) return { status: "partial" }
  const [declared, pos] = cs
  if (bytes.length - pos !== declared) return { status: "partial" }
  return { status: "matched", message: bytes.subarray(pos) }
}

/**
 * 3-state Solana detector (Deputy #2 & #8: NO UTF-8 exemption!).
 * Also attempts full Solana transaction parse with the message's first account
 * as signer even when submitted under a foreign hash, so Deputy #8 can show the
 * transaction translated instead of saying "Avibe cannot read".
 */
function inspectSolanaBytes(
  bytes: Uint8Array,
  publicKeyHex: string,
  isEd25519: boolean,
):
  | { status: "matched-tx"; facts: ReturnType<typeof parseSolanaMessage>; signerMatchesKey: boolean }
  | { status: "matched-offchain"; parsed: ParsedSolanaOffchain }
  | { status: "partial-tx" }
  | { status: "partial-offchain" }
  | { status: "none" } {
  if (bytes.length === 0) return { status: "none" }
  if (startsWithBytes(bytes, SOLANA_OFFCHAIN_HEADER)) {
    const parsed = parseSolanaOffchainMessage(bytes)
    return parsed ? { status: "matched-offchain", parsed } : { status: "partial-offchain" }
  }
  const hex = bytesToHex(bytes)
  if (isEd25519) {
    try {
      const facts = parseSolanaMessage(copyExactMessage(hex), bytesFromHex(publicKeyHex))
      if (facts.messageHex === hex) return { status: "matched-tx", facts, signerMatchesKey: true }
    } catch {
      // Try structural parse below.
    }
  }
  // Try parsing as a valid Solana message using its embedded fee-payer key (byte offset 4 or 5)
  // so a real Solana tx handed in under a foreign hash / wrong key is STILL translated (Deputy #8).
  // Chain-own header rule (Designer #2, confirmed by Deputy 63973):
  //   reqSigs >= 1, roSigned < reqSigs (at least one writable fee-payer signer),
  //   and reqSigs + roUnsigned <= acctCount (signers + read-only non-signers fit inside accounts).
  if (bytes.length >= 40) {
    const versioned = (bytes[0] & 0x80) !== 0 && bytes[0] !== 0xff
    const hdr = versioned ? 1 : 0
    const reqSigs = bytes[hdr]
    const roSigned = bytes[hdr + 1]
    const roUnsigned = bytes[hdr + 2]
    const acctCount = bytes[hdr + 3]
    if (reqSigs >= 1 && roSigned < reqSigs && acctCount >= reqSigs && acctCount < 0x80 && reqSigs + roUnsigned <= acctCount) {
      if (bytes.length >= hdr + 4 + 32) {
        const feePayerKey = bytes.subarray(hdr + 4, hdr + 4 + 32)
        try {
          const facts = parseSolanaMessage(copyExactMessage(hex), feePayerKey)
          if (facts.messageHex === hex) return { status: "matched-tx", facts, signerMatchesKey: false }
        } catch {
          // Malformed or newer version (e.g. v1 = 0x81) -> partial-tx!
        }
      }
      if (versioned && bytes[0] <= 0x8f && bytes.length >= hdr + 4 + 32) return { status: "partial-tx" }
      if (!versioned && bytes.length >= hdr + 4 + acctCount * 32 + 32) return { status: "partial-tx" }
    }
  }
  return { status: "none" }
}

/**
 * Check whether bytes match a structural Bitcoin legacy transaction, with OR
 * without a trailing 4-byte sighash type (Steward 63816 #1..#3 & Deputy 63830 #2..#3):
 * - Any version (including v3 TRUC), never limited to v1/v2;
 * - Zero outputs allowed when 4 bytes of sighash type follow (SIGHASH_NONE);
 * - No artificial 128 input/output or 10,000-byte script caps; bound only by bytes.length;
 * - Zero UTF-8 pre-exemption.
 */
function matchesBitcoinLegacyTxOrPreimage(bytes: Uint8Array): boolean {
  if (bytes.length < 56) return false
  let offset = 4
  const segwit = bytes[4] === 0x00 && bytes[5] === 0x01
  if (segwit) offset = 6
  const inCs = readCompactSize(bytes, offset)
  if (!inCs) return false
  const [inCount, afterInCount] = inCs
  if (inCount < 1) return false
  offset = afterInCount
  for (let i = 0; i < inCount; i += 1) {
    if (offset + 36 > bytes.length) return false
    offset += 36
    const sc = readCompactSize(bytes, offset)
    if (!sc) return false
    const [scriptLen, afterSc] = sc
    if (afterSc + scriptLen + 4 > bytes.length) return false
    offset = afterSc + scriptLen + 4
  }
  const outCs = readCompactSize(bytes, offset)
  if (!outCs) return false
  const [outCount, afterOutCount] = outCs
  offset = afterOutCount
  for (let i = 0; i < outCount; i += 1) {
    if (offset + 8 > bytes.length) return false
    offset += 8
    const sc = readCompactSize(bytes, offset)
    if (!sc) return false
    const [scriptLen, afterSc] = sc
    if (afterSc + scriptLen > bytes.length) return false
    offset = afterSc + scriptLen
  }
  // Exact end: +4 (locktime only, non-empty outputs) OR +8 (locktime + ANY 4-byte sighash type, incl. 0 outputs SIGHASH_NONE)!
  if (!segwit) {
    return (outCount > 0 && offset + 4 === bytes.length) || offset + 8 === bytes.length
  }
  return outCount > 0 && offset + 4 <= bytes.length
}

/**
 * Check exact BIP-143 sighash preimage layout with ANY version and ANY 4-byte nHashType
 * (Steward 63816 #1/#3 & Deputy 63830 #2):
 * nVersion (4) + hashPrevouts (32) + hashSequence (32) + outpoint (36)
 * + CompactSize(scriptCode) + scriptCode + value (8) + nSequence (4)
 * + hashOutputs (32) + nLocktime (4) + nHashType (4).
 */
function matchesBip143Preimage(bytes: Uint8Array): boolean {
  if (bytes.length < 156) return false
  const cs = readCompactSize(bytes, 104)
  if (!cs) return false
  const [scriptLen, afterCs] = cs
  if (scriptLen < 1 || afterCs + scriptLen + 8 + 4 + 32 + 4 + 4 !== bytes.length) return false
  // Deputy 64375 & Steward 64386: no real input holds 2^56 base units, so the highest byte of a
  // real amount is 0. Ordinary text has none there: prevents length-only false positives on prose.
  return bytes[afterCs + scriptLen + 7] === 0
}

/**
 * Check BIP-341 TapSighash preimage, any `Tap*` BIP-340 tag (incl. `TapSighash/elements`),
 * hand-prefixed doubled BIP-340 tag hashes, BIP-143 preimage, or raw Bitcoin tx/legacy
 * sighash preimage — NO UTF-8 guard, NO version cap (Steward 63816 & Deputy 63830).
 */
function detectBitcoinOrTaggedPreimage(
  bytes: Uint8Array,
  hashAlgorithm: ArbitraryHashAlgorithm,
  tag?: string,
): string | null {
  if (hashAlgorithm === "bip340-tagged" && tag && (tag.startsWith("Tap") || KNOWN_DOUBLED_TAG_PREFIXES.some((entry) => entry.tag === tag))) {
    return tag
  }
  // Deputy #3 & Steward #4: hand-written doubled tag hash prefix `SHA256(tag) || SHA256(tag) || msg`!
  if (bytes.length >= 64) {
    for (const entry of KNOWN_DOUBLED_TAG_PREFIXES) {
      if (startsWithBytes(bytes, entry.prefix)) return entry.tag
    }
  }
  // BIP-341 TapSighash preimage (epoch 0x00, valid hashType, any nVersion, >= 170 bytes)
  if (bytes.length >= 170 && bytes[0] === 0x00) {
    const ht = bytes[1]
    if (ht === 0x00 || ht === 0x01 || ht === 0x02 || ht === 0x03 || ht === 0x81 || ht === 0x82 || ht === 0x83) {
      return "TapSighash"
    }
  }
  if (matchesBip143Preimage(bytes)) return "BIP143"
  if (matchesBitcoinLegacyTxOrPreimage(bytes)) return "BitcoinTx"
  return null
}

function computeArbitraryDigest(bytes: Uint8Array, hashAlgorithm: Exclude<ArbitraryHashAlgorithm, "raw-ed25519">, tag?: string): string {
  switch (hashAlgorithm) {
    case "sha256":
      return bytesToHex(sha256(bytes))
    case "keccak256":
      return bytesToHex(keccak_256(bytes))
    case "sha256d":
      return bytesToHex(doubleSha256(bytes))
    case "bip340-tagged": {
      if (!tag) fail("bip340-tagged requires a non-empty ASCII tag")
      return bytesToHex(taggedHash(tag, bytes))
    }
  }
}

function ethAddressOf(publicKeyHex: string): string {
  return deriveSigningAddresses(publicKeyHex).eth ?? publicKeyHex.toLowerCase()
}

function cardAddressRows(publicKeyHex: string, scheme: SignatureScheme, hd?: HdSigningIdentity): {
  summaryRows: ArbitraryCardRow[]
  detailRows: ArbitraryCardDetailRow[]
} {
  if (scheme === SIGN_SCHEME_ED25519) {
    const sol = base58Encode(bytesFromHex(publicKeyHex))
    return {
      summaryRows: [{ label: "any.row.solAddress", value: sol, elide: true }],
      detailRows: [
        { label: "any.row.solAddress", value: sol },
        { label: "review.field.publicKey", value: publicKeyHex.toLowerCase() },
      ],
    }
  }
  const eth = ethAddressOf(publicKeyHex)
  const scripts = bitcoinKeyScripts(publicKeyHex)
  const btcTaproot = outputAddress("bitcoin", scripts.p2tr)
  const btcSegwit = outputAddress("bitcoin", scripts.p2wpkh)
  const btcLegacy = outputAddress("bitcoin", scripts.p2pkh)
  if (hd) {
    if (hd.selection.chain === "evm") {
      return {
        summaryRows: [{ label: "any.row.ethAddress", value: eth, elide: true }],
        detailRows: [
          { label: "any.row.ethAddress", value: eth },
          { label: "review.field.publicKey", value: publicKeyHex.toLowerCase() },
        ],
      }
    }
    const btcType = hd.selection.chain === "bitcoin" ? hd.selection.address_type : "p2tr"
    const addr = btcType === "p2pkh" ? btcLegacy : btcType === "p2wpkh" ? btcSegwit : btcTaproot
    const label: CardText = btcType === "p2pkh" ? "any.row.btcLegacy" : btcType === "p2wpkh" ? "any.row.btcSegwit" : "any.row.btcTaproot"
    return {
      summaryRows: [{ label, value: addr, elide: true }],
      detailRows: [
        { label, value: addr },
        { label: "review.field.publicKey", value: publicKeyHex.toLowerCase() },
      ],
    }
  }
  return {
    summaryRows: [
      { label: "any.row.ethAddress", value: eth, elide: true },
      { label: "any.row.btcAddress", value: btcSegwit, elide: true, after: "any.row.btcAndMore" },
    ],
    detailRows: [
      { label: "any.row.ethAddress", value: eth },
      { label: "any.row.btcSegwit", value: btcSegwit },
      { label: "any.row.btcTaproot", value: btcTaproot },
      { label: "any.row.btcLegacy", value: btcLegacy },
      { label: "review.field.publicKey", value: publicKeyHex.toLowerCase() },
    ],
  }
}

function makeAgentBox(meta?: AgentDisplayMeta, contentName?: string): ArbitrarySignCard["agent"] {
  const file = contentName ?? meta?.file
  return {
    ...(meta?.why ? { why: meta.why } : {}),
    ...(meta?.chat ? { chat: meta.chat } : {}),
    ...(file ? { file } : {}),
  }
}

function buildHashOrUnreadableMessageCard(input: {
  chain?: "ethereum" | "bitcoin" | "solana"
  messageBytes: Uint8Array
  readableText?: string | null
  howText: string
  digest?: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
}): ArbitrarySignCard {
  const { summaryRows, detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const contentSha = bytesToHex(sha256(input.messageBytes))
  const hasReadableText = typeof input.readableText === "string"
  const isHexDigestText = hasReadableText && HASH_TEXT_RE.test(input.readableText!.trim())
  const isHashSizedBinary = !hasReadableText && input.messageBytes.length === 32
  const isTextHashLike = hasReadableText && !isHexDigestText
  // Designer 64365 #1 & #2 + Product 64369:
  // - 32 raw bytes or 64 hex chars: card's "Digest" row shows the EXACT 32 bytes handed over by the Agent
  //   (replacing the text block for 64 hex); the computed signature digest goes to Details as "computedDigest".
  // - 32-byte non-hex readable text: uses the ordinary text title ("Ethereum · text message" / "Other content · text"),
  //   drops the Digest row from the card so the text stands above the fold, and keeps C heavy warning!
  // - Non-text bytes in a chain message (other than 32 bytes): "<Chain> · unreadable message" + size + sha256.
  const suppliedHashHex = isHashSizedBinary
    ? bytesToHex(input.messageBytes)
    : isHexDigestText
      ? input.readableText!.trim().replace(/^0x/i, "").toLowerCase()
      : null
  const ordinaryTextKind = input.chain === "ethereum"
    ? "any.kind.eip191"
    : input.chain === "bitcoin"
      ? "any.kind.btcMessage"
      : input.chain === "solana"
        ? "any.kind.solMessage"
        : "any.kind.text"
  const kind = isTextHashLike
    ? ordinaryTextKind
    : suppliedHashHex !== null
      ? "any.kind.digest"
      : input.chain === "ethereum"
        ? "any.kind.ethUnreadableMessage"
        : input.chain === "bitcoin"
          ? "any.kind.btcUnreadableMessage"
          : input.chain === "solana"
            ? "any.kind.solUnreadableMessage"
            : "any.kind.digest"
  return {
    kind,
    effect: isTextHashLike
      ? { tone: "heavy", lead: "any.heavy.hashLikeLead", text: "any.heavy.hashLikeText" }
      : { tone: "heavy", lead: "any.heavy.digestLead", text: "any.heavy.digestText" },
    rows: [
      ...summaryRows,
      ...(suppliedHashHex !== null
        ? [{ label: "any.row.digest" as const, value: suppliedHashHex }]
        : isTextHashLike
          ? []
          : [
              { label: "any.row.size" as const, value: "", after: { key: "any.row.sizeNotText" as const, params: { size: formatByteSize(input.messageBytes.length) } } },
              { label: "any.row.sha256" as const, value: contentSha },
            ]),
    ],
    agent: makeAgentBox(input.agent),
    ...(isTextHashLike
      ? {
          content: { label: "any.row.fullText" as const, text: input.readableText!, prose: true },
          textSize: formatByteSize(input.messageBytes.length),
        }
      : {}),
    details: [
      ...detailRows,
      { label: "any.row.how", value: input.howText },
      ...(input.digest ? [{ label: "any.row.computedDigest" as const, value: input.digest }] : []),
      { label: "any.row.sha256", value: contentSha },
      ...(!hasReadableText && !isHashSizedBinary ? [{ label: "any.row.hexPreview" as const, value: bytesToHex(input.messageBytes.subarray(0, 256)) }] : []),
    ],
    cautionConfirm: true,
    confirmLabel: "sign.confirmAnyway",
  }
}

function buildSignInOrTextMessageCard(input: {
  chain: "ethereum" | "bitcoin" | "solana"
  messageBytes: Uint8Array
  howText: string
  digest?: string
  signerAddress: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
}): { card: ArbitrarySignCard; tier: SignReviewTier } {
  const readable = decodeReadableText(input.messageBytes)
  // Deputy #1 & #5: a message counts as A ONLY if strictly readable UTF-8 AND NOT a 32-byte/64-hex hash.
  if (readable === null || isHashShapedContent(input.messageBytes, readable)) {
    return {
      card: buildHashOrUnreadableMessageCard({
        chain: input.chain,
        messageBytes: input.messageBytes,
        readableText: readable ? readable.raw : null,
        howText: input.howText,
        digest: input.digest,
        publicKeyHex: input.publicKeyHex,
        scheme: input.scheme,
        hd: input.hd,
        agent: input.agent,
      }),
      tier: "hash-like-content",
    }
  }

  const signerRow: ArbitraryCardRow = {
    label: input.chain === "ethereum" ? "any.row.ethAddress" : input.chain === "solana" ? "any.row.solAddress" : "any.row.btcAddress",
    value: input.signerAddress,
    elide: true,
  }
  const signIn = input.chain === "bitcoin" ? { status: "none" as const } : parseSignInMessage(readable.raw)
  const details: ArbitraryCardDetailRow[] = [
    { label: signerRow.label, value: input.signerAddress },
    { label: "review.field.publicKey", value: input.publicKeyHex.toLowerCase() },
    { label: "any.row.how", value: input.howText },
    ...(input.digest
      ? [{ label: "any.row.computedDigest" as const, value: input.digest }]
      : [{ label: "any.row.sha256" as const, value: bytesToHex(sha256(input.messageBytes)) }]),
  ]

  if (signIn.status === "matched" && signIn.fields.chain === input.chain) {
    const f = signIn.fields
    const addrMismatch = input.chain === "ethereum"
      ? f.address.toLowerCase() !== input.signerAddress.toLowerCase()
      : f.address !== input.signerAddress
    // Designer #5, #9 & 63907: keep the plain effect sentence AND stack every applicable warning under it!
    const warnings: CardText[] = []
    if (f.hadUserInfoOrSpoof) warnings.push("any.warn.siweUserInfo")
    if (f.uriHostMismatch && f.uriHost) {
      warnings.push({ key: "any.warn.siweUriMismatch", params: { host: f.uriHost } })
    }
    if (addrMismatch) warnings.push("any.warn.siweAddrMismatch")
    return {
      card: {
        site: f.host,
        kind: input.chain === "ethereum" ? "any.kind.siwe" : "any.kind.solSignIn",
        effect: { tone: "plain", text: "any.effect.siwe" },
        ...(warnings.length > 0 ? { warnings } : {}),
        rows: [signerRow],
        agent: makeAgentBox(input.agent),
        content: { label: "any.row.fullText", text: readable.raw, prose: true },
        details,
      },
      tier: "understood",
    }
  }

  if (signIn.status === "partial") {
    // Deputy 63830 #5: begins like a sign-in and cannot be read to the end -> say site is not known!
    return {
      card: {
        kind: input.chain === "ethereum" ? "any.kind.eip191" : "any.kind.solMessage",
        effect: { tone: "warn", text: "any.warn.siweUnknownSite" },
        rows: [signerRow],
        agent: makeAgentBox(input.agent),
        content: { label: "any.row.fullText", text: readable.raw, prose: true },
        textSize: formatByteSize(input.messageBytes.length),
        details,
      },
      tier: "understood",
    }
  }

  const kindKey: CardText = input.chain === "ethereum"
    ? "any.kind.eip191"
    : input.chain === "solana" ? "any.kind.solMessage" : "any.kind.btcMessage"
  return {
    card: {
      kind: kindKey,
      rows: [signerRow],
      agent: makeAgentBox(input.agent),
      content: { label: "any.row.fullText", text: readable.raw, prose: true },
      details,
    },
    tier: "understood",
  }
}

function buildProgramLayerKeysCard(input: {
  statement: ProgramLayerKeysStatement
  rawJson: string
  previousStatement: ProgramLayerKeysStatement | null
  digest: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
  contentName?: string
}): ArbitrarySignCard {
  const { detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const listed: ArbitraryCardListedKey[] = []
  let against: CardText | undefined
  const warnings: CardText[] = []

  if (input.previousStatement && input.previousStatement.version < input.statement.version) {
    const skipped = input.previousStatement.version !== input.statement.version - 1
    if (skipped) {
      warnings.push({ key: "any.warn.keyListGap", params: { version: input.previousStatement.version } })
    } else {
      against = { key: "any.against.compared", params: { version: input.previousStatement.version } }
    }
    // Designer 63429 #2: compare strictly by public_key (never key_id alone).
    const prevPubKeys = new Set(input.previousStatement.keys.map((k) => k.public_key))
    const nextPubKeys = new Set(input.statement.keys.map((k) => k.public_key))
    for (const k of input.statement.keys) {
      listed.push({ name: k.key_id, publicKey: k.public_key, ...(!prevPubKeys.has(k.public_key) ? { change: "new" as const } : {}) })
    }
    for (const k of input.previousStatement.keys) {
      if (!nextPubKeys.has(k.public_key)) {
        listed.push({ name: k.key_id, publicKey: k.public_key, change: "gone" })
      }
    }
  } else {
    if (input.statement.version > 1) {
      warnings.push("any.warn.keyListNoPrev")
    } else {
      against = "any.against.first"
    }
    for (const k of input.statement.keys) {
      listed.push({ name: k.key_id, publicKey: k.public_key })
    }
  }

  const keyDetails: ArbitraryCardDetailRow[] = listed.map((k) => ({
    label: "any.detail.rawLabel",
    rawLabel: k.name,
    value: k.publicKey,
  }))
  const fullText = `${PROGRAM_LAYER_KEYS_PREFIX}${input.rawJson}`
  return {
    kind: { key: "any.kind.layerKeys", params: { version: input.statement.version } },
    // Designer #9 & Product #7: plain effect stays plain; missing/gap comparison stands as warning under it!
    effect: { tone: "plain", text: "any.effect.layerKeys" },
    ...(warnings.length > 0 ? { warnings } : {}),
    keys: { list: listed, ...(against !== undefined ? { against } : {}) },
    rows: [],
    agent: makeAgentBox(input.agent, input.contentName),
    content: { label: "any.row.fullText", text: fullText },
    details: [
      ...keyDetails,
      ...detailRows,
      { label: "any.row.how", value: `SHA-256 · ${input.scheme}` },
      { label: "any.row.sha256", value: input.digest },
    ],
  }
}

function buildPartialTxCard(input: {
  kind: "any.kind.unreadEvm" | "any.kind.unreadSolana" | "any.kind.unreadBitcoin" | "any.kind.unreadLayer"
  bytes: Uint8Array
  howText: string
  digest?: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
  contentName?: string
}): ArbitrarySignCard {
  const { summaryRows, detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const contentSha = bytesToHex(sha256(input.bytes))
  const readable = decodeReadableText(input.bytes)
  const isLayer = input.kind === "any.kind.unreadLayer"
  // Designer #1 & #3: if readable text, show text whole with size and drop "not text";
  // unreadable program-layer key list gets its own Product #3 heavy words!
  return {
    kind: input.kind,
    effect: isLayer
      ? { tone: "heavy", lead: "any.heavy.unreadLayerLead", text: "any.heavy.unreadLayerText" }
      : { tone: "heavy", lead: "any.heavy.unreadTxLead", text: "any.heavy.unreadTxText" },
    rows: readable !== null
      ? [...summaryRows]
      : [
          ...summaryRows,
          { label: "any.row.size", value: "", after: { key: "any.row.sizeNotText", params: { size: formatByteSize(input.bytes.length) } } },
          { label: "any.row.sha256", value: contentSha },
        ],
    agent: makeAgentBox(input.agent, input.contentName),
    ...(readable !== null
      ? {
          content: { label: "any.row.fullText" as const, text: readable.raw },
          textSize: formatByteSize(input.bytes.length),
        }
      : {}),
    details: [
      ...detailRows,
      { label: "any.row.how", value: input.howText },
      ...(input.digest ? [{ label: "any.row.computedDigest" as const, value: input.digest }] : []),
      { label: "any.row.sha256", value: contentSha },
      ...(readable === null ? [{ label: "any.row.hexPreview" as const, value: bytesToHex(input.bytes.subarray(0, 256)) }] : []),
    ],
    cautionConfirm: true,
    confirmLabel: "sign.confirmAnyway",
  }
}

function ethOnlyAddressRow(publicKeyHex: string, scheme: SignatureScheme): ArbitraryCardRow {
  if (scheme === SIGN_SCHEME_ED25519) {
    return { label: "any.row.solAddress", value: base58Encode(bytesFromHex(publicKeyHex)), elide: true }
  }
  return { label: "any.row.ethAddress", value: ethAddressOf(publicKeyHex), elide: true }
}

function buildEip7702Card(input: {
  auth: Eip7702Authorization
  digest: string
  howText: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
  contentName?: string
}): ArbitrarySignCard {
  const { detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const chainRow: ArbitraryCardRow = input.auth.chainId === 0n
    ? { label: "review.field.chainId", value: "", after: "any.row.chainEvery" }
    : { label: "review.field.chainId", value: input.auth.chainId.toString() }
  const isRevoke = input.auth.contractAddress.toLowerCase() === "0x0000000000000000000000000000000000000000"
  // Designer #11 & 64365 #4 + Product 64369: ETH address ONLY (no BTC); zero address is revocation
  // (clears account code) with its own C-strength title & sentences!
  return {
    kind: isRevoke ? "any.kind.eip7702Revoke" : "any.kind.eip7702",
    effect: isRevoke
      ? { tone: "heavy", lead: "any.heavy.eip7702RevokeLead", text: "any.heavy.eip7702RevokeText" }
      : { tone: "heavy", lead: "any.heavy.eip7702Lead", text: "any.heavy.eip7702Text" },
    rows: [
      { label: "any.row.contract", value: input.auth.contractAddress, elide: true },
      chainRow,
      { label: "review.field.nonce", value: input.auth.nonce.toString() },
      ethOnlyAddressRow(input.publicKeyHex, input.scheme),
    ],
    agent: makeAgentBox(input.agent, input.contentName),
    details: [
      { label: "any.row.contract", value: input.auth.contractAddress },
      { label: "review.field.chainId", value: input.auth.chainId.toString() },
      { label: "review.field.nonce", value: input.auth.nonce.toString() },
      ...detailRows,
      { label: "any.row.how", value: input.howText },
      { label: "any.row.digest", value: input.digest },
    ],
    cautionConfirm: true,
    confirmLabel: "sign.confirmAnyway",
  }
}

function buildEip712RawHashCard(input: {
  bytes: Uint8Array
  digest?: string
  howText: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
  contentName?: string
}): ArbitrarySignCard {
  const domainHash = bytesToHex(input.bytes.subarray(2, 34))
  const messageHash = bytesToHex(input.bytes.subarray(34, 66))
  const { summaryRows, detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const shownDigest = input.digest ?? bytesToHex(sha256(input.bytes))
  return {
    kind: "any.kind.typedHash",
    effect: { tone: "heavy", lead: "any.heavy.typedHashLead", text: "any.heavy.typedHashText" },
    rows: [
      ...summaryRows.slice(0, 1),
      { label: "any.row.digest", value: shownDigest },
    ],
    agent: makeAgentBox(input.agent, input.contentName),
    details: [
      ...detailRows,
      { label: "any.row.how", value: input.howText },
      { label: "any.row.domainHash", value: domainHash },
      { label: "any.row.messageHash", value: messageHash },
      { label: "any.row.digest", value: shownDigest },
    ],
    cautionConfirm: true,
    confirmLabel: "sign.confirmAnyway",
  }
}

function buildEip191ValidatorCard(input: {
  validatorAddress: string
  bytes: Uint8Array
  digest?: string
  howText: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
  contentName?: string
}): ArbitrarySignCard {
  const { detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const contentSha = bytesToHex(sha256(input.bytes))
  // Designer #11 & Product #2: ETH address ONLY (no BTC); row label is "Contract" / "合约".
  return {
    kind: "any.kind.eip191Validator",
    effect: { tone: "heavy", lead: "any.heavy.eip191ValidatorLead", text: "any.heavy.eip191ValidatorText" },
    rows: [
      { label: "any.row.contract", value: input.validatorAddress, elide: true },
      ethOnlyAddressRow(input.publicKeyHex, input.scheme),
      { label: "any.row.digest", value: input.digest ?? contentSha },
    ],
    agent: makeAgentBox(input.agent, input.contentName),
    details: [
      { label: "any.row.contract", value: input.validatorAddress },
      ...detailRows,
      { label: "any.row.how", value: input.howText },
      ...(input.digest ? [{ label: "any.row.digest" as const, value: input.digest }] : []),
      { label: "any.row.sha256", value: contentSha },
      { label: "any.row.hexPreview", value: bytesToHex(input.bytes.subarray(0, 256)) },
    ],
    cautionConfirm: true,
    confirmLabel: "sign.confirmAnyway",
  }
}

function buildArbitraryBOrHashCard(input: {
  bytes: Uint8Array
  hashAlgorithm: ArbitraryHashAlgorithm
  tag?: string
  contentName?: string
  digest?: string
  publicKeyHex: string
  scheme: SignatureScheme
  hd?: HdSigningIdentity
  agent?: AgentDisplayMeta
}): { card: ArbitrarySignCard; tier: SignReviewTier } {
  const readable = decodeReadableText(input.bytes)
  const howText = input.tag
    ? `${input.hashAlgorithm}(${input.tag}) · ${input.scheme}`
    : `${input.hashAlgorithm} · ${input.scheme}`

  // Gate Deputy #1 & 63830 #5d: 32 raw bytes or 64 hex chars as text ALWAYS gets Card C
  // (keeping the readable text visible on the card when it IS readable text!).
  if (isHashShapedContent(input.bytes, readable)) {
    return {
      card: buildHashOrUnreadableMessageCard({
        messageBytes: input.bytes,
        readableText: readable ? readable.raw : null,
        howText,
        digest: input.digest,
        publicKeyHex: input.publicKeyHex,
        scheme: input.scheme,
        hd: input.hd,
        agent: makeAgentBox(input.agent, input.contentName),
      }),
      tier: "hash-like-content",
    }
  }

  const { summaryRows, detailRows } = cardAddressRows(input.publicKeyHex, input.scheme, input.hd)
  const contentSha = bytesToHex(sha256(input.bytes))

  if (readable !== null) {
    return {
      card: {
        kind: "any.kind.text",
        effect: { tone: "warn", text: "any.effect.unknownText" },
        rows: summaryRows,
        agent: makeAgentBox(input.agent, input.contentName),
        content: { label: "any.row.fullText", text: readable.raw },
        textSize: formatByteSize(input.bytes.length),
        details: [
          ...detailRows,
          { label: "any.row.how", value: howText },
          { label: "any.row.sha256", value: contentSha },
          ...(input.digest ? [{ label: "any.row.computedDigest" as const, value: input.digest }] : []),
        ],
      },
      tier: "arbitrary-content",
    }
  }

  return {
    card: {
      kind: "any.kind.file",
      effect: { tone: "warn", text: "any.effect.unreadableFile" },
      rows: [
        ...summaryRows,
        { label: "any.row.size", value: "", after: { key: "any.row.sizeNotText", params: { size: formatByteSize(input.bytes.length) } } },
        { label: "any.row.sha256", value: contentSha },
      ],
      agent: makeAgentBox(input.agent, input.contentName),
      details: [
        ...detailRows,
        { label: "any.row.how", value: howText },
        ...(input.digest ? [{ label: "any.row.computedDigest" as const, value: input.digest }] : []),
        { label: "any.row.hexPreview", value: bytesToHex(input.bytes.subarray(0, 256)) },
      ],
    },
    tier: "arbitrary-content",
  }
}

export function parseEip191Context(value: unknown): Eip191PersonalSignContext {
  assertCanonicalJson(value)
  const rec = asObject(value, "EIP-191 signingContext")
  exactKeys(rec, ["kind", "messageHex", "digestAlgorithm", "digest"], [], "EIP-191 signingContext")
  if (rec.kind !== EIP191_CONTEXT_KIND || rec.digestAlgorithm !== "eip191-personal-sign") {
    fail("EIP-191 signingContext kind or digestAlgorithm mismatch")
  }
  const messageHex = parseHexBytes(rec.messageHex, "messageHex", MAX_CHAIN_MESSAGE_BYTES, true)
  const digest = parseDigest(rec.digest, "digest")
  return { kind: EIP191_CONTEXT_KIND, messageHex, digestAlgorithm: "eip191-personal-sign", digest }
}

export function parseBitcoinMessageContext(value: unknown): BitcoinMessageSigningContext {
  assertCanonicalJson(value)
  const rec = asObject(value, "Bitcoin message signingContext")
  exactKeys(rec, ["kind", "standard", "network", "addressType", "messageHex", "digestAlgorithm", "digest"], [], "Bitcoin message signingContext")
  if (rec.kind !== BITCOIN_MESSAGE_CONTEXT_KIND) fail("Bitcoin message signingContext kind mismatch")
  const standard = rec.standard
  if (standard !== "bip322-simple" && standard !== "bip137") fail("unsupported Bitcoin message standard")
  const network = rec.network
  if (typeof network !== "string" || !BITCOIN_NETWORKS.includes(network as BitcoinNetwork)) fail("unsupported Bitcoin network")
  const addressType = rec.addressType
  if (addressType !== "p2pkh" && addressType !== "p2wpkh" && addressType !== "p2tr") fail("unsupported Bitcoin addressType")
  // Deputy 63568: BIP-322 simple carries witness data only (p2tr & p2wpkh); p2pkh has no witness and uses bip137.
  if (standard === "bip322-simple" && addressType === "p2pkh") {
    fail("BIP-322 simple requires a SegWit or Taproot address (p2wpkh or p2tr); use bip137 for p2pkh")
  }
  if (standard === "bip137" && addressType === "p2tr") {
    fail("BIP-137 does not support Taproot (use bip322-simple)")
  }
  const expectedAlgorithm: BitcoinMessageDigestAlgorithm = standard === "bip137"
    ? "bip137-bitcoin-message"
    : addressType === "p2tr" ? "bip322-simple-p2tr" : "bip322-simple-p2wpkh"
  if (rec.digestAlgorithm !== expectedAlgorithm) fail("Bitcoin message digestAlgorithm does not match standard and addressType")
  const messageHex = parseHexBytes(rec.messageHex, "messageHex", MAX_CHAIN_MESSAGE_BYTES, true)
  const digest = parseDigest(rec.digest, "digest")
  return {
    kind: BITCOIN_MESSAGE_CONTEXT_KIND,
    standard,
    network: network as BitcoinNetwork,
    addressType,
    messageHex,
    digestAlgorithm: expectedAlgorithm,
    digest,
  }
}

export function parseSolanaOffchainContext(value: unknown): SolanaOffchainMessageContext {
  assertCanonicalJson(value)
  const rec = asObject(value, "Solana off-chain signingContext")
  exactKeys(rec, ["kind", "messageHex"], [], "Solana off-chain signingContext")
  if (rec.kind !== SOLANA_OFFCHAIN_CONTEXT_KIND) fail("Solana off-chain signingContext kind mismatch")
  const messageHex = parseHexBytes(rec.messageHex, "messageHex", MAX_CHAIN_MESSAGE_BYTES, false)
  return { kind: SOLANA_OFFCHAIN_CONTEXT_KIND, messageHex }
}

export function parseArbitraryContentContext(value: unknown): ArbitraryContentSigningContext {
  assertCanonicalJson(value)
  const rec = asObject(value, "arbitrary-content signingContext")
  exactKeys(rec, ["kind", "contentHex", "hashAlgorithm"], ["tag", "contentName", "previousSignedKeysEnvelope", "digest"], "arbitrary-content signingContext")
  if (rec.kind !== ARBITRARY_CONTENT_CONTEXT_KIND) fail("arbitrary-content signingContext kind mismatch")
  const hashAlgorithm = rec.hashAlgorithm
  if (hashAlgorithm !== "sha256" && hashAlgorithm !== "keccak256" && hashAlgorithm !== "sha256d"
    && hashAlgorithm !== "bip340-tagged" && hashAlgorithm !== "raw-ed25519") {
    fail("unsupported arbitrary content hashAlgorithm")
  }
  const contentHex = parseHexBytes(rec.contentHex, "contentHex", MAX_ARBITRARY_CONTENT_BYTES, true)
  let tag: string | undefined
  if (hashAlgorithm === "bip340-tagged") {
    if (typeof rec.tag !== "string" || rec.tag.length === 0 || rec.tag.length > MAX_HASH_TAG_CHARS || !PRINTABLE_ASCII.test(rec.tag)) {
      fail("bip340-tagged requires an ASCII tag of 1..64 printable characters")
    }
    tag = rec.tag
  } else if (rec.tag !== undefined) {
    fail("tag is only permitted when hashAlgorithm is bip340-tagged")
  }
  let contentName: string | undefined
  if (rec.contentName !== undefined) {
    if (typeof rec.contentName !== "string" || rec.contentName.length === 0 || rec.contentName.length > MAX_CONTENT_NAME_CHARS) {
      fail("contentName must be a non-empty string of at most 128 characters")
    }
    contentName = rec.contentName
  }
  let previousSignedKeysEnvelope: string | undefined
  if (rec.previousSignedKeysEnvelope !== undefined) {
    if (typeof rec.previousSignedKeysEnvelope !== "string" || rec.previousSignedKeysEnvelope.length === 0 || rec.previousSignedKeysEnvelope.length > MAX_PREVIOUS_KEYS_ENVELOPE_BYTES) {
      fail("previousSignedKeysEnvelope must be a bounded JSON string")
    }
    previousSignedKeysEnvelope = rec.previousSignedKeysEnvelope
  }
  let digest: string | undefined
  if (hashAlgorithm === "raw-ed25519") {
    if (rec.digest !== undefined) fail("raw-ed25519 arbitrary content must not carry a digest field")
  } else {
    digest = parseDigest(rec.digest, "digest")
  }
  return {
    kind: ARBITRARY_CONTENT_CONTEXT_KIND,
    contentHex,
    hashAlgorithm,
    ...(tag !== undefined ? { tag } : {}),
    ...(contentName !== undefined ? { contentName } : {}),
    ...(previousSignedKeysEnvelope !== undefined ? { previousSignedKeysEnvelope } : {}),
    ...(digest !== undefined ? { digest } : {}),
  }
}

export function parseRawDigestContext(value: unknown): RawDigestSigningContext {
  assertCanonicalJson(value)
  const rec = asObject(value, "raw-digest signingContext")
  exactKeys(rec, ["kind", "digest"], [], "raw-digest signingContext")
  if (rec.kind !== RAW_DIGEST_CONTEXT_KIND) fail("raw-digest signingContext kind mismatch")
  return { kind: RAW_DIGEST_CONTEXT_KIND, digest: parseDigest(rec.digest, "digest") }
}

export type VerifiedArbitraryOrMessage = {
  payload: SigningPayload
  /** Either the approved ArbitrarySignCard (A/B/C) OR a promoted translated SigningReview (D: disguised EVM/Solana tx). */
  arbitraryCard?: ArbitrarySignCard
  review?: SigningReview
  tier: SignReviewTier
}

/**
 * Verify any of the five A/B/C contexts, deriving the signed digest/bytes inside
 * the sandbox and running EVERY reader regardless of hashAlgorithm (Steward 63551,
 * Gate Deputy 63337 & 63568 #1..#8) before falling back to B.
 */
export function verifyArbitraryOrMessageContext(
  signingContext: ArbitraryOrMessageSigningContext,
  scheme: SignatureScheme,
  publicKeyHex: string,
  hd?: HdSigningIdentity,
  agent?: AgentDisplayMeta,
): VerifiedArbitraryOrMessage {
  switch (signingContext.kind) {
    case EIP191_CONTEXT_KIND: {
      const ctx = parseEip191Context(signingContext)
      if (scheme !== SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE && scheme !== SIGN_SCHEME_ECDSA_SECP256K1_DER) {
        fail("EIP-191 personal_sign requires an ECDSA secp256k1 scheme")
      }
      const messageBytes = ctx.messageHex.length ? hexToBytes(ctx.messageHex) : new Uint8Array(0)
      const computed = computeEip191Digest(messageBytes)
      if (computed !== ctx.digest) fail("EIP-191 digest does not match messageHex")
      const ethAddr = ethAddressOf(publicKeyHex)
      const built = buildSignInOrTextMessageCard({
        chain: "ethereum",
        messageBytes,
        howText: `EIP-191 · keccak256 · ${scheme}`,
        digest: computed,
        signerAddress: ethAddr,
        publicKeyHex,
        scheme,
        hd,
        agent,
      })
      return { payload: { kind: "digest", digest: computed }, arbitraryCard: built.card, tier: built.tier }
    }
    case BITCOIN_MESSAGE_CONTEXT_KIND: {
      const ctx = parseBitcoinMessageContext(signingContext)
      const expectedScheme = ctx.standard === "bip137"
        ? SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE
        : ctx.addressType === "p2tr" ? SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH : SIGN_SCHEME_ECDSA_SECP256K1_DER
      if (scheme !== expectedScheme) {
        fail(`Bitcoin ${ctx.standard} (${ctx.addressType}) requires scheme ${expectedScheme}`)
      }
      const messageBytes = ctx.messageHex.length ? hexToBytes(ctx.messageHex) : new Uint8Array(0)
      const computed = ctx.standard === "bip137"
        ? computeBip137Digest(messageBytes)
        : computeBip322SimpleDigest(messageBytes, publicKeyHex, ctx.addressType as "p2wpkh" | "p2tr")
      if (computed !== ctx.digest) fail("Bitcoin message digest does not match messageHex")
      const addr = outputAddress(ctx.network, bitcoinKeyScripts(publicKeyHex)[ctx.addressType])
      const built = buildSignInOrTextMessageCard({
        chain: "bitcoin",
        messageBytes,
        howText: `${ctx.standard === "bip322-simple" ? `BIP-322 simple (${ctx.addressType.toUpperCase()})` : "BIP-137"} · ${ctx.digestAlgorithm} · ${scheme}`,
        digest: computed,
        signerAddress: addr,
        publicKeyHex,
        scheme,
        hd,
        agent,
      })
      return { payload: { kind: "digest", digest: computed }, arbitraryCard: built.card, tier: built.tier }
    }
    case SOLANA_OFFCHAIN_CONTEXT_KIND: {
      const ctx = parseSolanaOffchainContext(signingContext)
      if (scheme !== SIGN_SCHEME_ED25519) fail("Solana off-chain message requires ed25519 scheme")
      const rawBytes = copyExactMessage(ctx.messageHex)
      const parsed = parseSolanaOffchainMessage(rawBytes)
      if (!parsed) fail("Solana off-chain message bytes do not match canonical off-chain format")
      const solAddr = base58Encode(bytesFromHex(publicKeyHex))
      const built = buildSignInOrTextMessageCard({
        chain: "solana",
        messageBytes: parsed.messageBytes,
        howText: `Solana off-chain v${parsed.version} · ed25519`,
        signerAddress: solAddr,
        publicKeyHex,
        scheme,
        hd,
        agent,
      })
      return { payload: { kind: "message", messageHex: ctx.messageHex }, arbitraryCard: built.card, tier: built.tier }
    }
    case ARBITRARY_CONTENT_CONTEXT_KIND: {
      const ctx = parseArbitraryContentContext(signingContext)
      const bytes = ctx.contentHex.length ? hexToBytes(ctx.contentHex) : new Uint8Array(0)
      const isEd25519 = ctx.hashAlgorithm === "raw-ed25519"
      if (isEd25519 && scheme !== SIGN_SCHEME_ED25519) fail("raw-ed25519 arbitrary content requires ed25519 scheme")
      if (!isEd25519 && scheme === SIGN_SCHEME_ED25519) fail("secp256k1 arbitrary content hashAlgorithm cannot use ed25519 scheme")

      const computedDigest = isEd25519
        ? undefined
        : computeArbitraryDigest(bytes, ctx.hashAlgorithm as Exclude<ArbitraryHashAlgorithm, "raw-ed25519">, ctx.tag)
      if (!isEd25519 && computedDigest !== ctx.digest) {
        fail("arbitrary content digest does not match contentHex and hashAlgorithm")
      }
      const payload: SigningPayload = isEd25519
        ? { kind: "message", messageHex: ctx.contentHex }
        : { kind: "digest", digest: computedDigest! }
      const howText = ctx.tag
        ? `${ctx.hashAlgorithm}(${ctx.tag}) · ${scheme}`
        : `${ctx.hashAlgorithm} · ${scheme}`

      // Gate Deputy #3: run ALL readers over EVERY content regardless of hashAlgorithm.

      // 0. Explicit Tap* BIP-340 tagged hash (Steward 63816 #4) — check before Solana heuristic so e.g.
      // TapSighash/elements over 0x01..0x01 is classified as Bitcoin, never accidentally as Solana!
      if (ctx.hashAlgorithm === "bip340-tagged" && ctx.tag
        && (ctx.tag.startsWith("Tap") || KNOWN_DOUBLED_TAG_PREFIXES.some((entry) => entry.tag === ctx.tag))) {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadBitcoin",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 1. Solana transaction / off-chain reader (NO UTF-8 exemption; Deputy #2 & #8)
      const solRes = inspectSolanaBytes(bytes, publicKeyHex, isEd25519)
      if (solRes.status === "matched-tx") {
        // Designer #4, Deputy 64375 #1, Codex PRRT_kwDOTQav-c7LCvYq: show Agent box on the card,
        // distinguish transfer vs transaction, and for foreign-hash / wrong-key complete txs show
        // the ACTUAL signing key/address, scheme, public key, and digest alongside Product #4's heavy box!
        const baseReview = solanaSigningReview(solRes.facts)
        const foreignOrWrongKey = !isEd25519 || !solRes.signerMatchesKey
        const isTransfer = baseReview.kind === "review.kind.solanaSystemTransfer"
          || baseReview.kind === "review.kind.solanaTokenTransfer"
        const disguisedWarning = isTransfer
          ? "review.warning.disguisedTransfer" as const
          : "review.warning.disguisedTransaction" as const
        const foreignDetails = foreignOrWrongKey
          ? baseReview.details.map((group, idx) => (idx !== 0 ? group : {
              ...group,
              fields: [
                ...group.fields.map((field) => (field.label === "review.field.scheme" ? { ...field, value: scheme } : field)),
                { label: "review.field.publicKey" as const, value: publicKeyHex.toLowerCase() },
                ...(computedDigest ? [{ label: "review.field.digest" as const, value: computedDigest }] : []),
              ],
            }))
          : baseReview.details
        return {
          payload,
          review: {
            ...baseReview,
            details: foreignDetails,
            agent: makeAgentBox(agent, ctx.contentName),
            ...(foreignOrWrongKey
              ? {
                  // The translated message names its own fee payer there. The card names the key that signs.
                  signer: isEd25519
                    ? { label: "review.field.signingKey" as const, value: base58Encode(bytesFromHex(publicKeyHex)), elide: true }
                    : { label: "review.field.signingAddress" as const, value: ethAddressOf(publicKeyHex), elide: true },
                  heavyWarning: { lead: "any.heavy.foreignTxLead" as const, text: "any.heavy.foreignTxText" as const },
                  cautionConfirm: true,
                }
              : {
                  warnings: [disguisedWarning, ...(baseReview.warnings ?? [])],
                }),
          },
          tier: foreignOrWrongKey ? "partial-tx-caution" : "understood",
        }
      }
      if (solRes.status === "matched-offchain" && isEd25519) {
        const solAddr = base58Encode(bytesFromHex(publicKeyHex))
        const built = buildSignInOrTextMessageCard({
          chain: "solana",
          messageBytes: solRes.parsed.messageBytes,
          howText: `Solana off-chain v${solRes.parsed.version} · ed25519`,
          signerAddress: solAddr,
          publicKeyHex,
          scheme,
          hd,
          agent: makeAgentBox(agent, ctx.contentName),
        })
        return { payload, arbitraryCard: built.card, tier: built.tier }
      }
      if (solRes.status === "partial-tx" || solRes.status === "partial-offchain" || solRes.status === "matched-offchain") {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadSolana",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 2. Everything beginning with 0x19 (Deputy #4 & Steward 63551)
      const p19 = inspect0x19Bytes(bytes)
      if (p19.status === "eip712-raw") {
        return {
          payload,
          arbitraryCard: buildEip712RawHashCard({
            bytes,
            digest: computedDigest,
            howText: `EIP-712 · ${howText}`,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "eip712-raw-hash",
        }
      }
      if (p19.status === "eip191-validator") {
        return {
          payload,
          arbitraryCard: buildEip191ValidatorCard({
            validatorAddress: p19.validatorAddress,
            bytes,
            digest: computedDigest,
            howText: `EIP-191 0x00 · ${howText}`,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "eip191-validator-data",
        }
      }
      if (p19.status === "eip191-matched" && !isEd25519 && computeEip191Digest(p19.message) === computedDigest) {
        const ethAddr = ethAddressOf(publicKeyHex)
        const built = buildSignInOrTextMessageCard({
          chain: "ethereum",
          messageBytes: p19.message,
          howText: `EIP-191 · keccak256 · ${scheme}`,
          digest: computedDigest,
          signerAddress: ethAddr,
          publicKeyHex,
          scheme,
          hd,
          agent: makeAgentBox(agent, ctx.contentName),
        })
        return { payload, arbitraryCard: built.card, tier: built.tier }
      }
      if (p19.status !== "none") {
        // Any other 0x19 prefix (or EIP-191 under wrong hash) -> Card C!
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadEvm",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 3. EVM EIP-7702 (`0x05`), full EVM tx, general `< 0x80 + RLP list`, or legacy RLP list (NO UTF-8 exemption!)
      const evmRes = inspectEvmBytes(bytes)
      if (evmRes.status === "eip7702") {
        return {
          payload,
          arbitraryCard: buildEip7702Card({
            auth: evmRes.auth,
            digest: computedDigest ?? bytesToHex(keccak_256(bytes)),
            howText: `EIP-7702 · ${howText}`,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "eip7702-delegation",
        }
      }
      if (evmRes.status === "matched-tx") {
        // Designer #4, Product #4/#5, Deputy #8 & Codex: ALWAYS show the real translated EVM transaction
        // with the Agent box on the card; distinguish native/ERC-20 transfer vs contract call/approve;
        // foreign-hash / wrong-key uses Product #4's heavy box!
        const matchesChainHash = !isEd25519 && bytesToHex(keccak_256(bytes)) === computedDigest
        const baseReview = evmSigningReview(evmRes.evm, {
          publicKey: publicKeyHex,
          scheme,
          digest: computedDigest ?? bytesToHex(keccak_256(bytes)),
          ...(isEd25519 ? { signerAddress: base58Encode(bytesFromHex(publicKeyHex)) } : {}),
        })
        const isTransfer = baseReview.kind === "review.kind.erc20Transfer"
          || (evmRes.evm.to !== null && evmRes.evm.calldata === "0x")
        const disguisedWarning = isTransfer
          ? "review.warning.disguisedTransfer" as const
          : "review.warning.disguisedTransaction" as const
        return {
          payload,
          review: {
            ...baseReview,
            agent: makeAgentBox(agent, ctx.contentName),
            ...(matchesChainHash
              ? {
                  warnings: [disguisedWarning, ...(baseReview.warnings ?? [])],
                }
              : {
                  heavyWarning: { lead: "any.heavy.foreignTxLead" as const, text: "any.heavy.foreignTxText" as const },
                  cautionConfirm: true,
                }),
          },
          tier: matchesChainHash ? "understood" : "partial-tx-caution",
        }
      }
      if (evmRes.status === "partial") {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadEvm",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 4. BIP-137 Bitcoin message reader
      const bip137Res = tryExtractBip137Raw(bytes)
      if (bip137Res.status === "matched" && !isEd25519 && computeBip137Digest(bip137Res.message) === computedDigest) {
        const addr = outputAddress("bitcoin", bitcoinKeyScripts(publicKeyHex).p2pkh)
        const built = buildSignInOrTextMessageCard({
          chain: "bitcoin",
          messageBytes: bip137Res.message,
          howText: `BIP-137 · sha256d · ${scheme}`,
          digest: computedDigest,
          signerAddress: addr,
          publicKeyHex,
          scheme,
          hd,
          agent: makeAgentBox(agent, ctx.contentName),
        })
        return { payload, arbitraryCard: built.card, tier: built.tier }
      }
      if (bip137Res.status !== "none") {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadBitcoin",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 5. Bitcoin raw tx / BIP-143 / TapSighash / hand-prefixed doubled BIP-340 tag hash (Deputy #3)
      const btcOrTag = detectBitcoinOrTaggedPreimage(bytes, ctx.hashAlgorithm, ctx.tag)
      if (btcOrTag !== null) {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadBitcoin",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 6. Avibe program-layer keys list reader (Deputy #5, #6 & Designer #2)
      const layerRes = inspectProgramLayerKeysPreimage(bytes)
      if (
        layerRes.status === "matched"
        && !isEd25519
        && scheme === SIGN_SCHEME_ECDSA_SECP256K1_DER
        && bytesToHex(sha256(bytes)) === computedDigest
      ) {
        let previousStatement: ProgramLayerKeysStatement | null = null
        if (ctx.previousSignedKeysEnvelope !== undefined) {
          previousStatement = verifyPreviousProgramLayerKeysEnvelope(ctx.previousSignedKeysEnvelope, publicKeyHex)
          if (!previousStatement || previousStatement.version >= layerRes.statement.version) {
            fail("previousSignedKeysEnvelope must be signed by this exact root key with a strictly older version")
          }
        }
        return {
          payload,
          arbitraryCard: buildProgramLayerKeysCard({
            statement: layerRes.statement,
            rawJson: layerRes.rawJson,
            previousStatement,
            digest: computedDigest!,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "understood",
        }
      }
      if (layerRes.status !== "none") {
        return {
          payload,
          arbitraryCard: buildPartialTxCard({
            kind: "any.kind.unreadLayer",
            bytes,
            howText,
            digest: computedDigest,
            publicKeyHex,
            scheme,
            hd,
            agent,
            contentName: ctx.contentName,
          }),
          tier: "partial-tx-caution",
        }
      }

      // 7. Solana SIWS raw sign-in text (Deputy #7: Solana wallets sign SIWS raw over Ed25519 without off-chain header!)
      if (isEd25519) {
        const readable = decodeReadableText(bytes)
        if (readable !== null) {
          const siws = parseSignInMessage(readable.raw)
          if (siws.status === "matched" && siws.fields.chain === "solana") {
            const solAddr = base58Encode(bytesFromHex(publicKeyHex))
            const built = buildSignInOrTextMessageCard({
              chain: "solana",
              messageBytes: bytes,
              howText: "Solana Sign-In (SIWS) · ed25519",
              signerAddress: solAddr,
              publicKeyHex,
              scheme,
              hd,
              agent: makeAgentBox(agent, ctx.contentName),
            })
            return { payload, arbitraryCard: built.card, tier: built.tier }
          }
        }
      }

      // 8. Avault agent operation reader
      if (startsWithBytes(bytes, utf8Encoder.encode(AGENT_OPERATION_DOMAIN))) {
        const readable = decodeReadableText(bytes)
        if (readable !== null && !isEd25519 && bytesToHex(sha256(bytes)) === computedDigest
          && readable.raw.slice(AGENT_OPERATION_DOMAIN.length).trim().length > 0) {
          const ethAddr = ethAddressOf(publicKeyHex)
          return {
            payload,
            arbitraryCard: {
              kind: "any.kind.agentOperation",
              rows: [{ label: "any.row.ethAddress", value: ethAddr, elide: true }],
              agent: makeAgentBox(agent, ctx.contentName),
              content: { label: "any.row.fullText", text: readable.raw },
              textSize: formatByteSize(bytes.length),
              details: [
                ...cardAddressRows(publicKeyHex, scheme, hd).detailRows,
                { label: "any.row.how", value: `avault-operation-hash-v1 · ${scheme}` },
                { label: "any.row.computedDigest", value: computedDigest! },
              ],
            },
            tier: "understood",
          }
        }
      }

      // 9. Unrecognized content (B) — or escalated to C if hash-shaped (Deputy #1)!
      const built = buildArbitraryBOrHashCard({
        bytes,
        hashAlgorithm: ctx.hashAlgorithm,
        tag: ctx.tag,
        contentName: ctx.contentName,
        digest: computedDigest,
        publicKeyHex,
        scheme,
        hd,
        agent,
      })
      return { payload, arbitraryCard: built.card, tier: built.tier }
    }
    case RAW_DIGEST_CONTEXT_KIND: {
      if (scheme === SIGN_SCHEME_ED25519) {
        fail("Ed25519 signs exact raw message bytes and does not support raw-digest-v1")
      }
      if (
        scheme !== SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE
        && scheme !== SIGN_SCHEME_ECDSA_SECP256K1_DER
        && scheme !== SIGN_SCHEME_SCHNORR_SECP256K1_BIP340
        && scheme !== SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH
      ) {
        fail("unsupported signing scheme for raw-digest-v1")
      }
      const ctx = parseRawDigestContext(signingContext)
      const { summaryRows, detailRows } = cardAddressRows(publicKeyHex, scheme, hd)
      return {
        payload: { kind: "digest", digest: ctx.digest },
        arbitraryCard: {
          kind: "any.kind.digest",
          effect: { tone: "heavy", lead: "any.heavy.digestLead", text: "any.heavy.digestText" },
          rows: [...summaryRows, { label: "any.row.digest", value: ctx.digest }],
          agent: makeAgentBox(agent),
          details: [
            ...detailRows,
            { label: "any.row.how", value: scheme },
            { label: "any.row.digest", value: ctx.digest },
          ],
          cautionConfirm: true,
          confirmLabel: "sign.confirmAnyway",
        },
        tier: "digest-only",
      }
    }
  }
}
