import {
  base64ToBytes,
  passkeyPrfSaltEntries,
  unwrapVmkWithCopy,
} from "./vaultCrypto"
import { commitUnlockedVmk, rememberWrapMeta, type VaultOperationSnapshot } from "./vaultLifecycle"
import { assertPasskeyPrf } from "./webauthn"
import { type VaultSessionPolicy } from "./policy"
import {
  classifyUnlockErrorForDiagnostic,
  evaluatePostUnlockDrift,
  type DriftSuppressionHint,
  type PasskeyDiagnosticEvent,
  type StorageLike,
} from "./unlockDiagnostics"

export type ApprovalUnlockResult = {
  state: "unlocked"
  rpId: string
  expiresAt: number
  matchedCopyId: string
  copyCount: number
  copySwitched: boolean
  clearDriftSuppressionHint: boolean
}

export type ApprovalUnlockAssertion = {
  prfOutput: Uint8Array
  prfSalt: Uint8Array
  credentialId?: string
  credentialIdBytes?: Uint8Array
  uv?: boolean
}

function abortReason(signal: AbortSignal): Error {
  const reason = (signal as AbortSignal & { reason?: unknown }).reason
  return reason instanceof Error ? reason : new Error("operation-superseded")
}

function rejectOnAbort(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    const abort = (): void => reject(abortReason(signal))
    if (signal.aborted) {
      abort()
      return
    }
    signal.addEventListener("abort", abort, { once: true })
  })
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw abortReason(signal)
}

export async function unlockVmkFromPasskeyPrf(input: {
  wrapMeta: string
  currentRpId: string
  abortSignal?: AbortSignal
  policy?: VaultSessionPolicy
  onCommitted?: (snapshot: VaultOperationSnapshot) => void
  stagedVerification?: boolean
  vaultHost?: string | null
  driftSuppressionHint?: DriftSuppressionHint
  storage?: StorageLike | null
  onDiagnostic?: (event: PasskeyDiagnosticEvent) => void
  now?: number
}): Promise<ApprovalUnlockResult> {
  const remembered = rememberWrapMeta(input.wrapMeta)
  const entries = passkeyPrfSaltEntries(remembered.wrapMeta)
  let prfOutput: Uint8Array | undefined
  let vmk: Uint8Array | undefined
  try {
    const assertion = await Promise.race([
      assertPasskeyPrf(entries, input.currentRpId, input.abortSignal).then(
        (result) => {
          if (input.abortSignal?.aborted) {
            result.prfOutput.fill(0)
            throw abortReason(input.abortSignal)
          }
          return result
        },
        (error) => {
          if (input.abortSignal?.aborted) throw abortReason(input.abortSignal)
          throw error
        },
      ),
      ...(input.abortSignal ? [rejectOnAbort(input.abortSignal)] : []),
    ])
    prfOutput = assertion.prfOutput
    return await unlockVmkFromPasskeyPrfAssertion({
      wrapMeta: remembered.wrapMeta,
      currentRpId: input.currentRpId,
      assertion: {
        prfOutput: assertion.prfOutput,
        prfSalt: assertion.prfSalt,
        credentialId: assertion.credentialId,
        credentialIdBytes: base64ToBytes(assertion.credentialId),
        ...(assertion.uv !== undefined ? { uv: assertion.uv } : {}),
      },
      ...(input.abortSignal ? { abortSignal: input.abortSignal } : {}),
      ...(input.policy ? { policy: input.policy } : {}),
      ...(input.onCommitted ? { onCommitted: input.onCommitted } : {}),
      ...(input.stagedVerification ? { stagedVerification: true } : {}),
      ...(input.vaultHost !== undefined ? { vaultHost: input.vaultHost } : {}),
      ...(input.driftSuppressionHint ? { driftSuppressionHint: input.driftSuppressionHint } : {}),
      ...(input.storage !== undefined ? { storage: input.storage } : {}),
      ...(input.onDiagnostic ? { onDiagnostic: input.onDiagnostic } : {}),
      ...(input.now !== undefined ? { now: input.now } : {}),
    })
  } catch (error) {
    // Only emit diagnostics here if the error occurred BEFORE entering unlockVmkFromPasskeyPrfAssertion
    // (i.e. WebAuthn get() failed with cancelled/timeout/transport/prf_unavailable/uv_missing).
    if (!prfOutput) {
      const diagnostic = classifyUnlockErrorForDiagnostic(error, remembered.wrapMeta)
      if (diagnostic) input.onDiagnostic?.(diagnostic)
    }
    throw error
  } finally {
    prfOutput?.fill(0)
    vmk?.fill(0)
  }
}

export async function unlockVmkFromPasskeyPrfAssertion(input: {
  wrapMeta: string
  currentRpId: string
  assertion: ApprovalUnlockAssertion
  abortSignal?: AbortSignal
  policy?: VaultSessionPolicy
  onCommitted?: (snapshot: VaultOperationSnapshot) => void
  stagedVerification?: boolean
  vaultHost?: string | null
  driftSuppressionHint?: DriftSuppressionHint
  storage?: StorageLike | null
  onDiagnostic?: (event: PasskeyDiagnosticEvent) => void
  now?: number
}): Promise<ApprovalUnlockResult> {
  const remembered = rememberWrapMeta(input.wrapMeta)
  let vmk: Uint8Array | undefined
  try {
    throwIfAborted(input.abortSignal)
    const unwrapped = await unwrapVmkWithCopy(
      remembered.wrapMeta,
      {
        kind: "passkey",
        prfOutput: input.assertion.prfOutput,
        prfSalt: input.assertion.prfSalt,
        ...(input.assertion.credentialId !== undefined ? { credentialId: input.assertion.credentialId } : {}),
        ...(input.assertion.credentialIdBytes !== undefined ? { credentialIdBytes: input.assertion.credentialIdBytes } : {}),
        ...(input.assertion.uv !== undefined ? { uv: input.assertion.uv } : {}),
      },
      { stagedVerification: input.stagedVerification },
    )
    vmk = unwrapped.vmk
    throwIfAborted(input.abortSignal)
    const unlocked = commitUnlockedVmk({
      vmk,
      wrapMeta: remembered.wrapMeta,
      freshSetup: false,
      scopeId: remembered.scopeId,
      ...(input.policy ? { policy: input.policy } : {}),
      ...(input.onCommitted ? { onCommitted: input.onCommitted } : {}),
    })
    vmk = undefined
    const drift = evaluatePostUnlockDrift({
      wrapMeta: remembered.wrapMeta,
      matchedCopyId: unwrapped.matchedCopyId,
      copyCount: unwrapped.copyCount,
      vaultHost: input.vaultHost,
      driftSuppressionHint: input.driftSuppressionHint,
      storage: input.storage,
      now: input.now,
    })
    if (drift.diagnostic) input.onDiagnostic?.(drift.diagnostic)
    return {
      state: unlocked.state,
      rpId: input.currentRpId,
      expiresAt: unlocked.expiresAt,
      matchedCopyId: unwrapped.matchedCopyId,
      copyCount: unwrapped.copyCount,
      copySwitched: drift.copySwitched,
      clearDriftSuppressionHint: drift.clearDriftSuppressionHint,
    }
  } catch (error) {
    const diagnostic = classifyUnlockErrorForDiagnostic(error, remembered.wrapMeta)
    if (diagnostic) input.onDiagnostic?.(diagnostic)
    throw error
  } finally {
    input.assertion.prfOutput.fill(0)
    input.assertion.credentialIdBytes?.fill(0)
    vmk?.fill(0)
  }
}
