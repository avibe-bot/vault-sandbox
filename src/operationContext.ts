import { RpcError } from "./rpc"
import {
  verifyDaemonBindingSignature,
  type AvaultPublicKey,
  type ProtectedDekDeliveryBlindBoxContext,
  type ProtectedRecordKind,
  type VaultRootMetadata,
} from "./vaultCrypto"

export type SignedOperationPurpose = "agent-deliver" | "sign" | "reveal"

export type SignedOperationRelease = {
  name: string
  ttlSecs: number
  approvalNonce: number[]
  approvalExpiresAtUnix: number
  operationHash: string
}

export type SignedOperationContext = {
  v: 2
  purpose: SignedOperationPurpose
  requestId: string
  grantId?: string
  display: {
    secrets: Array<{ name: string; kind: ProtectedRecordKind }>
    sessionLabel?: string
    reason?: string
    command?: string
    egress?: string
    source?: { env?: string[]; tags?: string[]; skills?: string[] }
    grantTtlSeconds?: number
  }
  release?: Record<string, unknown>
  agent?: { publicKey: AvaultPublicKey; fingerprint: string }
  expiresAt: string
  signature: { alg: "ed25519"; keyId: string; value: string }
}

const MAX_CONSUMED_REQUEST_IDS = 512
const REPLAY_STORAGE_KEY = "avibe-vault-signed-context-replay:v2"
const REPLAY_CHANNEL_NAME = "avibe-vault-signed-context-replay:v2"
const REPLAY_LOCK_NAME = "avibe-vault-signed-context-replay:v2"
const REPLAY_CLAIM_X_KEY = "avibe-vault-signed-context-claim:x:v1"
const REPLAY_CLAIM_Y_KEY = "avibe-vault-signed-context-claim:y:v1"
const CLAIM_LEASE_TTL_MS = 3_000
const CLAIM_SETTLE_MS = 80
// A keepOpen popup can background the claiming iframe and clamp timers to ~1 s.
const CLAIM_SETTLE_MAX_MS = 1_500
const CLAIM_LEASE_MARGIN_MS = 1_000
const CLAIM_CLOCK_SKEW_MS = 1_000
const MAX_CLAIM_ATTEMPTS = 5
const consumedRequestIds = new Map<string, number>()
let inProcessClaimTail = Promise.resolve()
let replayStorageWindow: Window | null = null
let replayHydrated = false
let replayChannel: BroadcastChannel | null = null

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) throw new RpcError("invalid_payload", `${field} must be a non-empty string`)
  return value
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "string") throw new RpcError("invalid_payload", `${field} must be a string`)
  return value
}

function optionalStringArray(value: unknown, field: string): string[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || !value.every((entry) => typeof entry === "string")) {
    throw new RpcError("invalid_payload", `${field} must be a string array`)
  }
  return value
}

function parseKind(value: unknown, field: string): ProtectedRecordKind {
  if (value !== "static" && value !== "keypair") throw new RpcError("invalid_payload", `${field} must be static or keypair`)
  return value
}

function parsePurpose(value: unknown): SignedOperationPurpose {
  if (value !== "agent-deliver" && value !== "sign" && value !== "reveal") {
    throw new RpcError("invalid_payload", "context purpose is invalid")
  }
  return value
}

function nonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new RpcError("invalid_payload", `${field} must be a non-negative integer`)
  }
  return value
}

function byteArray(value: unknown, field: string): number[] {
  if (
    !Array.isArray(value)
    || value.length < 16
    || value.length > 128
    || !value.every((entry) => Number.isInteger(entry) && entry >= 0 && entry <= 255)
  ) {
    throw new RpcError("invalid_payload", `${field} must contain 16..128 byte integers`)
  }
  return value
}

function agentDeliverRelease(value: unknown, errorCode: string): SignedOperationRelease {
  if (!isRecord(value)) throw new RpcError(errorCode, "agent delivery context.release must be an object")
  const release: SignedOperationRelease = {
    name: requiredString(value.name, "context.release.name"),
    ttlSecs: nonNegativeInteger(value.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: byteArray(value.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: nonNegativeInteger(value.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: requiredString(value.operationHash, "context.release.operationHash"),
  }
  return release
}

export function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`
  const record = value as Record<string, unknown>
  return `{${Object.keys(record)
    .sort()
    .filter((key) => record[key] !== undefined)
    .map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`)
    .join(",")}}`
}

export function parseSignedOperationContext(value: unknown): SignedOperationContext {
  const record = isRecord(value) ? value : null
  if (!record) throw new RpcError("invalid_payload", "context must be an object")
  if (record.v !== 2) throw new RpcError("invalid_payload", "context version must be 2")
  const purpose = parsePurpose(record.purpose)
  requiredString(record.requestId, "context.requestId")
  if (record.grantId !== undefined) optionalString(record.grantId, "context.grantId")
  const display = isRecord(record.display) ? record.display : null
  if (!display) throw new RpcError("invalid_payload", "context.display must be an object")
  if (!Array.isArray(display.secrets) || display.secrets.length === 0) {
    throw new RpcError("invalid_payload", "context.display.secrets must be a non-empty array")
  }
  display.secrets.forEach((secret, index) => {
    if (!isRecord(secret)) throw new RpcError("invalid_payload", `context.display.secrets[${index}] must be an object`)
    requiredString(secret.name, `context.display.secrets[${index}].name`)
    parseKind(secret.kind, `context.display.secrets[${index}].kind`)
  })
  if (display.sessionLabel !== undefined) optionalString(display.sessionLabel, "context.display.sessionLabel")
  if (display.reason !== undefined) optionalString(display.reason, "context.display.reason")
  if (display.command !== undefined) optionalString(display.command, "context.display.command")
  if (display.egress !== undefined) optionalString(display.egress, "context.display.egress")
  const source = display.source
  if (source !== undefined) {
    if (!isRecord(source)) throw new RpcError("invalid_payload", "context.display.source must be an object")
    if (source.env !== undefined) optionalStringArray(source.env, "context.display.source.env")
    if (source.tags !== undefined) optionalStringArray(source.tags, "context.display.source.tags")
    if (source.skills !== undefined) optionalStringArray(source.skills, "context.display.source.skills")
  }
  if (display.grantTtlSeconds !== undefined) {
    nonNegativeInteger(display.grantTtlSeconds, "context.display.grantTtlSeconds")
  }
  const signature = isRecord(record.signature) ? record.signature : null
  if (!signature) throw new RpcError("invalid_payload", "context.signature must be an object")
  if (signature.alg !== "ed25519") throw new RpcError("invalid_payload", "context signature alg must be ed25519")
  requiredString(signature.keyId, "context.signature.keyId")
  requiredString(signature.value, "context.signature.value")
  const agent = record.agent
  if (agent !== undefined) {
    if (!isRecord(agent)) throw new RpcError("invalid_payload", "context.agent must be an object")
    const publicKey = isRecord(agent.publicKey) ? agent.publicKey : null
    if (!publicKey) throw new RpcError("invalid_payload", "context.agent.publicKey must be an object")
    requiredString(publicKey.public_key, "context.agent.publicKey.public_key")
    if (publicKey.fingerprint !== undefined) optionalString(publicKey.fingerprint, "context.agent.publicKey.fingerprint")
    requiredString(agent.fingerprint, "context.agent.fingerprint")
  }

  const release = record.release
  if (purpose === "agent-deliver") {
    const parsedRelease = agentDeliverRelease(release, "invalid_payload")
    if (display.grantTtlSeconds === undefined) {
      throw new RpcError("invalid_payload", "agent delivery context must display its release TTL")
    }
    if (display.grantTtlSeconds !== parsedRelease.ttlSecs) {
      throw new RpcError("invalid_payload", "signed release TTL does not match display TTL")
    }
  } else if (release !== undefined && !isRecord(release)) {
    throw new RpcError("invalid_payload", "context.release must be an object")
  }
  requiredString(record.expiresAt, "context.expiresAt")

  // The daemon signs every enumerable field, including fields unknown to this
  // sandbox version. Return the validated input itself so verification cannot
  // silently narrow the signed payload through a parser allowlist.
  return record as SignedOperationContext
}

export function signedOperationContextMessage(context: SignedOperationContext): string {
  const { signature: _signature, ...unsigned } = context
  return stableJson(unsigned)
}

export function assertSignedOperationContextPreview(input: {
  context: SignedOperationContext
  expectedPurpose: "reveal" | "sign"
  secret: { name: string; kind: ProtectedRecordKind }
}): void {
  if (input.context.purpose !== input.expectedPurpose) {
    throw new RpcError("invalid_context", `${input.expectedPurpose} context has the wrong purpose`)
  }
  const covered = input.context.display.secrets.some(
    (secret) => secret.name === input.secret.name && secret.kind === input.secret.kind,
  )
  if (!covered) {
    const material = input.secret.kind === "keypair" ? "key" : "secret"
    throw new RpcError("invalid_context", `${input.expectedPurpose} context does not cover the requested ${material}`)
  }
}

export function verifySignedOperationContext(input: {
  context: SignedOperationContext
  rootMetadata: VaultRootMetadata | null
  expectedPurpose?: SignedOperationPurpose
  now?: number
}): void {
  if (input.expectedPurpose && input.context.purpose !== input.expectedPurpose) {
    throw new RpcError("invalid_context", "signed context purpose does not match operation")
  }
  const now = input.now ?? Date.now()
  const expires = Date.parse(input.context.expiresAt)
  if (!Number.isFinite(expires) || expires <= now) {
    throw new RpcError("context_expired", "signed context is expired", true)
  }
  const verified = verifyDaemonBindingSignature({
    rootMetadata: input.rootMetadata,
    keyId: input.context.signature.keyId,
    signature: input.context.signature.value,
    message: signedOperationContextMessage(input.context),
  })
  if (!verified) throw new RpcError("invalid_context_signature", "signed context signature is invalid")
  if (input.context.purpose === "agent-deliver") {
    const release = agentDeliverRelease(input.context.release, "invalid_context")
    if (release.approvalExpiresAtUnix * 1_000 <= now) {
      throw new RpcError("context_expired", "signed release approval is expired", true)
    }
  }
}

function pruneExpiredConsumedRequestIds(now: number): void {
  for (const [requestId, expiresAt] of consumedRequestIds) {
    if (expiresAt <= now) consumedRequestIds.delete(requestId)
  }
}

function replayStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function shouldRequireSharedReplayState(): boolean {
  return typeof window !== "undefined"
}

function replayStateUnavailable(): RpcError {
  return new RpcError("context_replay_state_unavailable", "signed context replay state is unavailable", true)
}

function sharedReplayStorage(required: boolean): Storage | null {
  const storage = replayStorage()
  if (!storage && required && shouldRequireSharedReplayState()) throw replayStateUnavailable()
  return storage
}

function parseReplayEntries(value: unknown, now: number, strict = false): Map<string, number> {
  const parsed = new Map<string, number>()
  if (!isRecord(value) || value.version !== 2 || !Array.isArray(value.entries)) {
    if (strict) throw replayStateUnavailable()
    return parsed
  }
  for (const entry of value.entries) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string" || !entry[0]
      || typeof entry[1] !== "number" || !Number.isFinite(entry[1])) {
      if (strict) throw replayStateUnavailable()
      continue
    }
    const [requestId, expiresAt] = entry
    if (expiresAt > now) parsed.set(requestId, Math.max(parsed.get(requestId) ?? 0, expiresAt))
  }
  return parsed
}

type ClaimGuard = { assertOwned: () => void; previousSnapshot: string | null }

function persistConsumedRequestIds(now = Date.now(), required = false, guard?: ClaimGuard): void {
  pruneExpiredConsumedRequestIds(now)
  const storage = sharedReplayStorage(required)
  if (!storage) return
  const snapshot = JSON.stringify({ version: 2, entries: [...consumedRequestIds] })
  if (guard) {
    if (storage.getItem(REPLAY_STORAGE_KEY) !== guard.previousSnapshot) throw replayContention()
    guard.assertOwned()
  }
  try {
    storage.setItem(REPLAY_STORAGE_KEY, snapshot)
  } catch {
    if (required && shouldRequireSharedReplayState()) throw replayStateUnavailable()
    // Non-browser tests and legacy contexts retain in-memory protection.
  }
  if (guard) {
    // Confirm the entire batch (including earlier replay records) survived.
    if (storage.getItem(REPLAY_STORAGE_KEY) !== snapshot) throw replayContention()
    guard.assertOwned()
  }
}

function applyConsumedRequestIdEntries(entries: Iterable<[string, number]>, now: number): void {
  for (const [requestId, expiresAt] of entries) {
    if (expiresAt > now) consumedRequestIds.set(requestId, Math.max(consumedRequestIds.get(requestId) ?? 0, expiresAt))
  }
  pruneExpiredConsumedRequestIds(now)
}

// Only the claimant writes the replay snapshot. A delayed notification must
// never flush an older receiver's cache over a more recent commit.
function onReplayStorage(event: StorageEvent): void {
  if (event.key !== REPLAY_STORAGE_KEY || typeof event.newValue !== "string") return
  const now = Date.now()
  try {
    applyConsumedRequestIdEntries(parseReplayEntries(JSON.parse(event.newValue), now), now)
  } catch {
    // The required storage read at claim time still fails closed on invalid JSON.
  }
}

function ensureReplayChannel(): void {
  if (!replayStorageWindow && typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", onReplayStorage)
    replayStorageWindow = window
  }
  if (replayChannel || typeof BroadcastChannel === "undefined") return
  try {
    replayChannel = new BroadcastChannel(REPLAY_CHANNEL_NAME)
    replayChannel.addEventListener("message", (event) => {
      const record = isRecord(event.data) ? event.data : null
      if (!record || record.type !== "signed-context-consumed") return
      const now = Date.now()
      applyConsumedRequestIdEntries(parseReplayEntries({ version: 2, entries: record.entries }, now), now)
    })
  } catch {
    replayChannel = null
  }
}

function hydrateConsumedRequestIds(now = Date.now()): void {
  if (replayHydrated) return
  ensureReplayChannel()
  refreshConsumedRequestIdsFromStorage(now, shouldRequireSharedReplayState())
  replayHydrated = true
}

function refreshConsumedRequestIdsFromStorage(now = Date.now(), required = false, strict = false): string | null {
  ensureReplayChannel()
  const storage = sharedReplayStorage(required)
  if (!storage) return null
  try {
    const snapshot = storage.getItem(REPLAY_STORAGE_KEY)
    if (snapshot !== null) applyConsumedRequestIdEntries(parseReplayEntries(JSON.parse(snapshot), now, strict), now)
    else pruneExpiredConsumedRequestIds(now)
    return snapshot
  } catch {
    if (required && shouldRequireSharedReplayState()) throw replayStateUnavailable()
    persistConsumedRequestIds(now)
    return null
  }
}

function broadcastConsumedRequestIds(entries: Array<[string, number]>): void {
  ensureReplayChannel()
  try {
    replayChannel?.postMessage({ type: "signed-context-consumed", entries })
  } catch {
    // Best-effort cross-frame propagation; localStorage covers reloads.
  }
}

type LockManagerLike = {
  request<T>(name: string, options: { mode: "exclusive" }, callback: () => T | Promise<T>): Promise<T>
}

function lockManager(): LockManagerLike | null {
  const maybeNavigator = globalThis.navigator as (Navigator & { locks?: unknown }) | undefined
  const locks = maybeNavigator?.locks
  if (!locks || typeof locks !== "object") return null
  const request = (locks as { request?: unknown }).request
  if (typeof request !== "function") return null
  return locks as LockManagerLike
}

function replayContention(): RpcError {
  return new RpcError("context_replay_contention", "signed context replay claim could not be serialized", true)
}

function readLease(storage: Storage): { token: string; expiresAt: number } | null {
  const raw = storage.getItem(REPLAY_CLAIM_Y_KEY)
  if (raw === null) return null
  const lease: unknown = JSON.parse(raw)
  if (!isRecord(lease) || typeof lease.token !== "string" || !lease.token
    || typeof lease.expiresAt !== "number" || !Number.isSafeInteger(lease.expiresAt)
    || lease.expiresAt > Date.now() + CLAIM_LEASE_TTL_MS + CLAIM_CLOCK_SKEW_MS) throw replayStateUnavailable()
  return { token: lease.token, expiresAt: lease.expiresAt }
}

function claimToken(): string {
  if (crypto.randomUUID) return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Without Web Locks, X detects a competing entrant and Y is the expiring
// lease. Notifications can veto a claim, never establish ownership. This
// depends on shared storage becoming visible during settle; it is not CAS.
async function tryReplayClaim(storage: Storage, commit: (assertOwned: () => void) => void): Promise<boolean> {
  const token = claimToken()
  const busy = () => {
    const lease = readLease(storage)
    return lease && lease.token !== token && lease.expiresAt > Date.now()
  }
  if (busy()) return false

  let sawCompetition = false
  const onClaim = (event: MessageEvent) => {
    if (event.data?.type === "signed-context-claim" && event.data.token !== token) sawCompetition = true
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === REPLAY_CLAIM_X_KEY || event.key === REPLAY_CLAIM_Y_KEY || event.key === REPLAY_STORAGE_KEY) {
      sawCompetition = true
    }
  }
  const channel = replayChannel
  try {
    window.addEventListener("storage", onStorage)
    channel?.addEventListener("message", onClaim)
    storage.setItem(REPLAY_CLAIM_X_KEY, token)
    if (busy()) return false
    const started = Date.now()
    const monotonic = globalThis.performance?.now()
    storage.setItem(REPLAY_CLAIM_Y_KEY, JSON.stringify({ token, expiresAt: started + CLAIM_LEASE_TTL_MS }))
    try {
      channel?.postMessage({ type: "signed-context-claim", token })
    } catch {
      // Best effort; storage is required even when the channel works.
    }

    const ownsClaim = () => {
      const x = storage.getItem(REPLAY_CLAIM_X_KEY)
      const y = readLease(storage)
      const now = Date.now()
      return !sawCompetition && x === token && y?.token === token && y.expiresAt - now >= CLAIM_LEASE_MARGIN_MS
        && now >= started && now - started <= CLAIM_SETTLE_MAX_MS
        && (monotonic === undefined || performance.now() - monotonic <= CLAIM_SETTLE_MAX_MS)
    }
    await delay(CLAIM_SETTLE_MS)
    if (!ownsClaim()) return false
    // Do not yield between the final refresh, ownership checks and write.
    commit(() => { if (!ownsClaim()) throw replayContention() })
    return true
  } finally {
    window.removeEventListener("storage", onStorage)
    channel?.removeEventListener("message", onClaim)
    // Cleanup must not change the commit outcome or mask its error.
    try {
      if (readLease(storage)?.token === token) storage.removeItem(REPLAY_CLAIM_Y_KEY)
    } catch {
      // The lease expires independently of cleanup.
    }
    try {
      if (storage.getItem(REPLAY_CLAIM_X_KEY) === token) storage.removeItem(REPLAY_CLAIM_X_KEY)
    } catch {
      // The next entrant overwrites X.
    }
  }
}

async function claimWithoutWebLocks(contexts: SignedOperationContext[], now: number): Promise<void> {
  const storage = sharedReplayStorage(true)
  if (!storage) throw replayStateUnavailable()
  // Never use a stale timestamp after queueing, backoff or tab suspension.
  const claimTime = () => Math.max(now, Date.now())
  try {
    for (let attempt = 0; attempt < MAX_CLAIM_ATTEMPTS; attempt++) {
      if (attempt > 0) await delay(50 + crypto.getRandomValues(new Uint32Array(1))[0] % 71)
      refreshConsumable(contexts, claimTime())
      if (await tryReplayClaim(storage, (assertOwned) => commitReplay(contexts, claimTime(), assertOwned))) return
    }
    refreshConsumable(contexts, claimTime())
    throw replayContention()
  } catch (error) {
    if (error instanceof RpcError) throw error
    throw replayStateUnavailable()
  }
}

async function withReplayClaimLock(contexts: SignedOperationContext[], now: number): Promise<void> {
  const callback = () => commitReplay(contexts, now)
  const locks = lockManager()
  if (locks) return await locks.request(REPLAY_LOCK_NAME, { mode: "exclusive" }, callback)
  if (typeof window !== "undefined") {
    const claim = inProcessClaimTail.then(() => claimWithoutWebLocks(contexts, now))
    inProcessClaimTail = claim.catch(() => {})
    return await claim
  }
  return await callback()
}

function consumableRequestIds(contexts: Iterable<SignedOperationContext>, now: number): Map<string, number> {
  hydrateConsumedRequestIds(now)
  const unique = new Map<string, number>()
  for (const context of contexts) {
    const expiresAt = Date.parse(context.expiresAt)
    if (!Number.isFinite(expiresAt) || expiresAt <= now) {
      throw new RpcError("context_expired", "signed context is expired", true)
    }
    unique.set(context.requestId, Math.max(unique.get(context.requestId) ?? 0, expiresAt))
  }
  pruneExpiredConsumedRequestIds(now)
  for (const requestId of unique.keys()) {
    if (consumedRequestIds.has(requestId)) {
      throw new RpcError("context_replayed", "signed context requestId was already used", true)
    }
  }
  if (consumedRequestIds.size + unique.size > MAX_CONSUMED_REQUEST_IDS) {
    throw new RpcError("context_replay_cache_full", "signed context replay cache is full", true)
  }
  return unique
}

export function assertSignedOperationContextsConsumable(contexts: Iterable<SignedOperationContext>, now = Date.now()): void {
  void consumableRequestIds(contexts, now)
}

function refreshConsumable(contexts: SignedOperationContext[], now: number, strict = true) {
  const previousSnapshot = refreshConsumedRequestIdsFromStorage(now, shouldRequireSharedReplayState(), strict)
  return { previousSnapshot, unique: consumableRequestIds(contexts, now) }
}

function commitReplay(contexts: SignedOperationContext[], now: number, assertOwned?: () => void): void {
  const { unique, previousSnapshot } = refreshConsumable(contexts, now, !!assertOwned)
  // consumableRequestIds rejected every id already in the cache.
  for (const [requestId, expiresAt] of unique) consumedRequestIds.set(requestId, expiresAt)
  try {
    persistConsumedRequestIds(now, shouldRequireSharedReplayState(), assertOwned ? { assertOwned, previousSnapshot } : undefined)
  } catch (error) {
    for (const requestId of unique.keys()) consumedRequestIds.delete(requestId)
    throw error
  }
  broadcastConsumedRequestIds([...unique])
}

export async function consumeSignedOperationContexts(contexts: Iterable<SignedOperationContext>, now = Date.now()): Promise<void> {
  await withReplayClaimLock([...contexts], now)
}

export async function verifyAndConsumeSignedOperationContext(input: {
  context: SignedOperationContext
  rootMetadata: VaultRootMetadata | null
  expectedPurpose?: SignedOperationPurpose
  now?: number
}): Promise<void> {
  verifySignedOperationContext(input)
  await consumeSignedOperationContexts([input.context], input.now)
}

export function resetSignedContextReplayCacheForTests(options: { clearPersistent?: boolean } = {}): void {
  consumedRequestIds.clear()
  replayHydrated = false
  replayChannel?.close()
  replayChannel = null
  replayStorageWindow?.removeEventListener("storage", onReplayStorage)
  replayStorageWindow = null
  inProcessClaimTail = Promise.resolve()
  if (options.clearPersistent !== false) {
    try {
      const storage = replayStorage()
      storage?.removeItem(REPLAY_STORAGE_KEY)
      storage?.removeItem(REPLAY_CLAIM_X_KEY)
      storage?.removeItem(REPLAY_CLAIM_Y_KEY)
    } catch {
      // test-only cleanup
    }
  }
}

export async function agentDeliverBlindBoxContextFromSignedContext(
  context: SignedOperationContext,
  secretName: string,
): Promise<ProtectedDekDeliveryBlindBoxContext> {
  if (context.purpose !== "agent-deliver") throw new RpcError("invalid_context", "context is not an agent delivery")
  if (!context.grantId) throw new RpcError("invalid_context", "agent delivery context is missing grantId")
  const release = agentDeliverRelease(context.release, "invalid_context")
  if (release.name !== secretName) throw new RpcError("invalid_context", "signed release name does not match release item")
  if (context.display.grantTtlSeconds === undefined || context.display.grantTtlSeconds !== release.ttlSecs) {
    throw new RpcError("invalid_context", "signed release TTL does not match display TTL")
  }
  return {
    purpose: "agent-deliver",
    name: release.name,
    grantId: context.grantId,
    ttlSecs: release.ttlSecs,
    approvalNonce: new Uint8Array(release.approvalNonce),
    approvalExpiresAtUnix: release.approvalExpiresAtUnix,
    operationHash: release.operationHash,
  }
}

export function agentPublicKeyFromSignedContext(context: SignedOperationContext): AvaultPublicKey {
  if (!context.agent) throw new RpcError("invalid_context", "agent delivery context is missing agent key")
  if (context.agent.publicKey.fingerprint && context.agent.publicKey.fingerprint !== context.agent.fingerprint) {
    throw new RpcError("invalid_context", "agent public key fingerprint mismatch")
  }
  return { ...context.agent.publicKey, fingerprint: context.agent.fingerprint }
}

export async function signedContextBatchChallenge(contexts: SignedOperationContext[]): Promise<Uint8Array> {
  const messages = contexts.map((context) => signedOperationContextMessage(context))
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(stableJson(messages))))
}

export function displayFingerprint(context: SignedOperationContext): string {
  return stableJson(context.display)
}
