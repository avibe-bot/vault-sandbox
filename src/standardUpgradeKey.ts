import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { assertCanonicalJson } from "./canonicalJson"
import { stableJson } from "./operationContext"
import {
  HD_ACCOUNT_LIMIT,
  HD_PROFILE,
  decodeHdSigningSeed,
  deriveHdAccounts,
  encodeHdSeedOnlyPayload,
  hdAccount0Addresses,
  hdEnvelopeFingerprint,
  hdPath,
  parseHdRecordMetadata,
  type HdAccount0,
  type HdDerivation,
  type HdPublicRow,
} from "./protectedHd"
import { withVerifiedHdKey, type HdSigningIdentity } from "./protectedHdSign"
import { RpcError } from "./rpc"
import {
  BLIND_BOX_SCHEME,
  base64ToBytes,
  bytesToBase64,
  deriveSigningAddresses,
  deriveSolanaAddress,
  generateStandardUpgradeKeypair,
  openProtected,
  packProtectedRecord,
  protectedRecordContextFromMetadata,
  sealProtected,
  signDigest,
  signEd25519Message,
  unpackProtectedRecord,
  type BlindBox,
  type ProtectedRecordEnvelope,
  type SignatureResult,
  type SignatureScheme,
  type StandardUpgradeKeypair,
} from "./vaultCrypto"
import { onVaultLifecycleReset, sameVaultRoot } from "./vaultLifecycle"
import {
  assertPasskeyPrfWithAssertion,
  serializeAssertionCredential,
  type SerializedCredential,
} from "./webauthn"

// Frozen producer/consumer contract v1 for Standard-to-Protected signing key &
// HD wallet conversion.
//
// Two-phase isolation invariant (Design Note v2 A2):
//  - Phase 1 (begin/authorize/completeStandardUpgradeKey): opens avault rebox-key
//    blind box (domain-separated standard-upgrade-keypair / standard-upgrade-hd-seed),
//    verifies derived public keys against signed context, seals under VMK (raw 32B
//    for local keypairs; 96B seed-only -> 112B ciphertext for HD wallets), wipes
//    buffers, destroys the session, and returns ONLY the Protected envelope.
//  - Phase 2 (verifyStandardUpgradeKey): runs in a brand-new sandbox instance with
//    zero shared state (never reads sessionStorage/IndexedDB/BroadcastChannel/opener
//    and never reuses cached VMK). Forces a fresh Passkey PRF unlock via the shared
//    everyday Protected unlock/open/sign path, opens the server-persisted verbatim
//    stagedEnvelope, binds stagedEnvelopeSha256 (B2), constructs length-prefixed
//    domain-separated proof messages internally (B1 — zero signing oracle), verifies
//    every derived public key & address, and returns proof signatures for server
//    verification against the OLD stored public keys before Standard destruction.

export const STANDARD_UPGRADE_KEY_PURPOSE = "vault-standard-upgrade-key" as const
export const STANDARD_UPGRADE_KEY_DOMAIN = "avibe:vault:standard-upgrade-key:v1\n"
export const STANDARD_UPGRADE_KEY_VERIFY_PURPOSE = "vault-standard-upgrade-key-verify" as const
export const STANDARD_UPGRADE_KEY_PROOF_DOMAIN = "avibe:vault-standard-upgrade:key-proof:v1\0"
export const MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES = 131_072
export const STANDARD_UPGRADE_KEY_SESSION_TTL_MS = 5 * 60 * 1000

const ID = /^[A-Za-z0-9_-]{1,80}$/
const SHA256_HEX = /^[0-9a-f]{64}$/
const SECP_PK_HEX = /^(02|03)[0-9a-f]{64}$/
const ED_PK_HEX = /^[0-9a-f]{64}$/
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/
const SECRET_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/
const HD_SLOT_PATTERN = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/

export type StandardUpgradeKeyMode = "keypair-secp256k1" | "keypair-ed25519" | "hd-seed"

export type StandardUpgradeKeyTarget =
  | {
      secretId: string
      name: string
      mode: "keypair-secp256k1"
      expectedPublicKey: string
      addresses: { eth: string; btc_legacy: string; btc_segwit: string; btc_taproot: string }
    }
  | {
      secretId: string
      name: string
      mode: "keypair-ed25519"
      expectedPublicKey: string
      addresses: { solana: string }
    }
  | {
      secretId: string
      name: string
      mode: "hd-seed"
      enabledAccountCount: number
      expectedAccount0: { evm: string; bitcoin: string; solana: string }
      account0Addresses: { eth: string; btc_taproot: string; solana: string }
    }

export type StandardUpgradeKeyContext = {
  v: 1
  purpose: typeof STANDARD_UPGRADE_KEY_PURPOSE
  challengeId: string
  nonce: string
  expiresAt: string
  rpId: string
  origin: string
  target: StandardUpgradeKeyTarget
  recipientPublicKeySha256: string
  factors: Array<{ factorId: string; credentialId: string }>
}

export type StandardUpgradeKeyVerifyContext = {
  v: 1
  purpose: typeof STANDARD_UPGRADE_KEY_VERIFY_PURPOSE
  verifyChallengeId: string
  secretId: string
  name: string
  mode: StandardUpgradeKeyMode
  proofNonce: string
  stagedEnvelopeSha256: string
  expiresAt: string
  rpId: string
  origin: string
  slots: string[]
  expectedPublicKey?: string
  expectedAccounts?: HdPublicRow[]
  enabledAccountCount?: number
}

export type StandardUpgradeKeyPrfUnlock = {
  credentialId: string
  credentialIds?: string[]
  prfSalt: string
}

export type StandardUpgradeKeyLocation = Pick<Location, "origin" | "hostname">

export type StandardUpgradeKeyAuthorizePayload = {
  upgradeSessionId: string
  context: StandardUpgradeKeyContext
  wrapMeta: string
}

export type StandardUpgradeKeyCompletePayload = {
  upgradeSessionId: string
  requestId: string
  wrapMeta: string
  blindBox: BlindBox
}

export type StandardUpgradeKeyVerifyPayload = {
  context: StandardUpgradeKeyVerifyContext
  stagedEnvelope: ProtectedRecordEnvelope
}

export type StandardUpgradeKeyVerifyResult = {
  verifyChallengeId: string
  actualEnvelopeSha256: string
  signatures: Record<string, SignatureResult>
}

type AuthorizedKeyUpgradeBinding = {
  requestId: string
  secretName: string
  target: StandardUpgradeKeyTarget
  wrapMeta: string
}

type ActiveStandardUpgradeKeySession = {
  id: string
  keypair: StandardUpgradeKeypair
  createdAt: number
  controller: AbortController
  unlockingWrapMeta: string | null
  authorized: AuthorizedKeyUpgradeBinding | null
}

let activeKeySession: ActiveStandardUpgradeKeySession | null = null
const completingKeySessions = new Map<string, ActiveStandardUpgradeKeySession>()
let keyInvalidationGeneration = 0

function assertKeySessionNotCancelled(session: ActiveStandardUpgradeKeySession): void {
  if (!session.controller.signal.aborted) return
  const reason = session.controller.signal.reason
  if (reason instanceof RpcError) throw reason
  throw new RpcError("authorization_cancelled", "upgrade key session cancelled", true)
}

function destroyKeySession(session: ActiveStandardUpgradeKeySession, reason = "upgrade key session cancelled"): void {
  if (!session.controller.signal.aborted) {
    session.controller.abort(new RpcError("authorization_cancelled", reason, true))
  }
  try {
    session.keypair.destroy()
  } finally {
    if (activeKeySession === session) activeKeySession = null
    if (completingKeySessions.get(session.id) === session) completingKeySessions.delete(session.id)
  }
}

function destroyCompletingKeySessions(reason = "upgrade key session cancelled"): void {
  for (const session of [...completingKeySessions.values()]) {
    destroyKeySession(session, reason)
  }
}

onVaultLifecycleReset((event) => {
  if (event.kind === "commit" || event.kind === "root-switch") {
    let invalidated = false
    if (
      activeKeySession &&
      (activeKeySession.unlockingWrapMeta === null || !sameVaultRoot(activeKeySession.unlockingWrapMeta, event.wrapMeta))
    ) {
      invalidated = true
      destroyKeySession(activeKeySession, "vault root changed")
    }
    for (const session of [...completingKeySessions.values()]) {
      if (!session.authorized || !sameVaultRoot(session.authorized.wrapMeta, event.wrapMeta)) {
        invalidated = true
        destroyKeySession(session, "vault root changed")
      }
    }
    if (invalidated) keyInvalidationGeneration += 1
    return
  }
  keyInvalidationGeneration += 1
  const reason = event.kind === "unload" ? "sandbox unloaded" : "vault locked"
  if (activeKeySession) destroyKeySession(activeKeySession, reason)
  destroyCompletingKeySessions(reason)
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

function canonicalBase64(value: unknown, min: number, max: number): Uint8Array {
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

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function validateSecpPublicKey(value: unknown, path: string): string {
  if (typeof value !== "string" || !SECP_PK_HEX.test(value)) invalid(`${path} must be 66 lowercase hex compressed secp256k1`)
  if (!secp256k1.utils.isValidPublicKey(hexToBytes(value))) invalid(`${path} is not a valid secp256k1 point`)
  return value
}

function validateEdPublicKey(value: unknown, path: string): string {
  if (typeof value !== "string" || !ED_PK_HEX.test(value)) invalid(`${path} must be 64 lowercase hex ed25519`)
  if (!ed25519.utils.isValidPublicKey(hexToBytes(value), false)) invalid(`${path} is not a valid ed25519 point`)
  return value
}

function validateUtcExpiry(value: unknown): string {
  const expiresAt = labelText(value, "expiresAt", 32)
  const expiry = Date.parse(expiresAt)
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(expiresAt) ||
    !Number.isFinite(expiry) ||
    new Date(expiry).toISOString() !== expiresAt
  ) {
    invalid("upgrade expiry must be an exact UTC millisecond date")
  }
  return expiresAt
}

function pushLengthPrefixedBytes(out: number[], bytes: Uint8Array): void {
  const len = bytes.length
  out.push((len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff)
  for (let i = 0; i < len; i += 1) out.push(bytes[i])
}

/**
 * B2: Exact canonical digest over the verbatim staged envelope bytes persisted by
 * the server before Phase 2 and written verbatim on commit.
 */
export function computeStagedEnvelopeSha256(envelope: ProtectedRecordEnvelope): string {
  const utf8 = new TextEncoder()
  const out: number[] = []
  pushLengthPrefixedBytes(out, utf8.encode(envelope.ciphertext))
  pushLengthPrefixedBytes(out, utf8.encode(envelope.nonce))
  pushLengthPrefixedBytes(out, utf8.encode(envelope.wrap_meta))
  return bytesToHex(sha256(new Uint8Array(out)))
}

export function isAllowedVerifySlot(slot: string): boolean {
  if (slot === "local:secp256k1:ecdsa" || slot === "local:secp256k1:taproot" || slot === "local:ed25519") {
    return true
  }
  if (
    slot === "hd:0:evm" ||
    slot === "hd:0:btc:p2pkh" ||
    slot === "hd:0:btc:p2wpkh" ||
    slot === "hd:0:btc:p2tr" ||
    slot === "hd:0:solana"
  ) {
    return true
  }
  const m = /^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(slot)
  return Boolean(m)
}

export function deriveVerifyDisplayAddresses(
  context: Pick<StandardUpgradeKeyVerifyContext, "mode" | "expectedPublicKey" | "expectedAccounts">,
): { eth?: string; btc_taproot?: string; solana?: string } {
  if (context.mode === "keypair-secp256k1") {
    const derived = deriveSigningAddresses(validateSecpPublicKey(context.expectedPublicKey, "context.expectedPublicKey"))
    return { eth: derived.eth, btc_taproot: derived.btc_taproot! }
  }
  if (context.mode === "keypair-ed25519") {
    return { solana: deriveSolanaAddress(validateEdPublicKey(context.expectedPublicKey, "context.expectedPublicKey")) }
  }
  if (!context.expectedAccounts || context.expectedAccounts.length !== HD_ACCOUNT_LIMIT) {
    invalid("context.expectedAccounts must have 20 accounts")
  }
  const acct0: HdAccount0 = hdAccount0Addresses(context.expectedAccounts[0])
  return { eth: acct0.eth, btc_taproot: acct0.btc_taproot, solana: acct0.solana }
}

/**
 * Validate stagedEnvelope's authenticated record_meta and ciphertext/nonce framing against
 * context BEFORE prompting Passkey #2 (and again inside verifyAndSignStagedUpgradeKey).
 */
export function validateStagedEnvelopeMatchesVerifyContext(
  stagedEnvelope: ProtectedRecordEnvelope,
  context: StandardUpgradeKeyVerifyContext,
): ReturnType<typeof unpackProtectedRecord> {
  const unpacked = unpackProtectedRecord(stagedEnvelope)
  const nonceBytes = base64ToBytes(stagedEnvelope.nonce)
  if (nonceBytes.length !== 12) {
    throw new RpcError("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes")
  }
  const ctBytes = base64ToBytes(stagedEnvelope.ciphertext)
  if (ctBytes.length < 16) {
    throw new RpcError("upgrade_self_verify_failed", "staged envelope ciphertext is too short")
  }
  const recordContext = protectedRecordContextFromMetadata(context.name, unpacked.recordMetadata)
  if (context.mode === "keypair-secp256k1") {
    if (recordContext.kind !== "keypair" || (recordContext.curve && recordContext.curve !== "secp256k1")) {
      throw new RpcError("upgrade_self_verify_failed", "staged envelope metadata is not a secp256k1 keypair")
    }
    if (recordContext.publicKey !== context.expectedPublicKey) {
      throw new RpcError("upgrade_self_verify_failed", "staged envelope secp256k1 public key mismatch")
    }
    return unpacked
  }
  if (context.mode === "keypair-ed25519") {
    if (recordContext.kind !== "keypair" || recordContext.curve !== "ed25519") {
      throw new RpcError("upgrade_self_verify_failed", "staged envelope metadata is not an ed25519 keypair")
    }
    if (recordContext.publicKey !== context.expectedPublicKey) {
      throw new RpcError("upgrade_self_verify_failed", "staged envelope ed25519 public key mismatch")
    }
    return unpacked
  }
  if (recordContext.kind !== "hd-seed" || !context.expectedAccounts) {
    throw new RpcError("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet")
  }
  if (ctBytes.length !== 112) {
    throw new RpcError("upgrade_self_verify_failed", "staged seed-only HD ciphertext must be exactly 112 bytes")
  }
  const hdMeta = parseHdRecordMetadata(unpacked.recordMetadata)
  for (let i = 0; i < HD_ACCOUNT_LIMIT; i += 1) {
    const metaRow = hdMeta.accounts[i]
    const expected = context.expectedAccounts[i]
    if (
      metaRow.evm !== expected.evm ||
      metaRow.bitcoin !== expected.bitcoin ||
      metaRow.bitcoin_p2pkh !== expected.bitcoin_p2pkh ||
      metaRow.bitcoin_p2wpkh !== expected.bitcoin_p2wpkh ||
      metaRow.solana !== expected.solana
    ) {
      throw new RpcError("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${i}`)
    }
  }
  return unpacked
}

/**
 * B1: Length-prefixed, domain-separated key-proof message constructed solely inside
 * the sandbox from structured verified fields + B2 staged envelope digest.
 * Never accepts caller-supplied raw digests or arbitrary messages.
 */
export function buildKeyUpgradeProofMessage(input: {
  verifyChallengeId: string
  secretId: string
  name: string
  proofNonceHex: string
  actualEnvelopeSha256Hex: string
  slot: string
}): Uint8Array {
  if (!ID.test(input.verifyChallengeId)) invalid("invalid verifyChallengeId for proof message")
  if (!ID.test(input.secretId)) invalid("invalid secretId for proof message")
  if (!SECRET_NAME.test(input.name)) invalid("invalid secret name for proof message")
  if (!SHA256_HEX.test(input.proofNonceHex)) invalid("invalid proofNonce for proof message")
  if (!SHA256_HEX.test(input.actualEnvelopeSha256Hex)) invalid("invalid envelope digest for proof message")
  if (!isAllowedVerifySlot(input.slot)) invalid("invalid slot for proof message")
  const utf8 = new TextEncoder()
  const prefix = utf8.encode(STANDARD_UPGRADE_KEY_PROOF_DOMAIN)
  const out: number[] = Array.from(prefix)
  pushLengthPrefixedBytes(out, utf8.encode(input.verifyChallengeId))
  pushLengthPrefixedBytes(out, utf8.encode(input.secretId))
  pushLengthPrefixedBytes(out, utf8.encode(input.name))
  pushLengthPrefixedBytes(out, hexToBytes(input.proofNonceHex))
  pushLengthPrefixedBytes(out, hexToBytes(input.actualEnvelopeSha256Hex))
  pushLengthPrefixedBytes(out, utf8.encode(input.slot))
  return new Uint8Array(out)
}

export function expectedVerifySlotsForMode(mode: StandardUpgradeKeyMode, enabledAccountCount?: number): string[] {
  if (mode === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"]
  if (mode === "keypair-ed25519") return ["local:ed25519"]
  const count = enabledAccountCount ?? 1
  if (!Number.isInteger(count) || count < 1 || count > HD_ACCOUNT_LIMIT) {
    invalid("enabledAccountCount must be an integer between 1 and 20")
  }
  const slots = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"]
  if (count > 1) {
    const last = count - 1
    slots.push(`hd:${last}:evm`, `hd:${last}:btc:p2tr`, `hd:${last}:solana`)
  }
  return slots
}

export function standardUpgradeKeyContextMessage(context: StandardUpgradeKeyContext): string {
  return STANDARD_UPGRADE_KEY_DOMAIN + stableJson(context)
}

export function standardUpgradeKeyChallenge(context: StandardUpgradeKeyContext): Uint8Array {
  return sha256(new TextEncoder().encode(standardUpgradeKeyContextMessage(context)))
}

export function standardUpgradeKeyRemainingMs(expiresAt: string, now = Date.now(), maxSkewMs = 150_000): number {
  const remaining = Date.parse(expiresAt) - now
  if (!Number.isFinite(remaining)) invalid("invalid upgrade expiry")
  if (remaining <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  if (remaining > maxSkewMs) throw new RpcError("standard_upgrade_context_clock_skew", "check this device's clock and retry", true)
  return remaining
}

export function parseStandardUpgradeKeyContext(
  value: unknown,
  location: StandardUpgradeKeyLocation,
  now = Date.now(),
): StandardUpgradeKeyContext {
  try {
    const json = JSON.stringify(value)
    if (json === undefined || json.length > MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES) {
      invalid("upgrade key context exceeds its size bound")
    }
    assertCanonicalJson(value)
    const c = exact(
      value,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context",
    )
    if (c.v !== 1 || c.purpose !== STANDARD_UPGRADE_KEY_PURPOSE) invalid("unsupported upgrade key context version or purpose")
    if (c.origin !== location.origin || c.rpId !== location.hostname) invalid("upgrade origin or RP does not match this sandbox")
    const expiresAt = validateUtcExpiry(c.expiresAt)
    canonicalBase64(c.nonce, 32, 32)
    if (typeof c.recipientPublicKeySha256 !== "string" || !SHA256_HEX.test(c.recipientPublicKeySha256)) {
      invalid("recipientPublicKeySha256 must be 64 lowercase hex characters")
    }
    const rawTarget = c.target
    if (!rawTarget || typeof rawTarget !== "object" || Array.isArray(rawTarget)) invalid("target must be an object")
    const mode = (rawTarget as Record<string, unknown>).mode
    let target: StandardUpgradeKeyTarget
    if (mode === "keypair-secp256k1") {
      const t = exact(rawTarget, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target")
      const secretId = id(t.secretId, "target.secretId")
      const name = labelText(t.name, "target.name", 256)
      if (!SECRET_NAME.test(name)) invalid("target.name must be a valid vault secret name")
      const expectedPublicKey = validateSecpPublicKey(t.expectedPublicKey, "target.expectedPublicKey")
      const derived = deriveSigningAddresses(expectedPublicKey)
      if (!derived.eth || !derived.btc_legacy || !derived.btc_segwit || !derived.btc_taproot) {
        invalid("derived secp256k1 addresses are incomplete")
      }
      const addr = exact(t.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses")
      if (
        addr.eth !== derived.eth ||
        addr.btc_legacy !== derived.btc_legacy ||
        addr.btc_segwit !== derived.btc_segwit ||
        addr.btc_taproot !== derived.btc_taproot
      ) {
        invalid("target.addresses disagree with derived secp256k1 addresses")
      }
      target = {
        secretId,
        name,
        mode,
        expectedPublicKey,
        addresses: {
          eth: derived.eth,
          btc_legacy: derived.btc_legacy,
          btc_segwit: derived.btc_segwit,
          btc_taproot: derived.btc_taproot,
        },
      }
    } else if (mode === "keypair-ed25519") {
      const t = exact(rawTarget, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target")
      const secretId = id(t.secretId, "target.secretId")
      const name = labelText(t.name, "target.name", 256)
      if (!SECRET_NAME.test(name)) invalid("target.name must be a valid vault secret name")
      const expectedPublicKey = validateEdPublicKey(t.expectedPublicKey, "target.expectedPublicKey")
      const derivedSolana = deriveSolanaAddress(expectedPublicKey)
      const addr = exact(t.addresses, ["solana"], "target.addresses")
      if (addr.solana !== derivedSolana) invalid("target.addresses.solana disagrees with derived ed25519 address")
      target = { secretId, name, mode, expectedPublicKey, addresses: { solana: derivedSolana } }
    } else if (mode === "hd-seed") {
      const t = exact(
        rawTarget,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target",
      )
      const secretId = id(t.secretId, "target.secretId")
      const name = labelText(t.name, "target.name", 256)
      if (!SECRET_NAME.test(name)) invalid("target.name must be a valid vault secret name")
      if (typeof t.enabledAccountCount !== "number" || !Number.isInteger(t.enabledAccountCount) || t.enabledAccountCount < 1 || t.enabledAccountCount > HD_ACCOUNT_LIMIT) {
        invalid("target.enabledAccountCount must be an integer 1..20")
      }
      const acct0 = exact(t.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0")
      const evm = validateSecpPublicKey(acct0.evm, "target.expectedAccount0.evm")
      const bitcoin = validateSecpPublicKey(acct0.bitcoin, "target.expectedAccount0.bitcoin")
      const solana = validateEdPublicKey(acct0.solana, "target.expectedAccount0.solana")
      const derivedEvm = deriveSigningAddresses(evm).eth
      const derivedTaproot = deriveSigningAddresses(bitcoin).btc_taproot
      if (!derivedEvm || !derivedTaproot) invalid("derived account-0 addresses are incomplete")
      const derivedSolana = deriveSolanaAddress(solana)
      const addr = exact(t.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses")
      if (addr.eth !== derivedEvm || addr.btc_taproot !== derivedTaproot || addr.solana !== derivedSolana) {
        invalid("target.account0Addresses disagree with derived account-0 addresses")
      }
      target = {
        secretId,
        name,
        mode,
        enabledAccountCount: t.enabledAccountCount,
        expectedAccount0: { evm, bitcoin, solana },
        account0Addresses: { eth: derivedEvm, btc_taproot: derivedTaproot, solana: derivedSolana },
      }
    } else {
      invalid("unsupported upgrade key mode")
    }

    if (!Array.isArray(c.factors) || c.factors.length === 0) invalid("upgrade factors must be nonempty")
    const seen = new Set<string>()
    let previousFactor = ""
    const factors = c.factors.map((entry) => {
      const f = exact(entry, ["factorId", "credentialId"], "factor")
      const factorId = id(f.factorId, "factorId")
      canonicalBase64(f.credentialId, 1, 1023)
      const credentialId = f.credentialId as string
      if (factorId <= previousFactor || seen.has(credentialId)) {
        invalid("upgrade factors must have unique credentials and sorted unique IDs")
      }
      previousFactor = factorId
      seen.add(credentialId)
      return { factorId, credentialId }
    })

    const context: StandardUpgradeKeyContext = {
      v: 1,
      purpose: STANDARD_UPGRADE_KEY_PURPOSE,
      challengeId: id(c.challengeId, "challengeId"),
      nonce: c.nonce as string,
      expiresAt,
      rpId: c.rpId as string,
      origin: c.origin as string,
      target,
      recipientPublicKeySha256: c.recipientPublicKeySha256,
      factors,
    }
    if (new TextEncoder().encode(stableJson(context)).length > MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES) {
      invalid("upgrade key context exceeds its UTF-8 size bound")
    }
    standardUpgradeKeyRemainingMs(context.expiresAt, now)
    return context
  } catch (error) {
    if (error instanceof RpcError) throw error
    invalid("upgrade key context is not canonical JSON")
  }
}

export function parseAuthorizeStandardUpgradeKeyPayload(
  value: unknown,
  location: StandardUpgradeKeyLocation,
  now = Date.now(),
): StandardUpgradeKeyAuthorizePayload {
  const record = exact(value, ["upgradeSessionId", "context", "wrapMeta"], "payload")
  const upgradeSessionId = id(record.upgradeSessionId, "upgradeSessionId")
  if (typeof record.wrapMeta !== "string" || record.wrapMeta.length === 0) {
    throw new RpcError("invalid_payload", "wrapMeta must be a non-empty string")
  }
  const context = parseStandardUpgradeKeyContext(record.context, location, now)
  return { upgradeSessionId, context, wrapMeta: record.wrapMeta }
}

export function parseCompleteStandardUpgradeKeyPayload(value: unknown): StandardUpgradeKeyCompletePayload {
  const record = exact(value, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload")
  const upgradeSessionId = id(record.upgradeSessionId, "upgradeSessionId")
  const requestId = id(record.requestId, "requestId")
  if (typeof record.wrapMeta !== "string" || record.wrapMeta.length === 0) {
    throw new RpcError("invalid_payload", "wrapMeta must be a non-empty string")
  }
  const box = exact(record.blindBox, ["scheme", "enc", "ct"], "blindBox")
  if (box.scheme !== BLIND_BOX_SCHEME) {
    throw new RpcError("invalid_payload", "blindBox has unsupported scheme")
  }
  canonicalBase64(box.enc, 32, 32)
  canonicalBase64(box.ct, 16, 1024)
  return {
    upgradeSessionId,
    requestId,
    wrapMeta: record.wrapMeta,
    blindBox: { scheme: BLIND_BOX_SCHEME, enc: box.enc as string, ct: box.ct as string },
  }
}

export function parseCancelStandardUpgradeKeyPayload(value: unknown): { upgradeSessionId?: string } {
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

export function parseVerifyStandardUpgradeKeyPayload(
  value: unknown,
  location: StandardUpgradeKeyLocation,
  now = Date.now(),
): StandardUpgradeKeyVerifyPayload {
  try {
    const json = JSON.stringify(value)
    if (json === undefined || json.length > MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES) {
      invalid("verify payload exceeds size bound")
    }
    assertCanonicalJson(value)
    const outer = exact(value, ["context", "stagedEnvelope"], "payload")
    const env = exact(outer.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope")
    if (
      typeof env.ciphertext !== "string" ||
      env.ciphertext.length === 0 ||
      typeof env.nonce !== "string" ||
      env.nonce.length === 0 ||
      typeof env.wrap_meta !== "string" ||
      env.wrap_meta.length === 0
    ) {
      invalid("stagedEnvelope fields must be non-empty strings")
    }
    const stagedEnvelope: ProtectedRecordEnvelope = {
      ciphertext: env.ciphertext,
      nonce: env.nonce,
      wrap_meta: env.wrap_meta,
    }

    const rawCtx = outer.context
    if (!rawCtx || typeof rawCtx !== "object" || Array.isArray(rawCtx)) invalid("context must be an object")
    const mode = (rawCtx as Record<string, unknown>).mode
    if (mode !== "keypair-secp256k1" && mode !== "keypair-ed25519" && mode !== "hd-seed") {
      invalid("unsupported verify key mode")
    }
    const commonKeys = [
      "v",
      "purpose",
      "verifyChallengeId",
      "secretId",
      "name",
      "mode",
      "proofNonce",
      "stagedEnvelopeSha256",
      "expiresAt",
      "rpId",
      "origin",
      "slots",
    ] as const
    const modeKeys = mode === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"]
    const c = exact(rawCtx, [...commonKeys, ...modeKeys], "context")

    if (c.v !== 1 || c.purpose !== STANDARD_UPGRADE_KEY_VERIFY_PURPOSE) {
      invalid("unsupported verify context version or purpose")
    }
    if (c.origin !== location.origin || c.rpId !== location.hostname) {
      invalid("verify origin or RP does not match this sandbox")
    }
    const verifyChallengeId = id(c.verifyChallengeId, "context.verifyChallengeId")
    const secretId = id(c.secretId, "context.secretId")
    const name = labelText(c.name, "context.name", 256)
    if (!SECRET_NAME.test(name)) invalid("context.name must be a valid vault secret name")
    if (typeof c.proofNonce !== "string" || !SHA256_HEX.test(c.proofNonce)) {
      invalid("context.proofNonce must be 64 lowercase hex characters")
    }
    if (typeof c.stagedEnvelopeSha256 !== "string" || !SHA256_HEX.test(c.stagedEnvelopeSha256)) {
      invalid("context.stagedEnvelopeSha256 must be 64 lowercase hex characters")
    }
    const expiresAt = validateUtcExpiry(c.expiresAt)
    standardUpgradeKeyRemainingMs(expiresAt, now, 330_000)

    // B2: Verify stagedEnvelope matches the server-bound stagedEnvelopeSha256 BEFORE prompting Passkey #2.
    const actualEnvelopeSha256 = computeStagedEnvelopeSha256(stagedEnvelope)
    if (actualEnvelopeSha256 !== c.stagedEnvelopeSha256) {
      throw new RpcError("upgrade_self_verify_failed", "staged envelope digest does not match context")
    }

    let expectedPublicKey: string | undefined
    let expectedAccounts: HdPublicRow[] | undefined
    let enabledAccountCount: number | undefined

    if (mode === "keypair-secp256k1") {
      expectedPublicKey = validateSecpPublicKey(c.expectedPublicKey, "context.expectedPublicKey")
    } else if (mode === "keypair-ed25519") {
      expectedPublicKey = validateEdPublicKey(c.expectedPublicKey, "context.expectedPublicKey")
    } else {
      if (
        typeof c.enabledAccountCount !== "number" ||
        !Number.isInteger(c.enabledAccountCount) ||
        c.enabledAccountCount < 1 ||
        c.enabledAccountCount > HD_ACCOUNT_LIMIT
      ) {
        invalid("context.enabledAccountCount must be an integer 1..20")
      }
      enabledAccountCount = c.enabledAccountCount
      const parsedMeta = parseHdRecordMetadata({ kind: "hd-seed", profile: HD_PROFILE, accounts: c.expectedAccounts })
      expectedAccounts = parsedMeta.accounts
    }

    const requiredSlots = expectedVerifySlotsForMode(mode, enabledAccountCount)
    const rawSlots = c.slots
    if (
      !Array.isArray(rawSlots) ||
      rawSlots.length !== requiredSlots.length ||
      !requiredSlots.every((slot, idx) => rawSlots[idx] === slot)
    ) {
      invalid("context.slots do not match the closed verification slot allowlist for this key")
    }

    const parsedContext: StandardUpgradeKeyVerifyContext = {
      v: 1,
      purpose: STANDARD_UPGRADE_KEY_VERIFY_PURPOSE,
      verifyChallengeId,
      secretId,
      name,
      mode,
      proofNonce: c.proofNonce,
      stagedEnvelopeSha256: c.stagedEnvelopeSha256,
      expiresAt,
      rpId: c.rpId as string,
      origin: c.origin as string,
      slots: [...requiredSlots],
      ...(expectedPublicKey !== undefined ? { expectedPublicKey } : {}),
      ...(expectedAccounts !== undefined ? { expectedAccounts } : {}),
      ...(enabledAccountCount !== undefined ? { enabledAccountCount } : {}),
    }

    // Pre-Passkey #2 envelope framing & record_meta validation against context.
    validateStagedEnvelopeMatchesVerifyContext(stagedEnvelope, parsedContext)

    return {
      context: parsedContext,
      stagedEnvelope,
    }
  } catch (error) {
    if (error instanceof RpcError) throw error
    invalid("verify payload is not canonical JSON")
  }
}

export function standardUpgradeKeyAssertionOptions(context: StandardUpgradeKeyContext): PublicKeyCredentialRequestOptions {
  const remaining = standardUpgradeKeyRemainingMs(context.expiresAt)
  const timeout = Math.min(120_000, Math.floor(remaining))
  if (timeout <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  return {
    challenge: new Uint8Array(standardUpgradeKeyChallenge(context)).buffer,
    rpId: context.rpId,
    userVerification: "required",
    timeout,
    allowCredentials: context.factors.map((factor) => ({
      type: "public-key",
      id: new Uint8Array(canonicalBase64(factor.credentialId, 1, 1023)).buffer,
    })),
  }
}

export function validateStandardUpgradeKeyAssertion(value: unknown, context: StandardUpgradeKeyContext): SerializedCredential {
  try {
    const c = exact(value, ["id", "rawId", "type", "response"], "assertion")
    const rawId = canonicalBase64(c.rawId, 1, 1023)
    if (
      c.type !== "public-key" ||
      c.id !== base64url(rawId) ||
      !context.factors.some((factor) => factor.credentialId === c.rawId)
    ) {
      invalid("assertion does not identify a frozen factor")
    }
    const response = exact(c.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response")
    const clientBytes = canonicalBase64(response.clientDataJSON, 1, MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES)
    const client = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(clientBytes)) as Record<string, unknown>
    if (
      client.type !== "webauthn.get" ||
      client.challenge !== base64url(standardUpgradeKeyChallenge(context)) ||
      client.origin !== context.origin ||
      (client.crossOrigin !== undefined && client.crossOrigin !== false)
    ) {
      invalid("assertion client data does not bind this upgrade key context")
    }
    const auth = canonicalBase64(response.authenticatorData, 37, MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES)
    const expectedRpHash = sha256(new TextEncoder().encode(context.rpId))
    if ((auth[32] & 5) !== 5 || !auth.slice(0, 32).every((byte, index) => byte === expectedRpHash[index])) {
      invalid("assertion RP or UP/UV flags are invalid")
    }
    canonicalBase64(response.signature, 1, MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES)
    if (response.userHandle !== null) canonicalBase64(response.userHandle, 0, MAX_STANDARD_UPGRADE_KEY_CONTEXT_BYTES)
    standardUpgradeKeyRemainingMs(context.expiresAt)
    return { id: c.id as string, rawId: c.rawId as string, type: "public-key", response: { ...response } }
  } catch (error) {
    if (error instanceof RpcError && error.code !== "standard_upgrade_context_invalid") throw error
    throw new RpcError("authorization_result_invalid", "invalid standard upgrade key assertion")
  }
}

export async function requestStandardUpgradeKeyAssertion(
  context: StandardUpgradeKeyContext,
  signal: AbortSignal,
  prfUnlock?: StandardUpgradeKeyPrfUnlock,
): Promise<
  | { kind: "assertion"; assertion: SerializedCredential }
  | { kind: "standard-upgrade-unlock"; assertion: SerializedCredential; prfOutput: string; prfSalt: string }
> {
  if (signal.aborted) throw signal.reason
  if (!prfUnlock) {
    const assertion = (await navigator.credentials.get({
      publicKey: standardUpgradeKeyAssertionOptions(context),
      signal,
    })) as PublicKeyCredential | null
    if (signal.aborted) throw signal.reason
    if (!assertion) throw new Error("passkey-cancelled")
    return { kind: "assertion", assertion: validateStandardUpgradeKeyAssertion(serializeAssertionCredential(assertion), context) }
  }
  const unlockCredIds = prfUnlock.credentialIds ?? [prfUnlock.credentialId]
  if (unlockCredIds.some((credId) => !context.factors.some((factor) => factor.credentialId === credId))) {
    throw new RpcError("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set")
  }
  const remaining = standardUpgradeKeyRemainingMs(context.expiresAt)
  const timeout = Math.min(120_000, Math.floor(remaining))
  if (timeout <= 0) throw new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)
  const prfSaltBytes = canonicalBase64(prfUnlock.prfSalt, 16, 128)
  const res = await assertPasskeyPrfWithAssertion(
    unlockCredIds.map((credentialId) => ({ credentialId, prfSalt: prfSaltBytes })),
    context.rpId,
    standardUpgradeKeyChallenge(context),
    signal,
    timeout,
  )
  try {
    if (signal.aborted) throw signal.reason
    const validated = validateStandardUpgradeKeyAssertion(res.assertion, context)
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

function makeKeySessionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return `upgk_${base64url(bytes)}`
}

export function clearAllStandardUpgradeKeySessions(): void {
  keyInvalidationGeneration += 1
  if (activeKeySession) destroyKeySession(activeKeySession, "vault locked")
  destroyCompletingKeySessions("vault locked")
}

export async function beginStandardUpgradeKeySession(now = Date.now()): Promise<{
  upgradeSessionId: string
  recipientPublicKey: string
  recipientPublicKeySha256: string
}> {
  const generation = ++keyInvalidationGeneration
  if (activeKeySession) destroyKeySession(activeKeySession, "upgrade key session superseded")
  const keypair = await generateStandardUpgradeKeypair()
  if (keyInvalidationGeneration !== generation) {
    keypair.destroy()
    throw new RpcError("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", true)
  }
  if (activeKeySession) destroyKeySession(activeKeySession, "upgrade key session superseded")
  const upgradeSessionId = makeKeySessionId()
  activeKeySession = {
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

function requireActiveKeySession(upgradeSessionId: string, now = Date.now()): ActiveStandardUpgradeKeySession {
  if (!activeKeySession || activeKeySession.id !== upgradeSessionId) {
    throw new RpcError("upgrade_session_invalid", "no active sandbox upgrade key session matches this id")
  }
  if (now - activeKeySession.createdAt > STANDARD_UPGRADE_KEY_SESSION_TTL_MS) {
    keyInvalidationGeneration += 1
    destroyKeySession(activeKeySession, "upgrade key session expired")
    throw new RpcError("upgrade_session_expired", "sandbox upgrade key session expired", true)
  }
  return activeKeySession
}

export function getStandardUpgradeKeySessionSignal(upgradeSessionId: string, now = Date.now()): AbortSignal {
  return requireActiveKeySession(upgradeSessionId, now).controller.signal
}

export async function withStandardUpgradeKeySessionUnlocking<T>(
  upgradeSessionId: string,
  wrapMeta: string,
  operation: () => Promise<T>,
  now = Date.now(),
): Promise<T> {
  const session = requireActiveKeySession(upgradeSessionId, now)
  session.unlockingWrapMeta = wrapMeta
  try {
    return await operation()
  } finally {
    session.unlockingWrapMeta = null
  }
}

export function assertStandardUpgradeKeySessionRecipient(
  upgradeSessionId: string,
  context: StandardUpgradeKeyContext,
  now = Date.now(),
): void {
  const session = requireActiveKeySession(upgradeSessionId, now)
  if (session.authorized !== null) {
    throw new RpcError("upgrade_session_used", "this sandbox upgrade key session was already authorized")
  }
  if (context.recipientPublicKeySha256 !== session.keypair.publicKeySha256) {
    throw new RpcError(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key",
    )
  }
}

export function markStandardUpgradeKeySessionAuthorized(
  upgradeSessionId: string,
  context: StandardUpgradeKeyContext,
  wrapMeta: string,
  now = Date.now(),
): void {
  const session = requireActiveKeySession(upgradeSessionId, now)
  if (context.recipientPublicKeySha256 !== session.keypair.publicKeySha256) {
    throw new RpcError(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key",
    )
  }
  session.authorized = {
    requestId: context.challengeId,
    secretName: context.target.name,
    target: context.target,
    wrapMeta,
  }
}

/**
 * Phase 1 completion: opens the domain-separated avault rebox-key blind box,
 * verifies derived public key(s) against the signed Step 1 target, seals under
 * VMK into the Protected record format (raw 32B for local; 96B seed-only -> 112B
 * ciphertext for HD), wipes all secret buffers, destroys the session, and returns
 * ONLY the candidate Protected envelope (no proof signatures — those belong solely
 * to Phase 2's independent fresh-sandbox verifyStandardUpgradeKey).
 */
export async function completeStandardUpgradeKeySession(input: {
  upgradeSessionId: string
  requestId: string
  blindBox: BlindBox
  vmk: Uint8Array
  wrapMeta: string
  now?: number
}): Promise<{ name: string; mode: StandardUpgradeKeyMode; envelope: ProtectedRecordEnvelope }> {
  const session = requireActiveKeySession(input.upgradeSessionId, input.now)
  activeKeySession = null
  completingKeySessions.set(session.id, session)
  try {
    assertKeySessionNotCancelled(session)
    const bound = session.authorized
    if (!bound) {
      throw new RpcError("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized")
    }
    if (!sameVaultRoot(input.wrapMeta, bound.wrapMeta)) {
      throw new RpcError("upgrade_root_mismatch", "vault root does not match the authorized upgrade key session")
    }
    if (input.requestId !== bound.requestId) {
      throw new RpcError("upgrade_request_mismatch", "requestId does not match the authorized upgrade key challenge")
    }

    const target = bound.target
    let secretBytes: Uint8Array | undefined
    let hdPayload: Uint8Array | undefined
    try {
      if (target.mode === "keypair-secp256k1") {
        secretBytes = await session.keypair.openKeypairRaw(
          input.blindBox,
          input.requestId,
          target.name,
          "secp256k1",
          target.expectedPublicKey,
        )
        assertKeySessionNotCancelled(session)
        if (secretBytes.length !== 32 || !secp256k1.utils.isValidSecretKey(secretBytes)) {
          throw new RpcError("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid")
        }
        const derivedPk = bytesToHex(secp256k1.getPublicKey(secretBytes, true))
        if (derivedPk !== target.expectedPublicKey) {
          throw new RpcError("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch")
        }
        const recordContext = { name: target.name, kind: "keypair" as const, publicKey: derivedPk }
        const sealed = await sealProtected(secretBytes, input.vmk, recordContext)
        assertKeySessionNotCancelled(session)
        const envelope = packProtectedRecord(sealed, input.wrapMeta, recordContext)
        return { name: target.name, mode: target.mode, envelope }
      }

      if (target.mode === "keypair-ed25519") {
        secretBytes = await session.keypair.openKeypairRaw(
          input.blindBox,
          input.requestId,
          target.name,
          "ed25519",
          target.expectedPublicKey,
        )
        assertKeySessionNotCancelled(session)
        if (secretBytes.length !== 32) {
          throw new RpcError("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length")
        }
        const derivedPk = bytesToHex(ed25519.getPublicKey(secretBytes))
        if (derivedPk !== target.expectedPublicKey) {
          throw new RpcError("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch")
        }
        const recordContext = { name: target.name, kind: "keypair" as const, publicKey: derivedPk, curve: "ed25519" as const }
        const sealed = await sealProtected(secretBytes, input.vmk, recordContext)
        assertKeySessionNotCancelled(session)
        const envelope = packProtectedRecord(sealed, input.wrapMeta, recordContext)
        return { name: target.name, mode: target.mode, envelope }
      }

      secretBytes = await session.keypair.openHdSeedRaw(
        input.blindBox,
        input.requestId,
        target.name,
        target.expectedAccount0,
      )
      assertKeySessionNotCancelled(session)
      if (secretBytes.length !== 64) {
        throw new RpcError("upgrade_self_verify_failed", "reboxed HD seed has invalid length")
      }
      const accounts = deriveHdAccounts(secretBytes)
      if (
        accounts[0].evm !== target.expectedAccount0.evm ||
        accounts[0].bitcoin !== target.expectedAccount0.bitcoin ||
        accounts[0].solana !== target.expectedAccount0.solana
      ) {
        throw new RpcError("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch")
      }
      hdPayload = encodeHdSeedOnlyPayload(secretBytes)
      const recordContext = {
        name: target.name,
        kind: "hd-seed" as const,
        hd: { kind: "hd-seed" as const, profile: HD_PROFILE, accounts },
      }
      const sealed = await sealProtected(hdPayload, input.vmk, recordContext)
      assertKeySessionNotCancelled(session)
      const envelope = packProtectedRecord(sealed, input.wrapMeta, recordContext)
      return { name: target.name, mode: target.mode, envelope }
    } finally {
      secretBytes?.fill(0)
      hdPayload?.fill(0)
    }
  } finally {
    destroyKeySession(session, "upgrade key session completed")
  }
}

export function cancelStandardUpgradeKeySession(upgradeSessionId?: string): void {
  if (upgradeSessionId === undefined) {
    keyInvalidationGeneration += 1
    if (activeKeySession) destroyKeySession(activeKeySession, "upgrade key session cancelled")
    destroyCompletingKeySessions("upgrade key session cancelled")
    return
  }
  const activeMatch = activeKeySession && activeKeySession.id === upgradeSessionId ? activeKeySession : null
  const completingMatch = completingKeySessions.get(upgradeSessionId) ?? null
  if (!activeMatch && !completingMatch) return
  keyInvalidationGeneration += 1
  if (activeMatch) destroyKeySession(activeMatch, "upgrade key session cancelled")
  if (completingMatch && completingMatch !== activeMatch) {
    destroyKeySession(completingMatch, "upgrade key session cancelled")
  }
}

function parseHdVerifySlot(slot: string): { derivation: HdDerivation; scheme: SignatureScheme } {
  const match = HD_SLOT_PATTERN.exec(slot)
  if (!match) invalid(`invalid HD verification slot: ${slot}`)
  const account = Number(match[1])
  const kind = match[2]
  if (kind === "evm") return { derivation: { chain: "evm", account }, scheme: "ecdsa-secp256k1-recoverable" }
  if (kind === "solana") return { derivation: { chain: "solana", account }, scheme: "ed25519" }
  if (kind === "btc:p2pkh") return { derivation: { chain: "bitcoin", account, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" }
  if (kind === "btc:p2wpkh") return { derivation: { chain: "bitcoin", account, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" }
  return { derivation: { chain: "bitcoin", account, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" }
}

/**
 * Phase 2 verification & proof signing (Design Note v2 A2 + B1 + B2):
 * Opens the server-persisted verbatim `stagedEnvelope` using the freshly Passkey-unlocked
 * `vmk` through the shared everyday Protected open/sign paths, verifies EVERY public key
 * and address against `context`, and generates real signatures over internally constructed
 * length-prefixed domain-separated proof messages bound to `actualEnvelopeSha256`.
 */
export async function verifyAndSignStagedUpgradeKey(input: {
  context: StandardUpgradeKeyVerifyContext
  stagedEnvelope: ProtectedRecordEnvelope
  vmk: Uint8Array
  activeWrapMeta: string
}): Promise<StandardUpgradeKeyVerifyResult> {
  const { context, stagedEnvelope, vmk, activeWrapMeta } = input
  const actualEnvelopeSha256 = computeStagedEnvelopeSha256(stagedEnvelope)
  if (actualEnvelopeSha256 !== context.stagedEnvelopeSha256) {
    throw new RpcError("upgrade_self_verify_failed", "staged envelope digest mismatch")
  }

  const unpacked = validateStagedEnvelopeMatchesVerifyContext(stagedEnvelope, context)
  if (!sameVaultRoot(unpacked.vmkWrapMeta, activeWrapMeta)) {
    throw new RpcError("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root")
  }
  const recordContext = protectedRecordContextFromMetadata(context.name, unpacked.recordMetadata)

  if (context.mode === "keypair-secp256k1") {
    const opened = await openProtected(unpacked.sealed, vmk, recordContext)
    try {
      if (opened.length !== 32 || !secp256k1.utils.isValidSecretKey(opened)) {
        throw new RpcError("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid")
      }
      const actualPk = bytesToHex(secp256k1.getPublicKey(opened, true))
      if (actualPk !== context.expectedPublicKey) {
        throw new RpcError("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key")
      }
      const signatures: Record<string, SignatureResult> = {}
      for (const slot of context.slots) {
        if (slot !== "local:secp256k1:ecdsa" && slot !== "local:secp256k1:taproot") {
          invalid(`unsupported secp256k1 verification slot ${slot}`)
        }
        const msg = buildKeyUpgradeProofMessage({
          verifyChallengeId: context.verifyChallengeId,
          secretId: context.secretId,
          name: context.name,
          proofNonceHex: context.proofNonce,
          actualEnvelopeSha256Hex: actualEnvelopeSha256,
          slot,
        })
        const digestHex = bytesToHex(sha256(msg))
        const scheme: SignatureScheme =
          slot === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath"
        signatures[slot] = signDigest(opened, digestHex, scheme)
      }
      return { verifyChallengeId: context.verifyChallengeId, actualEnvelopeSha256, signatures }
    } finally {
      opened.fill(0)
    }
  }

  if (context.mode === "keypair-ed25519") {
    const opened = await openProtected(unpacked.sealed, vmk, recordContext)
    try {
      if (opened.length !== 32) {
        throw new RpcError("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length")
      }
      const actualPk = bytesToHex(ed25519.getPublicKey(opened))
      if (actualPk !== context.expectedPublicKey) {
        throw new RpcError("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key")
      }
      const signatures: Record<string, SignatureResult> = {}
      for (const slot of context.slots) {
        if (slot !== "local:ed25519") {
          invalid(`unsupported ed25519 verification slot ${slot}`)
        }
        const msg = buildKeyUpgradeProofMessage({
          verifyChallengeId: context.verifyChallengeId,
          secretId: context.secretId,
          name: context.name,
          proofNonceHex: context.proofNonce,
          actualEnvelopeSha256Hex: actualEnvelopeSha256,
          slot,
        })
        signatures[slot] = signEd25519Message(opened, bytesToHex(msg))
      }
      return { verifyChallengeId: context.verifyChallengeId, actualEnvelopeSha256, signatures }
    } finally {
      opened.fill(0)
    }
  }

  // HD seed wallet: verify 112B seed-only ciphertext opens cleanly, all 20x5 = 100 public keys match
  // BOTH stagedEnvelope's authenticated record_meta AND context.expectedAccounts, and sign every slot
  // via the exact shared everyday `withVerifiedHdKey` signing path!
  const expectedAccounts = context.expectedAccounts
  if (!expectedAccounts) {
    throw new RpcError("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet")
  }
  const hdMeta = parseHdRecordMetadata(unpacked.recordMetadata)
  const openedForTable = await openProtected(unpacked.sealed, vmk, recordContext)
  let seedForTable: Uint8Array | undefined
  try {
    seedForTable = decodeHdSigningSeed(openedForTable)
    const derivedAccounts = deriveHdAccounts(seedForTable)
    for (let i = 0; i < HD_ACCOUNT_LIMIT; i += 1) {
      const derived = derivedAccounts[i]
      const metaRow = hdMeta.accounts[i]
      const expected = expectedAccounts[i]
      if (
        derived.evm !== metaRow.evm ||
        derived.bitcoin !== metaRow.bitcoin ||
        derived.bitcoin_p2pkh !== metaRow.bitcoin_p2pkh ||
        derived.bitcoin_p2wpkh !== metaRow.bitcoin_p2wpkh ||
        derived.solana !== metaRow.solana ||
        derived.evm !== expected.evm ||
        derived.bitcoin !== expected.bitcoin ||
        derived.bitcoin_p2pkh !== expected.bitcoin_p2pkh ||
        derived.bitcoin_p2wpkh !== expected.bitcoin_p2wpkh ||
        derived.solana !== expected.solana
      ) {
        throw new RpcError("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${i}`)
      }
    }
  } finally {
    openedForTable.fill(0)
    seedForTable?.fill(0)
  }

  // Confirm envelope fingerprint computes cleanly identically to everyday HD signing.
  hdEnvelopeFingerprint(stagedEnvelope)

  const signatures: Record<string, SignatureResult> = {}
  for (const slot of context.slots) {
    const { derivation, scheme } = parseHdVerifySlot(slot)
    const row = hdMeta.accounts[derivation.account]
    const bitcoinType = derivation.chain === "bitcoin" ? derivation.address_type : undefined
    const publicKey =
      bitcoinType === "p2pkh"
        ? row.bitcoin_p2pkh
        : bitcoinType === "p2wpkh"
          ? row.bitcoin_p2wpkh
          : row[derivation.chain]
    const identity: HdSigningIdentity = {
      selection: derivation,
      publicKey,
      path: hdPath(derivation.chain, derivation.account, bitcoinType),
      ...(bitcoinType && bitcoinType !== "p2tr"
        ? { bitcoinReturnKeys: { p2pkh: row.bitcoin_p2pkh, p2wpkh: row.bitcoin_p2wpkh, p2tr: row.bitcoin } }
        : {}),
    }
    const msg = buildKeyUpgradeProofMessage({
      verifyChallengeId: context.verifyChallengeId,
      secretId: context.secretId,
      name: context.name,
      proofNonceHex: context.proofNonce,
      actualEnvelopeSha256Hex: actualEnvelopeSha256,
      slot,
    })
    signatures[slot] = await withVerifiedHdKey(
      { sealed: unpacked.sealed, vmk, context: recordContext, identity },
      (key) => (scheme === "ed25519" ? signEd25519Message(key, bytesToHex(msg)) : signDigest(key, bytesToHex(sha256(msg)), scheme)),
    )
  }

  return { verifyChallengeId: context.verifyChallengeId, actualEnvelopeSha256, signatures }
}
