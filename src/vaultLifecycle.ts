import { baseVmkWrapMeta, parseWrapMeta } from "./vaultCrypto"
import { currentVaultSessionPolicy, type VaultSessionPolicy } from "./policy"
import { RpcError } from "./rpc"

export type VaultState = "needs-setup" | "locked" | "unlocked"
export type VaultStateReason = "unlock" | "renew" | "manual-lock" | "auto-lock" | "unload"

export type VaultStatusResult = {
  state: VaultState
  expiresAt?: number
  freshSetup?: boolean
}

export type UnlockedVmkSession = {
  epoch: number
  signal: AbortSignal
  assertCurrent: () => void
}

const LOCK_CHANNEL_PREFIX = "avibe-vault-lock:v1:"

const sessionVault: {
  vmk: Uint8Array | null
  wrapMeta: string | null
  freshSetup: boolean
  scopeId: string | null
} = {
  vmk: null,
  wrapMeta: null,
  freshSetup: false,
  scopeId: null,
}

type VaultAutoLockOwner = { epoch: number; expiresAt: number; pendingCommits: number }
let vaultLockExpiresAt: number | null = null
let vaultAutoLockOwner: VaultAutoLockOwner | null = null
let vaultAutoLockTimer: ReturnType<typeof setTimeout> | null = null
let vaultLockChannel: BroadcastChannel | null = null
let vaultLockChannelName: string | null = null
let vaultEpoch = 0
const activeVmkCopies = new Set<AbortController>()
const activeScopeLockSubscriptions = new Set<{ scopeId: string }>()
let vaultOperationGeneration = 0
let vaultStateEventSink: ((event: { state: VaultState; expiresAt?: number; reason: VaultStateReason }) => void) | null = null

export type VaultLifecycleResetEvent =
  | { kind: "lock" | "unload" }
  | { kind: "commit" | "root-switch"; wrapMeta: string }

const vaultLifecycleResetListeners = new Set<(event: VaultLifecycleResetEvent) => void>()

export function onVaultLifecycleReset(listener: (event: VaultLifecycleResetEvent) => void): () => void {
  vaultLifecycleResetListeners.add(listener)
  return () => {
    vaultLifecycleResetListeners.delete(listener)
  }
}

function notifyVaultLifecycleReset(event: VaultLifecycleResetEvent): void {
  for (const listener of vaultLifecycleResetListeners) {
    try {
      listener(event)
    } catch {
      // Listener errors must never block lock/commit cleanup.
    }
  }
}

export function setVaultStateEventSink(
  sink: ((event: { state: VaultState; expiresAt?: number; reason: VaultStateReason }) => void) | null,
): void {
  vaultStateEventSink = sink
}

function rawVaultState(): VaultState {
  if (sessionVault.vmk) return "unlocked"
  return sessionVault.wrapMeta ? "locked" : "needs-setup"
}

function emitVaultState(reason: VaultStateReason): void {
  vaultStateEventSink?.({
    state: rawVaultState(),
    ...(vaultLockExpiresAt !== null && rawVaultState() === "unlocked" ? { expiresAt: vaultLockExpiresAt } : {}),
    reason,
  })
}

function clearAutoLockTimer(): void {
  if (vaultAutoLockTimer !== null) {
    clearTimeout(vaultAutoLockTimer)
    vaultAutoLockTimer = null
  }
}

function closeLockChannel(): void {
  vaultLockChannel?.close()
  vaultLockChannel = null
  vaultLockChannelName = null
}

/**
 * Listen for cross-tab `lock` broadcasts for `scopeId` while non-VMK custody
 * (such as Passkey Change Step 1) is held after this frame locked its own VMK.
 * Reference-counted: closes the channel when no VMK, operation snapshot, or
 * other scope subscription remains active.
 */
export function watchScopeLockBroadcast(scopeId: string): () => void {
  const token = { scopeId }
  activeScopeLockSubscriptions.add(token)
  configureLockChannel(scopeId)
  let released = false
  return () => {
    if (released) return
    released = true
    activeScopeLockSubscriptions.delete(token)
    if (!sessionVault.vmk && activeOperationRoots.size === 0 && activeScopeLockSubscriptions.size === 0) {
      closeLockChannel()
    }
  }
}

function normalizeScopeToken(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

function fnv1a(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, "0")
}

export function scopeIdFromWrapMeta(wrapMeta: string): string {
  const meta = parseWrapMeta(wrapMeta)
  if (typeof meta.vault_user_handle === "string" && meta.vault_user_handle.length > 0) {
    return normalizeScopeToken(meta.vault_user_handle)
  }
  return `wrap-${fnv1a(wrapMeta)}`
}

export function scopeIdFromVaultUserHandle(vaultUserHandle: string): string {
  return normalizeScopeToken(vaultUserHandle)
}

function configureLockChannel(scopeId: string | null): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined" || !scopeId) {
    closeLockChannel()
    return
  }

  const channelName = `${LOCK_CHANNEL_PREFIX}${scopeId}`
  if (vaultLockChannelName === channelName) return
  closeLockChannel()
  vaultLockChannelName = channelName
  vaultLockChannel = new BroadcastChannel(channelName)
  vaultLockChannel.onmessage = (event: MessageEvent) => {
    const data = event.data as { type?: unknown; scopeId?: unknown } | undefined
    if (data?.type === "lock" && data.scopeId === scopeId) {
      lockVault({ broadcast: false, reason: "manual-lock" })
    }
  }
}

function broadcastLock(): void {
  if (!sessionVault.scopeId) return
  configureLockChannel(sessionVault.scopeId)
  vaultLockChannel?.postMessage({ type: "lock", scopeId: sessionVault.scopeId })
}

function vaultEpochError(): Error {
  return new Error("vault-operation-aborted")
}

function advanceVaultEpoch(options: { preserveAutoLockOperations?: boolean } = {}): void {
  // Automatic expiry may cross the epoch boundary without invalidating the
  // explicitly opted-in HD human ceremony. Every explicit lock, reset, commit,
  // or root change uses the default path and aborts it.
  vaultEpoch += 1
  for (const controller of activeVmkCopies) {
    controller.abort(vaultEpochError())
  }
  activeVmkCopies.clear()
  for (const [controller, operation] of activeOperationRoots) {
    if (options.preserveAutoLockOperations && operation.surviveAutoLock) continue
    controller.abort(vaultEpochError())
    activeOperationRoots.delete(controller)
  }
}

type RootIdentity = Record<string, unknown>
function reusableRootIdentity(wrapMeta: string): RootIdentity {
  const root = { ...parseWrapMeta(wrapMeta) }
  for (const key of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete root[key]
  return root
}

/** Compare the effective JSON projection without recursively serializing legacy
 * extensions or imposing the NEW HD codec's size/depth rules on old roots. */
function sameRoot(left: RootIdentity, right: RootIdentity): boolean {
  const pending: Array<[unknown, unknown]> = [[left, right]]
  while (pending.length) {
    const [a, b] = pending.pop()!
    if (a === b) continue
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false
    const keys = Object.keys(a)
    if (keys.length !== Object.keys(b).length) return false
    for (const key of keys) {
      if (!Object.hasOwn(b, key)) return false
      pending.push([(a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]])
    }
  }
  return true
}

export function sameVaultRoot(leftWrapMeta: string, rightWrapMeta: string): boolean {
  return sameRoot(reusableRootIdentity(leftWrapMeta), reusableRootIdentity(rightWrapMeta))
}

export function isVaultUnlockedForRoot(wrapMeta: string): boolean {
  enforceAutoLock()
  if (!sessionVault.vmk || !sessionVault.wrapMeta) return false
  return sameVaultRoot(sessionVault.wrapMeta, wrapMeta)
}

type ActiveOperationRoot = { root: RootIdentity; surviveAutoLock: boolean }
const activeOperationRoots = new Map<AbortController, ActiveOperationRoot>()

/**
 * Any observed root unlike an in-flight operation's snapshot cancels that
 * operation. Existing unlocked-VMK and legacy root-update behavior is unchanged.
 */
function abortOperationsForRoot(wrapMeta: string): void {
  if (activeOperationRoots.size === 0) return
  const observed = reusableRootIdentity(wrapMeta)
  for (const [controller, operation] of activeOperationRoots) {
    if (!sameRoot(operation.root, observed)) controller.abort(vaultEpochError())
  }
}

export type VaultOperationSnapshot = {
  freshSetup: boolean
  signal: AbortSignal
  assertCurrent: () => void
  lockIfCurrent: (options?: { broadcast?: boolean; reason?: Exclude<VaultStateReason, "unlock" | "renew"> }) => boolean
  release: (options?: { completed?: boolean }) => void
}

export type VaultOperationSnapshotOptions = {
  /** Only the human HD create/import ceremony may survive an automatic lock. */
  surviveAutoLock?: boolean
}

/** Cancellable non-VMK operation snapshot, including an initially LOCKED vault. */
export function beginVaultOperationSnapshot(wrapMeta: string, options: VaultOperationSnapshotOptions = {}): VaultOperationSnapshot {
  // A first observation may initialize a locked session, but an incoming
  // operation must not replace an already remembered root before comparing it.
  enforceAutoLock()
  const root = reusableRootIdentity(wrapMeta)
  if (sessionVault.wrapMeta && !sameRoot(reusableRootIdentity(sessionVault.wrapMeta), root)) throw vaultEpochError()
  vaultStatus(wrapMeta)
  if (!sessionVault.wrapMeta || !sameRoot(reusableRootIdentity(sessionVault.wrapMeta), root)) throw vaultEpochError()
  for (const pending of activeOperationRoots.keys()) pending.abort(vaultEpochError())
  activeOperationRoots.clear()
  const generation = ++vaultOperationGeneration
  const epoch = vaultEpoch
  const surviveAutoLock = options.surviveAutoLock === true
  const freshSetup = surviveAutoLock ? currentFreshSetupMarker() : currentFreshSetup()
  // Cleanup ownership is root-scoped and independent from the public freshSetup
  // result bit. Every bound same-root successor may dispose an abandoned
  // provisional root, while only HD snapshots may survive automatic lock.
  const ownsProvisionalRootCleanup = currentFreshSetupMarker()
  const controller = new AbortController()
  activeOperationRoots.set(controller, { root, surviveAutoLock })
  // The ordinary unlocked session already owns this receiver. Initially locked
  // custody must listen too, so a same-vault lock from another frame cancels it.
  configureLockChannel(sessionVault.scopeId)
  return {
    freshSetup,
    signal: controller.signal,
    assertCurrent: () => {
      enforceAutoLock()
      // A surviving operation still binds to the remembered root and its
      // controller/generation. Only the automatic expiry epoch and the
      // session VMK/fresh-setup state may change underneath it.
      if (controller.signal.aborted || generation !== vaultOperationGeneration
        || (!surviveAutoLock && epoch !== vaultEpoch)
        || (!surviveAutoLock && freshSetup !== currentFreshSetup())
        || !sessionVault.wrapMeta || !sameRoot(reusableRootIdentity(sessionVault.wrapMeta), root)) throw vaultEpochError()
    },
    lockIfCurrent: (lockOptions = {}) => {
      if (controller.signal.aborted || generation !== vaultOperationGeneration) return false
      return lockOwnedVault(epoch, root, lockOptions)
    },
    release: (releaseOptions = {}) => {
      const shouldClearUncommittedFreshRoot = !releaseOptions.completed
        && !controller.signal.aborted
        && generation === vaultOperationGeneration
        && ownsProvisionalRootCleanup
        && !sessionVault.vmk
        && sessionVault.freshSetup
        && sessionVault.wrapMeta !== null
        && sameRoot(reusableRootIdentity(sessionVault.wrapMeta), root)
      activeOperationRoots.delete(controller)
      controller.abort(vaultEpochError())
      if (shouldClearUncommittedFreshRoot) {
        clearFreshSetupRoot()
      }
      if (!sessionVault.vmk && activeOperationRoots.size === 0 && activeScopeLockSubscriptions.size === 0) closeLockChannel()
    },
  }
}

function lockOwnedVault(epoch: number, root: RootIdentity, options: { broadcast?: boolean; reason?: Exclude<VaultStateReason, "unlock" | "renew"> } = {}): boolean {
  if (epoch !== vaultEpoch || !sessionVault.vmk || !sessionVault.wrapMeta || !sameRoot(reusableRootIdentity(sessionVault.wrapMeta), root)) return false
  lockVault(options)
  return true
}

function clearFreshSetupRoot(): void {
  sessionVault.wrapMeta = null
  sessionVault.freshSetup = false
  sessionVault.scopeId = null
}

function clearVmk(options: { preserveFreshSetupRoot?: boolean; preserveLockChannel?: boolean } = {}): void {
  sessionVault.vmk?.fill(0)
  sessionVault.vmk = null
  vaultLockExpiresAt = null
  vaultAutoLockOwner = null
  clearAutoLockTimer()
  if (!options.preserveLockChannel && activeScopeLockSubscriptions.size === 0) closeLockChannel()
  if (sessionVault.freshSetup && !options.preserveFreshSetupRoot) {
    clearFreshSetupRoot()
  }
}

function autoLockExpired(): boolean {
  return vaultLockExpiresAt !== null && Date.now() >= vaultLockExpiresAt
}

export function enforceAutoLock(): boolean {
  if (sessionVault.vmk && autoLockExpired()) {
    lockVault({ broadcast: false, reason: "auto-lock" })
    return false
  }
  return sessionVault.vmk !== null
}

function scheduleVaultAutoLock(owner: VaultAutoLockOwner): void {
  const timer = setTimeout(() => {
    // A queued/stale callback must never lock a replacement session or renewed
    // deadline, even when its old callback has already left the timer queue.
    if (vaultAutoLockTimer !== timer || vaultAutoLockOwner !== owner || owner.epoch !== vaultEpoch || !sessionVault.vmk) return
    vaultAutoLockTimer = null
    lockVault({ broadcast: false, reason: "auto-lock" })
  }, Math.max(0, owner.expiresAt - Date.now()))
  vaultAutoLockTimer = timer
}

function armVaultAutoLock(reason: "unlock" | "renew", policy: VaultSessionPolicy = currentVaultSessionPolicy()): number {
  if (!sessionVault.vmk) {
    throw new Error("vault VMK is not loaded")
  }
  const ttlMs = policy.windowSeconds * 1000
  vaultLockExpiresAt = Date.now() + ttlMs
  vaultAutoLockOwner = { epoch: vaultEpoch, expiresAt: vaultLockExpiresAt, pendingCommits: 0 }
  clearAutoLockTimer()
  scheduleVaultAutoLock(vaultAutoLockOwner)
  emitVaultState(reason)
  return vaultLockExpiresAt
}

function deferAutoLockDuringSuccessCommit(): () => void {
  const owner = vaultAutoLockOwner
  if (!sessionVault.vmk || !owner) return () => {}
  owner.pendingCommits += 1
  clearAutoLockTimer()
  let restored = false
  return () => {
    if (restored) return
    restored = true
    owner.pendingCommits -= 1
    // Timer ownership is session/deadline-specific, not an operation lease:
    // supersession must not abandon the same session's unchanged deadline, but
    // a replacement/renewal owns a new timer. Only the last same-owner hook
    // restores it, avoiding early or orphan timers when hooks overlap.
    if (vaultAutoLockOwner !== owner || owner.epoch !== vaultEpoch || !sessionVault.vmk
      || owner.pendingCommits !== 0 || vaultAutoLockTimer !== null) return
    if (owner.expiresAt <= Date.now()) {
      lockVault({ broadcast: false, reason: "auto-lock" })
      return
    }
    scheduleVaultAutoLock(owner)
  }
}

function shouldPreserveUnlockOnError(error: unknown): boolean {
  if (error instanceof RpcError && error.retryable) return true
  const message = error instanceof Error ? error.message : String(error)
  return (
    message === "operation-cancelled" ||
    message === "operation-superseded" ||
    message === "passkey-cancelled" ||
    message === "vault-operation-aborted"
  )
}

export function assertUnlockedEpoch(session: UnlockedVmkSession): void {
  if (session.signal.aborted || session.epoch !== vaultEpoch || !sessionVault.vmk) {
    throw vaultEpochError()
  }
}

export async function withUnlockedVmk<T>(
  callback: (vmk: Uint8Array, wrapMeta: string, session: UnlockedVmkSession) => Promise<T> | T,
  options: { renewOnSuccess?: boolean; beforeSuccess?: () => Promise<void> | void; expectedWrapMeta?: string } = {},
): Promise<T> {
  if (!enforceAutoLock() || !sessionVault.vmk || !sessionVault.wrapMeta) {
    throw new Error("vault-locked")
  }
  const wrapMeta = sessionVault.wrapMeta
  const expectedRoot = options.expectedWrapMeta === undefined ? undefined : reusableRootIdentity(options.expectedWrapMeta)
  if (expectedRoot !== undefined && !sameRoot(reusableRootIdentity(wrapMeta), expectedRoot)) throw vaultEpochError()
  const vmk = new Uint8Array(sessionVault.vmk)
  const epoch = vaultEpoch
  const generation = vaultOperationGeneration
  const controller = new AbortController()
  activeVmkCopies.add(controller)
  if (expectedRoot !== undefined) activeOperationRoots.set(controller, { root: expectedRoot, surviveAutoLock: false })
  const session: UnlockedVmkSession = {
    epoch,
    signal: controller.signal,
    assertCurrent: () => assertUnlockedEpoch(session),
  }
  let restoreAutoLock: (() => void) | null = null
  try {
    session.assertCurrent()
    const result = await callback(vmk, wrapMeta, session)
    session.assertCurrent()
    if (options.renewOnSuccess !== false) armVaultAutoLock("renew")
    session.assertCurrent()
    if (options.beforeSuccess) {
      restoreAutoLock = deferAutoLockDuringSuccessCommit()
      await options.beforeSuccess()
      session.assertCurrent()
      restoreAutoLock()
      restoreAutoLock = null
    }
    return result
  } catch (error) {
    if (!shouldPreserveUnlockOnError(error)) {
      if (expectedRoot !== undefined) {
        if (!controller.signal.aborted && generation === vaultOperationGeneration) lockOwnedVault(epoch, expectedRoot, { broadcast: true, reason: "manual-lock" })
      } else lockVault({ broadcast: true, reason: "manual-lock" })
    }
    throw error
  } finally {
    restoreAutoLock?.()
    activeVmkCopies.delete(controller)
    activeOperationRoots.delete(controller)
    vmk.fill(0)
  }
}

export function currentFreshSetup(): boolean {
  return sessionVault.vmk !== null && sessionVault.freshSetup
}

function currentFreshSetupMarker(): boolean {
  return sessionVault.freshSetup && sessionVault.wrapMeta !== null
}

export function currentWrapMeta(): string | null {
  enforceAutoLock()
  return sessionVault.wrapMeta
}

export function commitUnlockedVmk(input: {
  vmk: Uint8Array
  wrapMeta: string
  freshSetup: boolean
  scopeId: string
  policy?: VaultSessionPolicy
  /** Local-only owner lease, captured synchronously with this commit, never an RPC field. */
  onCommitted?: (snapshot: VaultOperationSnapshot) => void
}): { state: "unlocked"; expiresAt: number } {
  advanceVaultEpoch()
  notifyVaultLifecycleReset({ kind: "commit", wrapMeta: input.wrapMeta })
  sessionVault.vmk?.fill(0)
  sessionVault.vmk = input.vmk
  sessionVault.wrapMeta = input.wrapMeta
  sessionVault.freshSetup = input.freshSetup
  sessionVault.scopeId = input.scopeId
  configureLockChannel(input.scopeId)
  const result = { state: "unlocked" as const, expiresAt: armVaultAutoLock("unlock", input.policy) }
  if (input.onCommitted) {
    const snapshot = beginVaultOperationSnapshot(input.wrapMeta)
    try { input.onCommitted(snapshot) } catch (error) {
      snapshot.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
      snapshot.release()
      throw error
    }
  }
  return result
}

function lockVaultInternal(
  options: { broadcast?: boolean; reason?: Exclude<VaultStateReason, "unlock" | "renew"> },
  resetEvent: VaultLifecycleResetEvent,
): { state: "locked" } {
  if (options.broadcast) {
    broadcastLock()
  }
  const preserveAutoLockOperations = options.reason === "auto-lock"
  // Preserve a fresh root only while an opted-in HD ceremony owns it. A plain
  // session auto-lock keeps the historical cleanup behavior.
  const preserveFreshSetupRoot = preserveAutoLockOperations
    && sessionVault.freshSetup
    && [...activeOperationRoots.values()].some((operation) => operation.surviveAutoLock)
  advanceVaultEpoch({ preserveAutoLockOperations })
  notifyVaultLifecycleReset(resetEvent)
  clearVmk({
    preserveFreshSetupRoot,
    preserveLockChannel: preserveAutoLockOperations && activeOperationRoots.size > 0,
  })
  emitVaultState(options.reason ?? "manual-lock")
  return { state: "locked" }
}

export function lockVault(options: { broadcast?: boolean; reason?: Exclude<VaultStateReason, "unlock" | "renew"> } = {}): { state: "locked" } {
  return lockVaultInternal(options, { kind: options.reason === "unload" ? "unload" : "lock" })
}

export function vaultStatus(wrapMeta?: string): VaultStatusResult {
  enforceAutoLock()
  const observed = wrapMeta ? baseVmkWrapMeta(wrapMeta) : undefined
  if (observed) abortOperationsForRoot(observed)
  if (sessionVault.vmk) {
    return {
      state: "unlocked",
      expiresAt: vaultLockExpiresAt ?? undefined,
      ...(sessionVault.freshSetup ? { freshSetup: true } : {}),
    }
  }
  if (observed) {
    const sameRememberedRoot = sessionVault.wrapMeta !== null
      && sameRoot(reusableRootIdentity(sessionVault.wrapMeta), reusableRootIdentity(observed))
    if (sessionVault.freshSetup && !sameRememberedRoot) sessionVault.freshSetup = false
    sessionVault.wrapMeta = observed
    sessionVault.scopeId = scopeIdFromWrapMeta(observed)
  }
  return sessionVault.wrapMeta ? { state: "locked" } : { state: "needs-setup" }
}

export function rememberWrapMeta(wrapMeta: string): { wrapMeta: string; scopeId: string } {
  const base = baseVmkWrapMeta(wrapMeta)
  const scopeId = scopeIdFromWrapMeta(base)
  const sameRememberedRoot = sessionVault.wrapMeta !== null
    && sameRoot(reusableRootIdentity(sessionVault.wrapMeta), reusableRootIdentity(base))
  abortOperationsForRoot(base)
  // freshSetup belongs to the remembered root, not to the tab. A different
  // root must not inherit a provisional setup marker from an abandoned one.
  if (sessionVault.freshSetup && !sameRememberedRoot) sessionVault.freshSetup = false
  // A held VMK always belongs to the remembered root: never relabel another
  // root's VMK, or a later seal would encrypt under the wrong key. Lock this
  // frame only (other frames may legitimately hold the new root).
  if (sessionVault.vmk && !sameRememberedRoot) {
    lockVaultInternal({ broadcast: false, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: base })
  }
  sessionVault.wrapMeta = base
  sessionVault.scopeId = scopeId
  return { wrapMeta: base, scopeId }
}

export function clearVaultOnUnload(): void {
  lockVault({ broadcast: false, reason: "unload" })
  closeLockChannel()
}

export function resetVaultSessionForTests(): void {
  activeScopeLockSubscriptions.clear()
  clearVaultOnUnload()
  sessionVault.wrapMeta = null
  sessionVault.freshSetup = false
  sessionVault.scopeId = null
}
