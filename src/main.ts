import { equalBytes } from "@noble/curves/utils.js"
import "./style.css"
import { ceremonyParameters, ceremonyUrl, requireReleaseReady, sameBuild } from "./releaseNavigation"
import {
  RpcServer, RpcError, BUILD, CHANNEL, VERSION, sanitizeAuthFlags, sanitizeDiagnostics,
  type Appearance, type PasskeyAuthFlags, type PasskeyErrorDiagnostics, type RpcRequestContext,
} from "./rpc"
import {
  base64ToBytes,
  buildWrapMeta,
  bytesToBase64,
  indexedPasskeyPrfSaltEntries,
  newPasskeyPrfSalt,
  newVmk,
  openProtected,
  openRootMetadata,
  parseWrapMeta,
  passkeyPrfSaltEntries,
  protectedRecordContextFromMetadata,
  protectRootMetadata,
  unpackProtectedRecord,
  unwrapVmkWithMatch,
  withRootMetadata,
  withWrapMetaMetadata,
  type ProtectedRecordEnvelope,
  type VaultRootMetadata,
} from "./vaultCrypto"
import {
  clearVaultOnUnload,
  beginVaultOperationSnapshot,
  commitUnlockedVmk,
  currentFreshSetup,
  isVaultUnlockedForRoot,
  lockVault,
  onVaultLifecycleReset,
  rememberWrapMeta,
  scopeIdFromVaultUserHandle,
  scopeIdFromWrapMeta,
  setVaultStateEventSink,
  vaultStatus,
  watchScopeLockBroadcast,
  withUnlockedVmk,
  type UnlockedVmkSession,
  type VaultOperationSnapshot,
  type VaultState,
} from "./vaultLifecycle"
import {
  PasskeyPrfUnavailableError,
  assertPasskeyPrf,
  assertPasskeyPrfWithAssertion,
  serializedAssertionFactor,
  confirmWithPasskeyUv,
  createPasskeyCredential,
  createPasskeyCredentialWithPrf,
  extractCreatedCredentialIdFromError,
  isCrossOriginAncestorWebAuthnError,
  isPasskeyInvalidStateError,
  isWebAuthnCancellationError,
  parseStandardUvPrfProbe,
  parseStandardUvPrfProbeResult,
  passkeyCreationOptions,
  produceAssertionCredential,
  rpId,
  type AuthzRegistration,
  type SerializedCredential,
  type StandardUvPrfProbe,
  type StandardUvPrfProbeResult,
} from "./webauthn"
import {
  button as operationButton,
  confirmOperationInActiveSlot,
  appendDynamic,
  hideCard,
  i18nText,
  onExclusiveOperationStart,
  rawText,
  runExclusiveOperation,
  setUiEventSink,
  setElementText,
  showCard,
  hasPendingUiShow,
  status as operationStatus,
  type ConfirmationDetails,
  type TextSpec,
} from "./operationUi"
import { getLocale, refreshI18nBindings, setLocale, t } from "./i18n"
import { unlockVmkFromPasskeyPrf, unlockVmkFromPasskeyPrfAssertion } from "./approvalUnlock"
import { parseSealRequest } from "./sealRequest"
import { isArbitraryOrMessageContext, isHighCautionTier } from "./arbitrarySigning"
import { prepareSignRequest, signPreparedRequest, verifyPreparedSignRequest, type VerifiedSignContent } from "./signRequest"
import { assertBitcoinPromptLimits } from "./bitcoinResourceLimits"
import { isBitcoinEcdsaContext } from "./bitcoinEcdsa"
import {
  authorizationCard, decodeAuthorizationPrompt, serializeAuthorizationPrompt,
  type AuthorizationPrompt, type SerializedAuthorizationPrompt,
} from "./authorizationPrompt"
import { currentVaultSessionPolicy, parseVaultSessionPolicy, setVaultSessionPolicy, type VaultSessionPolicy } from "./policy"
import { monitorConfirmSurface } from "./confirmSurface"
import { resolveAuthorizationPlan, type RiskTier, type PasskeyRequirement } from "./authz"
import { sealGeneratedKeypair, sealParentProvidedStatic } from "./sealOperations"
import { approveReleaseBatch, isStaticReleaseRecord, parseApproveReleaseItem, previewApproveRelease } from "./approveRelease"
import {
  assertSignedOperationContextPreview,
  assertSignedOperationContextsConsumable,
  consumeSignedOperationContexts,
  signedOperationContextMessage,
  stableJson,
  verifySignedOperationContext,
  type SignedOperationContext,
} from "./operationContext"
import {
  parsePolicyDowngradeContext,
  parsePolicyDowngradeRpcPayload,
  policyRemainingMs,
  requestPolicyAssertionWithProbe,
  validatePolicyAssertion,
  type PolicyDowngradeContext,
} from "./signingPolicyDowngrade"
import { policyAuthorizationCard } from "./signingPolicyUi"
import {
  parseStandardRevealContext,
  parseStandardRevealRpcPayload,
  requestStandardRevealAssertionWithProbe,
  standardRevealRemainingMs,
  validateStandardRevealAssertion,
  type StandardRevealContext,
} from "./standardReveal"
import { standardRevealAuthorizationCard } from "./standardRevealUi"
import {
  assertStandardUpgradeSessionRecipient,
  beginStandardUpgradeSession,
  cancelStandardUpgradeSession,
  clearAllStandardUpgradeSessions,
  completeStandardUpgradeSession,
  getStandardUpgradeSessionSignal,
  markStandardUpgradeSessionAuthorized,
  parseAuthorizeStandardUpgradePayload,
  parseCancelStandardUpgradePayload,
  parseCompleteStandardUpgradePayload,
  parseStandardUpgradeContext,
  parseStandardUpgradePrfUnlock,
  requestStandardUpgradeAssertion,
  standardUpgradeRemainingMs,
  validateStandardUpgradeAssertion,
  withStandardUpgradeSessionUnlocking,
  type StandardUpgradeContext,
  type StandardUpgradePrfUnlock,
} from "./standardUpgrade"
import { standardUpgradeAuthorizationCard } from "./standardUpgradeUi"
import {
  assertStandardUpgradeKeySessionRecipient,
  beginStandardUpgradeKeySession,
  cancelStandardUpgradeKeySession,
  clearAllStandardUpgradeKeySessions,
  completeStandardUpgradeKeySession,
  getStandardUpgradeKeySessionSignal,
  markStandardUpgradeKeySessionAuthorized,
  parseAuthorizeStandardUpgradeKeyPayload,
  parseCancelStandardUpgradeKeyPayload,
  parseCompleteStandardUpgradeKeyPayload,
  parseStandardUpgradeKeyContext,
  parseVerifyStandardUpgradeKeyPayload,
  requestStandardUpgradeKeyAssertion,
  standardUpgradeKeyRemainingMs,
  validateStandardUpgradeKeyAssertion,
  verifyAndSignStagedUpgradeKey,
  withStandardUpgradeKeySessionUnlocking,
  type StandardUpgradeKeyContext,
  type StandardUpgradeKeyPrfUnlock,
  type StandardUpgradeKeyVerifyContext,
} from "./standardUpgradeKey"
import {
  standardUpgradeKeyAuthorizationCard,
  standardUpgradeKeyVerifyAuthorizationCard,
} from "./standardUpgradeKeyUi"
import {
  PASSKEY_ROTATE_HANDOFF_TTL_MS,
  PASSKEY_ROTATE_MAX_CREATE_ATTEMPTS,
  PasskeyRotateConcurrentCreateError,
  PasskeyRotateLegacyAppleUnconfirmedError,
  PasskeyRotateUnknownStoreUnconfirmedError,
  assertReplacementPasskeyCreationAllowed,
  beginAuthorizedRotationSession,
  beginPasskeyRotateCreateAttempt,
  cancelPasskeyRotateSession,
  completeReplacementPasskeyCreation,
  completeRevokePasskeyRotation,
  confirmPendingLegacyApplePasskeyCreation,
  didActivePasskeyRotateMakePasskey,
  getActivePasskeyRotateCreateSessionInfo,
  getActivePasskeyRotateSessionSignal,
  getPasskeyRotateGeneration,
  hasActivePasskeyRotateSession,
  isRetryablePasskeyRotateCreateCode,
  markActivePasskeyRotateMadePasskey,
  parsePasskeyRotateAuthorizePayload,
  parsePasskeyRotateCreatePayload,
  parsePasskeyRotateRevokePayload,
  parsePasskeyRotateVerifyPayload,
  passkeyRotateAuthorizeChallengeBytes,
  passkeyRotateRemainingMs,
  passkeyRotateVerifyChallengeBytes,
  releasePasskeyRotateCreateAttemptForRefusal,
  releasePasskeyRotateCreateForRevoke,
  verifyReplacementPasskeyProof,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateMode,
  type PasskeyRotateSampleRecord,
  type PasskeyRotateVerifyContext,
  type ReplacementCreationResult,
} from "./passkeyRotate"
import {
  passkeyRotateAuthorizeCard,
  passkeyRotateCreateCard,
  passkeyRotateExpiredCard,
  passkeyRotateNothingOpensCard,
  passkeyRotateOpenWithOtherCard,
  passkeyRotateRevokeCard,
  passkeyRotateVerifyCard,
  passkeyRotateWaitingSpec,
  renderPasskeyRotateTarget,
  type PasskeyRotateExpiredOutcome,
  type PasskeyRotateUiContext,
  type Step2RefusalKind,
  type UnlockFailoverKeyDisplay,
} from "./passkeyRotateUi"
import { isPasskeyProviderId, type PasskeyProviderId } from "./passkeyProvider"
import { assertRevealBinding, parseRevealBatch, REVEAL_MAX_FIELDS, type RevealFieldType } from "./revealRequest"
import { presentSecretRows } from "./secretRows"
import {
  HD_OPERATION_MS, hdRemainingMs, parseHdAuthorizationRequest, parseHdAuthorizationResult, parseHdSealRequest,
  runHdPopupCeremony, type HdAuthorizationRequest, type HdAuthorizationResult,
} from "./protectedHdCeremony"
import { collectProtectedHdInput } from "./protectedHdUi"

type StatusRequest = {
  wrapMeta?: string
}

type SetupRequest = {
  vaultUserHandle: string
  displayName: string
  existingProtectedVault: boolean
  registrationSurface?: "top-level"
  authzCreationOptions?: unknown
  rootMetadata?: VaultRootMetadata
  policy?: VaultSessionPolicy
}

type UnlockKeyDisplayEntry = UnlockFailoverKeyDisplay & {
  credentialId?: string
}

type UnlockFailoverView =
  | { kind: "initial" }
  | { kind: "open-with-other"; failedIndex: number; otherIndex: number }
  | { kind: "nothing-opens"; only: boolean }

type UnlockUiContext = {
  subject?: string
  keys?: UnlockKeyDisplayEntry[]
}

type UnlockRequest = {
  wrapMeta: string
  policy?: VaultSessionPolicy
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
}

type ApproveReleaseRequest = {
  items: Array<{
    material: { name: string; envelope: ProtectedRecordEnvelope }
    context: SignedOperationContext
  }>
}

type DeleteAuthzAssertionRequest = {
  challengeId: string
  operation: "delete_secret"
  secretName: string
  webauthn: unknown
}

type TopLevelSetupResult = {
  credentialId: string
  authzRegistration?: AuthzRegistration
}

type SetupChannelMessage = { build: typeof BUILD } & (
  | { type: "setup-created"; id: string; result: TopLevelSetupResult }
  | { type: "setup-error"; id: string; code: string; message?: string; retryable?: boolean }
)

type LegacyTopLevelAuthorizationRequest = {
  prompt: AuthorizationPrompt
  wrapMeta: string
  passkey: PasskeyRequirement
  /** After approval the window stays open for exactly one follow-up from the same requester. */
  keepOpen?: true
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
}

/** Shows a protected secret in the window that approved its reveal; only ever a follow-up. */
type DisplayRow = {
  /** The field name; absent for an unlabelled default field. */
  label?: string
  value: string
  /** Optional display hint (`"totp"` renders a live RFC 6238 code instead of raw seed). */
  fieldType?: RevealFieldType
  /** Strict mode: this row's Copy first needs a passkey over this challenge. */
  copyChallenge?: Uint8Array
}
type DisplayTopLevelAuthorizationRequest = {
  kind: "protected-display"
  name: string
  rows: DisplayRow[]
  wrapMeta: string
  /** The unlocked session's end (ms since epoch): the window never shows past it. */
  notAfter?: number
}
type SerializedDisplayTopLevelAuthorizationRequest = Omit<DisplayTopLevelAuthorizationRequest, "rows"> & {
  rows: Array<Omit<DisplayRow, "copyChallenge"> & { copyChallenge?: string }>
}

/** The kept-open window of an approved request: its id pairs one follow-up, or dismiss closes it. */
type AuthorizationWindowHandle = { id: string; target: Window; isOpen: () => boolean; dismiss: () => void }

type PolicyTopLevelAuthorizationRequest = {
  kind: "signing-policy-downgrade"
  context: PolicyDowngradeContext
  prfProbe?: StandardUvPrfProbe
}

type StandardRevealTopLevelAuthorizationRequest = {
  kind: "standard-reveal"
  context: StandardRevealContext
  prfProbe?: StandardUvPrfProbe
}

type StandardUpgradeTopLevelAuthorizationRequest = {
  kind: "standard-upgrade"
  context: StandardUpgradeContext
  prfUnlock?: StandardUpgradePrfUnlock
}

type StandardUpgradeKeyTopLevelAuthorizationRequest = {
  kind: "standard-upgrade-key"
  context: StandardUpgradeKeyContext
  prfUnlock?: StandardUpgradeKeyPrfUnlock
}

type StandardUpgradeKeyVerifyTopLevelAuthorizationRequest = {
  kind: "standard-upgrade-key-verify"
  context: StandardUpgradeKeyVerifyContext
  stagedEnvelope: ProtectedRecordEnvelope
}

type PasskeyRotateAuthorizeTopLevelAuthorizationRequest = {
  kind: "passkey-rotate-authorize"
  context: PasskeyRotateAuthorizeContext
  wrapMeta: string
  existingProviderId?: PasskeyProviderId | null
  uiContext?: PasskeyRotateUiContext
  twoKey?: boolean
  /** After Tap 1 approval, keep this popup open in waiting state for Tap 2. */
  keepOpen?: true
}

type PasskeyRotateCreateTopLevelAuthorizationRequest = {
  kind: "passkey-rotate-create"
  rotationId: string
  mode?: PasskeyRotateMode
  twoKey?: boolean
  existingProviderId?: PasskeyProviderId | null
  uiContext?: PasskeyRotateUiContext
  vaultHost: string
  vaultUserHandle: string
  authzRegistrationOptions: Record<string, unknown>
  expiresAtMs: number
  /** Shared 32B base64 prf_salt (S_old) for `add` and 2-key `replace`. */
  prfSalt?: string
  /** Previously rejected credential IDs (base64) to append to WebAuthn excludeCredentials. */
  rejectedCredentialIds?: string[]
  /** Remaining Step-2 create tries (bounded by PASSKEY_ROTATE_MAX_CREATE_ATTEMPTS). */
  retriesRemaining?: number
  /** When true, popup runs the in-window Step-2 retry / legacy-Apple / halfway-revoke loop. */
  interactiveStep2?: true
}

type PasskeyRotateVerifyTopLevelAuthorizationRequest = {
  kind: "passkey-rotate-verify"
  context: PasskeyRotateVerifyContext
  stagedNewWrapMeta: string
  sampleRecord: PasskeyRotateSampleRecord | null
  uiContext?: PasskeyRotateUiContext
}

type TopLevelAuthorizationRequest =
  | LegacyTopLevelAuthorizationRequest
  | PolicyTopLevelAuthorizationRequest
  | StandardRevealTopLevelAuthorizationRequest
  | StandardUpgradeTopLevelAuthorizationRequest
  | StandardUpgradeKeyTopLevelAuthorizationRequest
  | StandardUpgradeKeyVerifyTopLevelAuthorizationRequest
  | PasskeyRotateAuthorizeTopLevelAuthorizationRequest
  | PasskeyRotateCreateTopLevelAuthorizationRequest
  | PasskeyRotateVerifyTopLevelAuthorizationRequest
  | HdAuthorizationRequest
  | DisplayTopLevelAuthorizationRequest

type TopLevelAuthorizationResult =
  | { kind: "confirmed" }
  | {
      kind: "unlock"
      prfOutput: string
      prfSalt: string
      credentialId?: string
      uv?: boolean
      authFlags?: PasskeyAuthFlags
      driftedCopyIndices?: number[]
      driftedDiagnostics?: PasskeyErrorDiagnostics[]
    }
  | { kind: "assertion"; assertion: SerializedCredential; prfProbe?: StandardUvPrfProbeResult }
  | { kind: "standard-upgrade-unlock"; assertion: SerializedCredential; prfOutput: string; prfSalt: string }
  | { kind: "passkey-rotate-unlock"; assertion: SerializedCredential; prfOutput: string; prfSalt: string }
  | {
      kind: "passkey-rotate-created"
      credentialId: string
      registration: AuthzRegistration
      prfOutput: string | Uint8Array
      prfSalt: string | Uint8Array
    }
  | {
      kind: "passkey-rotate-step2-completed"
      result: ReplacementCreationResult & {
        registration: AuthzRegistration
        confirmLegacyNotApple?: true
        confirmUnverifiedStore?: true
      }
    }
  | { kind: "passkey-rotate-revoke-chosen" }
  | { kind: "displayed" }
  | HdAuthorizationResult

type PasskeyRotateStep2InboundMessage =
  | {
      type: "passkey-rotate-step2-created-notice"
      id: string
      attemptId: number
      credentialId: string
    }
  | {
      type: "passkey-rotate-step2-attempt"
      id: string
      attemptId: number
      credentialId: string
      registration: AuthzRegistration
      prfOutput: Uint8Array | string
      prfSalt: Uint8Array | string
    }
  | {
      type: "passkey-rotate-step2-error"
      id: string
      attemptId: number
      code: string
      createdCredentialId?: string
      fromInvalidState?: boolean
    }
  | {
      type: "passkey-rotate-step2-confirm-legacy-apple"
      id: string
      attemptId: number
    }
  | {
      type: "passkey-rotate-step2-revoke"
      id: string
      attemptId: number
    }

type PasskeyRotateStep2OutboundMessage =
  | {
      type: "passkey-rotate-step2-feedback"
      id: string
      nextAttemptId: number
      refusal: Step2RefusalKind | null
      confirmAttemptId?: number
      retriesRemaining: number
      rejectedCredentialIds: string[]
    }
  | { type: "passkey-rotate-step2-done"; id: string }
  | {
      type: "passkey-rotate-step2-expired"
      id: string
      outcome: PasskeyRotateExpiredOutcome
      flow: PasskeyRotateMode
    }

type AuthorizationChannelMessage = { build: typeof BUILD } & (
  | { type: "authorization-ready"; id: string }
  | { type: "authorization-request"; id: string; request: SerializedTopLevelAuthorizationRequest }
  | { type: "authorization-approved"; id: string; result: TopLevelAuthorizationResult }
  | { type: "authorization-unlock-mismatch"; id: string; copyIndex?: number; diagnostics?: PasskeyErrorDiagnostics }
  | {
      type: "authorization-error"
      id: string
      code: string
      message?: string
      retryable?: boolean
      diagnostics?: PasskeyErrorDiagnostics
      driftedCopyIndices?: number[]
      driftedDiagnostics?: PasskeyErrorDiagnostics[]
      madePasskey?: boolean
    }
  | { type: "authorization-dismiss"; id: string }
  | PasskeyRotateStep2InboundMessage
  | PasskeyRotateStep2OutboundMessage
)

const SETUP_CHANNEL_PREFIX = `avibe-vault-setup:v1:${BUILD.buildHash}:`
const SETUP_RESULT_STORAGE_PREFIX = `avibe-vault-setup-result:${BUILD.buildHash}:`
const SETUP_ERROR_STORAGE_PREFIX = `avibe-vault-setup-error:${BUILD.buildHash}:`
const SETUP_WINDOW_TIMEOUT_MS = 5 * 60 * 1000
const AUTHORIZATION_WINDOW_TIMEOUT_MS = 5 * 60 * 1000
// A window the parent opened for this request must announce itself within this
// bound; otherwise it was closed, blocked, or cannot reach this frame.
const AUTHORIZATION_WINDOW_PAIRING_TIMEOUT_MS = 30 * 1000
// How long an authorization window waits for its request before telling the user
// to retry from Avibe. The requesting page normally answers within a second or
// two; one that has not by now was closed or frozen behind this window (a Home
// Screen app on iOS is frozen about two seconds after it opens a window).
const AUTHORIZATION_WINDOW_WAITING_HINT_MS = 8 * 1000
// A kept-open window waits this long for its one follow-up. A requesting page
// that is frozen behind this window (iOS) cannot send it; the window then closes
// so that page resumes, and the follow-up opens a fresh window from a click.
const AUTHORIZATION_FOLLOW_UP_TIMEOUT_MS = 5 * 1000
const AUTHORIZATION_FOLLOW_UP_CLOSE_MS = 1500

const server = new RpcServer()
let handshakePolicyPinned = false

function isAppearance(value: unknown): value is Appearance {
  if (typeof value !== "object" || value === null) return false
  const record = value as Record<string, unknown>
  return (record.locale === "en" || record.locale === "zh") && (record.theme === "light" || record.theme === "dark")
}

function appearanceRequest(payload: unknown): Appearance {
  if (!isAppearance(payload)) {
    throw new RpcError("invalid_payload", "appearance must include locale and theme")
  }
  return payload
}

function optionalAppearance(value: unknown): Appearance | null {
  if (value === undefined || value === null) return null
  return appearanceRequest(value)
}

function applyAppearance(appearance: Appearance): void {
  const localeChanged = setLocale(appearance.locale)
  document.documentElement.setAttribute("data-theme", appearance.theme)
  if (localeChanged) refreshI18nBindings()
}

function currentAppearance(): Appearance {
  const theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"
  return { locale: getLocale(), theme }
}

function asRecord(payload: unknown): Record<string, unknown> {
  if (typeof payload !== "object" || payload === null) {
    throw new RpcError("invalid_payload", "request payload must be an object")
  }
  return payload as Record<string, unknown>
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== "string") throw new RpcError("invalid_payload", `${field} must be a string`)
  return value
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new RpcError("invalid_payload", `${field} must be a non-empty string`)
  }
  return value
}

function requiredRecord(value: unknown, field: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) throw new RpcError("invalid_payload", `${field} must be an object`)
  return value as Record<string, unknown>
}

function protectedEnvelope(value: unknown): ProtectedRecordEnvelope {
  const record = requiredRecord(value, "envelope")
  return {
    ciphertext: requiredString(record.ciphertext, "envelope.ciphertext"),
    nonce: requiredString(record.nonce, "envelope.nonce"),
    wrap_meta: requiredString(record.wrap_meta, "envelope.wrap_meta"),
  }
}

function protectedMaterial(value: unknown): { name: string; envelope: ProtectedRecordEnvelope } {
  const record = requiredRecord(value, "material")
  return { name: requiredString(record.name, "material.name"), envelope: protectedEnvelope(record.envelope) }
}

function statusRequest(payload: unknown): StatusRequest {
  const record = payload === undefined || payload === null ? {} : asRecord(payload)
  return { wrapMeta: optionalString(record.wrapMeta, "wrapMeta") }
}

function setupRequest(payload: unknown): SetupRequest {
  const record = asRecord(payload)
  const existingProtectedVault = Boolean(record.existingProtectedVault)
  if (existingProtectedVault && record.rootMetadata !== undefined) {
    throw new RpcError("invalid_payload", "vault root metadata cannot be replaced during setup")
  }
  const registrationSurface = record.registrationSurface
  if (registrationSurface !== undefined && registrationSurface !== "top-level") {
    throw new RpcError("invalid_payload", "invalid setup registration surface")
  }
  return {
    vaultUserHandle: requiredString(record.vaultUserHandle, "vaultUserHandle"),
    displayName: requiredString(record.displayName, "displayName"),
    existingProtectedVault,
    ...(registrationSurface === "top-level" ? { registrationSurface } : {}),
    authzCreationOptions: record.authzCreationOptions,
    ...(record.rootMetadata !== undefined ? { rootMetadata: record.rootMetadata as VaultRootMetadata } : {}),
    ...(record.policy !== undefined ? { policy: parseVaultSessionPolicy(record.policy) } : {}),
  }
}

const UNLOCK_UI_CONTROL = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/

function parseOptionalPreferredCredentialId(value: unknown): string | undefined {
  if (value === undefined) return undefined
  const cid = requiredString(value, "preferredCredentialId")
  let decoded: Uint8Array
  try {
    decoded = base64ToBytes(cid)
  } catch {
    throw new RpcError("invalid_payload", "preferredCredentialId is invalid")
  }
  if (decoded.byteLength === 0 || decoded.byteLength > 1023) {
    throw new RpcError("invalid_payload", "preferredCredentialId is invalid")
  }
  return cid
}

function parseOptionalUnlockUiContext(value: unknown): UnlockUiContext | undefined {
  if (value === undefined) return undefined
  const record = asRecord(value)
  if (!record || Array.isArray(value)) throw new RpcError("invalid_payload", "uiContext must be an object")
  for (const key of Object.keys(record)) {
    if (key !== "subject" && key !== "keys") {
      throw new RpcError("invalid_payload", "uiContext has unknown fields")
    }
  }
  let subject: string | undefined
  if (record.subject !== undefined) {
    subject = requiredString(record.subject, "uiContext.subject")
    if (subject.length > 256 || UNLOCK_UI_CONTROL.test(subject)) {
      throw new RpcError("invalid_payload", "uiContext.subject is invalid")
    }
  }
  let keys: UnlockKeyDisplayEntry[] | undefined
  if (record.keys !== undefined) {
    if (!Array.isArray(record.keys) || record.keys.length > 2) {
      throw new RpcError("invalid_payload", "uiContext.keys must have at most 2 entries")
    }
    keys = record.keys.map((entry, idx) => {
      const row = asRecord(entry)
      if (!row || Array.isArray(entry)) throw new RpcError("invalid_payload", `uiContext.keys[${idx}] must be an object`)
      for (const k of Object.keys(row)) {
        if (!["credentialId", "label", "providerId", "createdAt"].includes(k)) {
          throw new RpcError("invalid_payload", `uiContext.keys[${idx}] has unknown fields`)
        }
      }
      const credentialId = row.credentialId !== undefined ? parseOptionalPreferredCredentialId(row.credentialId) : undefined
      let label: string | undefined
      if (row.label !== undefined) {
        label = requiredString(row.label, `uiContext.keys[${idx}].label`)
        if (label.length > 128 || UNLOCK_UI_CONTROL.test(label)) {
          throw new RpcError("invalid_payload", `uiContext.keys[${idx}].label is invalid`)
        }
      }
      let providerId: PasskeyProviderId | null | undefined
      if (row.providerId !== undefined) {
        if (row.providerId !== null && !isPasskeyProviderId(row.providerId)) {
          throw new RpcError("invalid_payload", `uiContext.keys[${idx}].providerId is invalid`)
        }
        providerId = row.providerId
      }
      let createdAt: string | undefined
      if (row.createdAt !== undefined) {
        createdAt = requiredString(row.createdAt, `uiContext.keys[${idx}].createdAt`)
        if (createdAt.length > 64 || UNLOCK_UI_CONTROL.test(createdAt) || !Number.isFinite(Date.parse(createdAt))) {
          throw new RpcError("invalid_payload", `uiContext.keys[${idx}].createdAt is invalid`)
        }
      }
      return {
        ...(credentialId !== undefined ? { credentialId } : {}),
        ...(label !== undefined ? { label } : {}),
        ...(providerId !== undefined ? { providerId } : {}),
        ...(createdAt !== undefined ? { createdAt } : {}),
      }
    })
  }
  return {
    ...(subject !== undefined ? { subject } : {}),
    ...(keys !== undefined ? { keys } : {}),
  }
}

function extractOptionalUnlockOptions(payload: unknown): {
  cleanPayload: unknown
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
} {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { cleanPayload: payload }
  }
  const source = payload as Record<string, unknown>
  if (!Object.hasOwn(source, "preferredCredentialId") && !Object.hasOwn(source, "uiContext")) {
    return { cleanPayload: payload }
  }
  const preferredCredentialId = parseOptionalPreferredCredentialId(source.preferredCredentialId)
  const uiContext = parseOptionalUnlockUiContext(source.uiContext)
  const clean: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(source)) {
    if (k === "preferredCredentialId" || k === "uiContext") continue
    clean[k] = v
  }
  return {
    cleanPayload: clean,
    ...(preferredCredentialId !== undefined ? { preferredCredentialId } : {}),
    ...(uiContext !== undefined ? { uiContext } : {}),
  }
}

function unlockRequest(payload: unknown): UnlockRequest {
  const record = asRecord(payload)
  const preferredCredentialId = parseOptionalPreferredCredentialId(record.preferredCredentialId)
  const uiContext = parseOptionalUnlockUiContext(record.uiContext)
  return {
    wrapMeta: requiredString(record.wrapMeta, "wrapMeta"),
    ...(record.policy !== undefined ? { policy: parseVaultSessionPolicy(record.policy) } : {}),
    ...(preferredCredentialId !== undefined ? { preferredCredentialId } : {}),
    ...(uiContext !== undefined ? { uiContext } : {}),
  }
}

function approveReleaseRequest(payload: unknown): ApproveReleaseRequest {
  const record = asRecord(payload)
  if (!Array.isArray(record.items) || record.items.length === 0) {
    throw new RpcError("invalid_payload", "approveRelease requires a non-empty items array")
  }
  return { items: record.items.map((item) => parseApproveReleaseItem(item, protectedMaterial)) }
}

function deleteAuthzAssertionRequest(payload: unknown): DeleteAuthzAssertionRequest {
  const record = asRecord(payload)
  if (record.operation !== "delete_secret") throw new RpcError("invalid_payload", "deleteAuthzAssertion only supports delete_secret")
  return {
    challengeId: requiredString(record.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: requiredString(record.secretName, "secretName"),
    webauthn: record.webauthn,
  }
}

function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))
}

function rejectOnAbort(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    const abort = (): void => {
      reject(operationAbortReason(signal))
    }
    if (signal.aborted) {
      abort()
      return
    }
    signal.addEventListener("abort", abort, { once: true })
  })
}

function firstAbortReason(signals: AbortSignal[]): Error {
  for (const signal of signals) {
    if (signal.aborted) return operationAbortReason(signal)
  }
  return new Error("operation-superseded")
}

function mergedAbortSignal(signals: AbortSignal[]): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController()
  const cleanupCallbacks: Array<() => void> = []
  const abortFrom = (signal: AbortSignal): void => {
    if (!controller.signal.aborted) controller.abort(operationAbortReason(signal))
  }
  for (const signal of signals) {
    if (signal.aborted) {
      abortFrom(signal)
      continue
    }
    const listener = (): void => abortFrom(signal)
    signal.addEventListener("abort", listener, { once: true })
    cleanupCallbacks.push(() => signal.removeEventListener("abort", listener))
  }
  return { signal: controller.signal, cleanup: () => cleanupCallbacks.forEach((cleanup) => cleanup()) }
}

async function confirmPasskeyUvWithAbort(input: { wrapMeta: string; challenge: Uint8Array; abortSignals: AbortSignal[] }): Promise<void> {
  const merged = mergedAbortSignal(input.abortSignals)
  try {
    await Promise.race([
      confirmWithPasskeyUv(passkeyPrfSaltEntries(input.wrapMeta), rpId(), input.challenge, merged.signal).catch((error) => {
        if (merged.signal.aborted) throw firstAbortReason(input.abortSignals)
        throw error
      }),
      ...input.abortSignals.map((signal) => rejectOnAbort(signal)),
    ])
  } finally {
    merged.cleanup()
  }
}

type AuthorizationUnlockMeta = {
  copyIndex?: number
  rootSha256?: string
  rootUnlockProof?: string
  driftedCopyIndices?: number[]
  driftedDiagnostics?: PasskeyErrorDiagnostics[]
}

function withAuthorizationUnlockMeta<T extends Record<string, unknown>>(
  value: T,
  meta?: AuthorizationUnlockMeta,
): T & AuthorizationUnlockMeta {
  if (!meta) return value
  return {
    ...value,
    ...(meta.copyIndex !== undefined ? { copyIndex: meta.copyIndex } : {}),
    ...(meta.rootSha256 !== undefined ? { rootSha256: meta.rootSha256 } : {}),
    ...(meta.rootUnlockProof !== undefined ? { rootUnlockProof: meta.rootUnlockProof } : {}),
    ...(meta.driftedCopyIndices && meta.driftedCopyIndices.length > 0
      ? { driftedCopyIndices: meta.driftedCopyIndices }
      : {}),
    ...(meta.driftedDiagnostics && meta.driftedDiagnostics.length > 0
      ? { driftedDiagnostics: meta.driftedDiagnostics }
      : {}),
  }
}

async function confirmAuthorizationCard(input: AuthorizationPrompt & {
  wrapMeta: string
  passkey: PasskeyRequirement
  /** Keep the approving window open for one follow-up (see requestTopLevelAuthorization). */
  keepOpen?: (handle: AuthorizationWindowHandle) => void
  /** Use this kept-open window when it is still open; otherwise open one from a click. */
  keptWindow?: AuthorizationWindowHandle
  policy?: VaultSessionPolicy
  onUnlocked?: (snapshot: VaultOperationSnapshot) => void
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
  abortSignal?: AbortSignal
  parentSurface?: () => RpcRequestContext["surface"] | undefined
  authorizationWindow?: RpcRequestContext["takeAuthorizationWindow"]
}): Promise<AuthorizationUnlockMeta> {
  let unlockMeta: AuthorizationUnlockMeta | undefined
  await runExclusiveOperation(async (signal) => {
    const activate = async (preopenedWindow?: string, knownTarget?: Window): Promise<void> => {
      const merged = mergedAbortSignal([signal, ...(input.abortSignal ? [input.abortSignal] : [])])
      try {
        const result = await requestTopLevelAuthorization(
          {
            prompt: authorizationPromptOf(input),
            wrapMeta: input.wrapMeta,
            passkey: input.passkey,
            ...(input.preferredCredentialId !== undefined ? { preferredCredentialId: input.preferredCredentialId } : {}),
            ...(input.uiContext !== undefined ? { uiContext: input.uiContext } : {}),
          },
          merged.signal,
          preopenedWindow,
          { onKeepOpen: input.keepOpen, knownTarget },
        )
        if (input.passkey === "unlock") {
          if (result.kind !== "unlock") throw new Error("authorization unlock result is missing")
          const unlocked = await unlockVmkFromPasskeyPrfAssertion({
            wrapMeta: input.wrapMeta,
            currentRpId: rpId(),
            assertion: {
              prfOutput: base64ToBytes(result.prfOutput),
              prfSalt: base64ToBytes(result.prfSalt),
              ...(result.credentialId ? { credentialId: result.credentialId } : {}),
              ...(result.uv !== undefined ? { uv: result.uv } : {}),
              ...(result.authFlags ? { authFlags: result.authFlags } : {}),
            },
            abortSignal: merged.signal,
            ...(input.policy ? { policy: input.policy } : {}),
            ...(input.onUnlocked ? { onCommitted: input.onUnlocked } : {}),
          })
          unlockMeta = {
            copyIndex: unlocked.copyIndex,
            ...(unlocked.rootSha256 !== undefined ? { rootSha256: unlocked.rootSha256 } : {}),
            ...(unlocked.rootUnlockProof !== undefined ? { rootUnlockProof: unlocked.rootUnlockProof } : {}),
            ...(result.driftedCopyIndices && result.driftedCopyIndices.length > 0
              ? { driftedCopyIndices: result.driftedCopyIndices }
              : {}),
            ...(result.driftedDiagnostics && result.driftedDiagnostics.length > 0
              ? { driftedDiagnostics: result.driftedDiagnostics }
              : {}),
          }
        } else if (result.kind !== "confirmed") {
          throw new Error("authorization result is invalid")
        }
      } finally {
        merged.cleanup()
      }
    }
    // The window that approved this operation is still open: continue there.
    const kept = input.keptWindow
    if (kept?.isOpen()) {
      try {
        await activate(kept.id, kept.target)
        return
      } catch (error) {
        if (!isAuthorizationWindowClosed(error)) throw error
      }
    }
    // The parent already opened the authorization window from its own approval
    // gesture, so the in-slot card that only exists to earn a user activation
    // for window.open is skipped.
    const preopenedWindow = input.authorizationWindow?.()
    if (preopenedWindow) {
      await activate(preopenedWindow)
      return
    }
    await confirmOperationInActiveSlot(authorizationCard(authorizationPromptOf(input), "common.continue"), signal, undefined, activate)
  })
  return unlockMeta ?? {}
}

/** The prompt fields of a wider input, named one by one so nothing else rides along. */
function authorizationPromptOf(input: AuthorizationPrompt): AuthorizationPrompt {
  return {
    title: input.title,
    subtitle: input.subtitle,
    ...(input.body ? { body: input.body } : {}),
    ...(input.details ? { details: input.details } : {}),
    ...(input.review ? { review: input.review } : {}),
    ...(input.arbitraryCard ? { arbitraryCard: input.arbitraryCard } : {}),
    ...(input.reviewSession !== undefined ? { reviewSession: input.reviewSession } : {}),
    ...(input.challenge ? { challenge: input.challenge } : {}),
    label: input.label,
  }
}

type SerializedLegacyTopLevelAuthorizationRequest = Omit<LegacyTopLevelAuthorizationRequest, "prompt"> & {
  prompt: SerializedAuthorizationPrompt
}
type SerializedTopLevelAuthorizationRequest =
  | SerializedLegacyTopLevelAuthorizationRequest
  | PolicyTopLevelAuthorizationRequest
  | StandardRevealTopLevelAuthorizationRequest
  | StandardUpgradeTopLevelAuthorizationRequest
  | StandardUpgradeKeyTopLevelAuthorizationRequest
  | StandardUpgradeKeyVerifyTopLevelAuthorizationRequest
  | PasskeyRotateAuthorizeTopLevelAuthorizationRequest
  | PasskeyRotateCreateTopLevelAuthorizationRequest
  | PasskeyRotateVerifyTopLevelAuthorizationRequest
  | HdAuthorizationRequest
  | SerializedDisplayTopLevelAuthorizationRequest

export function serializeAuthorizationRequest(request: TopLevelAuthorizationRequest): SerializedTopLevelAuthorizationRequest {
  if ("kind" in request && request.kind === "protected-display") {
    return {
      ...request,
      rows: request.rows.map(({ copyChallenge, ...row }) => ({ ...row, ...(copyChallenge ? { copyChallenge: bytesToBase64(copyChallenge) } : {}) })),
    }
  }
  if ("kind" in request) return request
  const prompt = serializeAuthorizationPrompt(request.prompt)
  assertBitcoinPromptLimits(prompt)
  return { ...request, prompt }
}

export function decodeAuthorizationRequest(value: unknown): TopLevelAuthorizationRequest {
  const record = asRecord(value)
  if (!record) throw new RpcError("invalid_payload", "authorization request must be an object")
  if (record.kind === "protected-hd-wallet") return parseHdAuthorizationRequest(record)
  if (record.kind === "protected-display") {
    for (const key of Object.keys(record)) {
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(key)) throw new RpcError("invalid_payload", "display request has unknown fields")
    }
    if (!Array.isArray(record.rows) || record.rows.length < 1 || record.rows.length > REVEAL_MAX_FIELDS) {
      throw new RpcError("invalid_payload", "display rows are invalid")
    }
    if (record.notAfter !== undefined && (typeof record.notAfter !== "number" || !Number.isFinite(record.notAfter))) {
      throw new RpcError("invalid_payload", "display notAfter is invalid")
    }
    return {
      kind: "protected-display",
      name: requiredString(record.name, "name"),
      wrapMeta: requiredString(record.wrapMeta, "wrapMeta"),
      ...(record.notAfter !== undefined ? { notAfter: record.notAfter } : {}),
      rows: record.rows.map((value) => {
        const row = requiredRecord(value, "row")
        for (const key of Object.keys(row)) {
          if (!["label", "value", "fieldType", "copyChallenge"].includes(key)) throw new RpcError("invalid_payload", "display row has unknown fields")
        }
        if (typeof row.value !== "string") throw new RpcError("invalid_payload", "display value must be a string")
        if (row.fieldType !== undefined && row.fieldType !== "secret" && row.fieldType !== "totp") {
          throw new RpcError("invalid_payload", "display fieldType must be secret or totp")
        }
        return {
          ...(row.label !== undefined ? { label: requiredString(row.label, "row.label") } : {}),
          value: row.value,
          ...(row.fieldType !== undefined ? { fieldType: row.fieldType } : {}),
          ...(row.copyChallenge !== undefined ? { copyChallenge: base64ToBytes(requiredString(row.copyChallenge, "row.copyChallenge")) } : {}),
        }
      }),
    }
  }
  if (record.kind === "signing-policy-downgrade") {
    const allowedKeys = Object.hasOwn(record, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"]
    if (Object.keys(record).length !== allowedKeys.length || !allowedKeys.every((key) => Object.hasOwn(record, key))) {
      throw new RpcError("invalid_payload", "policy authorization request has unknown fields")
    }
    const context = parsePolicyDowngradeContext(record.context, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    return {
      kind: "signing-policy-downgrade",
      context,
      ...(Object.hasOwn(record, "prfProbe")
        ? { prfProbe: parseStandardUvPrfProbe(record.prfProbe, context.factors.map((f) => f.credentialId)) }
        : {}),
    }
  }
  if (record.kind === "standard-reveal") {
    const allowedKeys = Object.hasOwn(record, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"]
    if (Object.keys(record).length !== allowedKeys.length || !allowedKeys.every((key) => Object.hasOwn(record, key))) {
      throw new RpcError("invalid_payload", "standard reveal authorization request has unknown fields")
    }
    const context = parseStandardRevealContext(record.context, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    return {
      kind: "standard-reveal",
      context,
      ...(Object.hasOwn(record, "prfProbe")
        ? { prfProbe: parseStandardUvPrfProbe(record.prfProbe, context.factors.map((f) => f.credentialId)) }
        : {}),
    }
  }
  if (record.kind === "standard-upgrade") {
    const allowedKeys = Object.hasOwn(record, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"]
    if (Object.keys(record).length !== allowedKeys.length || !allowedKeys.every((key) => Object.hasOwn(record, key))) {
      throw new RpcError("invalid_payload", "standard upgrade authorization request has unknown fields")
    }
    return {
      kind: "standard-upgrade",
      context: parseStandardUpgradeContext(record.context, {
        origin: window.location.origin,
        hostname: window.location.hostname,
      }),
      ...(Object.hasOwn(record, "prfUnlock") ? { prfUnlock: parseStandardUpgradePrfUnlock(record.prfUnlock) } : {}),
    }
  }
  if (record.kind === "standard-upgrade-key") {
    const allowedKeys = Object.hasOwn(record, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"]
    if (Object.keys(record).length !== allowedKeys.length || !allowedKeys.every((key) => Object.hasOwn(record, key))) {
      throw new RpcError("invalid_payload", "standard upgrade key authorization request has unknown fields")
    }
    return {
      kind: "standard-upgrade-key",
      context: parseStandardUpgradeKeyContext(record.context, {
        origin: window.location.origin,
        hostname: window.location.hostname,
      }),
      ...(Object.hasOwn(record, "prfUnlock") ? { prfUnlock: parseStandardUpgradePrfUnlock(record.prfUnlock) } : {}),
    }
  }
  if (record.kind === "standard-upgrade-key-verify") {
    if (Object.keys(record).length !== 3 || !Object.hasOwn(record, "context") || !Object.hasOwn(record, "stagedEnvelope")) {
      throw new RpcError("invalid_payload", "standard upgrade key verify request has unknown fields")
    }
    const parsed = parseVerifyStandardUpgradeKeyPayload(
      { context: record.context, stagedEnvelope: record.stagedEnvelope },
      { origin: window.location.origin, hostname: window.location.hostname },
    )
    return {
      kind: "standard-upgrade-key-verify",
      context: parsed.context,
      stagedEnvelope: parsed.stagedEnvelope,
    }
  }
  if (record.kind === "passkey-rotate-authorize") {
    const optionalKeys = ["keepOpen", "existingProviderId", "uiContext", "twoKey"]
    const requiredKeys = ["kind", "context", "wrapMeta"]
    if (
      !requiredKeys.every((key) => Object.hasOwn(record, key)) ||
      Object.keys(record).some((key) => !requiredKeys.includes(key) && !optionalKeys.includes(key))
    ) {
      throw new RpcError("invalid_payload", "passkey rotate authorize request has unknown fields")
    }
    if (record.keepOpen !== undefined && record.keepOpen !== true) {
      throw new RpcError("invalid_payload", "passkey rotate keepOpen is invalid")
    }
    if (record.twoKey !== undefined && record.twoKey !== true) {
      throw new RpcError("invalid_payload", "passkey rotate twoKey is invalid")
    }
    const parsed = parsePasskeyRotateAuthorizePayload(
      {
        context: record.context,
        wrapMeta: record.wrapMeta,
        ...(Object.hasOwn(record, "existingProviderId") ? { existingProviderId: record.existingProviderId } : {}),
        ...(Object.hasOwn(record, "uiContext") ? { uiContext: record.uiContext } : {}),
      },
      { origin: window.location.origin, hostname: window.location.hostname },
    )
    return {
      kind: "passkey-rotate-authorize",
      context: parsed.context,
      wrapMeta: parsed.wrapMeta,
      ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
      ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
      ...(record.twoKey === true ? { twoKey: true as const } : {}),
      ...(record.keepOpen === true ? { keepOpen: true as const } : {}),
    }
  }
  if (record.kind === "passkey-rotate-create") {
    const requiredKeys = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"]
    const optionalKeys = ["prfSalt", "mode", "twoKey", "existingProviderId", "uiContext", "rejectedCredentialIds", "retriesRemaining", "interactiveStep2"]
    if (
      !requiredKeys.every((key) => Object.hasOwn(record, key)) ||
      Object.keys(record).some((key) => !requiredKeys.includes(key) && !optionalKeys.includes(key))
    ) {
      throw new RpcError("invalid_payload", "passkey rotate create request has unknown fields")
    }
    const vaultHost = requiredString(record.vaultHost, "vaultHost")
    if (vaultHost.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(vaultHost)) {
      throw new RpcError("invalid_payload", "vaultHost is invalid")
    }
    if (typeof record.expiresAtMs !== "number" || !Number.isFinite(record.expiresAtMs)) {
      throw new RpcError("invalid_payload", "expiresAtMs is invalid")
    }
    if (record.expiresAtMs <= Date.now()) {
      throw new RpcError("context_expired", "passkey rotation expired", true)
    }
    if (record.mode !== undefined && record.mode !== "add" && record.mode !== "replace") {
      throw new RpcError("invalid_payload", "passkey rotate mode is invalid")
    }
    if (record.twoKey !== undefined && record.twoKey !== true) {
      throw new RpcError("invalid_payload", "passkey rotate twoKey is invalid")
    }
    if (record.interactiveStep2 !== undefined && record.interactiveStep2 !== true) {
      throw new RpcError("invalid_payload", "passkey rotate interactiveStep2 is invalid")
    }
    let retriesRemaining: number | undefined
    if (Object.hasOwn(record, "retriesRemaining")) {
      if (
        typeof record.retriesRemaining !== "number" ||
        !Number.isInteger(record.retriesRemaining) ||
        record.retriesRemaining < 0 ||
        record.retriesRemaining > PASSKEY_ROTATE_MAX_CREATE_ATTEMPTS
      ) {
        throw new RpcError("invalid_payload", "retriesRemaining is invalid")
      }
      retriesRemaining = record.retriesRemaining
    }
    let prfSalt: string | undefined
    if (Object.hasOwn(record, "prfSalt")) {
      prfSalt = requiredString(record.prfSalt, "prfSalt")
      let decoded: Uint8Array
      try {
        decoded = base64ToBytes(prfSalt)
      } catch {
        throw new RpcError("invalid_payload", "prfSalt is invalid")
      }
      if (decoded.byteLength !== 32 || bytesToBase64(decoded) !== prfSalt) {
        throw new RpcError("invalid_payload", "prfSalt must be 32 canonical base64 bytes")
      }
    }
    let rejectedCredentialIds: string[] | undefined
    if (Object.hasOwn(record, "rejectedCredentialIds")) {
      if (!Array.isArray(record.rejectedCredentialIds) || record.rejectedCredentialIds.length > 10) {
        throw new RpcError("invalid_payload", "rejectedCredentialIds is invalid")
      }
      rejectedCredentialIds = record.rejectedCredentialIds.map((entry) => {
        const cid = requiredString(entry, "rejectedCredentialId")
        const decoded = base64ToBytes(cid)
        if (decoded.byteLength === 0 || decoded.byteLength > 1023 || bytesToBase64(decoded) !== cid) {
          throw new RpcError("invalid_payload", "rejectedCredentialId is invalid")
        }
        return cid
      })
    }
    const parsed = parsePasskeyRotateCreatePayload({
      rotationId: record.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: record.vaultUserHandle,
      authzRegistrationOptions: record.authzRegistrationOptions,
      ...(Object.hasOwn(record, "existingProviderId") ? { existingProviderId: record.existingProviderId } : {}),
      ...(Object.hasOwn(record, "uiContext") ? { uiContext: record.uiContext } : {}),
    })
    try {
      passkeyCreationOptions({
        rpId: rpId(),
        vaultUserHandle: parsed.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: parsed.authzRegistrationOptions,
      })
    } catch {
      throw new RpcError("invalid_payload", "passkey rotation registration options are invalid")
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: parsed.rotationId,
      ...(record.mode !== undefined ? { mode: record.mode as PasskeyRotateMode } : {}),
      ...(record.twoKey === true ? { twoKey: true as const } : {}),
      ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
      ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
      vaultHost,
      vaultUserHandle: parsed.vaultUserHandle,
      authzRegistrationOptions: parsed.authzRegistrationOptions,
      expiresAtMs: record.expiresAtMs,
      ...(prfSalt !== undefined ? { prfSalt } : {}),
      ...(rejectedCredentialIds !== undefined ? { rejectedCredentialIds } : {}),
      ...(retriesRemaining !== undefined ? { retriesRemaining } : {}),
      ...(record.interactiveStep2 === true ? { interactiveStep2: true as const } : {}),
    }
  }
  if (record.kind === "passkey-rotate-verify") {
    const requiredKeys = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"]
    const optionalKeys = ["uiContext"]
    if (
      !requiredKeys.every((key) => Object.hasOwn(record, key)) ||
      Object.keys(record).some((key) => !requiredKeys.includes(key) && !optionalKeys.includes(key))
    ) {
      throw new RpcError("invalid_payload", "passkey rotate verify request has unknown fields")
    }
    const parsed = parsePasskeyRotateVerifyPayload(
      {
        context: record.context,
        stagedNewWrapMeta: record.stagedNewWrapMeta,
        sampleRecord: record.sampleRecord,
        ...(Object.hasOwn(record, "uiContext") ? { uiContext: record.uiContext } : {}),
      },
      { origin: window.location.origin, hostname: window.location.hostname },
    )
    return {
      kind: "passkey-rotate-verify",
      context: parsed.context,
      stagedNewWrapMeta: parsed.stagedNewWrapMeta,
      sampleRecord: parsed.sampleRecord,
      ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
    }
  }
  if (record.kind !== undefined) throw new RpcError("invalid_payload", "authorization request kind is invalid")
  for (const key of Object.keys(record)) {
    if (!["prompt", "wrapMeta", "passkey", "keepOpen", "preferredCredentialId", "uiContext"].includes(key)) {
      throw new RpcError("invalid_payload", "authorization request has unknown fields")
    }
  }
  const passkey = record.passkey
  if (passkey !== "none" && passkey !== "unlock" && passkey !== "uv") {
    throw new RpcError("invalid_payload", "authorization passkey requirement is invalid")
  }
  if (record.keepOpen !== undefined && record.keepOpen !== true) throw new RpcError("invalid_payload", "authorization keepOpen is invalid")
  const preferredCredentialId = parseOptionalPreferredCredentialId(record.preferredCredentialId)
  const uiContext = parseOptionalUnlockUiContext(record.uiContext)
  assertBitcoinPromptLimits(record.prompt)
  return {
    prompt: decodeAuthorizationPrompt(record.prompt),
    wrapMeta: requiredString(record.wrapMeta, "wrapMeta"),
    passkey,
    ...(record.keepOpen === true ? { keepOpen: true as const } : {}),
    ...(preferredCredentialId !== undefined ? { preferredCredentialId } : {}),
    ...(uiContext !== undefined ? { uiContext } : {}),
  }
}

function authorizationWindowUrl(id: string): string {
  return ceremonyUrl("authorize", id, currentAppearance())
}

function orderedDriftedDiagnostics(
  byCopy: Map<number, PasskeyErrorDiagnostics>,
): PasskeyErrorDiagnostics[] {
  return Array.from(byCopy.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, diag]) => diag)
}

function isUnlockAbortOrCancelError(error: unknown): boolean {
  if (isWebAuthnCancellationError(error)) return true
  if (error instanceof RpcError) {
    return [
      "authorization_cancelled",
      "authorization_window_closed",
      "authorization_window_timeout",
      "operation_cancelled",
    ].includes(error.code)
  }
  return (
    error instanceof Error &&
    [
      "operation-cancelled",
      "operation-superseded",
      "passkey-cancelled",
      "vault-operation-aborted",
      "AbortError",
    ].includes(error.message)
  )
}

function validateDriftedDiagnostics(value: unknown): PasskeyErrorDiagnostics[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || value.length > 16) {
    throw new RpcError("authorization_result_invalid", "authorization result driftedDiagnostics is invalid")
  }
  const byCopy = new Map<number, PasskeyErrorDiagnostics>()
  const unindexed: PasskeyErrorDiagnostics[] = []
  for (const item of value) {
    const clean = sanitizeDiagnostics(item)
    if (!clean) {
      throw new RpcError("authorization_result_invalid", "authorization result driftedDiagnostics is invalid")
    }
    if (clean.copy_index !== undefined) {
      byCopy.set(clean.copy_index, clean)
    } else {
      unindexed.push(clean)
    }
  }
  const combined = [...orderedDriftedDiagnostics(byCopy), ...unindexed]
  return combined.length > 0 ? combined : undefined
}

function validateUnlockResult(record: Record<string, unknown>): TopLevelAuthorizationResult {
  if (
    record.kind !== "unlock" || !Object.hasOwn(record, "prfOutput") || !Object.hasOwn(record, "prfSalt") ||
    Object.keys(record).some((key) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags", "driftedCopyIndices", "driftedDiagnostics"].includes(key))
  ) {
    throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
  }
  if (record.uv !== undefined && typeof record.uv !== "boolean") {
    throw new RpcError("authorization_result_invalid", "authorization result uv is invalid")
  }
  let driftedCopyIndices: number[] | undefined
  if (record.driftedCopyIndices !== undefined) {
    if (!Array.isArray(record.driftedCopyIndices) || record.driftedCopyIndices.length > 16) {
      throw new RpcError("authorization_result_invalid", "authorization result driftedCopyIndices is invalid")
    }
    const seen = new Set<number>()
    for (const item of record.driftedCopyIndices) {
      if (typeof item !== "number" || !Number.isInteger(item) || item < 0 || item >= 16) {
        throw new RpcError("authorization_result_invalid", "authorization result driftedCopyIndices is invalid")
      }
      seen.add(item)
    }
    driftedCopyIndices = Array.from(seen).sort((a, b) => a - b)
  }
  const driftedDiagnostics = validateDriftedDiagnostics(record.driftedDiagnostics)
  const authFlags = sanitizeAuthFlags(record.authFlags)
  return {
    kind: "unlock",
    prfOutput: requiredString(record.prfOutput, "result.prfOutput"),
    prfSalt: requiredString(record.prfSalt, "result.prfSalt"),
    ...(record.credentialId !== undefined ? { credentialId: requiredString(record.credentialId, "result.credentialId") } : {}),
    ...(record.uv !== undefined ? { uv: record.uv } : {}),
    ...(authFlags ? { authFlags } : {}),
    ...(driftedCopyIndices && driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
    ...(driftedDiagnostics && driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
  }
}

function validateTopLevelAuthorizationResult(
  value: unknown,
  request: TopLevelAuthorizationRequest,
): TopLevelAuthorizationResult {
  const record = asRecord(value)
  if (!record) throw new RpcError("authorization_result_invalid", "authorization result is invalid")
  if ("kind" in request) {
    if (request.kind === "protected-hd-wallet") return parseHdAuthorizationResult(record, request)
    if (request.kind === "protected-display") {
      if (record.kind !== "displayed" || Object.keys(record).length !== 1) throw new RpcError("authorization_result_invalid", "display result is invalid")
      return { kind: "displayed" }
    }
    if (request.kind === "signing-policy-downgrade" || request.kind === "standard-reveal") {
      if (request.prfProbe) {
        if (
          record.kind !== "assertion" ||
          !Object.hasOwn(record, "assertion") ||
          !Object.hasOwn(record, "prfProbe") ||
          Object.keys(record).length !== 3
        ) {
          throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
        }
        return {
          kind: "assertion",
          assertion: record.assertion as SerializedCredential,
          prfProbe: parseStandardUvPrfProbeResult(record.prfProbe),
        }
      }
      if (record.kind !== "assertion" || !Object.hasOwn(record, "assertion") || Object.keys(record).length !== 2) {
        throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
      }
      return { kind: "assertion", assertion: record.assertion as SerializedCredential }
    }
    if (request.kind === "standard-upgrade" || request.kind === "standard-upgrade-key") {
      if (request.prfUnlock) {
        if (
          record.kind !== "standard-upgrade-unlock" ||
          !Object.hasOwn(record, "assertion") ||
          !Object.hasOwn(record, "prfOutput") ||
          !Object.hasOwn(record, "prfSalt") ||
          Object.keys(record).length !== 4
        ) {
          throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
        }
        return {
          kind: "standard-upgrade-unlock",
          assertion: record.assertion as SerializedCredential,
          prfOutput: requiredString(record.prfOutput, "result.prfOutput"),
          prfSalt: requiredString(record.prfSalt, "result.prfSalt"),
        }
      }
      if (record.kind !== "assertion" || !Object.hasOwn(record, "assertion") || Object.keys(record).length !== 2) {
        throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
      }
      return { kind: "assertion", assertion: record.assertion as SerializedCredential }
    }
    if (request.kind === "standard-upgrade-key-verify") return validateUnlockResult(record)
    if (request.kind === "passkey-rotate-authorize" || request.kind === "passkey-rotate-verify") {
      if (
        record.kind !== "passkey-rotate-unlock" ||
        !Object.hasOwn(record, "assertion") ||
        !Object.hasOwn(record, "prfOutput") ||
        !Object.hasOwn(record, "prfSalt") ||
        Object.keys(record).length !== 4
      ) {
        throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
      }
      return {
        kind: "passkey-rotate-unlock",
        assertion: record.assertion as SerializedCredential,
        prfOutput: requiredString(record.prfOutput, "result.prfOutput"),
        prfSalt: requiredString(record.prfSalt, "result.prfSalt"),
      }
    }
    if (request.kind === "passkey-rotate-create") {
      if (
        record.kind !== "passkey-rotate-created" ||
        !Object.hasOwn(record, "credentialId") ||
        !Object.hasOwn(record, "registration") ||
        !Object.hasOwn(record, "prfOutput") ||
        !Object.hasOwn(record, "prfSalt") ||
        Object.keys(record).length !== 5 ||
        typeof record.registration !== "object" ||
        record.registration === null
      ) {
        throw new RpcError("authorization_result_invalid", "authorization result kind is invalid")
      }
      const prfOutput = record.prfOutput instanceof Uint8Array
        ? record.prfOutput
        : requiredString(record.prfOutput, "result.prfOutput")
      const prfSalt = record.prfSalt instanceof Uint8Array
        ? record.prfSalt
        : requiredString(record.prfSalt, "result.prfSalt")
      return {
        kind: "passkey-rotate-created",
        credentialId: requiredString(record.credentialId, "result.credentialId"),
        registration: record.registration as AuthzRegistration,
        prfOutput,
        prfSalt,
      }
    }
    throw new RpcError("authorization_result_invalid", "authorization request kind is invalid")
  }
  if (record.kind === "confirmed") return { kind: "confirmed" }
  return validateUnlockResult(record)
}

/**
 * Runs one authorization in a top-level sandbox window. Without a preopened id
 * this frame opens the window itself, which requires a user activation here.
 * With a preopened id the parent already opened the window; it is paired by
 * the first sandbox-origin `authorization-ready` that carries that id.
 * With `onKeepOpen`, an approved window stays open and its handle is handed
 * over before the result: exactly one follow-up may then pair with its id.
 */
function requestTopLevelAuthorization(
  request: TopLevelAuthorizationRequest,
  signal?: AbortSignal,
  preopenedId?: string,
  options: {
    onKeepOpen?: (handle: AuthorizationWindowHandle) => void
    /** Called when an interactive Step-2 popup expires so the host can later resolve its unknown state. */
    onExpiredWindow?: (handle: AuthorizationWindowHandle) => void
    /** The kept-open window behind `preopenedId`: watched for closing, and the only source it pairs with. */
    knownTarget?: Window
    /** Called once the request has been handed to the window. */
    onPosted?: () => void
    /** Interactive Step-2 channel handler (strictly origin- and source-bound to the paired top-level popup). */
    onStep2Message?: (
      message: PasskeyRotateStep2InboundMessage,
      controls: {
        post: (outbound: PasskeyRotateStep2OutboundMessage) => void
        resolve: (result: TopLevelAuthorizationResult, keepWindow?: boolean) => void
        reject: (error: unknown, keepWindow?: boolean) => void
        getHandle: () => AuthorizationWindowHandle | undefined
      },
    ) => void
  } = {},
): Promise<TopLevelAuthorizationResult> {
  const { onKeepOpen, onExpiredWindow, knownTarget, onPosted, onStep2Message } = options
  throwIfAborted(signal)
  const keepOpen = Boolean(onKeepOpen) && (!("kind" in request) || request.kind === "passkey-rotate-authorize")
  const hd = "kind" in request && request.kind === "protected-hd-wallet" ? request : undefined
  const sr = "kind" in request && request.kind === "standard-reveal" ? request : undefined
  const su = "kind" in request && request.kind === "standard-upgrade" ? request : undefined
  const suk = "kind" in request && request.kind === "standard-upgrade-key" ? request : undefined
  const sukv = "kind" in request && request.kind === "standard-upgrade-key-verify" ? request : undefined
  const pra = "kind" in request && request.kind === "passkey-rotate-authorize" ? request : undefined
  const prc = "kind" in request && request.kind === "passkey-rotate-create" ? request : undefined
  const prv = "kind" in request && request.kind === "passkey-rotate-verify" ? request : undefined
  if (hd) hdRemainingMs(hd)
  if (sr) standardRevealRemainingMs(sr.context)
  if (su) standardUpgradeRemainingMs(su.context)
  if (suk) standardUpgradeKeyRemainingMs(suk.context.expiresAt)
  if (sukv) standardUpgradeKeyRemainingMs(sukv.context.expiresAt, Date.now(), 330_000)
  if (pra) passkeyRotateRemainingMs(pra.context.expiresAt)
  if (prc && (!Number.isFinite(prc.expiresAtMs) || prc.expiresAtMs <= Date.now())) {
    throw new RpcError("context_expired", "passkey rotation expired", true)
  }
  if (prv) passkeyRotateRemainingMs(prv.context.expiresAt)
  const id = preopenedId ?? randomId()
  const popupName = `avibe-vault-authorization-${id}`

  return new Promise((resolve, reject) => {
    let popup: Window | null = null
    let settled = false
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let closedId: ReturnType<typeof setInterval> | null = null
    let closeGraceTimer: ReturnType<typeof setTimeout> | null = null
    let pairingTimer: ReturnType<typeof setTimeout> | null = null
    let sawUnlockMismatch = false
    let lastUnlockMismatchDiagnostics: PasskeyErrorDiagnostics | undefined
    const recordedUnlockDriftedSet = new Set<number>()
    const recordedUnlockDriftedDiagnosticsByCopy = new Map<number, PasskeyErrorDiagnostics>()
    const recordedUnlockUnindexedDiagnostics: PasskeyErrorDiagnostics[] = []
    const buildRecordedUnlockMismatchError = (
      overrideLastDiagnostics?: PasskeyErrorDiagnostics,
    ): RpcError => {
      const driftedCopyIndices = Array.from(recordedUnlockDriftedSet).sort((a, b) => a - b)
      const driftedDiagnostics = [
        ...orderedDriftedDiagnostics(recordedUnlockDriftedDiagnosticsByCopy),
        ...recordedUnlockUnindexedDiagnostics,
      ]
      return new RpcError(
        "passkey_prf_mismatch",
        undefined,
        false,
        overrideLastDiagnostics ?? lastUnlockMismatchDiagnostics,
        {
          ...(driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
          ...(driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
        },
      )
    }
    const rejectOrRecordedUnlockMismatch = (fallback: unknown): void => {
      if (sawUnlockMismatch && isUnlockAbortOrCancelError(fallback)) {
        reject(buildRecordedUnlockMismatchError())
        return
      }
      if (
        sawUnlockMismatch &&
        fallback instanceof RpcError &&
        fallback.code === "passkey_prf_mismatch" &&
        !fallback.driftedCopyIndices
      ) {
        reject(buildRecordedUnlockMismatchError(fallback.diagnostics))
        return
      }
      reject(fallback)
    }
    const expireInteractiveStep2Popup = (madePasskey?: boolean): boolean => {
      const isInteractiveStep2 = Boolean(prc && prc.interactiveStep2)
      const isTwoKeyVerify = Boolean(prv && prv.context.mode !== undefined)
      if (!((isInteractiveStep2 || isTwoKeyVerify) && popup && !popup.closed)) return false
      const flow: PasskeyRotateMode = isInteractiveStep2 ? (prc!.mode ?? "replace") : prv!.context.mode!
      const effectiveMadePasskey = isTwoKeyVerify ? true : madePasskey
      try {
        popup.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: BUILD,
            id,
            outcome: "unknown",
            flow,
          } satisfies AuthorizationChannelMessage,
          window.location.origin,
        )
      } catch {
        // ignore
      }
      const target = popup
      const expiredHandle: AuthorizationWindowHandle = {
        id,
        target,
        isOpen: () => !target.closed,
        dismiss: () => {
          try {
            if (!target.closed) {
              target.postMessage(
                { type: "authorization-dismiss", build: BUILD, id } satisfies AuthorizationChannelMessage,
                window.location.origin,
              )
            }
          } catch {
            // ignore
          }
        },
      }
      // Leave the fail-safe `unknown` expired screen visible in the top-level window
      // until the Avibe host confirms via resolvePasskeyRotateExpired (Product hard rule).
      finish(() => {
        onExpiredWindow?.(expiredHandle)
        reject(
          new RpcError(
            "passkey_rotate_expired",
            "passkey rotation expired",
            true,
            undefined,
            typeof effectiveMadePasskey === "boolean" ? { madePasskey: effectiveMadePasskey } : undefined,
          ),
        )
      }, true)
      return true
    }
    const abort = (): void => {
      const reason = operationAbortReason(signal!)
      if (reason instanceof RpcError && (reason.code === "passkey_rotate_expired" || reason.code === "context_expired")) {
        if (expireInteractiveStep2Popup(reason.madePasskey)) return
      }
      finish(() => rejectOrRecordedUnlockMismatch(reason))
    }
    const unload = (): void =>
      finish(() => rejectOrRecordedUnlockMismatch(new RpcError("authorization_cancelled", "requesting sandbox was unloaded", true)))
    const windowClosed = (): RpcError => new RpcError("authorization_window_closed", "authorization window was closed", true)
    const watchPopup = (target: Window): void => {
      popup = target
      closedId = setInterval(() => {
        if (!target.closed || closeGraceTimer) return
        // Mobile Safari may freeze the opener while the popup is foregrounded. The popup can
        // post and close before the queued message is delivered when the opener resumes, so
        // keep a short grace period and let the id-gated message win if it arrives.
        closeGraceTimer = setTimeout(() => finish(() => rejectOrRecordedUnlockMismatch(windowClosed())), 2500)
      }, 500)
    }
    const onMessage = (event: MessageEvent): void => {
      if (event.origin !== window.location.origin) return
      const message = event.data as AuthorizationChannelMessage | undefined
      if (!message || message.id !== id || !sameBuild(message.build)) return
      if (!popup && preopenedId && message.type === "authorization-ready" && event.source) {
        if (pairingTimer) clearTimeout(pairingTimer)
        pairingTimer = null
        watchPopup(event.source as Window)
      }
      if (event.source !== popup) return
      if (message.type === "authorization-ready") {
        if (pairingTimer) clearTimeout(pairingTimer)
        pairingTimer = null
        try {
          const outbound: TopLevelAuthorizationRequest =
            keepOpen && (!("kind" in request) || request.kind === "passkey-rotate-authorize")
              ? { ...request, keepOpen: true as const }
              : request
          popup?.postMessage(
            {
              type: "authorization-request",
              build: BUILD,
              id,
              request: serializeAuthorizationRequest(outbound),
            } satisfies AuthorizationChannelMessage,
            window.location.origin,
          )
          onPosted?.()
        } catch (error) {
          finish(() => reject(error))
        }
      } else if (message.type === "authorization-approved") {
        try {
          const result = validateTopLevelAuthorizationResult(message.result, request)
          if (keepOpen && onKeepOpen) {
            const target = popup!
            const handle: AuthorizationWindowHandle = {
              id,
              target,
              isOpen: () => !target.closed,
              dismiss: () => {
                try {
                  if (!target.closed) target.postMessage({ type: "authorization-dismiss", build: BUILD, id } satisfies AuthorizationChannelMessage, window.location.origin)
                } catch {
                  // The window may already be gone; it also closes itself if no follow-up arrives.
                }
              },
            }
            finish(() => { onKeepOpen(handle); resolve(result) }, true)
          } else finish(() => resolve(result))
        } catch (error) {
          finish(() => reject(error))
        }
      } else if (message.type === "authorization-unlock-mismatch") {
        if (!("kind" in request) && request.passkey === "unlock") {
          sawUnlockMismatch = true
          const cleanDiag = sanitizeDiagnostics(message.diagnostics)
          lastUnlockMismatchDiagnostics = cleanDiag
          const idx =
            cleanDiag?.copy_index ??
            (typeof message.copyIndex === "number" &&
            Number.isInteger(message.copyIndex) &&
            message.copyIndex >= 0 &&
            message.copyIndex < 16
              ? message.copyIndex
              : undefined)
          if (idx !== undefined) {
            recordedUnlockDriftedSet.add(idx)
            if (cleanDiag) recordedUnlockDriftedDiagnosticsByCopy.set(idx, cleanDiag)
          } else if (cleanDiag) {
            recordedUnlockUnindexedDiagnostics.push(cleanDiag)
          }
        }
      } else if (message.type === "authorization-error") {
        const isKeepExpired =
          message.code === "passkey_rotate_expired" &&
          popup &&
          !popup.closed &&
          ((prc && prc.interactiveStep2) || (prv && prv.context.mode !== undefined))
        if (isKeepExpired) {
          const target = popup!
          const expiredHandle: AuthorizationWindowHandle = {
            id,
            target,
            isOpen: () => !target.closed,
            dismiss: () => {
              try {
                if (!target.closed) {
                  target.postMessage(
                    { type: "authorization-dismiss", build: BUILD, id } satisfies AuthorizationChannelMessage,
                    window.location.origin,
                  )
                }
              } catch { /* ignore */ }
            },
          }
          finish(() => {
            onExpiredWindow?.(expiredHandle)
            reject(
              new RpcError(
                "passkey_rotate_expired",
                message.message,
                Boolean(message.retryable),
                message.diagnostics,
                typeof message.madePasskey === "boolean" ? { madePasskey: message.madePasskey } : undefined,
              ),
            )
          }, true)
          return
        }
        finish(
          () =>
            rejectOrRecordedUnlockMismatch(
              new RpcError(
                message.code,
                message.message,
                Boolean(message.retryable),
                message.diagnostics,
                {
                  ...(typeof message.madePasskey === "boolean" ? { madePasskey: message.madePasskey } : {}),
                  ...(message.driftedCopyIndices ? { driftedCopyIndices: message.driftedCopyIndices } : {}),
                  ...(message.driftedDiagnostics ? { driftedDiagnostics: message.driftedDiagnostics } : {}),
                },
              ),
            ),
        )
      } else if (
        message.type === "passkey-rotate-step2-created-notice" ||
        message.type === "passkey-rotate-step2-attempt" ||
        message.type === "passkey-rotate-step2-error" ||
        message.type === "passkey-rotate-step2-confirm-legacy-apple" ||
        message.type === "passkey-rotate-step2-revoke"
      ) {
        if (!onStep2Message) {
          if (message.type === "passkey-rotate-step2-attempt") {
            if (message.prfOutput instanceof Uint8Array) message.prfOutput.fill(0)
            if (message.prfSalt instanceof Uint8Array) message.prfSalt.fill(0)
          }
          return
        }
        const makeHandle = (): AuthorizationWindowHandle | undefined => {
          if (!popup) return undefined
          const target = popup
          return {
            id,
            target,
            isOpen: () => !target.closed,
            dismiss: () => {
              try {
                if (!target.closed) {
                  target.postMessage(
                    { type: "authorization-dismiss", build: BUILD, id } satisfies AuthorizationChannelMessage,
                    window.location.origin,
                  )
                }
              } catch {
                // ignore
              }
            },
          }
        }
        onStep2Message(message, {
          post: (outbound) => {
            try {
              if (popup && !popup.closed) {
                popup.postMessage({ ...outbound, build: BUILD } satisfies AuthorizationChannelMessage, window.location.origin)
              }
            } catch {
              // Popup may already be closed.
            }
          },
          resolve: (result, keepWindow = false) => {
            const handle = keepWindow ? makeHandle() : undefined
            finish(() => {
              if (handle && onKeepOpen) onKeepOpen(handle)
              resolve(result)
            }, keepWindow)
          },
          reject: (error, keepWindow = false) => {
            const handle = keepWindow ? makeHandle() : undefined
            finish(() => {
              if (handle && onExpiredWindow) onExpiredWindow(handle)
              reject(error)
            }, keepWindow)
          },
          getHandle: makeHandle,
        })
      }
    }
    const finish = (callback: () => void, keepWindow = false): void => {
      if (settled) return
      settled = true
      if (timeoutId) clearTimeout(timeoutId)
      if (closedId) clearInterval(closedId)
      if (closeGraceTimer) clearTimeout(closeGraceTimer)
      if (pairingTimer) clearTimeout(pairingTimer)
      window.removeEventListener("message", onMessage)
      window.removeEventListener("pagehide", unload)
      signal?.removeEventListener("abort", abort)
      try {
        if (!keepWindow && popup && !popup.closed) popup.close()
      } catch {
        // The popup is same-origin, but closing can still throw during teardown.
      }
      callback()
    }

    window.addEventListener("message", onMessage)
    window.addEventListener("pagehide", unload, { once: true })
    if (preopenedId && knownTarget) {
      if (knownTarget.closed) {
        finish(() => reject(windowClosed()))
        return
      }
      watchPopup(knownTarget)
      pairingTimer = setTimeout(() => finish(() => reject(windowClosed())), AUTHORIZATION_WINDOW_PAIRING_TIMEOUT_MS)
    } else if (preopenedId) {
      pairingTimer = setTimeout(() => finish(() => reject(windowClosed())), AUTHORIZATION_WINDOW_PAIRING_TIMEOUT_MS)
    } else {
      const opened = window.open(authorizationWindowUrl(id), popupName, "popup,width=520,height=760")
      if (!opened) {
        finish(() => reject(new RpcError("authorization_popup_blocked", "authorization window was blocked", true)))
        return
      }
      opened.focus()
      watchPopup(opened)
    }
    timeoutId = setTimeout(
      () => {
        if (expireInteractiveStep2Popup()) return
        finish(() =>
          rejectOrRecordedUnlockMismatch(new RpcError("authorization_window_timeout", "authorization window timed out", true)),
        )
      },
      hd
        ? hdRemainingMs(hd)
        : sr
          ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, standardRevealRemainingMs(sr.context))
          : su
            ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, standardUpgradeRemainingMs(su.context))
            : suk
              ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, standardUpgradeKeyRemainingMs(suk.context.expiresAt))
              : sukv
                ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, standardUpgradeKeyRemainingMs(sukv.context.expiresAt, Date.now(), 330_000))
                : pra
                  ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, passkeyRotateRemainingMs(pra.context.expiresAt))
                  : prc
                    ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, Math.max(1, prc.expiresAtMs - Date.now()))
                    : prv
                      ? Math.min(AUTHORIZATION_WINDOW_TIMEOUT_MS, passkeyRotateRemainingMs(prv.context.expiresAt))
                      : AUTHORIZATION_WINDOW_TIMEOUT_MS,
    )
    if (signal) {
      if (signal.aborted) {
        abort()
        return
      }
      signal.addEventListener("abort", abort, { once: true })
    }
  })
}

function grantDurationText(seconds: number): TextSpec {
  if (seconds === 0) return "context.oneTime"
  if (seconds % 60 === 0) return i18nText("context.minutes", { count: seconds / 60 })
  return i18nText("context.seconds", { count: seconds })
}

/**
 * The daemon-signed request rows. A signing request reuses the same fields with
 * wording that fits it: what the request returns, and the name it asked for the
 * key by. Release and reveal keep their established wording.
 */
function signedDisplayConfirmationDetails(
  display: SignedOperationContext["display"],
  recipient?: { agentFingerprint?: string; grantId?: string },
  purpose: "access" | "sign" = "access",
): ConfirmationDetails {
  const rows: ConfirmationDetails["rows"] = []
  if (display.sessionLabel) rows.push({ label: "context.session", value: rawText(display.sessionLabel) })
  if (display.reason) rows.push({ label: "context.reason", value: rawText(display.reason) })
  if (display.command) rows.push({ label: "context.command", value: rawText(display.command), variant: "command" })
  if (display.egress) rows.push({ label: purpose === "sign" ? "context.signReturns" : "context.egress", value: rawText(display.egress) })
  const sourceValues = [
    ...(display.source?.env?.map((entry) => rawText(`${t(purpose === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${entry}`)) ?? []),
    ...(display.source?.tags?.map((entry) => rawText(`${t("context.sourceTag")}: ${entry}`)) ?? []),
    ...(display.source?.skills?.map((entry) => rawText(`${t("context.sourceSkill")}: ${entry}`)) ?? []),
  ]
  if (sourceValues.length > 0) rows.push({ label: "context.source", values: sourceValues, variant: "chips" })
  if (recipient?.agentFingerprint) {
    rows.push({ label: "context.agent", value: rawText(recipient.agentFingerprint), variant: "mono" })
  }
  if (recipient?.grantId) rows.push({ label: "context.grant", value: rawText(recipient.grantId), variant: "mono" })
  if (display.grantTtlSeconds !== undefined) {
    rows.push({ label: "context.agentAccess", value: grantDurationText(display.grantTtlSeconds) })
  }
  rows.push({
    label: "context.secrets",
    values: display.secrets.map((secret) =>
      rawText(`${secret.name} · ${t(secret.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`),
    ),
    variant: "chips",
    tone: "warning",
  })
  return { rows }
}

type VmkOperation<T> = (vmk: Uint8Array, wrapMeta: string, session: UnlockedVmkSession) => Promise<T> | T

function isAuthorizationWindowClosed(error: unknown): boolean {
  return error instanceof RpcError && error.code === "authorization_window_closed"
}

/**
 * Shows a decrypted secret in the secure window: the kept-open approving window
 * when it is still open, otherwise a fresh one opened from a click on a frame
 * card that carries no value (a requesting page frozen behind its window, as on
 * iOS, resumes only after that window closes).
 */
async function displayInSecureWindow(
  request: DisplayTopLevelAuthorizationRequest,
  kept: AuthorizationWindowHandle | undefined,
  signal: AbortSignal,
  onDelivered: () => void,
): Promise<void> {
  let delivered = false
  const posted = (): void => { delivered = true; onDelivered() }
  // Once the values reached the window, closing it, its limit, or a newer request
  // taking the slot is how a display ends: a normal end, which keeps the vault as
  // Done would (a reveal that unlocked the vault must not lock it on the way out).
  const finished = (error: unknown): boolean =>
    delivered && ((error instanceof RpcError && (error.code === "authorization_window_closed" || error.code === "authorization_window_timeout"))
      || (error instanceof Error && error.message === "operation-superseded"))
  // Either window holds the exclusive slot, so a newer operation ends this display.
  if (kept?.isOpen()) {
    const shown = await runExclusiveOperation(async (slot) => {
      const merged = mergedAbortSignal([slot, signal])
      try {
        await requestTopLevelAuthorization(request, merged.signal, kept.id, { knownTarget: kept.target, onPosted: posted })
        return true
      } catch (error) {
        if (finished(error)) return true
        if (delivered || !isAuthorizationWindowClosed(error)) throw error
        return false
      } finally { merged.cleanup() }
    })
    if (shown) return
  }
  try {
    await runExclusiveOperation(async (slot) => {
      const merged = mergedAbortSignal([slot, signal])
      try {
        await confirmOperationInActiveSlot(
          { title: "reveal.openWindowTitle", subtitle: rawText(request.name), body: request.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
          merged.signal,
          undefined,
          async () => {
            try {
              await requestTopLevelAuthorization(request, merged.signal, undefined, { onPosted: posted })
            } catch (error) {
              if (!finished(error)) throw error
            }
          },
        )
      } finally { merged.cleanup() }
    })
  } catch (error) {
    // The card's own slot is what a newer request takes: after the hand-over that
    // is the same normal end as in the kept window.
    if (!finished(error)) throw error
  }
}

function isVaultLockedError(error: unknown): boolean {
  return error instanceof Error && error.message === "vault-locked"
}

function isVaultOperationAbortedError(error: unknown): boolean {
  return error instanceof Error && error.message === "vault-operation-aborted"
}

function shouldRetryAfterAuthorizationLockRace(error: unknown, wrapMeta: string): boolean {
  if (isVaultLockedError(error)) return true
  return isVaultOperationAbortedError(error) && vaultStatus(wrapMeta).state === "locked"
}

async function unlockForOperation(wrapMeta: string, policy: VaultSessionPolicy = currentVaultSessionPolicy(), abortSignal?: AbortSignal): Promise<void> {
  await unlockVmkFromPasskeyPrf({ wrapMeta, currentRpId: rpId(), policy, abortSignal })
}

async function unlockForOperationExclusive(wrapMeta: string, policy: VaultSessionPolicy = currentVaultSessionPolicy()): Promise<void> {
  await runExclusiveOperation((signal) => unlockForOperation(wrapMeta, policy, signal))
}

async function confirmAndUnlockForAuthorization(input: AuthorizationPrompt & {
  wrapMeta: string
  keepOpen?: (handle: AuthorizationWindowHandle) => void
  policy: VaultSessionPolicy
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
  abortSignal?: AbortSignal
  onUnlocked?: (snapshot: VaultOperationSnapshot) => void
  parentSurface?: () => RpcRequestContext["surface"] | undefined
  authorizationWindow?: RpcRequestContext["takeAuthorizationWindow"]
}): Promise<AuthorizationUnlockMeta> {
  let committed: VaultOperationSnapshot | undefined
  try {
    return await confirmAuthorizationCard({ ...input, passkey: "unlock",
      ...(input.abortSignal ? { onUnlocked: (snapshot: VaultOperationSnapshot) => { committed = snapshot; input.onUnlocked?.(snapshot) } } : {}),
    })
  } catch (error) {
    if (input.abortSignal) {
      committed?.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
      committed?.release()
    } else if (vaultStatus(input.wrapMeta).state === "unlocked") lockVault({ broadcast: true, reason: "manual-lock" })
    throw error
  } finally {
    if (!input.onUnlocked) committed?.release()
  }
}

async function withSelfCustodyVmk<T>(wrapMeta: string | undefined, operation: VmkOperation<T>): Promise<T> {
  const state = vaultStatus(wrapMeta).state
  if (state !== "unlocked") {
    if (!wrapMeta) throw new Error("vault-locked")
    await unlockForOperationExclusive(wrapMeta)
  }
  // A named root binds the VMK copy to it for the whole operation.
  return await withUnlockedVmk(operation, { renewOnSuccess: true, ...(wrapMeta ? { expectedWrapMeta: wrapMeta } : {}) })
}

async function withTierAuthorizedVmk<T extends Record<string, unknown>>(input: {
  tier: RiskTier
  wrapMeta: string
  preferredCredentialId?: string
  uiContext?: UnlockUiContext
  parentSurface?: () => RpcRequestContext["surface"] | undefined
  authorizationWindow?: RpcRequestContext["takeAuthorizationWindow"]
  lockedPrompt: AuthorizationPrompt
  buildPrompt: (vmk: Uint8Array, wrapMeta: string, session: UnlockedVmkSession) => Promise<AuthorizationPrompt> | AuthorizationPrompt
  operation: VmkOperation<T>
  bindRoot?: boolean
  beforeSuccess?: () => Promise<void> | void
  /** Keep the approving window open for one follow-up of this operation. */
  keepOpen?: (handle: AuthorizationWindowHandle) => void
  onUnlockMeta?: (meta: AuthorizationUnlockMeta) => void
}): Promise<T & AuthorizationUnlockMeta> {
  // Bound operations compare the remembered root before observing a supplied
  // one; legacy callers retain their historical status/root observation path.
  const initialState: VaultState = vaultStatus(input.bindRoot ? undefined : input.wrapMeta).state
  const policy = currentVaultSessionPolicy()
  const plan = resolveAuthorizationPlan({ tier: input.tier, vaultState: initialState, policy })
  let unlockedForThisOperation = false
  let unlockSnapshot: VaultOperationSnapshot | undefined
  let unlockMeta: AuthorizationUnlockMeta | undefined

  const confirmAndUnlock = async (): Promise<void> => {
    const snapshot = input.bindRoot ? beginVaultOperationSnapshot(input.wrapMeta) : undefined
    try {
      unlockMeta = await confirmAndUnlockForAuthorization({
        ...input.lockedPrompt,
        wrapMeta: input.wrapMeta,
        policy,
        ...(input.preferredCredentialId !== undefined ? { preferredCredentialId: input.preferredCredentialId } : {}),
        ...(input.uiContext !== undefined ? { uiContext: input.uiContext } : {}),
        ...(snapshot ? { abortSignal: snapshot.signal, onUnlocked: (owner: VaultOperationSnapshot) => { unlockSnapshot = owner } } : {}),
        ...(input.keepOpen ? { keepOpen: input.keepOpen } : {}),
        parentSurface: input.parentSurface,
        authorizationWindow: input.authorizationWindow,
      })
      input.onUnlockMeta?.(unlockMeta)
      unlockedForThisOperation = true
    } finally { snapshot?.release() }
  }

  const withDrifted = (value: T): T & AuthorizationUnlockMeta =>
    withAuthorizationUnlockMeta(value, unlockMeta)

  const runWithCurrentVmk = async (passkey: Exclude<PasskeyRequirement, "unlock">, alreadyConfirmed = false): Promise<T> => {
    let completed = false
    try {
      unlockSnapshot?.assertCurrent()
      const result = await withUnlockedVmk(
        async (vmk, wrapMeta, session) => {
          const prompt = await input.buildPrompt(vmk, wrapMeta, session)
          if (plan.confirm && !alreadyConfirmed) {
            await confirmAuthorizationCard({
              ...prompt,
              wrapMeta,
              passkey,
              abortSignal: session.signal,
              ...(input.keepOpen ? { keepOpen: input.keepOpen } : {}),
              parentSurface: input.parentSurface,
              authorizationWindow: input.authorizationWindow,
            })
            session.assertCurrent()
          }
          return input.operation(vmk, wrapMeta, session)
        },
        { renewOnSuccess: plan.renewOnSuccess, beforeSuccess: input.beforeSuccess,
          ...(input.bindRoot ? { expectedWrapMeta: input.wrapMeta } : {}) },
      )
      completed = true
      return result
    } catch (error) {
      if (!input.bindRoot && unlockedForThisOperation && !completed && vaultStatus().state === "unlocked") {
        lockVault({ broadcast: true, reason: "manual-lock" })
      }
      throw error
    }
  }

  try {
    if (plan.passkey === "unlock") {
      await confirmAndUnlock()
      return withDrifted(await runWithCurrentVmk("none", true))
    }
    return withDrifted(await runWithCurrentVmk(plan.passkey === "uv" ? "uv" : "none"))
  } catch (error) {
    if (!input.bindRoot && plan.passkey !== "unlock" && shouldRetryAfterAuthorizationLockRace(error, input.wrapMeta)) {
      await confirmAndUnlock()
      return withDrifted(await runWithCurrentVmk("none", true))
    }
    if (input.bindRoot) unlockSnapshot?.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
    throw error
  } finally {
    unlockSnapshot?.release()
  }
}

function rpcFailure(error: unknown, fallbackCode: string): RpcError {
  if (error instanceof RpcError) return error
  if (isWebAuthnCancellationError(error)) return new RpcError("passkey_cancelled", "passkey-cancelled", true)
  const message = error instanceof Error ? error.message : fallbackCode
  switch (message) {
    case "operation-cancelled":
      return new RpcError("authorization_cancelled", message, true)
    case "passkey-cancelled":
      return new RpcError("passkey_cancelled", message, true)
    case "passkey-prf-unavailable":
      return new RpcError("passkey_prf_unavailable", message)
    case "passkey-not-configured":
      return new RpcError("passkey_not_configured", message)
    case "passkey-multiple-not-supported":
      return new RpcError("passkey_multiple_not_supported", message)
    case "passkey-prf-salt-mismatch":
      return new RpcError("passkey_prf_salt_mismatch", message)
    case "passkey-preferred-credential-not-found":
      return new RpcError("passkey_preferred_credential_not_found", message)
    case "vault-operation-aborted":
      return new RpcError("vault_operation_aborted", message, true)
    default:
      return new RpcError(fallbackCode, message)
  }
}

function encodeSetupRequest(request: SetupRequest): string {
  return bytesToBase64(new TextEncoder().encode(JSON.stringify(request)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")
}

function decodeSetupRequest(value: string): SetupRequest {
  return setupRequest(JSON.parse(new TextDecoder().decode(base64ToBytes(value))))
}

function setupWindowUrl(id: string, request: SetupRequest): string {
  // Only public bootstrap metadata; never keys, PRF output, or plaintext.
  return ceremonyUrl("setup", id, currentAppearance(), { req: encodeSetupRequest(request) })
}

function validateTopLevelSetupResult(result: unknown): TopLevelSetupResult {
  const record = asRecord(result)
  return {
    credentialId: requiredString(record.credentialId, "credentialId"),
    ...(record.authzRegistration !== undefined ? { authzRegistration: record.authzRegistration as AuthzRegistration } : {}),
  }
}

function setupResultStorageKey(id: string): string {
  return `${SETUP_RESULT_STORAGE_PREFIX}${id}`
}

function setupErrorStorageKey(id: string): string {
  return `${SETUP_ERROR_STORAGE_PREFIX}${id}`
}

function clearStoredSetupOutcome(id: string): void {
  try {
    localStorage.removeItem(setupResultStorageKey(id))
    localStorage.removeItem(setupErrorStorageKey(id))
  } catch {
    // BroadcastChannel remains the fallback when localStorage is unavailable.
  }
}

function writeStoredSetupResult(id: string, result: TopLevelSetupResult): void {
  try {
    localStorage.setItem(setupResultStorageKey(id), JSON.stringify({ build: BUILD, result }))
    localStorage.removeItem(setupErrorStorageKey(id))
  } catch {
    // BroadcastChannel remains the fallback when localStorage is unavailable.
  }
}

function writeStoredSetupError(id: string, failure: RpcError): void {
  try {
    localStorage.setItem(
      setupErrorStorageKey(id),
      JSON.stringify({ build: BUILD, code: failure.code, message: failure.message, retryable: failure.retryable }),
    )
    localStorage.removeItem(setupResultStorageKey(id))
  } catch {
    // BroadcastChannel remains the fallback when localStorage is unavailable.
  }
}

function requestTopLevelCredentialCreation(request: SetupRequest): Promise<TopLevelSetupResult> {
  if (window.self === window.top) {
    return createPasskeyCredential({
      rpId: rpId(),
      vaultUserHandle: request.vaultUserHandle,
      displayName: request.displayName,
      authzCreationOptions: request.authzCreationOptions,
    })
  }

  const id = randomId()
  const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(`${SETUP_CHANNEL_PREFIX}${id}`)
  let popup: Window | null = null
  clearStoredSetupOutcome(id)

  return new Promise((resolve, reject) => {
    let settled = false
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let closedId: ReturnType<typeof setInterval> | null = null
    let closeGraceTimer: ReturnType<typeof setTimeout> | null = null
    const unload = (): void => finish(() => reject(new RpcError("setup_window_closed", "requesting sandbox was unloaded", true)))
    const finish = (callback: () => void): void => {
      if (settled) return
      settled = true
      if (timeoutId) clearTimeout(timeoutId)
      if (closedId) clearInterval(closedId)
      if (closeGraceTimer) clearTimeout(closeGraceTimer)
      window.removeEventListener("visibilitychange", resumeFromStorage)
      window.removeEventListener("focus", resumeFromStorage)
      window.removeEventListener("storage", resumeFromStorage)
      window.removeEventListener("message", onOpenerMessage)
      window.removeEventListener("pagehide", unload)
      channel?.close()
      clearStoredSetupOutcome(id)
      try { popup?.close() } catch { /* Already closed. */ }
      callback()
    }

    const readStoredOutcome = (): boolean => {
      let resultJson: string | null = null
      let errorJson: string | null = null
      try {
        resultJson = localStorage.getItem(setupResultStorageKey(id))
        errorJson = localStorage.getItem(setupErrorStorageKey(id))
      } catch {
        return false
      }
      if (resultJson) {
        try {
          const stored = asRecord(JSON.parse(resultJson))
          if (!sameBuild(stored.build)) throw new RpcError("sandbox_build_mismatch")
          const result = validateTopLevelSetupResult(stored.result)
          finish(() => resolve(result))
        } catch (error) {
          const message = error instanceof Error ? error.message : "stored setup result is invalid"
          finish(() => reject(new RpcError("setup_storage_invalid", message)))
        }
        return true
      }
      if (errorJson) {
        try {
          const failure = asRecord(JSON.parse(errorJson))
          if (!sameBuild(failure.build)) throw new RpcError("sandbox_build_mismatch")
          finish(() =>
            reject(new RpcError(requiredString(failure.code, "code"), optionalString(failure.message, "message"), Boolean(failure.retryable))),
          )
        } catch (error) {
          const message = error instanceof Error ? error.message : "stored setup error is invalid"
          finish(() => reject(new RpcError("setup_storage_invalid", message)))
        }
        return true
      }
      return false
    }

    const resumeFromStorage = (): void => {
      readStoredOutcome()
    }

    const onOpenerMessage = (event: MessageEvent): void => {
      // The setup popup posts its result straight back to us (its opener). This is the
      // reliable iOS path: unlike localStorage/BroadcastChannel it is NOT storage-partitioned
      // between this cross-site iframe and the top-level popup, and it queues across the freeze
      // this tab undergoes while the popup is foreground. Same-origin + id gated.
      if (event.origin !== window.location.origin || event.source !== popup) return
      const message = event.data as SetupChannelMessage | undefined
      if (!message || message.id !== id || !sameBuild(message.build)) return
      if (message.type === "setup-created") {
        finish(() => resolve(validateTopLevelSetupResult(message.result)))
      } else if (message.type === "setup-error") {
        finish(() => reject(new RpcError(message.code, message.message, Boolean(message.retryable))))
      }
    }

    timeoutId = setTimeout(() => {
      if (readStoredOutcome()) return
      finish(() => reject(new RpcError("setup_window_timeout", "setup window timed out", true)))
    }, SETUP_WINDOW_TIMEOUT_MS)

    closedId = setInterval(() => {
      if (!popup?.closed || closeGraceTimer) return
      if (readStoredOutcome()) return
      // The popup closed, but on iOS the success result may still be an in-flight
      // opener.postMessage that is only delivered as this (previously frozen) tab resumes.
      // Give it a short grace before declaring the window closed/failed; any result that
      // arrives (message / storage / channel) settles first via finish().
      closeGraceTimer = setTimeout(() => {
        if (readStoredOutcome()) return
        finish(() => reject(new RpcError("setup_window_closed", "setup window was closed", true)))
      }, 2500)
    }, 500)

    if (channel) {
      channel.onmessage = (event: MessageEvent<SetupChannelMessage>) => {
        const message = event.data
        if (!message || message.id !== id || !sameBuild(message.build)) return
        if (message.type === "setup-created") {
          finish(() => resolve(validateTopLevelSetupResult(message.result)))
        } else if (message.type === "setup-error") {
          finish(() => reject(new RpcError(message.code, message.message, Boolean(message.retryable))))
        }
      }
    }

    window.addEventListener("visibilitychange", resumeFromStorage)
    window.addEventListener("focus", resumeFromStorage)
    window.addEventListener("storage", resumeFromStorage)
    window.addEventListener("message", onOpenerMessage)
    window.addEventListener("pagehide", unload, { once: true })

    popup = window.open(setupWindowUrl(id, request), "avibe-vault-setup", "popup,width=440,height=620")
    if (!popup) {
      finish(() => reject(new RpcError("setup_popup_blocked", "setup window was blocked", true)))
      return
    }
    popup.focus()
  })
}

function operationAbortReason(signal: AbortSignal): Error {
  const reason = (signal as AbortSignal & { reason?: unknown }).reason
  return reason instanceof Error ? reason : new Error("operation-superseded")
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw operationAbortReason(signal)
}

function isIosLikeBrowser(): boolean {
  const nav = window.navigator ?? globalThis.navigator
  if (!nav) return false
  return /iP(?:hone|ad|od)/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1)
}

function shouldUseTopLevelSetupCreateFallback(error: unknown): boolean {
  return isIosLikeBrowser() && isCrossOriginAncestorWebAuthnError(error)
}

async function completeSetupWithCredential(
  request: SetupRequest,
  currentRpId: string,
  created: TopLevelSetupResult,
  signal?: AbortSignal,
  policy: VaultSessionPolicy = currentVaultSessionPolicy(),
) {
  const prfSalt = newPasskeyPrfSalt()
  let prfOutput: Uint8Array | undefined
  let vmk: Uint8Array | undefined
  try {
    throwIfAborted(signal)
    const assertion = await assertPasskeyPrf([{ credentialId: created.credentialId, prfSalt }], currentRpId, signal)
    prfOutput = assertion.prfOutput
    throwIfAborted(signal)
    vmk = newVmk()
    const baseWrapMeta = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput, prfSalt, credentialId: created.credentialId }])
    throwIfAborted(signal)
    let wrapMeta = withWrapMetaMetadata(baseWrapMeta, {
      rpId: currentRpId,
      vaultUserHandle: request.vaultUserHandle,
    })
    if (request.rootMetadata) {
      wrapMeta = withRootMetadata(wrapMeta, await protectRootMetadata(vmk, request.rootMetadata, wrapMeta))
      throwIfAborted(signal)
    }
    const unlocked = commitUnlockedVmk({
      vmk,
      wrapMeta,
      freshSetup: !request.existingProtectedVault,
      scopeId: scopeIdFromVaultUserHandle(request.vaultUserHandle),
      policy,
    })
    vmk = undefined
    return {
      wrapMeta,
      rpId: currentRpId,
      credentialId: created.credentialId,
      state: unlocked.state,
      expiresAt: unlocked.expiresAt,
      ...(created.authzRegistration ? { authzRegistration: created.authzRegistration } : {}),
    }
  } finally {
    prfOutput?.fill(0)
    prfSalt.fill(0)
    vmk?.fill(0)
  }
}

function requestInteractiveCredentialSetup(request: SetupRequest, currentRpId: string, policy: VaultSessionPolicy) {
  return runExclusiveOperation((signal) => {
    const r = showCard(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody",
    )
    const action = operationButton("setup.createPasskey")
    const message = operationStatus("setup.ready")
    appendDynamic(r.card, action)
    appendDynamic(r.card, message)

    return new Promise((resolve, reject) => {
      let settled = false
      let phase: "create" | "finish" = "create"
      let createdCredential: TopLevelSetupResult | null = null
      // Desktop WebKit rejects iframe registration before showing the system sheet.
      // Open the existing setup window on the click, then obtain PRF here as usual.
      let preferPopupCreate = request.registrationSurface === "top-level"

      const settle = (callback: () => void): void => {
        if (settled) return
        settled = true
        signal.removeEventListener("abort", abortPending)
        hideCard()
        callback()
      }

      const rejectOperation = (error: unknown): void => {
        settle(() => reject(error))
      }

      const retryCreate = (text: TextSpec): void => {
        if (settled) return
        phase = "create"
        createdCredential = null
        setElementText(action, "setup.createPasskey")
        action.disabled = false
        setElementText(message, text)
      }

      const abortPending = (): void => {
        rejectOperation(operationAbortReason(signal))
      }

      const handlePopupError = (error: unknown): void => {
        if (error instanceof RpcError && error.code === "setup_popup_blocked") {
          retryCreate("setup.popupBlocked")
          return
        }
        rejectOperation(error)
      }

      const beginPopupCreate = (): void => {
        preferPopupCreate = true
        action.disabled = true
        setElementText(message, "setup.popupPrompt")
        let popupResult: Promise<TopLevelSetupResult>
        try {
          popupResult = requestTopLevelCredentialCreation(request)
        } catch (error) {
          handlePopupError(error)
          return
        }
        void popupResult.then(
          (result) => {
            if (settled) return
            createdCredential = result
            phase = "finish"
            setElementText(action, "setup.finish")
            action.disabled = false
            setElementText(message, "setup.createdFinish")
          },
          (error: unknown) => {
            handlePopupError(error)
          },
        )
      }

      const finishSetup = (created: TopLevelSetupResult): void => {
        action.disabled = true
        setElementText(message, "setup.passkeyPrompt")
        void completeSetupWithCredential(request, currentRpId, created, signal, policy).then(
          (result) => settle(() => resolve(result)),
          (error: unknown) => rejectOperation(error),
        )
      }

      const beginIframeCreate = (): void => {
        action.disabled = true
        setElementText(message, "setup.passkeyPrompt")
        let created: Promise<TopLevelSetupResult>
        try {
          created = createPasskeyCredential({
            rpId: currentRpId,
            vaultUserHandle: request.vaultUserHandle,
            displayName: request.displayName,
            authzCreationOptions: request.authzCreationOptions,
          })
        } catch (error) {
          if (shouldUseTopLevelSetupCreateFallback(error)) {
            beginPopupCreate()
            return
          }
          rejectOperation(error)
          return
        }
        void created.then(
          (result) => finishSetup(result),
          (error: unknown) => {
            if (shouldUseTopLevelSetupCreateFallback(error)) {
              beginPopupCreate()
              return
            }
            rejectOperation(error)
          },
        )
      }

      if (signal.aborted) {
        abortPending()
        return
      }
      signal.addEventListener("abort", abortPending, { once: true })
      action.addEventListener("click", () => {
        if (settled || action.disabled) return
        if (phase === "finish" && createdCredential) {
          finishSetup(createdCredential)
          return
        }
        if (preferPopupCreate) {
          beginPopupCreate()
          return
        }
        beginIframeCreate()
      })
    })
  })
}

async function handleSetup(payload: unknown) {
  const request = setupRequest(payload)
  try {
    const currentRpId = rpId()
    const policy = request.policy ?? currentVaultSessionPolicy()
    const result =
      window.self !== window.top
        ? await requestInteractiveCredentialSetup(request, currentRpId, policy)
        : await completeSetupWithCredential(request, currentRpId, await requestTopLevelCredentialCreation(request), undefined, policy)
    // Runtime policy updates are accepted from the pinned parent only after the
    // setup ceremony succeeds; cancelled/failed setup cannot relax the session.
    const committedPolicy = request.policy ? setVaultSessionPolicy(policy) : currentVaultSessionPolicy()
    return { ...(result as Record<string, unknown>), policy: committedPolicy }
  } catch (error) {
    throw rpcFailure(error, "setup_failed")
  }
}

function resolveUnlockDisplayKey(
  uiContext: UnlockUiContext | undefined,
  indexedEntries: ReturnType<typeof indexedPasskeyPrfSaltEntries>,
  copyIndex: number,
): UnlockFailoverKeyDisplay {
  const keys = uiContext?.keys
  if (!keys || keys.length === 0) return {}
  const entryCred = indexedEntries.find((item) => item.copyIndex === copyIndex)?.entry.credentialId
  if (entryCred) {
    let entryBytes: Uint8Array | undefined
    try { entryBytes = base64ToBytes(entryCred) } catch { /* ignore */ }
    if (entryBytes) {
      const matched = keys.find((k) => {
        if (!k.credentialId) return false
        try { return equalBytes(base64ToBytes(k.credentialId), entryBytes!) } catch { return false }
      })
      if (matched) return matched
    }
  }
  return keys[copyIndex] ?? {}
}

async function handleUnlock(payload: unknown) {
  const request = unlockRequest(payload)
  try {
    const currentRpId = rpId()
    const policy = request.policy ?? currentVaultSessionPolicy()
    const unlocked = await runExclusiveOperation(async (signal) => {
      // When uiContext is omitted (legacy / parent-driven failover callers), keep
      // the single-attempt unlock behavior so passkey_prf_mismatch surfaces directly.
      if (!request.uiContext) {
        let result: Awaited<ReturnType<typeof unlockVmkFromPasskeyPrf>> | undefined
        await confirmOperationInActiveSlot(
          {
            title: "unlock.sessionTitle",
            subtitle: i18nText("unlock.sessionSubtitle", {
              minutes: policy.windowSeconds / 60,
            }),
            body: "unlock.sessionBody",
            confirmLabel: "common.continue",
          },
          signal,
          undefined,
          async () => {
            result = await unlockVmkFromPasskeyPrf({
              wrapMeta: request.wrapMeta,
              currentRpId,
              abortSignal: signal,
              policy,
              ...(request.preferredCredentialId ? { preferredCredentialId: request.preferredCredentialId } : {}),
            })
          },
        )
        if (!result) throw new Error("vault unlock did not complete")
        return result
      }

      // Interactive in-slot 「一把变了」 failover loop when uiContext is supplied.
      const totalCopies = parseWrapMeta(request.wrapMeta).copies.length
      const indexedEntries = indexedPasskeyPrfSaltEntries(request.wrapMeta)
      const driftedSet = new Set<number>()
      const driftedDiagnosticsByCopy = new Map<number, PasskeyErrorDiagnostics>()
      let sawPrfMismatch = false
      let lastMismatchDiagnostics: PasskeyErrorDiagnostics | undefined
      const buildInlineMismatchRejection = (
        overrideLastDiagnostics?: PasskeyErrorDiagnostics,
        extraUnindexed?: PasskeyErrorDiagnostics,
      ): RpcError => {
        const driftedCopyIndices = Array.from(driftedSet).sort((a, b) => a - b)
        const driftedDiagnostics = [
          ...orderedDriftedDiagnostics(driftedDiagnosticsByCopy),
          ...(extraUnindexed ? [extraUnindexed] : []),
        ]
        return new RpcError(
          "passkey_prf_mismatch",
          undefined,
          false,
          overrideLastDiagnostics ?? lastMismatchDiagnostics,
          {
            ...(driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
            ...(driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
          },
        )
      }
      let preferredCred = request.preferredCredentialId
      let view: UnlockFailoverView = { kind: "initial" }
      const subject = request.uiContext.subject ?? t("passkeyRotate.vault")
      const timeoutController = new AbortController()
      const timeoutId = setTimeout(
        () => timeoutController.abort(new RpcError("authorization_window_timeout", "authorization window timed out", true)),
        AUTHORIZATION_WINDOW_TIMEOUT_MS,
      )
      const merged = mergedAbortSignal([signal, timeoutController.signal])

      try {
        while (!merged.signal.aborted) {
          let result: Awaited<ReturnType<typeof unlockVmkFromPasskeyPrf>> | undefined
          let nextView: UnlockFailoverView | undefined
          const card =
            view.kind === "initial"
              ? {
                  title: "unlock.sessionTitle" as const,
                  subtitle: i18nText("unlock.sessionSubtitle", { minutes: policy.windowSeconds / 60 }),
                  body: "unlock.sessionBody" as const,
                  confirmLabel: "common.continue" as const,
                }
              : view.kind === "open-with-other"
                ? passkeyRotateOpenWithOtherCard({
                    subject,
                    failedKey: resolveUnlockDisplayKey(request.uiContext, indexedEntries, view.failedIndex),
                    otherKey: resolveUnlockDisplayKey(request.uiContext, indexedEntries, view.otherIndex),
                  })
                : passkeyRotateNothingOpensCard({ subject, only: view.only })

          try {
            await confirmOperationInActiveSlot(card, merged.signal, undefined, async () => {
              try {
                result = await unlockVmkFromPasskeyPrf({
                  wrapMeta: request.wrapMeta,
                  currentRpId,
                  abortSignal: merged.signal,
                  policy,
                  ...(preferredCred ? { preferredCredentialId: preferredCred } : {}),
                })
              } catch (error) {
                if (isWebAuthnCancellationError(error) || (error instanceof Error && error.message === "passkey-cancelled")) {
                  // Cancel is NEVER a failed key: stay on the current failover card (pointing to B).
                  if (view.kind !== "initial") {
                    nextView = view
                    return
                  }
                  throw error
                }
                if (error instanceof RpcError && error.code === "passkey_prf_mismatch") {
                  const failedIndex = error.diagnostics?.copy_index ?? (totalCopies === 1 ? 0 : undefined)
                  const cleanDiag = sanitizeDiagnostics(error.diagnostics)
                  // Nobody said which of two it was: blame neither, answer as today
                  // (still preserving any earlier recorded drifted copies).
                  if (failedIndex === undefined) {
                    if (sawPrfMismatch) throw buildInlineMismatchRejection(cleanDiag, cleanDiag)
                    throw error
                  }
                  sawPrfMismatch = true
                  lastMismatchDiagnostics = cleanDiag
                  if (cleanDiag) driftedDiagnosticsByCopy.set(failedIndex, cleanDiag)
                  driftedSet.add(failedIndex)
                  const otherItem = indexedEntries.find(
                    (item) => item.copyIndex !== failedIndex && !driftedSet.has(item.copyIndex),
                  )
                  if (otherItem) {
                    preferredCred = otherItem.entry.credentialId
                    nextView = { kind: "open-with-other", failedIndex, otherIndex: otherItem.copyIndex }
                  } else {
                    preferredCred = undefined
                    nextView = { kind: "nothing-opens", only: totalCopies <= 1 }
                  }
                  return
                }
                throw error
              }
            })
          } catch (error) {
            if (sawPrfMismatch && isUnlockAbortOrCancelError(error)) {
              throw buildInlineMismatchRejection()
            }
            throw error
          }
          if (result) {
            driftedSet.delete(result.copyIndex) // it has just opened: not a changed key
            const driftedCopyIndices = Array.from(driftedSet).sort((a, b) => a - b)
            const driftedDiagnostics = orderedDriftedDiagnostics(driftedDiagnosticsByCopy)
            return {
              ...result,
              ...(driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
              ...(driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
            }
          }
          if (nextView) {
            view = nextView
            continue
          }
          throw new Error("vault unlock did not complete")
        }
        if (sawPrfMismatch) {
          throw buildInlineMismatchRejection()
        }
        if (timeoutController.signal.aborted) {
          throw new RpcError("authorization_window_timeout", "authorization window timed out", true)
        }
        throw new Error("vault-operation-aborted")
      } finally {
        clearTimeout(timeoutId)
        merged.cleanup()
      }
    })
    // The requested policy drives this unlock's window, then becomes the
    // current policy only after the PRF unlock has succeeded.
    const committedPolicy = request.policy ? setVaultSessionPolicy(policy) : currentVaultSessionPolicy()
    return { ...unlocked, policy: committedPolicy }
  } catch (error) {
    throw rpcFailure(error, "unlock_failed")
  }
}

async function handleSeal(payload: unknown) {
  const request = parseSealRequest(payload)
  if (request.wrapMeta) rememberWrapMeta(request.wrapMeta)
  try {
    if (request.kind === "static" && !currentVaultSessionPolicy().parentValueSealAllowed) {
      throw new RpcError("parent_value_seal_disabled", "parent-value sealing is disabled by policy")
    }
    return await withSelfCustodyVmk(request.wrapMeta, async (vmk, wrapMeta) => {
      const sealed =
        request.kind === "static"
          ? await sealParentProvidedStatic({ name: request.name, value: request.value, vmk, wrapMeta })
          : await sealGeneratedKeypair({ name: request.name, curve: request.curve, vmk, wrapMeta })
      return { ...sealed, establishingVmk: currentFreshSetup() }
    })
  } catch (error) {
    throw rpcFailure(error, "seal_failed")
  }
}

async function handleSealHdWallet(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const request = parseHdSealRequest(payload)
    const windowId = rpcContext.takeAuthorizationWindow()
    if (!windowId) throw new RpcError("invalid_payload", "sealHdWallet requires a parent-opened authorization window")
    const snapshot = beginVaultOperationSnapshot(request.wrapMeta, { surviveAutoLock: true })
    let completed = false
    const channelRequest: HdAuthorizationRequest = { ...request, kind: "protected-hd-wallet", deadlineAt: Date.now() + HD_OPERATION_MS }
    try {
      const result = await runExclusiveOperation(async (signal) => {
        const merged = mergedAbortSignal([signal, snapshot.signal])
        try {
          snapshot.assertCurrent()
          const result = await requestTopLevelAuthorization(channelRequest, merged.signal, windowId)
          snapshot.assertCurrent()
          const sealed = parseHdAuthorizationResult(result, channelRequest)
          snapshot.assertCurrent()
          return { envelope: sealed.envelope, accounts: sealed.accounts, expectedAccount0: sealed.expectedAccount0, establishingVmk: snapshot.freshSetup }
        } finally { merged.cleanup() }
      })
      completed = true
      return result
    } finally { snapshot.release({ completed }) }
  } catch (error) { throw rpcFailure(error, "seal_hd_failed") }
}

async function handleReveal(payload: unknown, rpcContext: RpcRequestContext) {
  const unlockOpts = extractOptionalUnlockOptions(payload)
  const batch = parseRevealBatch(unlockOpts.cleanPayload)
  // Kept open by the approval: the values are shown there, never in this frame.
  let keptWindow: AuthorizationWindowHandle | undefined
  // After the values reached the secure window, a lock or a newer operation only
  // ends the display: the reveal itself completed.
  let delivered = false
  let revealUnlockMeta: AuthorizationUnlockMeta | undefined
  try {
    const records = batch.items.map((item) => {
      const unpacked = unpackProtectedRecord(item.material.envelope)
      if (!isStaticReleaseRecord(unpacked.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext")
      assertSignedOperationContextPreview({ context: item.context, expectedPurpose: "reveal", secret: { name: item.material.name, kind: "static" } })
      return { item, ...unpacked }
    })
    const vmkWrapMeta = records[0].vmkWrapMeta
    if (records.some((record) => record.vmkWrapMeta !== vmkWrapMeta)) throw new RpcError("invalid_payload", "reveal items must share one VMK context")
    const contexts = batch.items.map((item) => item.context)
    // One approval card for the secret: every field's signed request must say the
    // same thing apart from its secret, so nothing signed is left off the card.
    const shared = (context: SignedOperationContext): string => {
      const { secrets: _secrets, ...rest } = context.display
      return stableJson(rest)
    }
    if (contexts.some((context) => shared(context) !== shared(contexts[0]))) {
      throw new RpcError("invalid_payload", "reveal items must share one request display")
    }
    const display = { ...contexts[0].display, secrets: contexts.flatMap((context) => context.display.secrets) }
    const verifyAll = (rootMetadata: VaultRootMetadata | null): void => {
      for (const item of batch.items) {
        verifySignedOperationContext({ context: item.context, rootMetadata, expectedPurpose: "reveal" })
        assertRevealBinding(item)
      }
    }
    return await withTierAuthorizedVmk({
      tier: "R2",
      wrapMeta: vmkWrapMeta,
      ...(unlockOpts.preferredCredentialId !== undefined ? { preferredCredentialId: unlockOpts.preferredCredentialId } : {}),
      ...(unlockOpts.uiContext !== undefined ? { uiContext: unlockOpts.uiContext } : {}),
      bindRoot: true,
      parentSurface: rpcContext.latestSurface,
      authorizationWindow: rpcContext.takeAuthorizationWindow,
      keepOpen: (handle) => { keptWindow?.dismiss(); keptWindow = handle },
      onUnlockMeta: (meta) => { revealUnlockMeta = meta },
      lockedPrompt: {
        title: batch.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: rawText(batch.secret),
        body: batch.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: signedDisplayConfirmationDetails(display),
        label: "common.continue",
      },
      buildPrompt: async (vmk, wrapMeta) => {
        verifyAll(await openRootMetadata(wrapMeta, vmk))
        assertSignedOperationContextsConsumable(contexts)
        return {
          title: batch.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
          subtitle: rawText(batch.secret),
          body: batch.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
          details: signedDisplayConfirmationDetails(display),
          challenge: await sha256Bytes(contexts.map((context) => signedOperationContextMessage(context)).join("\n")),
          label: "common.continue",
        }
      },
      operation: async (vmk, wrapMeta, session) => {
        const rootMetadata = await openRootMetadata(wrapMeta, vmk)
        session.assertCurrent()
        verifyAll(rootMetadata)
        assertSignedOperationContextsConsumable(contexts)
        const plaintexts: Uint8Array[] = []
        try {
          for (const record of records) {
            plaintexts.push(await openProtected(record.sealed, vmk, protectedRecordContextFromMetadata(record.item.material.name, record.recordMetadata)))
            session.assertCurrent()
          }
          verifyAll(rootMetadata)
          await consumeSignedOperationContexts(contexts)
          session.assertCurrent()
          verifyAll(rootMetadata)
          const kept = keptWindow
          keptWindow = undefined
          const strict = currentVaultSessionPolicy().strictApprovals
          const rows: DisplayRow[] = []
          for (const [index, record] of records.entries()) {
            const label = record.item.field ?? batch.defaultFieldLabel
            rows.push({
              ...(label !== undefined ? { label } : {}),
              value: new TextDecoder().decode(plaintexts[index]),
              ...(record.item.fieldType !== undefined ? { fieldType: record.item.fieldType } : {}),
              ...(strict ? { copyChallenge: await sha256Bytes(`reveal-copy:${record.item.context.requestId}:${record.item.material.name}`) } : {}),
            })
          }
          const sessionEnd = vaultStatus().expiresAt
          await displayInSecureWindow({ kind: "protected-display", name: batch.secret, rows, wrapMeta, ...(sessionEnd !== undefined ? { notAfter: sessionEnd } : {}) }, kept, session.signal, () => { delivered = true })
        } finally {
          for (const plaintext of plaintexts) plaintext.fill(0)
        }
        return { completed: true }
      },
    })
  } catch (error) {
    if (delivered && error instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(error.message)) {
      return withAuthorizationUnlockMeta({ completed: true }, revealUnlockMeta)
    }
    throw rpcFailure(error, "reveal_failed")
  } finally {
    keptWindow?.dismiss()
  }
}

async function handleSign(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const unlockOpts = extractOptionalUnlockOptions(payload)
    const prepared = prepareSignRequest(unlockOpts.cleanPayload)
    const { request, unpacked: { vmkWrapMeta } } = prepared
    // A structured review replaces the prose body; the session label is the one
    // request fact shown beside it, and the complete request rows stay in Details.
    const prompt = (content: VerifiedSignContent): AuthorizationPrompt => {
      const sessionLabel = request.context.display.sessionLabel
      // Never an empty card: content without a review/arbitraryCard must carry its prose display.
      if (!content.review && !content.arbitraryCard && content.display === undefined) throw new RpcError("invalid_payload", "signing request has no reviewable content")
      return {
        title: "sign.title",
        subtitle: rawText(request.material.name),
        ...(content.arbitraryCard
          ? { arbitraryCard: content.arbitraryCard }
          : content.review
            ? { review: content.review, ...(sessionLabel ? { reviewSession: sessionLabel } : {}) }
            : { body: rawText(content.display ?? "") }),
        details: signedDisplayConfirmationDetails(request.context.display, undefined, "sign"),
        label: content.arbitraryCard?.confirmLabel ?? (content.review?.cautionConfirm ? "sign.confirmAnyway" : "sign.confirm"),
      }
    }
    if (prepared.hd || isBitcoinEcdsaContext(request.signingContext) || isArbitraryOrMessageContext(request.signingContext)) {
      // HD, NEW ordinary Bitcoin, and A/B/C arbitrary/message contexts never
      // inherit generic locked-R3's unlock-only alreadyConfirmed path. Review
      // follows authenticated open; high-caution tiers (Card C, hash-shaped,
      // partial tx, EIP-712 raw hash) always require fresh UV on the card itself.
      const requireFreshUvOnCard = isHighCautionTier(prepared.verified.tier)
      const oneTouch = !currentVaultSessionPolicy().strictApprovals && !requireFreshUvOnCard
      let unlockSnapshot: VaultOperationSnapshot | undefined
      let keptWindow: AuthorizationWindowHandle | undefined
      let unlockMeta: AuthorizationUnlockMeta | undefined
      try {
        if (vaultStatus().state !== "unlocked") {
          const snapshot = beginVaultOperationSnapshot(vmkWrapMeta)
          try {
            unlockMeta = await confirmAndUnlockForAuthorization({
              title: prepared.hd ? "hd.unlockTitle" : "unlock.sessionTitle", subtitle: rawText(request.material.name),
              body: oneTouch ? (prepared.hd ? "hd.unlockBody" : "sign.unlockBody") : (prepared.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody"),
              label: "common.continue",
              wrapMeta: vmkWrapMeta, policy: currentVaultSessionPolicy(), abortSignal: snapshot.signal,
              ...(unlockOpts.preferredCredentialId !== undefined ? { preferredCredentialId: unlockOpts.preferredCredentialId } : {}),
              ...(unlockOpts.uiContext !== undefined ? { uiContext: unlockOpts.uiContext } : {}),
              onUnlocked: (owner) => { unlockSnapshot = owner },
              ...(oneTouch ? { keepOpen: (handle: AuthorizationWindowHandle) => { keptWindow = handle } } : {}),
              parentSurface: rpcContext.latestSurface, authorizationWindow: rpcContext.takeAuthorizationWindow,
            })
          } finally { snapshot.release() }
        }
        unlockSnapshot?.assertCurrent()
        const signed = await withUnlockedVmk(async (vmk, wrapMeta, session) => {
          const authenticatedContent = await verifyPreparedSignRequest(prepared, vmk, wrapMeta)
          session.assertCurrent()
          const sameOperationUnlock = oneTouch && !isHighCautionTier(authenticatedContent.tier) && unlockSnapshot !== undefined && keptWindow !== undefined
          const kept = keptWindow
          keptWindow = undefined
          await confirmAuthorizationCard({
            ...prompt(authenticatedContent), wrapMeta,
            ...(sameOperationUnlock && kept
              ? { passkey: "none" as const, keptWindow: kept }
              : { passkey: "uv" as const, challenge: new Uint8Array(prepared.challenge), authorizationWindow: rpcContext.takeAuthorizationWindow }),
            abortSignal: session.signal, parentSurface: rpcContext.latestSurface,
          })
          // The click approves only while this operation's own unlock is still current.
          if (sameOperationUnlock) unlockSnapshot!.assertCurrent()
          session.assertCurrent()
          return signPreparedRequest(prepared, vmk, wrapMeta, session.assertCurrent)
        }, { renewOnSuccess: false, expectedWrapMeta: vmkWrapMeta, beforeSuccess: () => consumeSignedOperationContexts([request.context]) })
        return withAuthorizationUnlockMeta(signed, unlockMeta)
      } catch (error) {
        unlockSnapshot?.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
        throw error
      } finally {
        keptWindow?.dismiss()
        unlockSnapshot?.release()
      }
    }
    return await withTierAuthorizedVmk({
      tier: "R3",
      wrapMeta: vmkWrapMeta,
      ...(unlockOpts.preferredCredentialId !== undefined ? { preferredCredentialId: unlockOpts.preferredCredentialId } : {}),
      ...(unlockOpts.uiContext !== undefined ? { uiContext: unlockOpts.uiContext } : {}),
      parentSurface: rpcContext.latestSurface,
      authorizationWindow: rpcContext.takeAuthorizationWindow,
      lockedPrompt: prompt(prepared.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (vmk, wrapMeta) => ({
        ...prompt(await verifyPreparedSignRequest(prepared, vmk, wrapMeta)),
        challenge: new Uint8Array(prepared.challenge),
      }),
      operation: (vmk, wrapMeta) => signPreparedRequest(prepared, vmk, wrapMeta),
      beforeSuccess: () => consumeSignedOperationContexts([request.context]),
    })
  } catch (error) {
    throw rpcFailure(error, "sign_failed")
  }
}

async function handleApproveRelease(payload: unknown, rpcContext: RpcRequestContext) {
  const unlockOpts = extractOptionalUnlockOptions(payload)
  const request = approveReleaseRequest(unlockOpts.cleanPayload)
  try {
    const first = unpackProtectedRecord(request.items[0].material.envelope)
    const vmkWrapMeta = first.vmkWrapMeta
    for (const item of request.items) {
      const unpacked = unpackProtectedRecord(item.material.envelope)
      if (unpacked.vmkWrapMeta !== vmkWrapMeta) throw new RpcError("invalid_payload", "approveRelease items must share one VMK context")
      if (!isStaticReleaseRecord(unpacked.recordMetadata)) throw new RpcError("invalid_payload", "approveRelease only supports static protected records")
    }
    const preview = previewApproveRelease(request.items)
    const initialState = vaultStatus(vmkWrapMeta).state
    const policy = currentVaultSessionPolicy()
    const plan = resolveAuthorizationPlan({ tier: "R2", vaultState: initialState, policy })
    let unlockedForThisOperation = false
    let unlockMeta: AuthorizationUnlockMeta | undefined

    const confirmAndUnlock = async (): Promise<void> => {
      unlockMeta = await confirmAndUnlockForAuthorization({
        title: "release.title",
        subtitle: i18nText("release.subtitle", { count: request.items.length }),
        details: signedDisplayConfirmationDetails(preview.display, preview.recipient),
        label: "release.confirm",
        wrapMeta: vmkWrapMeta,
        policy,
        ...(unlockOpts.preferredCredentialId !== undefined ? { preferredCredentialId: unlockOpts.preferredCredentialId } : {}),
        ...(unlockOpts.uiContext !== undefined ? { uiContext: unlockOpts.uiContext } : {}),
        parentSurface: rpcContext.latestSurface,
        authorizationWindow: rpcContext.takeAuthorizationWindow,
      })
      unlockedForThisOperation = true
    }

    const withDrifted = <T extends Record<string, unknown>>(value: T): T & AuthorizationUnlockMeta =>
      withAuthorizationUnlockMeta(value, unlockMeta)

    const runWithCurrentVmk = async (passkey: Exclude<PasskeyRequirement, "unlock">, alreadyConfirmed = false) => {
      let completed = false
      let approvalNow: number | undefined
      try {
        const result = await withUnlockedVmk(
          async (vmk, wrapMeta, session) => {
            const release = await approveReleaseBatch({
              items: request.items,
              vmk,
              wrapMeta,
              consumeReplayIds: false,
              onApprovalAccepted: (now) => {
                approvalNow = now
              },
              confirm: (approval) => {
                if (!plan.confirm || alreadyConfirmed) return Promise.resolve()
                return confirmAuthorizationCard({
                  title: "release.title",
                  subtitle: i18nText("release.subtitle", { count: request.items.length }),
                  details: signedDisplayConfirmationDetails(approval.display, approval.recipient),
                  challenge: approval.challenge,
                  label: "release.confirm",
                  wrapMeta,
                  passkey,
                  abortSignal: session.signal,
                  parentSurface: rpcContext.latestSurface,
                  authorizationWindow: rpcContext.takeAuthorizationWindow,
                }).then(() => undefined)
              },
            })
            session.assertCurrent()
            return release
          },
          {
            renewOnSuccess: plan.renewOnSuccess,
            beforeSuccess: () => consumeSignedOperationContexts(request.items.map((item) => item.context), approvalNow),
          },
        )
        completed = true
        return result
      } catch (error) {
        if (unlockedForThisOperation && !completed && vaultStatus().state === "unlocked") {
          lockVault({ broadcast: true, reason: "manual-lock" })
        }
        throw error
      }
    }

    try {
      if (plan.passkey === "unlock") {
        await confirmAndUnlock()
        return withDrifted(await runWithCurrentVmk("none", true))
      }
      return withDrifted(await runWithCurrentVmk(plan.passkey === "uv" ? "uv" : "none"))
    } catch (error) {
      if (plan.passkey !== "unlock" && shouldRetryAfterAuthorizationLockRace(error, vmkWrapMeta)) {
        await confirmAndUnlock()
        return withDrifted(await runWithCurrentVmk("none", true))
      }
      throw error
    }
  } catch (error) {
    throw rpcFailure(error, "approve_release_failed")
  }
}

async function requestPolicyAuthorization(
  context: PolicyDowngradeContext,
  rpcContext: RpcRequestContext,
  prfProbe?: StandardUvPrfProbe,
): Promise<{ assertion: SerializedCredential; prfProbe?: StandardUvPrfProbeResult }> {
  let assertion: SerializedCredential | undefined
  let probeResult: StandardUvPrfProbeResult | undefined
  await runExclusiveOperation(async (signal) => {
    policyRemainingMs(context)
    const request: PolicyTopLevelAuthorizationRequest = {
      kind: "signing-policy-downgrade",
      context,
      ...(prfProbe ? { prfProbe } : {}),
    }
    const activate = async (preopenedWindow?: string): Promise<void> => {
      policyRemainingMs(context)
      const result = await requestTopLevelAuthorization(request, signal, preopenedWindow)
      if (result.kind !== "assertion") throw new RpcError("authorization_result_invalid", "policy assertion is missing")
      assertion = validatePolicyAssertion(result.assertion, context)
      if (prfProbe) {
        if (!result.prfProbe) throw new RpcError("authorization_result_invalid", "policy prfProbe result is missing")
        probeResult = result.prfProbe
      }
    }
    const preopenedWindow = rpcContext.takeAuthorizationWindow()
    if (preopenedWindow) {
      await activate(preopenedWindow)
      return
    }
    policyRemainingMs(context)
    const card = policyAuthorizationCard(context)
    await confirmOperationInActiveSlot(
      card,
      signal,
      (target) =>
        monitorConfirmSurface({
          uiShowPending: hasPendingUiShow,
          parentSurface: () => rpcContext.latestSurface(),
          visibilityTarget: target,
          requireParentSurface: true,
        }),
      () => activate(),
    )
  })
  if (!assertion) throw new RpcError("authorization_result_invalid", "policy assertion is missing")
  return { assertion: validatePolicyAssertion(assertion, context), ...(probeResult ? { prfProbe: probeResult } : {}) }
}

async function handleAuthorizeSigningPolicyDowngrade(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const { context, prfProbe } = parsePolicyDowngradeRpcPayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    const { assertion, prfProbe: probeResult } = await requestPolicyAuthorization(context, rpcContext, prfProbe)
    return { challengeId: context.challengeId, assertion, ...(probeResult ? { prfProbe: probeResult } : {}) }
  } catch (error) {
    throw rpcFailure(error, "policy_authorization_failed")
  }
}

async function requestStandardRevealAuthorization(
  context: StandardRevealContext,
  rpcContext: RpcRequestContext,
  prfProbe?: StandardUvPrfProbe,
): Promise<{ assertion: SerializedCredential; prfProbe?: StandardUvPrfProbeResult }> {
  let assertion: SerializedCredential | undefined
  let probeResult: StandardUvPrfProbeResult | undefined
  await runExclusiveOperation(async (signal) => {
    standardRevealRemainingMs(context)
    const request: StandardRevealTopLevelAuthorizationRequest = {
      kind: "standard-reveal",
      context,
      ...(prfProbe ? { prfProbe } : {}),
    }
    const activate = async (preopenedWindow?: string): Promise<void> => {
      standardRevealRemainingMs(context)
      const result = await requestTopLevelAuthorization(request, signal, preopenedWindow)
      if (result.kind !== "assertion") throw new RpcError("authorization_result_invalid", "standard reveal assertion is missing")
      assertion = validateStandardRevealAssertion(result.assertion, context)
      if (prfProbe) {
        if (!result.prfProbe) throw new RpcError("authorization_result_invalid", "standard reveal prfProbe result is missing")
        probeResult = result.prfProbe
      }
    }
    const preopenedWindow = rpcContext.takeAuthorizationWindow()
    if (preopenedWindow) {
      await activate(preopenedWindow)
      return
    }
    standardRevealRemainingMs(context)
    const card = standardRevealAuthorizationCard(context)
    await confirmOperationInActiveSlot(
      card,
      signal,
      (target) =>
        monitorConfirmSurface({
          uiShowPending: hasPendingUiShow,
          parentSurface: () => rpcContext.latestSurface(),
          visibilityTarget: target,
          requireParentSurface: true,
        }),
      () => activate(),
    )
  })
  if (!assertion) throw new RpcError("authorization_result_invalid", "standard reveal assertion is missing")
  return { assertion: validateStandardRevealAssertion(assertion, context), ...(probeResult ? { prfProbe: probeResult } : {}) }
}

async function handleAuthorizeStandardReveal(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const { context, prfProbe } = parseStandardRevealRpcPayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    const { assertion, prfProbe: probeResult } = await requestStandardRevealAuthorization(context, rpcContext, prfProbe)
    return { challengeId: context.challengeId, assertion, ...(probeResult ? { prfProbe: probeResult } : {}) }
  } catch (error) {
    throw rpcFailure(error, "standard_reveal_authorization_failed")
  }
}

async function handleBeginStandardUpgrade() {
  try {
    return await beginStandardUpgradeSession()
  } catch (error) {
    throw rpcFailure(error, "standard_upgrade_begin_failed")
  }
}

function selectStandardUpgradePrfUnlock(
  wrapMeta: string,
  factors: ReadonlyArray<{ credentialId: string }>,
): StandardUpgradePrfUnlock {
  const entries = passkeyPrfSaltEntries(wrapMeta)
  if (entries.length === 0) throw new Error("passkey-not-configured")
  const matchedEntries = entries.filter(
    (entry): entry is typeof entry & { credentialId: string } =>
      typeof entry.credentialId === "string" &&
      factors.some((factor) => factor.credentialId === entry.credentialId),
  )
  if (matchedEntries.length === 0) {
    throw new RpcError("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set")
  }
  const selectedSalt = matchedEntries[0].prfSalt
  const sameSaltMatched = matchedEntries.filter((entry) => equalBytes(entry.prfSalt, selectedSalt))
  const seenCredBytes: Uint8Array[] = []
  const credentialIds: string[] = []
  for (const entry of sameSaltMatched) {
    const credBytes = base64ToBytes(entry.credentialId)
    if (seenCredBytes.some((seen) => equalBytes(seen, credBytes))) continue
    seenCredBytes.push(credBytes)
    credentialIds.push(entry.credentialId)
    if (credentialIds.length === 2) break
  }
  return {
    credentialId: credentialIds[0],
    ...(credentialIds.length > 1 ? { credentialIds } : {}),
    prfSalt: bytesToBase64(selectedSalt),
  }
}

async function requestStandardUpgradeAuthorization(
  upgradeSessionId: string,
  context: StandardUpgradeContext,
  wrapMeta: string,
  rpcContext: RpcRequestContext,
): Promise<SerializedCredential> {
  assertStandardUpgradeSessionRecipient(upgradeSessionId, context)
  const sessionSignal = getStandardUpgradeSessionSignal(upgradeSessionId)
  const unlockedForRoot = isVaultUnlockedForRoot(wrapMeta)
  let prfUnlock: StandardUpgradePrfUnlock | undefined
  if (!unlockedForRoot) {
    prfUnlock = selectStandardUpgradePrfUnlock(wrapMeta, context.factors)
  }

  let assertion: SerializedCredential | undefined
  const snapshot = prfUnlock ? undefined : beginVaultOperationSnapshot(wrapMeta)
  let unlockSnapshot: VaultOperationSnapshot | undefined
  try {
    await runExclusiveOperation(async (signal) => {
      const merged = mergedAbortSignal([signal, sessionSignal, ...(snapshot ? [snapshot.signal] : [])])
      try {
        standardUpgradeRemainingMs(context)
        assertStandardUpgradeSessionRecipient(upgradeSessionId, context)
        snapshot?.assertCurrent()
        const request: StandardUpgradeTopLevelAuthorizationRequest = {
          kind: "standard-upgrade",
          context,
          ...(prfUnlock ? { prfUnlock } : {}),
        }
        const activate = async (preopenedWindow?: string): Promise<void> => {
          standardUpgradeRemainingMs(context)
          assertStandardUpgradeSessionRecipient(upgradeSessionId, context)
          snapshot?.assertCurrent()
          const result = await requestTopLevelAuthorization(request, merged.signal, preopenedWindow)
          if (merged.signal.aborted) throw operationAbortReason(merged.signal)
          assertStandardUpgradeSessionRecipient(upgradeSessionId, context)
          snapshot?.assertCurrent()
          if (prfUnlock) {
            if (result.kind !== "standard-upgrade-unlock") {
              throw new RpcError("authorization_result_invalid", "standard upgrade unlock assertion is missing")
            }
            const validated = validateStandardUpgradeAssertion(result.assertion, context)
            await withStandardUpgradeSessionUnlocking(upgradeSessionId, wrapMeta, async () => {
              await unlockVmkFromPasskeyPrfAssertion({
                wrapMeta,
                currentRpId: rpId(),
                assertion: {
                  prfOutput: base64ToBytes(result.prfOutput),
                  prfSalt: base64ToBytes(result.prfSalt),
                  ...serializedAssertionFactor(validated),
                },
                abortSignal: merged.signal,
                onCommitted: (owner) => {
                  unlockSnapshot = owner
                },
              })
            })
            if (merged.signal.aborted) throw operationAbortReason(merged.signal)
            unlockSnapshot?.assertCurrent()
            assertion = validated
            return
          }
          if (result.kind !== "assertion") {
            throw new RpcError("authorization_result_invalid", "standard upgrade assertion is missing")
          }
          if (!isVaultUnlockedForRoot(wrapMeta)) throw new Error("vault-locked")
          assertion = validateStandardUpgradeAssertion(result.assertion, context)
        }
        const preopenedWindow = rpcContext.takeAuthorizationWindow()
        if (preopenedWindow) {
          await activate(preopenedWindow)
          return
        }
        standardUpgradeRemainingMs(context)
        const card = standardUpgradeAuthorizationCard(context)
        await confirmOperationInActiveSlot(
          card,
          merged.signal,
          (target) =>
            monitorConfirmSurface({
              uiShowPending: hasPendingUiShow,
              parentSurface: () => rpcContext.latestSurface(),
              visibilityTarget: target,
              requireParentSurface: true,
            }),
          () => activate(),
        )
      } finally {
        merged.cleanup()
      }
    })
    if (!assertion) throw new RpcError("authorization_result_invalid", "standard upgrade assertion is missing")
    const verified = validateStandardUpgradeAssertion(assertion, context)
    if (prfUnlock) {
      unlockSnapshot?.assertCurrent()
    } else {
      snapshot?.assertCurrent()
      if (!isVaultUnlockedForRoot(wrapMeta)) throw new Error("vault-locked")
    }
    markStandardUpgradeSessionAuthorized(upgradeSessionId, context, wrapMeta)
    return verified
  } catch (error) {
    unlockSnapshot?.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
    throw error
  } finally {
    unlockSnapshot?.release()
    snapshot?.release()
  }
}

async function handleAuthorizeStandardUpgrade(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const request = parseAuthorizeStandardUpgradePayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    const assertion = await requestStandardUpgradeAuthorization(
      request.upgradeSessionId,
      request.context,
      request.wrapMeta,
      rpcContext,
    )
    return { challengeId: request.context.challengeId, assertion }
  } catch (error) {
    throw rpcFailure(error, "standard_upgrade_authorization_failed")
  }
}

async function handleCompleteStandardUpgrade(payload: unknown) {
  const request = parseCompleteStandardUpgradePayload(payload)
  try {
    return await withUnlockedVmk(
      async (vmk, activeWrapMeta) =>
        completeStandardUpgradeSession({
          upgradeSessionId: request.upgradeSessionId,
          requestId: request.requestId,
          items: request.items,
          vmk,
          wrapMeta: activeWrapMeta,
        }),
      { expectedWrapMeta: request.wrapMeta, renewOnSuccess: true },
    )
  } catch (error) {
    cancelStandardUpgradeSession(request.upgradeSessionId)
    throw rpcFailure(error, "standard_upgrade_complete_failed")
  }
}

function handleCancelStandardUpgrade(payload: unknown) {
  const request = parseCancelStandardUpgradePayload(payload)
  cancelStandardUpgradeSession(request.upgradeSessionId)
  return { cancelled: true }
}

async function handleBeginStandardUpgradeKey() {
  try {
    return await beginStandardUpgradeKeySession()
  } catch (error) {
    throw rpcFailure(error, "standard_upgrade_begin_failed")
  }
}

async function requestStandardUpgradeKeyAuthorization(
  upgradeSessionId: string,
  context: StandardUpgradeKeyContext,
  wrapMeta: string,
  rpcContext: RpcRequestContext,
): Promise<SerializedCredential> {
  assertStandardUpgradeKeySessionRecipient(upgradeSessionId, context)
  const sessionSignal = getStandardUpgradeKeySessionSignal(upgradeSessionId)
  const unlockedForRoot = isVaultUnlockedForRoot(wrapMeta)
  let prfUnlock: StandardUpgradeKeyPrfUnlock | undefined
  if (!unlockedForRoot) {
    prfUnlock = selectStandardUpgradePrfUnlock(wrapMeta, context.factors)
  }

  let assertion: SerializedCredential | undefined
  const snapshot = prfUnlock ? undefined : beginVaultOperationSnapshot(wrapMeta)
  let unlockSnapshot: VaultOperationSnapshot | undefined
  try {
    await runExclusiveOperation(async (signal) => {
      const merged = mergedAbortSignal([signal, sessionSignal, ...(snapshot ? [snapshot.signal] : [])])
      try {
        standardUpgradeKeyRemainingMs(context.expiresAt)
        assertStandardUpgradeKeySessionRecipient(upgradeSessionId, context)
        snapshot?.assertCurrent()
        const request: StandardUpgradeKeyTopLevelAuthorizationRequest = {
          kind: "standard-upgrade-key",
          context,
          ...(prfUnlock ? { prfUnlock } : {}),
        }
        const activate = async (preopenedWindow?: string): Promise<void> => {
          standardUpgradeKeyRemainingMs(context.expiresAt)
          assertStandardUpgradeKeySessionRecipient(upgradeSessionId, context)
          snapshot?.assertCurrent()
          const result = await requestTopLevelAuthorization(request, merged.signal, preopenedWindow)
          if (merged.signal.aborted) throw operationAbortReason(merged.signal)
          assertStandardUpgradeKeySessionRecipient(upgradeSessionId, context)
          snapshot?.assertCurrent()
          if (prfUnlock) {
            if (result.kind !== "standard-upgrade-unlock") {
              throw new RpcError("authorization_result_invalid", "standard upgrade key unlock assertion is missing")
            }
            const validated = validateStandardUpgradeKeyAssertion(result.assertion, context)
            await withStandardUpgradeKeySessionUnlocking(upgradeSessionId, wrapMeta, async () => {
              await unlockVmkFromPasskeyPrfAssertion({
                wrapMeta,
                currentRpId: rpId(),
                assertion: {
                  prfOutput: base64ToBytes(result.prfOutput),
                  prfSalt: base64ToBytes(result.prfSalt),
                  ...serializedAssertionFactor(validated),
                },
                abortSignal: merged.signal,
                onCommitted: (owner) => {
                  unlockSnapshot = owner
                },
              })
            })
            if (merged.signal.aborted) throw operationAbortReason(merged.signal)
            unlockSnapshot?.assertCurrent()
            assertion = validated
            return
          }
          if (result.kind !== "assertion") {
            throw new RpcError("authorization_result_invalid", "standard upgrade key assertion is missing")
          }
          if (!isVaultUnlockedForRoot(wrapMeta)) throw new Error("vault-locked")
          assertion = validateStandardUpgradeKeyAssertion(result.assertion, context)
        }
        const preopenedWindow = rpcContext.takeAuthorizationWindow()
        if (preopenedWindow) {
          await activate(preopenedWindow)
          return
        }
        standardUpgradeKeyRemainingMs(context.expiresAt)
        const card = standardUpgradeKeyAuthorizationCard(context)
        await confirmOperationInActiveSlot(
          card,
          merged.signal,
          (target) =>
            monitorConfirmSurface({
              uiShowPending: hasPendingUiShow,
              parentSurface: () => rpcContext.latestSurface(),
              visibilityTarget: target,
              requireParentSurface: true,
            }),
          () => activate(),
        )
      } finally {
        merged.cleanup()
      }
    })
    if (!assertion) throw new RpcError("authorization_result_invalid", "standard upgrade key assertion is missing")
    const verified = validateStandardUpgradeKeyAssertion(assertion, context)
    if (prfUnlock) {
      unlockSnapshot?.assertCurrent()
    } else {
      snapshot?.assertCurrent()
      if (!isVaultUnlockedForRoot(wrapMeta)) throw new Error("vault-locked")
    }
    markStandardUpgradeKeySessionAuthorized(upgradeSessionId, context, wrapMeta)
    return verified
  } catch (error) {
    unlockSnapshot?.lockIfCurrent({ broadcast: true, reason: "manual-lock" })
    throw error
  } finally {
    unlockSnapshot?.release()
    snapshot?.release()
  }
}

async function handleAuthorizeStandardUpgradeKey(payload: unknown, rpcContext: RpcRequestContext) {
  try {
    const request = parseAuthorizeStandardUpgradeKeyPayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    const assertion = await requestStandardUpgradeKeyAuthorization(
      request.upgradeSessionId,
      request.context,
      request.wrapMeta,
      rpcContext,
    )
    return { challengeId: request.context.challengeId, assertion }
  } catch (error) {
    throw rpcFailure(error, "standard_upgrade_authorization_failed")
  }
}

async function handleCompleteStandardUpgradeKey(payload: unknown) {
  const request = parseCompleteStandardUpgradeKeyPayload(payload)
  try {
    return await withUnlockedVmk(
      async (vmk, activeWrapMeta) =>
        completeStandardUpgradeKeySession({
          upgradeSessionId: request.upgradeSessionId,
          requestId: request.requestId,
          blindBox: request.blindBox,
          vmk,
          wrapMeta: activeWrapMeta,
        }),
      { expectedWrapMeta: request.wrapMeta, renewOnSuccess: true },
    )
  } catch (error) {
    cancelStandardUpgradeKeySession(request.upgradeSessionId)
    throw rpcFailure(error, "standard_upgrade_complete_failed")
  }
}

function handleCancelStandardUpgradeKey(payload: unknown) {
  const request = parseCancelStandardUpgradeKeyPayload(payload)
  cancelStandardUpgradeKeySession(request.upgradeSessionId)
  return { cancelled: true }
}

/**
 * Phase 2 independent verification & proof signing (Design Note v2 A2):
 * ALWAYS clears any active upgrade sessions and locks any cached VMK before
 * prompting Passkey #2 through the shared everyday Protected PRF unlock path,
 * then opens the verbatim server-persisted stagedEnvelope and signs B1/B2 proofs.
 */
async function handleVerifyStandardUpgradeKey(payload: unknown, rpcContext: RpcRequestContext) {
  let unlockSnapshot: VaultOperationSnapshot | undefined
  try {
    const { context, stagedEnvelope } = parseVerifyStandardUpgradeKeyPayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    const unpacked = unpackProtectedRecord(stagedEnvelope)
    const vmkWrapMeta = unpacked.vmkWrapMeta

    // Enforce A2 fresh-unlock invariant even if a caller forgot to dispose iframe #1.
    clearAllStandardUpgradeSessions()
    clearAllStandardUpgradeKeySessions()
    lockVault({ broadcast: false, reason: "manual-lock" })

    await runExclusiveOperation(async (signal) => {
      standardUpgradeKeyRemainingMs(context.expiresAt, Date.now(), 330_000)
      const request: StandardUpgradeKeyVerifyTopLevelAuthorizationRequest = {
        kind: "standard-upgrade-key-verify",
        context,
        stagedEnvelope,
      }
      const activate = async (preopenedWindow?: string): Promise<void> => {
        standardUpgradeKeyRemainingMs(context.expiresAt, Date.now(), 330_000)
        const result = await requestTopLevelAuthorization(request, signal, preopenedWindow)
        if (signal.aborted) throw operationAbortReason(signal)
        if (result.kind !== "unlock") {
          throw new RpcError("authorization_result_invalid", "standard upgrade key verification unlock is missing")
        }
        await unlockVmkFromPasskeyPrfAssertion({
          wrapMeta: vmkWrapMeta,
          currentRpId: rpId(),
          assertion: {
            prfOutput: base64ToBytes(result.prfOutput),
            prfSalt: base64ToBytes(result.prfSalt),
            ...(result.credentialId ? { credentialId: result.credentialId } : {}),
            ...(result.uv !== undefined ? { uv: result.uv } : {}),
            ...(result.authFlags ? { authFlags: result.authFlags } : {}),
          },
          abortSignal: signal,
          onCommitted: (owner) => {
            unlockSnapshot = owner
          },
        })
      }
      const preopenedWindow = rpcContext.takeAuthorizationWindow()
      if (preopenedWindow) {
        await activate(preopenedWindow)
        return
      }
      const card = standardUpgradeKeyVerifyAuthorizationCard(context)
      await confirmOperationInActiveSlot(
        card,
        signal,
        (target) =>
          monitorConfirmSurface({
            uiShowPending: hasPendingUiShow,
            parentSurface: () => rpcContext.latestSurface(),
            visibilityTarget: target,
            requireParentSurface: true,
          }),
        () => activate(),
      )
    })

    unlockSnapshot?.assertCurrent()
    return await withUnlockedVmk(
      async (vmk, activeWrapMeta) =>
        verifyAndSignStagedUpgradeKey({
          context,
          stagedEnvelope,
          vmk,
          activeWrapMeta,
        }),
      { expectedWrapMeta: vmkWrapMeta, renewOnSuccess: false },
    )
  } catch (error) {
    unlockSnapshot?.lockIfCurrent({ broadcast: false, reason: "manual-lock" })
    throw rpcFailure(error, "standard_upgrade_verify_failed")
  } finally {
    // Design Note v2 A2 §2.2 step 6: wipe the freshly unlocked VMK before returning so
    // Sandbox Instance 2 holds zero key material even before the parent disposes the iframe.
    unlockSnapshot?.lockIfCurrent({ broadcast: false, reason: "manual-lock" })
    unlockSnapshot?.release()
  }
}

type PendingPasskeyRotateWindow = {
  rotationId: string
  handle: AuthorizationWindowHandle
  timer: ReturnType<typeof setTimeout>
  cleanup: () => void
}

let pendingPasskeyRotateWindow: PendingPasskeyRotateWindow | null = null
let expiredPasskeyRotateWindow: { handle: AuthorizationWindowHandle; flow: PasskeyRotateMode } | null = null
let activePasskeyRotateFlight: AbortController | null = null
let passkeyRotateScopeLockCleanup: (() => void) | null = null

function clearExpiredPasskeyRotateWindow(dismissPopup = false): void {
  const prev = expiredPasskeyRotateWindow
  expiredPasskeyRotateWindow = null
  if (!prev || !dismissPopup) return
  prev.handle.dismiss()
  try {
    if (!prev.handle.target.closed) prev.handle.target.close()
  } catch {
    // ignore
  }
}

function releasePasskeyRotateScopeLockListener(): void {
  const cleanup = passkeyRotateScopeLockCleanup
  passkeyRotateScopeLockCleanup = null
  cleanup?.()
}

function setPasskeyRotateScopeLockListener(scopeId: string): void {
  releasePasskeyRotateScopeLockListener()
  passkeyRotateScopeLockCleanup = watchScopeLockBroadcast(scopeId)
}

function beginPasskeyRotateFlight(): AbortController {
  if (activePasskeyRotateFlight) {
    activePasskeyRotateFlight.abort(new RpcError("authorization_cancelled", "passkey rotation superseded", true))
  }
  const controller = new AbortController()
  activePasskeyRotateFlight = controller
  return controller
}

function finishPasskeyRotateFlight(controller: AbortController): void {
  if (activePasskeyRotateFlight === controller) {
    activePasskeyRotateFlight = null
  }
}

function abortActivePasskeyRotateFlight(reason: string): void {
  const flight = activePasskeyRotateFlight
  activePasskeyRotateFlight = null
  flight?.abort(new RpcError("authorization_cancelled", reason, true))
}

function closePendingPasskeyRotateWindow(dismissPopup = true): void {
  const pending = pendingPasskeyRotateWindow
  pendingPasskeyRotateWindow = null
  if (!pending) return
  clearTimeout(pending.timer)
  pending.cleanup()
  if (dismissPopup) {
    pending.handle.dismiss()
    try {
      if (!pending.handle.target.closed) pending.handle.target.close()
    } catch {
      // Popup may already be closed.
    }
  }
}

const SWITCHED_TO_REVOKE_REASON = "passkey-rotate-switched-to-revoke"

function isSwitchedToRevokeError(error: unknown): boolean {
  return error instanceof Error && error.message === SWITCHED_TO_REVOKE_REASON
}

function abortActivePasskeyRotateFlightForRevoke(): void {
  const flight = activePasskeyRotateFlight
  activePasskeyRotateFlight = null
  flight?.abort(new Error(SWITCHED_TO_REVOKE_REASON))
}

function abortPasskeyRotateFlow(reason = "passkey rotation cancelled"): void {
  abortActivePasskeyRotateFlight(reason)
  closePendingPasskeyRotateWindow(true)
  releasePasskeyRotateScopeLockListener()
  cancelPasskeyRotateSession(reason)
}

function setPendingPasskeyRotateWindow(rotationId: string, handle: AuthorizationWindowHandle): void {
  closePendingPasskeyRotateWindow(true)
  if (!handle.isOpen()) return
  const sessionSignal = getActivePasskeyRotateSessionSignal(rotationId)
  const onSessionAbort = (): void => closePendingPasskeyRotateWindow(true)
  sessionSignal.addEventListener("abort", onSessionAbort, { once: true })
  const timer = setTimeout(() => {
    closePendingPasskeyRotateWindow(true)
    releasePasskeyRotateScopeLockListener()
    cancelPasskeyRotateSession("passkey rotation handoff timed out")
  }, PASSKEY_ROTATE_HANDOFF_TTL_MS)
  pendingPasskeyRotateWindow = {
    rotationId,
    handle,
    timer,
    cleanup: () => sessionSignal.removeEventListener("abort", onSessionAbort),
  }
}

function claimPendingPasskeyRotateWindow(rotationId: string): AuthorizationWindowHandle | undefined {
  const pending = pendingPasskeyRotateWindow
  if (!pending) return undefined
  if (pending.rotationId !== rotationId) {
    closePendingPasskeyRotateWindow(true)
    return undefined
  }
  pendingPasskeyRotateWindow = null
  clearTimeout(pending.timer)
  pending.cleanup()
  return pending.handle
}

function assertLegacyRotateVaultHostMatchesParent(vaultHost: string): void {
  const pinnedOrigin = server.getPinnedParentOrigin()
  if (!pinnedOrigin) {
    throw new RpcError("invalid_payload", "legacy root requires a pinned parent origin")
  }
  let pinnedHostname: string
  try {
    pinnedHostname = new URL(pinnedOrigin).hostname.toLowerCase()
  } catch {
    throw new RpcError("invalid_payload", "pinned parent origin is invalid")
  }
  if (vaultHost.toLowerCase() !== pinnedHostname) {
    throw new RpcError("invalid_payload", "legacy root vaultHost does not match parent origin")
  }
}

async function handleAuthorizePasskeyRotate(payload: unknown, rpcContext: RpcRequestContext) {
  let keptWindow: AuthorizationWindowHandle | undefined
  let flight: AbortController | undefined
  try {
    const parsed = parsePasskeyRotateAuthorizePayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    if (parseWrapMeta(parsed.wrapMeta).root_meta === undefined) {
      assertLegacyRotateVaultHostMatchesParent(parsed.context.vaultHost)
    }

    // Lock any existing cached VMK session FIRST before establishing custody so
    // stale VMKs are cleared and pre-lock never aborts the new custody slot.
    abortPasskeyRotateFlow("passkey rotation superseded")
    clearAllStandardUpgradeSessions()
    clearAllStandardUpgradeKeySessions()
    lockVault({ broadcast: true, reason: "manual-lock" })

    const expectedGeneration = getPasskeyRotateGeneration()
    flight = beginPasskeyRotateFlight()
    setPasskeyRotateScopeLockListener(scopeIdFromWrapMeta(parsed.wrapMeta))
    const keepOpenOnTap1 = !isIosLikeBrowser()

    let unlockResult: Extract<TopLevelAuthorizationResult, { kind: "passkey-rotate-unlock" }> | undefined
    await runExclusiveOperation(
      async (signal) => {
        const merged = mergedAbortSignal([signal, flight!.signal])
        try {
          passkeyRotateRemainingMs(parsed.context.expiresAt)
          const rawWrapCopies = parseWrapMeta(parsed.wrapMeta).copies
          const twoKey = parsed.context.mode === "replace" && rawWrapCopies.length === 2
          const request: PasskeyRotateAuthorizeTopLevelAuthorizationRequest = {
            kind: "passkey-rotate-authorize",
            context: parsed.context,
            wrapMeta: parsed.wrapMeta,
            ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
            ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
            ...(twoKey ? { twoKey: true } : {}),
          }
          const activate = async (preopenedWindow?: string): Promise<void> => {
            passkeyRotateRemainingMs(parsed.context.expiresAt)
            const result = await requestTopLevelAuthorization(
              request,
              merged.signal,
              preopenedWindow,
              keepOpenOnTap1
                ? {
                    onKeepOpen: (handle) => {
                      keptWindow?.dismiss()
                      keptWindow = handle
                    },
                  }
                : {},
            )
            if (merged.signal.aborted) throw operationAbortReason(merged.signal)
            if (result.kind !== "passkey-rotate-unlock") {
              throw new RpcError("authorization_result_invalid", "passkey rotation unlock result is missing")
            }
            unlockResult = result
          }
          const preopenedWindow = rpcContext.takeAuthorizationWindow()
          if (preopenedWindow) {
            await activate(preopenedWindow)
            return
          }
          const card = passkeyRotateAuthorizeCard(parsed.context, {
            ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
            ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
            ...(twoKey ? { twoKey: true } : {}),
          })
          await confirmOperationInActiveSlot(
            card,
            merged.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                parentSurface: () => rpcContext.latestSurface(),
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            () => activate(),
          )
        } finally {
          merged.cleanup()
        }
      },
      { preservePasskeyRotateCustody: true },
    )

    if (flight.signal.aborted) throw operationAbortReason(flight.signal)
    if (!unlockResult) {
      throw new RpcError("authorization_result_invalid", "passkey rotation unlock result is missing")
    }
    const prfOutput = base64ToBytes(unlockResult.prfOutput)
    const prfSalt = base64ToBytes(unlockResult.prfSalt)
    let authorized: Awaited<ReturnType<typeof beginAuthorizedRotationSession>>
    try {
      if (flight.signal.aborted) throw operationAbortReason(flight.signal)
      authorized = await beginAuthorizedRotationSession({
        context: parsed.context,
        wrapMeta: parsed.wrapMeta,
        ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
        ...(parsed.existingAaguid !== undefined ? { existingAaguid: parsed.existingAaguid } : {}),
        assertion: unlockResult.assertion,
        prfOutput,
        prfSalt,
        expectedGeneration,
      })
    } finally {
      prfOutput.fill(0)
      prfSalt.fill(0)
    }

    if (flight.signal.aborted) throw operationAbortReason(flight.signal)
    const sessionSignal = getActivePasskeyRotateSessionSignal(parsed.context.rotationId)
    sessionSignal.addEventListener("abort", () => releasePasskeyRotateScopeLockListener(), { once: true })

    if (keptWindow) {
      const handle = keptWindow
      keptWindow = undefined
      setPendingPasskeyRotateWindow(parsed.context.rotationId, handle)
    }
    return authorized
  } catch (error) {
    if (keptWindow) {
      keptWindow.dismiss()
      try { if (!keptWindow.target.closed) keptWindow.target.close() } catch { /* ignore */ }
      keptWindow = undefined
    }
    if (flight && activePasskeyRotateFlight === flight) {
      abortPasskeyRotateFlow("passkey rotation authorize failed")
    }
    throw rpcFailure(error, "passkey_rotate_authorize_failed")
  } finally {
    if (flight) finishPasskeyRotateFlight(flight)
  }
}

function formatReplacementCreationRpcResult(
  result: ReplacementCreationResult,
  registration: AuthzRegistration,
  options?: { confirmLegacyNotApple?: true; confirmUnverifiedStore?: true },
) {
  return {
    rotationId: result.rotationId,
    newWrapMeta: result.newWrapMeta,
    registration,
    tag1: result.tag1,
    ...(result.rewrappedRecords !== undefined
      ? { rewrappedRecords: result.rewrappedRecords, rewrappedDigest: result.rewrappedDigest }
      : {}),
    ...(result.provider
      ? {
          aaguid: result.provider.aaguid,
          providerId: result.provider.providerId,
          independence: result.provider.independence,
        }
      : {}),
    ...(options?.confirmLegacyNotApple ? { confirmLegacyNotApple: true as const } : {}),
    ...(options?.confirmUnverifiedStore ? { confirmUnverifiedStore: true as const } : {}),
  }
}

async function handleCreateReplacementPasskey(payload: unknown, rpcContext: RpcRequestContext) {
  let parsed: ReturnType<typeof parsePasskeyRotateCreatePayload>
  let sessionInfo: ReturnType<typeof getActivePasskeyRotateCreateSessionInfo>
  let sessionSignal: AbortSignal
  let waitingHandle: AuthorizationWindowHandle | undefined
  let revokeKeptHandle: AuthorizationWindowHandle | undefined
  let expiredHandle: AuthorizationWindowHandle | undefined
  let completed = false
  let keptAliveForRetryOrRevoke = false
  let keptOpenForStep3Handoff = false
  let keptOpenForExpiredResolution = false
  let madePasskeyBeforeExpiry = false

  clearExpiredPasskeyRotateWindow(false)

  try {
    parsed = parsePasskeyRotateCreatePayload(payload)
    // Verify active session, non-expiry, and distinct vaultUserHandle +
    // WebAuthn user.id BEFORE any credentials.create prompt.
    assertReplacementPasskeyCreationAllowed(parsed)
    sessionInfo = getActivePasskeyRotateCreateSessionInfo(parsed.rotationId)
    madePasskeyBeforeExpiry = didActivePasskeyRotateMakePasskey(parsed.rotationId)
    sessionSignal = getActivePasskeyRotateSessionSignal(parsed.rotationId)
    waitingHandle = claimPendingPasskeyRotateWindow(parsed.rotationId)
  } catch (error) {
    // Never abort an active in-progress create session if a concurrent create arrived!
    if (!(error instanceof PasskeyRotateConcurrentCreateError)) {
      abortPasskeyRotateFlow("passkey rotation create validation failed")
    }
    throw rpcFailure(error, "passkey_rotate_create_failed")
  }

  const verifiedVaultHost = sessionInfo.vaultHost
  const expiresAtMs = sessionInfo.expiresAtMs
  const sharedPrfSalt = sessionInfo.prfSalt
  const effectiveExistingProviderId = parsed.existingProviderId ?? sessionInfo.existingProviderId
  const twoKey = sessionInfo.mode === "replace" && sessionInfo.oldCopyCount === 2
  const interactiveStep2 = sessionInfo.mode !== undefined

  const flight = beginPasskeyRotateFlight()
  let popupResult: TopLevelAuthorizationResult | undefined
  let lastHandledStep2AttemptId = 0
  let step2Completing = false
  try {
    await runExclusiveOperation(
      async (signal) => {
        const sessionGuard = new AbortController()
        const forwardSessionAbort = (): void => {
          const reason = operationAbortReason(sessionSignal)
          // Suppress ONLY the intentional post-success destroy(session) teardown;
          // forward expiry aborts even while Step 2 is finalizing (Codex P2).
          const isExpiry = reason instanceof RpcError && (reason.code === "passkey_rotate_expired" || reason.code === "context_expired")
          if (!step2Completing || isExpiry) {
            sessionGuard.abort(reason)
          }
        }
        if (sessionSignal.aborted) forwardSessionAbort()
        else sessionSignal.addEventListener("abort", forwardSessionAbort, { once: true })
        const merged = mergedAbortSignal([signal, sessionGuard.signal, flight.signal])
        try {
          assertReplacementPasskeyCreationAllowed(parsed)
          const request: PasskeyRotateCreateTopLevelAuthorizationRequest = {
            kind: "passkey-rotate-create",
            rotationId: parsed.rotationId,
            ...(sessionInfo.mode !== undefined ? { mode: sessionInfo.mode } : {}),
            ...(twoKey ? { twoKey: true } : {}),
            ...(sessionInfo.mode !== undefined ? { existingProviderId: effectiveExistingProviderId } : {}),
            ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
            vaultHost: verifiedVaultHost,
            vaultUserHandle: parsed.vaultUserHandle,
            authzRegistrationOptions: parsed.authzRegistrationOptions,
            expiresAtMs,
            ...(sharedPrfSalt !== undefined ? { prfSalt: sharedPrfSalt } : {}),
            ...(sessionInfo.rejectedCredentialIds.length > 0
              ? { rejectedCredentialIds: sessionInfo.rejectedCredentialIds.map((id) => bytesToBase64(id)) }
              : {}),
            ...(interactiveStep2 ? { retriesRemaining: sessionInfo.retriesRemaining, interactiveStep2: true as const } : {}),
          }
          const handleStep2Inbound = (
            msg: PasskeyRotateStep2InboundMessage,
            controls: {
              post: (outbound: PasskeyRotateStep2OutboundMessage) => void
              resolve: (result: TopLevelAuthorizationResult, keepWindow?: boolean) => void
              reject: (error: unknown, keepWindow?: boolean) => void
              getHandle: () => AuthorizationWindowHandle | undefined
            },
          ): void => {
            if (merged.signal.aborted) return
            if (msg.type === "passkey-rotate-step2-created-notice") {
              madePasskeyBeforeExpiry = true
              markActivePasskeyRotateMadePasskey(parsed.rotationId)
              return
            }
            if (msg.type === "passkey-rotate-step2-revoke") {
              if (!twoKey) return
              try {
                releasePasskeyRotateCreateForRevoke(parsed.rotationId)
              } catch (error) {
                controls.reject(error)
                return
              }
              keptAliveForRetryOrRevoke = true
              controls.resolve({ kind: "passkey-rotate-revoke-chosen" }, true)
              return
            }
            if (msg.type === "passkey-rotate-step2-confirm-legacy-apple") {
              // Strictly top-level popup only (requestTopLevelAuthorization verified
              // event.origin === window.location.origin and event.source === popup).
              void (async () => {
                step2Completing = true
                try {
                  const confirmed = await confirmPendingLegacyApplePasskeyCreation({
                    rotationId: parsed.rotationId,
                    attemptId: msg.attemptId,
                    confirmedInTopLevelWindow: true,
                  })
                  // Stale attemptId click -> strict no-op (Condition #6 / Deputy #4).
                  if (!confirmed) {
                    step2Completing = false
                    return
                  }
                  // Keep the top-level window open on 「正在准备试开…」 so the Avibe host can
                  // mount cold Sandbox #2 and call popup.location.replace(freshVerifyUrl) for Step 3.
                  controls.post({ type: "passkey-rotate-step2-done", id: msg.id })
                  controls.resolve(
                    {
                      kind: "passkey-rotate-step2-completed",
                      result: confirmed,
                    },
                    true,
                  )
                } catch (error) {
                  step2Completing = false
                  if (error instanceof PasskeyRotateConcurrentCreateError) return
                  if (error instanceof RpcError && (error.code === "context_expired" || error.code === "passkey_rotate_expired")) {
                    madePasskeyBeforeExpiry = true
                    controls.post({
                      type: "passkey-rotate-step2-expired",
                      id: msg.id,
                      outcome: "unknown",
                      flow: sessionInfo.mode ?? "replace",
                    })
                    controls.reject(
                      new RpcError("passkey_rotate_expired", "passkey rotation expired", true, undefined, { madePasskey: true }),
                      true,
                    )
                    return
                  }
                  controls.reject(error)
                }
              })()
              return
            }
            if (msg.type === "passkey-rotate-step2-error") {
              if (typeof msg.attemptId !== "number" || msg.attemptId <= lastHandledStep2AttemptId) return
              lastHandledStep2AttemptId = msg.attemptId
              try {
                const claim = beginPasskeyRotateCreateAttempt(parsed)
                const outcome = releasePasskeyRotateCreateAttemptForRefusal({
                  rotationId: parsed.rotationId,
                  attemptId: claim.attemptId,
                  code: msg.code,
                  ...(msg.createdCredentialId ? { rejectedCredentialId: msg.createdCredentialId } : {}),
                  ...(msg.fromInvalidState ? { fromInvalidState: true } : {}),
                })
                madePasskeyBeforeExpiry = madePasskeyBeforeExpiry || outcome.madePasskey || Boolean(msg.createdCredentialId)
                if (outcome.keptAlive) {
                  const refusal: Step2RefusalKind | null =
                    msg.code === "passkey_prf_unavailable"
                      ? "unsupported"
                      : msg.code === "passkey_same_store_blocked"
                        ? "held"
                        : msg.code === "passkey_same_store" || msg.code === "passkey_same_store_apple"
                          ? "same-place"
                          : null
                  controls.post({
                    type: "passkey-rotate-step2-feedback",
                    id: msg.id,
                    nextAttemptId: claim.attemptId + 1,
                    refusal,
                    retriesRemaining: outcome.retriesRemaining,
                    rejectedCredentialIds: outcome.rejectedCredentialIds.map((id) => bytesToBase64(id)),
                  })
                } else {
                  controls.post({
                    type: "passkey-rotate-step2-expired",
                    id: msg.id,
                    outcome: "unknown",
                    flow: sessionInfo.mode ?? "replace",
                  })
                  controls.reject(
                    new RpcError("passkey_rotate_expired", "passkey creation retry limit reached", true, undefined, {
                      madePasskey: madePasskeyBeforeExpiry,
                    }),
                    true,
                  )
                }
              } catch (error) {
                if (error instanceof RpcError && error.code === "passkey_rotate_retries_exhausted") {
                  madePasskeyBeforeExpiry =
                    madePasskeyBeforeExpiry ||
                    didActivePasskeyRotateMakePasskey(parsed.rotationId) ||
                    Boolean(msg.createdCredentialId)
                  controls.post({
                    type: "passkey-rotate-step2-expired",
                    id: msg.id,
                    outcome: "unknown",
                    flow: sessionInfo.mode ?? "replace",
                  })
                  controls.reject(
                    new RpcError("passkey_rotate_expired", "passkey creation retry limit reached", true, undefined, {
                      madePasskey: madePasskeyBeforeExpiry,
                    }),
                    true,
                  )
                  return
                }
                controls.reject(error)
              }
              return
            }
            if (msg.type === "passkey-rotate-step2-attempt") {
              if (typeof msg.attemptId !== "number" || msg.attemptId <= lastHandledStep2AttemptId) {
                if (msg.prfOutput instanceof Uint8Array) msg.prfOutput.fill(0)
                if (msg.prfSalt instanceof Uint8Array) msg.prfSalt.fill(0)
                return
              }
              lastHandledStep2AttemptId = msg.attemptId
              const prfOutput = msg.prfOutput instanceof Uint8Array ? msg.prfOutput : base64ToBytes(msg.prfOutput)
              const prfSalt = msg.prfSalt instanceof Uint8Array ? msg.prfSalt : base64ToBytes(msg.prfSalt)
              let claim: ReturnType<typeof beginPasskeyRotateCreateAttempt>
              try {
                // Claim synchronously BEFORE any await (Condition #1).
                claim = beginPasskeyRotateCreateAttempt(parsed)
              } catch (error) {
                prfOutput.fill(0)
                prfSalt.fill(0)
                if (error instanceof RpcError && error.code === "passkey_rotate_retries_exhausted") {
                  madePasskeyBeforeExpiry = true
                  controls.post({
                    type: "passkey-rotate-step2-expired",
                    id: msg.id,
                    outcome: "unknown",
                    flow: sessionInfo.mode ?? "replace",
                  })
                  controls.reject(
                    new RpcError("passkey_rotate_expired", "passkey creation retry limit reached", true, undefined, {
                      madePasskey: true,
                    }),
                    true,
                  )
                  return
                }
                if (!(error instanceof PasskeyRotateConcurrentCreateError)) {
                  controls.reject(error)
                }
                return
              }
              void (async () => {
                step2Completing = true
                try {
                  const res = await completeReplacementPasskeyCreation({
                    rotationId: parsed.rotationId,
                    serverNonce: parsed.serverNonce,
                    vaultUserHandle: parsed.vaultUserHandle,
                    rpId: rpId(),
                    createdCredential: { credentialId: msg.credentialId },
                    createdRegistration: msg.registration,
                    ...(parsed.records !== undefined ? { records: parsed.records } : {}),
                    ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
                    ...(parsed.existingAaguid !== undefined ? { existingAaguid: parsed.existingAaguid } : {}),
                    prfOutput,
                    prfSalt,
                    claimedAttemptId: claim.attemptId,
                  })
                  // Keep the top-level window open on 「正在准备试开…」 so the Avibe host can
                  // mount cold Sandbox #2 and call popup.location.replace(freshVerifyUrl) for Step 3.
                  controls.post({ type: "passkey-rotate-step2-done", id: msg.id })
                  controls.resolve(
                    {
                      kind: "passkey-rotate-step2-completed",
                      result: { ...res, registration: msg.registration },
                    },
                    true,
                  )
                } catch (error) {
                  step2Completing = false
                  if (
                    (error instanceof PasskeyRotateLegacyAppleUnconfirmedError ||
                      error instanceof PasskeyRotateUnknownStoreUnconfirmedError) &&
                    hasActivePasskeyRotateSession()
                  ) {
                    madePasskeyBeforeExpiry = true
                    const info = getActivePasskeyRotateCreateSessionInfo(parsed.rotationId)
                    controls.post({
                      type: "passkey-rotate-step2-feedback",
                      id: msg.id,
                      nextAttemptId: error.attemptId + 1,
                      refusal:
                        error instanceof PasskeyRotateLegacyAppleUnconfirmedError
                          ? "legacy-apple-unconfirmed"
                          : "unknown-store-unconfirmed",
                      confirmAttemptId: error.attemptId,
                      retriesRemaining: info.retriesRemaining,
                      rejectedCredentialIds: info.rejectedCredentialIds.map((id) => bytesToBase64(id)),
                    })
                    return
                  }
                  if (
                    error instanceof RpcError &&
                    isRetryablePasskeyRotateCreateCode(error.code) &&
                    hasActivePasskeyRotateSession()
                  ) {
                    madePasskeyBeforeExpiry = true
                    const info = getActivePasskeyRotateCreateSessionInfo(parsed.rotationId)
                    controls.post({
                      type: "passkey-rotate-step2-feedback",
                      id: msg.id,
                      nextAttemptId: claim.attemptId + 1,
                      refusal: error.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                      retriesRemaining: info.retriesRemaining,
                      rejectedCredentialIds: info.rejectedCredentialIds.map((id) => bytesToBase64(id)),
                    })
                    return
                  }
                  // 5th consecutive retryable refusal exhausted retries -> enter fail-safe time-over-unknown
                  if (error instanceof RpcError && isRetryablePasskeyRotateCreateCode(error.code)) {
                    madePasskeyBeforeExpiry = true
                    controls.post({
                      type: "passkey-rotate-step2-expired",
                      id: msg.id,
                      outcome: "unknown",
                      flow: sessionInfo.mode ?? "replace",
                    })
                    controls.reject(
                      new RpcError("passkey_rotate_expired", "passkey creation retry limit reached", true, undefined, {
                        madePasskey: true,
                      }),
                      true,
                    )
                    return
                  }
                  // Deadline hit while Step 2 was wrapping/rewrapping -> route to fail-safe time-over-unknown!
                  if (error instanceof RpcError && (error.code === "context_expired" || error.code === "passkey_rotate_expired")) {
                    madePasskeyBeforeExpiry = true
                    controls.post({
                      type: "passkey-rotate-step2-expired",
                      id: msg.id,
                      outcome: "unknown",
                      flow: sessionInfo.mode ?? "replace",
                    })
                    controls.reject(
                      new RpcError("passkey_rotate_expired", "passkey rotation expired", true, undefined, { madePasskey: true }),
                      true,
                    )
                    return
                  }
                  controls.reject(error)
                } finally {
                  prfSalt.fill(0)
                }
              })()
            }
          }

          const activate = async (preopenedWindow?: string, knownTarget?: Window): Promise<void> => {
            assertReplacementPasskeyCreationAllowed(parsed)
            let posted = false
            try {
              const result = await requestTopLevelAuthorization(request, merged.signal, preopenedWindow, {
                knownTarget,
                onPosted: () => {
                  posted = true
                },
                onKeepOpen: (handle) => {
                  revokeKeptHandle = handle
                },
                onExpiredWindow: (handle) => {
                  madePasskeyBeforeExpiry = madePasskeyBeforeExpiry || didActivePasskeyRotateMakePasskey(parsed.rotationId)
                  expiredHandle = handle
                },
                ...(interactiveStep2 ? { onStep2Message: handleStep2Inbound } : {}),
              })
              if (result.kind === "passkey-rotate-step2-completed") {
                // Step-2 completion intentionally destroys the session (aborting sessionSignal)
                // on success; only external operation/flight aborts cancel it.
                if (signal.aborted) throw operationAbortReason(signal)
                if (flight.signal.aborted) throw operationAbortReason(flight.signal)
                popupResult = result
                return
              }
              if (merged.signal.aborted) throw operationAbortReason(merged.signal)
              if (
                result.kind !== "passkey-rotate-created" &&
                result.kind !== "passkey-rotate-revoke-chosen"
              ) {
                throw new RpcError("authorization_result_invalid", "passkey rotation creation result is missing")
              }
              popupResult = result
            } catch (error) {
              if (knownTarget && !posted && isAuthorizationWindowClosed(error)) {
                throw new Error("waiting-window-gone")
              }
              throw error
            }
          }

          if (waitingHandle?.isOpen()) {
            try {
              await activate(waitingHandle.id, waitingHandle.target)
              return
            } catch (error) {
              if (!(error instanceof Error && error.message === "waiting-window-gone")) throw error
            }
          }
          const preopenedWindow = rpcContext.takeAuthorizationWindow()
          if (preopenedWindow) {
            await activate(preopenedWindow)
            return
          }
          // Embedded iframe fallback ONLY launches the top-level window — NEVER
          // renders or accepts legacy-Apple confirmation inside the iframe (Deputy #5).
          const card = passkeyRotateCreateCard(verifiedVaultHost, {
            ...(sessionInfo.mode !== undefined ? { mode: sessionInfo.mode } : {}),
            ...(twoKey ? { twoKey: true } : {}),
            existingProviderId: effectiveExistingProviderId,
            ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
          })
          await confirmOperationInActiveSlot(
            card,
            merged.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                parentSurface: () => rpcContext.latestSurface(),
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            () => activate(),
          )
        } finally {
          sessionSignal.removeEventListener("abort", forwardSessionAbort)
          merged.cleanup()
        }
      },
      { preservePasskeyRotateCustody: true },
    )

    if (flight.signal.aborted) throw operationAbortReason(flight.signal)
    if (!popupResult) {
      throw new RpcError("authorization_result_invalid", "passkey rotation creation result is missing")
    }
    if (popupResult.kind === "passkey-rotate-revoke-chosen") {
      keptAliveForRetryOrRevoke = true
      if (revokeKeptHandle) {
        const handle = revokeKeptHandle
        revokeKeptHandle = undefined
        setPendingPasskeyRotateWindow(parsed.rotationId, handle)
      }
      return { action: "revoke" as const, rotationId: parsed.rotationId }
    }
    if (popupResult.kind === "passkey-rotate-step2-completed") {
      completed = true
      keptOpenForStep3Handoff = true
      return formatReplacementCreationRpcResult(popupResult.result, popupResult.result.registration, {
        ...(popupResult.result.confirmLegacyNotApple ? { confirmLegacyNotApple: true as const } : {}),
        ...(popupResult.result.confirmUnverifiedStore ? { confirmUnverifiedStore: true as const } : {}),
      })
    }

    // Legacy single-shot popup reply (`kind: "passkey-rotate-created"`).
    if (popupResult.kind !== "passkey-rotate-created") {
      throw new RpcError("authorization_result_invalid", "passkey rotation creation result is missing")
    }
    const createdResult = popupResult
    const prfOutput =
      createdResult.prfOutput instanceof Uint8Array
        ? createdResult.prfOutput
        : base64ToBytes(createdResult.prfOutput)
    const prfSalt =
      createdResult.prfSalt instanceof Uint8Array
        ? createdResult.prfSalt
        : base64ToBytes(createdResult.prfSalt)
    try {
      if (flight.signal.aborted) throw operationAbortReason(flight.signal)
      const result = await completeReplacementPasskeyCreation({
        rotationId: parsed.rotationId,
        serverNonce: parsed.serverNonce,
        vaultUserHandle: parsed.vaultUserHandle,
        rpId: rpId(),
        createdCredential: { credentialId: createdResult.credentialId },
        createdRegistration: createdResult.registration,
        ...(parsed.records !== undefined ? { records: parsed.records } : {}),
        ...(parsed.existingProviderId !== undefined ? { existingProviderId: parsed.existingProviderId } : {}),
        ...(parsed.existingAaguid !== undefined ? { existingAaguid: parsed.existingAaguid } : {}),
        prfOutput,
        prfSalt,
      })
      // completeReplacementPasskeyCreation aborts sessionSignal even on success;
      // do not treat that post-completion abort as an error.
      completed = true
      return formatReplacementCreationRpcResult(result, createdResult.registration)
    } finally {
      prfSalt.fill(0)
    }
  } catch (error) {
    // Keep custody alive when:
    // 1. Revoke took over this create flight cleanly (Condition #8 / Deputy #7);
    // 2. An allowlisted retryable refusal kept the session alive on Step 2 (Condition #2);
    // 3. A concurrent create call was rejected without owning the flight (Condition #1).
    const retryableKeptAlive =
      error instanceof RpcError &&
      isRetryablePasskeyRotateCreateCode(error.code) &&
      hasActivePasskeyRotateSession()
    if (error instanceof RpcError && error.code === "passkey_rotate_expired") {
      const madePasskey = Boolean(
        error.madePasskey || madePasskeyBeforeExpiry || didActivePasskeyRotateMakePasskey(parsed.rotationId),
      )
      // Immediately destroy session & zero all key material before keeping the
      // post-expiry window open on fail-safe `time-over-unknown`.
      abortPasskeyRotateFlow("passkey rotation expired")
      if (expiredHandle?.isOpen()) {
        keptOpenForExpiredResolution = true
        expiredPasskeyRotateWindow = {
          handle: expiredHandle,
          flow: sessionInfo.mode ?? "replace",
        }
        expiredHandle = undefined
      }
      throw new RpcError("passkey_rotate_expired", error.message, true, undefined, { madePasskey })
    }
    if (isSwitchedToRevokeError(error) || retryableKeptAlive) {
      keptAliveForRetryOrRevoke = true
    } else if (!completed && activePasskeyRotateFlight === flight) {
      abortPasskeyRotateFlow("passkey rotation create failed")
    }
    throw rpcFailure(error, "passkey_rotate_create_failed")
  } finally {
    finishPasskeyRotateFlight(flight)
    if (waitingHandle && !keptAliveForRetryOrRevoke && !keptOpenForExpiredResolution && !keptOpenForStep3Handoff) {
      waitingHandle.dismiss()
      try { if (!waitingHandle.target.closed) waitingHandle.target.close() } catch { /* ignore */ }
    }
    if (revokeKeptHandle && !keptAliveForRetryOrRevoke && !keptOpenForStep3Handoff) {
      revokeKeptHandle.dismiss()
      try { if (!revokeKeptHandle.target.closed) revokeKeptHandle.target.close() } catch { /* ignore */ }
    }
    if (expiredHandle && !keptOpenForExpiredResolution) {
      expiredHandle.dismiss()
      try { if (!expiredHandle.target.closed) expiredHandle.target.close() } catch { /* ignore */ }
    }
    if (completed) {
      releasePasskeyRotateScopeLockListener()
      closePendingPasskeyRotateWindow(!keptOpenForStep3Handoff)
    }
  }
}

async function handleVerifyReplacementPasskey(payload: unknown, rpcContext: RpcRequestContext) {
  let flight: AbortController | undefined
  let expiredHandle: AuthorizationWindowHandle | undefined
  let verifyMode: PasskeyRotateMode | undefined
  try {
    if (hasActivePasskeyRotateSession()) {
      throw new RpcError("rotation_fresh_sandbox_required", "verify in a fresh sandbox")
    }
    const parsed = parsePasskeyRotateVerifyPayload(payload, {
      origin: window.location.origin,
      hostname: window.location.hostname,
    })
    verifyMode = parsed.context.mode
    if (parseWrapMeta(parsed.stagedNewWrapMeta).root_meta === undefined) {
      assertLegacyRotateVaultHostMatchesParent(parsed.context.vaultHost)
    }

    // Lock any cached VMK so Tap 3 never relies on cached state and never leaves
    // the new root unlocked prior to Avibe's /commit.
    clearAllStandardUpgradeSessions()
    clearAllStandardUpgradeKeySessions()
    lockVault({ broadcast: true, reason: "manual-lock" })
    clearExpiredPasskeyRotateWindow(false)

    flight = beginPasskeyRotateFlight()
    let unlockResult: Extract<TopLevelAuthorizationResult, { kind: "passkey-rotate-unlock" }> | undefined
    await runExclusiveOperation(
      async (signal) => {
        const merged = mergedAbortSignal([signal, flight!.signal])
        try {
          passkeyRotateRemainingMs(parsed.context.expiresAt)
          const request: PasskeyRotateVerifyTopLevelAuthorizationRequest = {
            kind: "passkey-rotate-verify",
            context: parsed.context,
            stagedNewWrapMeta: parsed.stagedNewWrapMeta,
            sampleRecord: parsed.sampleRecord,
            ...(parsed.uiContext ? { uiContext: parsed.uiContext } : {}),
          }
          const activate = async (preopenedWindow?: string): Promise<void> => {
            passkeyRotateRemainingMs(parsed.context.expiresAt)
            const result = await requestTopLevelAuthorization(request, merged.signal, preopenedWindow, {
              onExpiredWindow: (handle) => {
                expiredHandle = handle
              },
            })
            if (merged.signal.aborted) throw operationAbortReason(merged.signal)
            if (result.kind !== "passkey-rotate-unlock") {
              throw new RpcError("authorization_result_invalid", "passkey rotation verification result is missing")
            }
            unlockResult = result
          }
          const preopenedWindow = rpcContext.takeAuthorizationWindow()
          if (preopenedWindow) {
            await activate(preopenedWindow)
            return
          }
          const card = passkeyRotateVerifyCard(parsed.context, {
            ...(parsed.uiContext?.newProviderId !== undefined
              ? { newProviderId: parsed.uiContext.newProviderId }
              : {}),
          })
          await confirmOperationInActiveSlot(
            card,
            merged.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                parentSurface: () => rpcContext.latestSurface(),
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            () => activate(),
          )
        } finally {
          merged.cleanup()
        }
      },
      { preservePasskeyRotateCustody: true },
    )

    if (flight.signal.aborted) throw operationAbortReason(flight.signal)
    if (!unlockResult) {
      throw new RpcError("authorization_result_invalid", "passkey rotation verification result is missing")
    }
    const prfOutput = base64ToBytes(unlockResult.prfOutput)
    const prfSalt = base64ToBytes(unlockResult.prfSalt)
    try {
      if (flight.signal.aborted) throw operationAbortReason(flight.signal)
      return await verifyReplacementPasskeyProof({
        context: parsed.context,
        stagedNewWrapMeta: parsed.stagedNewWrapMeta,
        sampleRecord: parsed.sampleRecord,
        assertion: unlockResult.assertion,
        prfOutput,
        prfSalt,
      })
    } finally {
      prfOutput.fill(0)
      prfSalt.fill(0)
    }
  } catch (error) {
    if (error instanceof RpcError && error.code === "passkey_rotate_expired" && verifyMode !== undefined) {
      if (expiredHandle?.isOpen()) {
        expiredPasskeyRotateWindow = { handle: expiredHandle, flow: verifyMode }
        expiredHandle = undefined
      }
      throw new RpcError("passkey_rotate_expired", error.message, true, undefined, { madePasskey: true })
    }
    if (expiredHandle) {
      expiredHandle.dismiss()
      try { if (!expiredHandle.target.closed) expiredHandle.target.close() } catch { /* ignore */ }
    }
    throw rpcFailure(error, "passkey_rotate_verify_failed")
  } finally {
    if (flight) finishPasskeyRotateFlight(flight)
  }
}

async function handleRevokePasskeyRotate(payload: unknown) {
  let completed = false
  try {
    const parsed = parsePasskeyRotateRevokePayload(payload)
    // Cleanly cancel any pending Step-2 create flight WITHOUT destroying the
    // rotation session custody needed by revoke (Condition #8 / Deputy #7).
    abortActivePasskeyRotateFlightForRevoke()
    releasePasskeyRotateCreateForRevoke(parsed.rotationId)
    const result = await completeRevokePasskeyRotation(parsed)
    completed = true
    return result
  } catch (error) {
    abortPasskeyRotateFlow("passkey rotation revoke failed")
    throw rpcFailure(error, "passkey_rotate_revoke_failed")
  } finally {
    if (completed) {
      releasePasskeyRotateScopeLockListener()
      closePendingPasskeyRotateWindow(true)
    }
  }
}

function handleCancelPasskeyRotate() {
  abortPasskeyRotateFlow("passkey rotation cancelled")
  return { ok: true }
}

/**
 * Host confirmation of a post-expiry/5-retry `time-over` screen ONLY after the
 * rotation session has already been destroyed. The sandbox NEVER displays
 * "保险库没有改动" on its own — only after the host calls this RPC with the
 * backend `/cancel` outcome.
 */
async function handleResolvePasskeyRotateExpired(payload: unknown) {
  if (hasActivePasskeyRotateSession()) {
    throw new RpcError("rotation_session_invalid", "cannot resolve expired screen while rotation session is still active")
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new RpcError("invalid_payload", "resolvePasskeyRotateExpired payload must be an object")
  }
  const row = payload as Record<string, unknown>
  const keys = Object.keys(row)
  if (!keys.every((k) => k === "outcome" || k === "flow") || !Object.hasOwn(row, "outcome") || !Object.hasOwn(row, "flow")) {
    throw new RpcError("invalid_payload", "resolvePasskeyRotateExpired requires exact keys outcome and flow")
  }
  const outcome = row.outcome
  const flow = row.flow
  if (outcome !== "unknown" && outcome !== "unchanged" && outcome !== "unchanged-made") {
    throw new RpcError("invalid_payload", "invalid expired outcome")
  }
  if (flow !== "add" && flow !== "replace") {
    throw new RpcError("invalid_payload", "invalid expired flow")
  }
  const entry = expiredPasskeyRotateWindow
  if (!entry || !entry.handle.isOpen()) {
    expiredPasskeyRotateWindow = null
    return { ok: true, delivered: false }
  }
  try {
    entry.handle.target.postMessage(
      {
        type: "passkey-rotate-step2-expired",
        build: BUILD,
        id: entry.handle.id,
        outcome,
        flow,
      } satisfies AuthorizationChannelMessage,
      window.location.origin,
    )
    return { ok: true, delivered: true }
  } catch {
    expiredPasskeyRotateWindow = null
    return { ok: true, delivered: false }
  }
}

async function handleDeleteAuthzAssertion(payload: unknown) {
  const request = deleteAuthzAssertionRequest(payload)
  try {
    const assertion = await produceAssertionCredential(request.webauthn)
    return { challengeId: request.challengeId, assertion }
  } catch (error) {
    throw rpcFailure(error, "delete_authz_failed")
  }
}

function setupTopLevelView(): void {
  const params = ceremonyParameters()
  if (params.get("mode") !== "setup") return
  const requestedLocale = params.get("locale")
  const requestedTheme = params.get("theme")
  if ((requestedLocale === "en" || requestedLocale === "zh") && (requestedTheme === "light" || requestedTheme === "dark")) {
    applyAppearance({ locale: requestedLocale, theme: requestedTheme })
  }
  const id = params.get("id")
  const page = document.getElementById("page")
  const card = page?.querySelector(".card")
  const title = page?.querySelector("h1")
  const subtitle = page?.querySelector(".sub")
  const body = page?.querySelector(".body")
  if (!id || !card || !title || !subtitle || !body) return

  document.body.classList.add("setup-mode")
  setElementText(title as HTMLElement, "setup.title")
  setElementText(subtitle as HTMLElement, "setup.subtitle")
  setElementText(body as HTMLElement, "setup.topLevelBody")

  const button = document.createElement("button")
  button.type = "button"
  button.className = "action"
  setElementText(button, "setup.createPasskey")

  const status = document.createElement("p")
  status.className = "setup-status"
  setElementText(status, "setup.readyOnOrigin")

  card.append(button, status)

  const requestParam = new URLSearchParams(window.location.hash.slice(1)).get("req")
  if (!requestParam) {
    button.disabled = true
    setElementText(status, "setup.requestMissing")
    return
  }

  let request: SetupRequest
  try {
    request = decodeSetupRequest(requestParam)
  } catch {
    button.disabled = true
    setElementText(status, "setup.requestInvalid")
    return
  }

  const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(`${SETUP_CHANNEL_PREFIX}${id}`)
  const failSetup = (error: unknown): void => {
    const failure = rpcFailure(error, "setup_create_failed")
    const errored = {
      type: "setup-error",
      build: BUILD,
      id,
      code: failure.code,
      message: failure.message,
      retryable: failure.retryable,
    } satisfies SetupChannelMessage
    writeStoredSetupError(id, failure)
    channel?.postMessage(errored)
    try {
      window.opener?.postMessage(errored, window.location.origin)
    } catch {
      // Fallbacks remain.
    }
    button.disabled = false
    setElementText(status, rawText(failure.message))
  }

  button.addEventListener("click", () => {
    button.disabled = true
    setElementText(status, "setup.passkeyPrompt")
    let created: Promise<TopLevelSetupResult>
    try {
      created = createPasskeyCredential({
        rpId: rpId(),
        vaultUserHandle: request.vaultUserHandle,
        displayName: request.displayName,
        authzCreationOptions: request.authzCreationOptions,
      })
    } catch (error) {
      failSetup(error)
      return
    }
    void created
      .then((result) => {
        const created = { type: "setup-created", build: BUILD, id, result } satisfies SetupChannelMessage
        writeStoredSetupResult(id, result)
        channel?.postMessage(created)
        // Primary channel back to the embedding iframe: postMessage to our opener is NOT
        // storage-partitioned (iOS Safari isolates localStorage/BroadcastChannel between this
        // top-level page and the cross-site iframe) and queues across the opener tab's freeze.
        try {
          window.opener?.postMessage(created, window.location.origin)
        } catch {
          // localStorage / BroadcastChannel fallbacks remain for contexts without a live opener.
        }
        setElementText(status, "setup.created")
        setTimeout(() => window.close(), 250)
      })
      .catch(failSetup)
  })
}

function authorizationTopLevelView(): void {
  const params = ceremonyParameters()
  if (params.get("mode") !== "authorize") return
  const requestedLocale = params.get("locale")
  const requestedTheme = params.get("theme")
  if ((requestedLocale === "en" || requestedLocale === "zh") && (requestedTheme === "light" || requestedTheme === "dark")) {
    applyAppearance({ locale: requestedLocale, theme: requestedTheme })
  }

  const id = params.get("id")
  const page = document.getElementById("page")
  const card = page?.querySelector(".card")
  const body = card?.querySelector<HTMLElement>(".body")
  if (!id || !card || !body) return
  // Until the request arrives, say that it is on its way. Without an opener it
  // never can, so the retry hint shows at once.
  body.classList.add("waiting")
  setElementText(body, window.opener ? "authorize.waiting" : "authorize.waitingLong")
  if (!window.opener) return

  // The requesting sandbox frame is either the opener itself (it opened this
  // window) or a frame of the opener (the parent app opened this window from
  // its approval gesture). Messages stay pinned to the sandbox origin, so only
  // sandbox documents can read them.
  const requesterCandidates = (): Window[] => {
    const opener = window.opener as Window | null
    if (!opener) return []
    const candidates: Window[] = [opener]
    try {
      for (let index = 0; index < opener.frames.length; index += 1) candidates.push(opener.frames[index])
    } catch {
      // The opener may disappear while this popup is being initialized.
    }
    return candidates
  }
  let requester: Window | null = null
  const reply = (message: AuthorizationChannelMessage): void => {
    try {
      requester?.postMessage(message, window.location.origin)
    } catch {
      // The requester may have gone away; its own timeout reports the failure.
    }
  }

  let started = false
  // After a keepOpen approval: the one follow-up may come only from the same requester.
  let followUp = false
  let followUpMode: "none" | "legacy" | "passkey-rotate" = "none"
  let followUpRotationId: string | null = null
  let followUpTimer: ReturnType<typeof setTimeout> | null = null
  let readyTimer: ReturnType<typeof setInterval> | null = null
  const waitingHintTimer = setTimeout(() => setElementText(body, "authorize.waitingLong"), AUTHORIZATION_WINDOW_WAITING_HINT_MS)
  const postReady = (): void => {
    if (started) return
    for (const candidate of followUp ? (requester ? [requester] : []) : requesterCandidates()) {
      try {
        candidate.postMessage({ type: "authorization-ready", build: BUILD, id } satisfies AuthorizationChannelMessage, window.location.origin)
      } catch {
        // The opener may disappear while this popup is being initialized.
      }
    }
  }
  const start = (request: TopLevelAuthorizationRequest): void => {
    if (started) return
    started = true
    if (readyTimer) clearInterval(readyTimer)
    if (followUpTimer) clearTimeout(followUpTimer)
    clearTimeout(waitingHintTimer)
    body.classList.remove("waiting")
    document.body.classList.add("setup-mode")
    const controller = new AbortController()
    const isFollowUp = followUp
    // A follow-up is strictly scoped: legacy keepOpen allows only protected-display
    // or a passkey-free confirmation; passkey-rotate Tap 1 keepOpen allows only
    // Tap 2 (passkey-rotate-create) for the exact same rotationId.
    const allowed = !isFollowUp
      || (followUpMode === "passkey-rotate"
        ? "kind" in request && request.kind === "passkey-rotate-create" && request.rotationId === followUpRotationId
        : "kind" in request
          ? request.kind === "protected-display"
          : request.passkey === "none" && !request.keepOpen)
    if (!allowed) {
      reply({ type: "authorization-error", build: BUILD, id, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: false })
      setTimeout(() => window.close(), 250)
      return
    }
    const keepOpen = !isFollowUp
      && (("kind" in request && request.kind === "passkey-rotate-authorize" && request.keepOpen === true)
        || (!("kind" in request) && request.keepOpen === true))
    // Without a keepOpen approval this window takes no further message.
    if (!keepOpen) window.removeEventListener("message", onMessage)
    const fail = (error: unknown): void => {
      window.removeEventListener("message", onMessage)
      const failure = rpcFailure(error, "authorization_failed")
      reply({
        type: "authorization-error", build: BUILD, id,
        ...failure.toPayload(),
      })
      setTimeout(() => window.close(), 250)
    }
    const complete = (operation: Promise<void>, result: () => TopLevelAuthorizationResult): void => {
      void operation.then(
        () => {
          try {
            reply({ type: "authorization-approved", build: BUILD, id, result: result() })
            if (keepOpen) awaitFollowUp()
            else setTimeout(() => window.close(), 250)
          } catch (error) {
            fail(error)
          }
        },
        fail,
      )
    }
    // Stay open on a neutral status and announce readiness to the same requester only.
    const awaitFollowUp = (): void => {
      const rotateFollowUp = "kind" in request && request.kind === "passkey-rotate-authorize"
      followUp = true
      followUpMode = rotateFollowUp ? "passkey-rotate" : "legacy"
      followUpRotationId = rotateFollowUp ? request.context.rotationId : null
      started = false
      if (rotateFollowUp) {
        const waiting = passkeyRotateWaitingSpec(request.context.mode, request.context.vaultHost)
        const r = showCard(waiting.title, waiting.subtitle)
        r.body.classList.add("waiting")
        setElementText(r.body, waiting.status)
        followUpTimer = setTimeout(() => {
          started = true
          if (readyTimer) clearInterval(readyTimer)
          window.removeEventListener("message", onMessage)
          r.body.classList.remove("waiting")
          window.close()
        }, PASSKEY_ROTATE_HANDOFF_TTL_MS)
      } else {
        const r = showCard("authorize.continuingTitle", !("kind" in request) ? request.prompt.subtitle : rawText(""))
        r.body.classList.add("waiting")
        setElementText(r.body, "authorize.continuing")
        followUpTimer = setTimeout(() => {
          // Nothing came: the requesting page is likely frozen behind this window.
          // Closing lets it resume; it continues in a fresh window from a click.
          started = true
          if (readyTimer) clearInterval(readyTimer)
          window.removeEventListener("message", onMessage)
          r.body.classList.remove("waiting")
          setElementText(r.body, "authorize.continueInAvibe")
          setTimeout(() => window.close(), AUTHORIZATION_FOLLOW_UP_CLOSE_MS)
        }, AUTHORIZATION_FOLLOW_UP_TIMEOUT_MS)
      }
      postReady()
      readyTimer = setInterval(postReady, 500)
    }

    if ("kind" in request && request.kind === "protected-display") {
      // This window bounds a shown secret itself: the requesting page may be
      // frozen behind it (iOS) and cannot end the display on time or on lock.
      // Never past the unlocked session's own end either; an end already passed shows nothing.
      const deadline = Math.min(Date.now() + AUTHORIZATION_WINDOW_TIMEOUT_MS, request.notAfter ?? Number.POSITIVE_INFINITY)
      if (deadline <= Date.now()) {
        fail(new RpcError("authorization_window_timeout", "the unlocked session already ended", true))
        return
      }
      const expire = (): void => controller.abort(new RpcError("authorization_window_timeout", "secure window display expired", true))
      const recheck = (): void => { if (Date.now() >= deadline) expire() }
      const hide = (): void => controller.abort(new RpcError("authorization_window_closed", "secure window was closed", true))
      const expiry = setTimeout(expire, Math.max(0, deadline - Date.now()))
      window.addEventListener("pagehide", hide, { once: true })
      for (const type of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(type, recheck)
      const operation = presentSecretRows({
        name: request.name,
        abortSignal: controller.signal,
        rows: request.rows.map((row) => {
          const copyChallenge = row.copyChallenge
          return {
            label: row.label,
            value: new TextEncoder().encode(row.value),
            ...(row.fieldType !== undefined ? { fieldType: row.fieldType } : {}),
            ...(copyChallenge ? {
              prepareCopy: async (signal: AbortSignal) => {
                await confirmPasskeyUvWithAbort({ wrapMeta: request.wrapMeta, challenge: copyChallenge, abortSignals: [signal, controller.signal] })
              },
            } : {}),
          }
        }),
      }).finally(() => {
        clearTimeout(expiry)
        window.removeEventListener("pagehide", hide)
        for (const type of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(type, recheck)
      })
      complete(operation, () => ({ kind: "displayed" }))
      return
    }

    if ("kind" in request) {
      if (request.kind === "protected-hd-wallet") {
        let result: HdAuthorizationResult | undefined
        const abortOnUnload = (): void => controller.abort(new RpcError("authorization_cancelled", "protected HD window closed", true))
        const timer = setTimeout(() => controller.abort(new RpcError("authorization_window_timeout", "protected HD window expired", true)), hdRemainingMs(request))
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        const operation = runHdPopupCeremony(request, controller.signal, collectProtectedHdInput)
          .then((sealed) => { result = sealed })
          .catch((error: unknown) => {
            if (isWebAuthnCancellationError(error) || (error instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(error.message))) {
              throw new RpcError("authorization_cancelled", "protected HD operation cancelled", true)
            }
            throw error
          })
          .finally(() => { clearTimeout(timer); window.removeEventListener("pagehide", abortOnUnload) })
        complete(operation, () => {
          if (controller.signal.aborted) throw operationAbortReason(controller.signal)
          hdRemainingMs(request)
          if (!result) throw new RpcError("authorization_result_invalid", "protected HD result is missing")
          return result
        })
        return
      }
      if (request.kind === "standard-reveal") {
        let remaining: number
        try {
          remaining = standardRevealRemainingMs(request.context)
        } catch (error) {
          fail(error)
          return
        }
        let assertion: SerializedCredential | undefined
        let probeResult: StandardUvPrfProbeResult | undefined
        const card = standardRevealAuthorizationCard(request.context, { hideCancel: window.self === window.top })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("standard_reveal_context_expired", "reveal authorization has expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        complete(
          confirmOperationInActiveSlot(
            card,
            controller.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            async () => {
              standardRevealRemainingMs(request.context)
              const res = await requestStandardRevealAssertionWithProbe(request.context, controller.signal, request.prfProbe)
              assertion = res.assertion
              probeResult = res.prfProbe
            },
          ).finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!assertion) throw new RpcError("authorization_result_invalid", "standard reveal assertion is missing")
            return { kind: "assertion", assertion, ...(probeResult ? { prfProbe: probeResult } : {}) }
          },
        )
        return
      }
      if (request.kind === "standard-upgrade") {
        let remaining: number
        try {
          remaining = standardUpgradeRemainingMs(request.context)
        } catch (error) {
          fail(error)
          return
        }
        let upgradeResult: TopLevelAuthorizationResult | undefined
        const card = standardUpgradeAuthorizationCard(request.context, { hideCancel: window.self === window.top })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        complete(
          confirmOperationInActiveSlot(
            card,
            controller.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            async () => {
              standardUpgradeRemainingMs(request.context)
              upgradeResult = await requestStandardUpgradeAssertion(request.context, controller.signal, request.prfUnlock)
            },
          ).finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!upgradeResult) throw new RpcError("authorization_result_invalid", "standard upgrade assertion is missing")
            return upgradeResult
          },
        )
        return
      }
      if (request.kind === "standard-upgrade-key") {
        let remaining: number
        try {
          remaining = standardUpgradeKeyRemainingMs(request.context.expiresAt)
        } catch (error) {
          fail(error)
          return
        }
        let upgradeResult: TopLevelAuthorizationResult | undefined
        const card = standardUpgradeKeyAuthorizationCard(request.context, { hideCancel: window.self === window.top })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("standard_upgrade_context_expired", "upgrade authorization has expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        complete(
          confirmOperationInActiveSlot(
            card,
            controller.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            async () => {
              standardUpgradeKeyRemainingMs(request.context.expiresAt)
              upgradeResult = await requestStandardUpgradeKeyAssertion(request.context, controller.signal, request.prfUnlock)
            },
          ).finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!upgradeResult) throw new RpcError("authorization_result_invalid", "standard upgrade key assertion is missing")
            return upgradeResult
          },
        )
        return
      }
      if (request.kind === "standard-upgrade-key-verify") {
        let remaining: number
        let vmkWrapMeta: string
        try {
          remaining = standardUpgradeKeyRemainingMs(request.context.expiresAt, Date.now(), 330_000)
          vmkWrapMeta = unpackProtectedRecord(request.stagedEnvelope).vmkWrapMeta
        } catch (error) {
          fail(error)
          return
        }
        let unlockResult: TopLevelAuthorizationResult | undefined
        const card = standardUpgradeKeyVerifyAuthorizationCard(request.context, { hideCancel: window.self === window.top })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("standard_upgrade_context_expired", "upgrade verification has expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        complete(
          confirmOperationInActiveSlot(
            card,
            controller.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            async () => {
              standardUpgradeKeyRemainingMs(request.context.expiresAt, Date.now(), 330_000)
              const entries = passkeyPrfSaltEntries(vmkWrapMeta)
              const prf = await assertPasskeyPrf(entries, rpId(), controller.signal)
              try {
                unlockResult = {
                  kind: "unlock",
                  prfOutput: bytesToBase64(prf.prfOutput),
                  prfSalt: bytesToBase64(prf.prfSalt),
                  ...(prf.credentialId ? { credentialId: prf.credentialId } : {}),
                  ...(prf.uv !== undefined ? { uv: prf.uv } : {}),
                  ...(prf.authFlags ? { authFlags: prf.authFlags } : {}),
                }
              } finally {
                prf.prfOutput.fill(0)
              }
            },
          ).finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!unlockResult) throw new RpcError("authorization_result_invalid", "standard upgrade key verification unlock is missing")
            return unlockResult
          },
        )
        return
      }
      if (request.kind === "passkey-rotate-authorize") {
        let remaining: number
        try {
          remaining = passkeyRotateRemainingMs(request.context.expiresAt)
        } catch (error) {
          fail(error)
          return
        }
        const isTwoPasskeysFlow = request.context.mode !== undefined
        let unlockResult: TopLevelAuthorizationResult | undefined
        const card = passkeyRotateAuthorizeCard(request.context, {
          // Always show 「取消」 on two-passkey cards (desktop and phone); only legacy 1-for-1 omits it.
          ...(isTwoPasskeysFlow ? {} : { hideCancel: window.self === window.top }),
          ...(request.existingProviderId !== undefined ? { existingProviderId: request.existingProviderId } : {}),
          ...(request.uiContext ? { uiContext: request.uiContext } : {}),
          ...(request.twoKey ? { twoKey: true } : {}),
        })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("context_expired", "passkey rotation expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })

        const runStep1 = async (): Promise<void> => {
          while (!controller.signal.aborted) {
            let cancelledRetry = false
            await confirmOperationInActiveSlot(
              card,
              controller.signal,
              (target) =>
                monitorConfirmSurface({
                  uiShowPending: hasPendingUiShow,
                  visibilityTarget: target,
                  requireParentSurface: true,
                }),
              async () => {
                const left = passkeyRotateRemainingMs(request.context.expiresAt)
                const entries = passkeyPrfSaltEntries(request.wrapMeta)
                const challenge = passkeyRotateAuthorizeChallengeBytes(request.context)
                const preferredCredentialId =
                  request.context.factors.length === 1 ? request.context.factors[0].credentialId : undefined
                try {
                  const prf = await assertPasskeyPrfWithAssertion(
                    entries,
                    rpId(),
                    challenge,
                    controller.signal,
                    left,
                    preferredCredentialId,
                  )
                  try {
                    unlockResult = {
                      kind: "passkey-rotate-unlock",
                      assertion: prf.assertion,
                      prfOutput: bytesToBase64(prf.prfOutput),
                      prfSalt: bytesToBase64(prf.prfSalt),
                    }
                  } finally {
                    prf.prfOutput.fill(0)
                  }
                } catch (error) {
                  // Cancelled Face ID produces no assertion and never consumes the
                  // backend challenge: keep Step 1 open without counting against a
                  // retry cap (unchanged 5-min expiresAt bounds cancellations).
                  if (
                    isTwoPasskeysFlow &&
                    (isWebAuthnCancellationError(error) ||
                      (error instanceof Error && error.message === "passkey-cancelled"))
                  ) {
                    if (Date.now() < Date.parse(request.context.expiresAt)) {
                      cancelledRetry = true
                      return
                    }
                    throw new RpcError("passkey_rotate_expired", "passkey rotation expired", true, undefined, {
                      madePasskey: false,
                    })
                  }
                  throw error
                }
              },
            )
            if (unlockResult) return
            if (cancelledRetry) continue
            throw new RpcError("authorization_result_invalid", "passkey rotation unlock result is missing")
          }
          throw controller.signal.reason ?? new RpcError("authorization_cancelled", "passkey rotation cancelled", true)
        }

        complete(
          runStep1().finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!unlockResult) throw new RpcError("authorization_result_invalid", "passkey rotation unlock result is missing")
            return unlockResult
          },
        )
        return
      }
      if (request.kind === "passkey-rotate-create") {
        const remaining = request.expiresAtMs - Date.now()
        if ((!Number.isFinite(remaining) || remaining <= 0) && !(request.interactiveStep2 && window.self === window.top)) {
          fail(new RpcError("context_expired", "passkey rotation expired", true))
          return
        }

        // Interactive single-window Step-2 loop (add / replace): runs ONLY inside
        // the top-level sandbox window (window.self === window.top).
        if (request.interactiveStep2 && window.self === window.top) {
          let expired = false
          let busy = false
          let done = false
          let view: "step2" | "revoke" | "reencrypting" = "step2"
          let currentAttemptId = 1
          let retriesRemaining = request.retriesRemaining ?? PASSKEY_ROTATE_MAX_CREATE_ATTEMPTS
          let refusal: Step2RefusalKind | undefined
          let confirmAttemptId: number | undefined
          let rejectedCredentialIds: Uint8Array[] = (request.rejectedCredentialIds ?? []).map((cid) => base64ToBytes(cid))
          let inFlightController: AbortController | null = null
          let expiryTimer: ReturnType<typeof setTimeout> | undefined

          const postBinaryOrMessage = (
            message: AuthorizationChannelMessage,
            transfer?: Transferable[],
          ): void => {
            if (!requester) return
            try {
              if (transfer && transfer.length > 0) {
                requester.postMessage(message, window.location.origin, transfer)
                return
              }
            } catch {
              // Fallback for test harnesses whose mock postMessage rejects a 3rd transfer arg.
            }
            try {
              requester.postMessage(message, window.location.origin)
            } catch {
              // Requester may have gone away.
            }
          }

          const cleanup = (): void => {
            clearTimeout(expiryTimer)
            window.removeEventListener("message", onStep2ControlMessage)
            window.removeEventListener("pagehide", onUnload)
            inFlightController?.abort(new RpcError("authorization_cancelled", "step 2 cancelled", true))
            inFlightController = null
            for (const item of rejectedCredentialIds) item.fill(0)
            rejectedCredentialIds = []
          }

          const renderExpired = (
            outcome: PasskeyRotateExpiredOutcome = "unknown",
            flow: PasskeyRotateMode = request.mode ?? "replace",
          ): void => {
            if (done) return
            expired = true
            busy = false
            clearTimeout(expiryTimer)
            inFlightController?.abort(new RpcError("passkey_rotate_expired", "passkey rotation expired", true))
            inFlightController = null
            for (const item of rejectedCredentialIds) item.fill(0)
            rejectedCredentialIds = []
            // Hard rule: default is ALWAYS `unknown`; `unchanged` / `unchanged-made`
            // are rendered ONLY after host resolution via passkey-rotate-step2-expired.
            const cardSpec = passkeyRotateExpiredCard({ vaultHost: request.vaultHost, outcome, flow })
            const r = showCard(cardSpec.title, cardSpec.subtitle)
            document.body.classList.add("confirming", "compact-confirm")
            r.card.classList.add("confirm-card", "compact-card")
            renderPasskeyRotateTarget(r.body, cardSpec.passkeyRotate)
            const closeBtn = operationButton("passkeyTwoKeys.close")
            closeBtn.addEventListener("click", () => {
              done = true
              cleanup()
              window.close()
            })
            r.footer.append(closeBtn)
          }

          const enterExpired = (): void => {
            if (expired || done) return
            renderExpired("unknown", request.mode ?? "replace")
          }

          const renderCurrent = (): void => {
            if (expired || done) return
            if (Date.now() >= request.expiresAtMs) {
              enterExpired()
              return
            }
            if (view === "reencrypting") {
              const r = showCard("passkeyTwoKeys.replaceTitle", rawText(request.vaultHost))
              document.body.classList.add("confirming", "compact-confirm")
              r.card.classList.add("confirm-card", "compact-card")
              renderPasskeyRotateTarget(r.body, { stage: "two-keys-reencrypting", vaultHost: request.vaultHost })
              return
            }
            const cardSpec =
              view === "revoke"
                ? passkeyRotateRevokeCard(request.vaultHost, {
                    ...(request.uiContext?.targetKey ? { targetKey: request.uiContext.targetKey } : {}),
                    ...(request.uiContext?.otherKey ? { otherKey: request.uiContext.otherKey } : {}),
                  })
                : passkeyRotateCreateCard(request.vaultHost, {
                    ...(request.mode !== undefined ? { mode: request.mode } : {}),
                    ...(request.twoKey ? { twoKey: true } : {}),
                    phone: isIosLikeBrowser(),
                    ...(request.existingProviderId !== undefined ? { existingProviderId: request.existingProviderId } : {}),
                    ...(request.uiContext ? { uiContext: request.uiContext } : {}),
                    ...(refusal ? { refusal } : {}),
                    ...(confirmAttemptId !== undefined ? { confirmAttemptId } : {}),
                  })

            const r = showCard(cardSpec.title, cardSpec.subtitle)
            document.body.classList.add("confirming", "compact-confirm")
            r.card.classList.add("confirm-card", "compact-card")
            renderPasskeyRotateTarget(r.body, cardSpec.passkeyRotate)

            // Keep 「取消」 on every Step-2 refusal state; Revoke uses 「返回」;
            // only TimeOverWindow uses the single 「关闭」 button (Product 22952).
            const cancelBtn = operationButton(cardSpec.cancelLabel ?? "common.cancel")
            cancelBtn.classList.add("secondary")
            cancelBtn.disabled = busy
            cancelBtn.addEventListener("click", () => {
              if (expired || done || busy) return
              if (Date.now() >= request.expiresAtMs) {
                enterExpired()
                return
              }
              if (view === "revoke") {
                view = "step2"
                renderCurrent()
                return
              }
              done = true
              cleanup()
              fail(new RpcError("authorization_cancelled", "passkey creation cancelled", true))
            })

            const primaryBtn = operationButton(cardSpec.confirmLabel)
            // After the 5th creation attempt parks a legacy-Apple candidate,
            // retriesRemaining is 0: disable further WebAuthn creation while
            // keeping the explicit legacy-Apple confirmation link / cancel / revoke usable.
            const creationExhausted = view === "step2" && retriesRemaining <= 0
            primaryBtn.disabled = busy || creationExhausted
            primaryBtn.addEventListener("click", () => {
              if (expired || done || busy) return
              if (view === "step2" && retriesRemaining <= 0) return
              if (Date.now() >= request.expiresAtMs) {
                enterExpired()
                return
              }
              if (view === "revoke") {
                busy = true
                view = "reencrypting"
                renderCurrent()
                reply({
                  type: "passkey-rotate-step2-revoke",
                  build: BUILD,
                  id,
                  attemptId: currentAttemptId,
                })
                return
              }
              // Evaluate credentials.create directly inside the click handler to
              // preserve transient user activation on mobile Safari / iOS.
              const clickAttemptId = currentAttemptId
              busy = true
              primaryBtn.disabled = true
              cancelBtn.disabled = true
              const attemptCtrl = new AbortController()
              inFlightController = attemptCtrl
              const prfSalt = request.prfSalt ? base64ToBytes(request.prfSalt) : newPasskeyPrfSalt()
              const extraExclude = rejectedCredentialIds.map((bytes) => new Uint8Array(bytes))
              void (async () => {
                try {
                  const created = await createPasskeyCredentialWithPrf({
                    rpId: rpId(),
                    vaultUserHandle: request.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: request.authzRegistrationOptions,
                    prfSalt,
                    abortSignal: attemptCtrl.signal,
                    extraExcludeCredentialIds: extraExclude,
                    onCredentialCreated: (credentialId) => {
                      reply({
                        type: "passkey-rotate-step2-created-notice",
                        build: BUILD,
                        id,
                        attemptId: clickAttemptId,
                        credentialId,
                      })
                    },
                  })
                  if (expired || done || attemptCtrl.signal.aborted || Date.now() >= request.expiresAtMs) {
                    created.prfOutput.fill(0)
                    if (Date.now() >= request.expiresAtMs) enterExpired()
                    return
                  }
                  const prfOutBytes = created.prfOutput
                  const prfSaltBytes = new Uint8Array(created.prfSalt)
                  try {
                    postBinaryOrMessage(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: BUILD,
                        id,
                        attemptId: clickAttemptId,
                        credentialId: created.credentialId,
                        registration: created.authzRegistration,
                        prfOutput: prfOutBytes,
                        prfSalt: prfSaltBytes,
                      },
                      [prfOutBytes.buffer, prfSaltBytes.buffer],
                    )
                  } finally {
                    if (prfOutBytes.byteLength > 0) prfOutBytes.fill(0)
                    if (prfSaltBytes.byteLength > 0) prfSaltBytes.fill(0)
                  }
                } catch (error) {
                  if (expired || done || attemptCtrl.signal.aborted) return
                  if (Date.now() >= request.expiresAtMs) {
                    enterExpired()
                    return
                  }
                  if (error instanceof PasskeyPrfUnavailableError) {
                    reply({
                      type: "passkey-rotate-step2-error",
                      build: BUILD,
                      id,
                      attemptId: clickAttemptId,
                      code: "passkey_prf_unavailable",
                      ...(error.createdCredentialId ? { createdCredentialId: error.createdCredentialId } : {}),
                    })
                    return
                  }
                  if (isPasskeyInvalidStateError(error)) {
                    reply({
                      type: "passkey-rotate-step2-error",
                      build: BUILD,
                      id,
                      attemptId: clickAttemptId,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: true,
                    })
                    return
                  }
                  if (
                    isWebAuthnCancellationError(error) ||
                    (error instanceof Error && error.message === "passkey-cancelled")
                  ) {
                    const createdCid = extractCreatedCredentialIdFromError(error)
                    reply({
                      type: "passkey-rotate-step2-error",
                      build: BUILD,
                      id,
                      attemptId: clickAttemptId,
                      code: "passkey_cancelled",
                      ...(createdCid ? { createdCredentialId: createdCid } : {}),
                    })
                    return
                  }
                  done = true
                  cleanup()
                  fail(error)
                } finally {
                  if (inFlightController === attemptCtrl) inFlightController = null
                  prfSalt.fill(0)
                }
              })()
            })

            r.footer.append(cancelBtn, primaryBtn)

            if (cardSpec.quietConfirmLabel && cardSpec.quietConfirmAttemptId !== undefined) {
              if (cardSpec.quietConfirmHint) {
                const hintEl = document.createElement("p")
                hintEl.className = "pk-two-aside dynamic"
                setElementText(hintEl, cardSpec.quietConfirmHint)
                r.footer.append(hintEl)
              }
              const boundAttemptId = cardSpec.quietConfirmAttemptId
              const quietBtn = document.createElement("button")
              quietBtn.type = "button"
              quietBtn.className = "pk-two-quiet-btn dynamic"
              quietBtn.disabled = busy
              setElementText(quietBtn, cardSpec.quietConfirmLabel)
              quietBtn.addEventListener("click", () => {
                if (expired || done || busy) return
                if (Date.now() >= request.expiresAtMs) {
                  enterExpired()
                  return
                }
                busy = true
                quietBtn.disabled = true
                primaryBtn.disabled = true
                cancelBtn.disabled = true
                reply({
                  type: "passkey-rotate-step2-confirm-legacy-apple",
                  build: BUILD,
                  id,
                  attemptId: boundAttemptId,
                })
              })
              r.footer.append(quietBtn)
            }

            if (cardSpec.secondaryLinkLabel && view === "step2") {
              const linkBtn = document.createElement("button")
              linkBtn.type = "button"
              linkBtn.className = "pk-two-link dynamic"
              linkBtn.disabled = busy
              setElementText(linkBtn, cardSpec.secondaryLinkLabel)
              linkBtn.addEventListener("click", () => {
                if (expired || done || busy) return
                if (Date.now() >= request.expiresAtMs) {
                  enterExpired()
                  return
                }
                view = "revoke"
                renderCurrent()
              })
              r.footer.append(linkBtn)
            }
          }

          const onStep2ControlMessage = (event: MessageEvent): void => {
            if (event.origin !== window.location.origin) return
            if (requester && event.source !== requester) return
            const msg = event.data as AuthorizationChannelMessage | undefined
            if (!msg || msg.id !== id || !sameBuild(msg.build)) return
            if (msg.type === "passkey-rotate-step2-feedback") {
              if (expired || done) return
              busy = false
              currentAttemptId = Math.max(currentAttemptId + 1, msg.nextAttemptId)
              retriesRemaining = msg.retriesRemaining
              refusal = msg.refusal ?? undefined
              confirmAttemptId = msg.confirmAttemptId
              for (const item of rejectedCredentialIds) item.fill(0)
              rejectedCredentialIds = msg.rejectedCredentialIds.map((cid) => base64ToBytes(cid))
              renderCurrent()
            } else if (msg.type === "passkey-rotate-step2-done") {
              done = true
              cleanup()
              const r = showCard("passkeyTwoKeys.preparingTitle", rawText(request.vaultHost))
              document.body.classList.add("confirming", "compact-confirm")
              r.card.classList.add("confirm-card", "compact-card")
              renderPasskeyRotateTarget(r.body, { stage: "two-keys-preparing", vaultHost: request.vaultHost })
              // Stay open on 「正在准备试开…」 so the Avibe host can call
              // popup.location.replace(freshVerifyUrl) for cold Sandbox #2 Step 3;
              // close only if no navigation arrives within the handoff TTL.
              setTimeout(() => window.close(), PASSKEY_ROTATE_HANDOFF_TTL_MS)
            } else if (msg.type === "passkey-rotate-step2-expired") {
              renderExpired(msg.outcome, msg.flow)
            } else if (msg.type === "authorization-dismiss") {
              done = true
              cleanup()
              window.close()
            }
          }

          const onUnload = (): void => {
            if (done) return
            done = true
            cleanup()
            if (!expired) {
              reply({
                type: "authorization-error",
                build: BUILD,
                id,
                code: "authorization_window_closed",
                message: "authorization window closed",
                retryable: true,
              })
            }
          }

          window.addEventListener("message", onStep2ControlMessage)
          window.addEventListener("pagehide", onUnload, { once: true })
          if (!Number.isFinite(remaining) || remaining <= 0) {
            enterExpired()
            reply({
              type: "authorization-error",
              build: BUILD,
              id,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: true,
            })
            return
          }
          expiryTimer = setTimeout(enterExpired, remaining)
          renderCurrent()
          return
        }

        let createdResult: TopLevelAuthorizationResult | undefined
        const card = passkeyRotateCreateCard(request.vaultHost, {
          hideCancel: window.self === window.top,
          ...(request.mode !== undefined ? { mode: request.mode } : {}),
          ...(request.twoKey ? { twoKey: true } : {}),
          ...(request.existingProviderId !== undefined ? { existingProviderId: request.existingProviderId } : {}),
          ...(request.uiContext ? { uiContext: request.uiContext } : {}),
        })
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("context_expired", "passkey rotation expired", true)),
          remaining,
        )
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        complete(
          confirmOperationInActiveSlot(
            card,
            controller.signal,
            (target) =>
              monitorConfirmSurface({
                uiShowPending: hasPendingUiShow,
                visibilityTarget: target,
                requireParentSurface: true,
              }),
            async () => {
              if (Date.now() >= request.expiresAtMs) {
                throw new RpcError("context_expired", "passkey rotation expired", true)
              }
              const prfSalt = request.prfSalt ? base64ToBytes(request.prfSalt) : newPasskeyPrfSalt()
              const extraExclude = (request.rejectedCredentialIds ?? []).map((cid) => base64ToBytes(cid))
              try {
                const created = await createPasskeyCredentialWithPrf({
                  rpId: rpId(),
                  vaultUserHandle: request.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: request.authzRegistrationOptions,
                  prfSalt,
                  abortSignal: controller.signal,
                  extraExcludeCredentialIds: extraExclude,
                })
                try {
                  createdResult = {
                    kind: "passkey-rotate-created",
                    credentialId: created.credentialId,
                    registration: created.authzRegistration,
                    prfOutput: bytesToBase64(created.prfOutput),
                    prfSalt: bytesToBase64(created.prfSalt),
                  }
                } finally {
                  created.prfOutput.fill(0)
                }
              } finally {
                prfSalt.fill(0)
                for (const item of extraExclude) item.fill(0)
              }
            },
          ).finally(() => {
            clearTimeout(expiryTimer)
            window.removeEventListener("pagehide", abortOnUnload)
          }),
          () => {
            if (!createdResult) throw new RpcError("authorization_result_invalid", "passkey rotation creation result is missing")
            return createdResult
          },
        )
        return
      }
      if (request.kind === "passkey-rotate-verify") {
        let remaining: number
        try {
          remaining = passkeyRotateRemainingMs(request.context.expiresAt)
        } catch (error) {
          fail(error)
          return
        }
        const isTwoPasskeysFlow = request.context.mode !== undefined
        const verifyFlow: PasskeyRotateMode = request.context.mode ?? "replace"
        const expiresAtMs = Date.parse(request.context.expiresAt)
        let unlockResult: TopLevelAuthorizationResult | undefined
        const abortOnUnload = (): void =>
          controller.abort(new RpcError("authorization_window_closed", "authorization window closed", true))

        if (!isTwoPasskeysFlow) {
          const card = passkeyRotateVerifyCard(request.context, {
            hideCancel: window.self === window.top,
            ...(request.uiContext?.newProviderId !== undefined
              ? { newProviderId: request.uiContext.newProviderId }
              : {}),
          })
          const expiryTimer = setTimeout(
            () => controller.abort(new RpcError("context_expired", "passkey rotation expired", true)),
            remaining,
          )
          window.addEventListener("pagehide", abortOnUnload, { once: true })
          complete(
            confirmOperationInActiveSlot(
              card,
              controller.signal,
              (target) =>
                monitorConfirmSurface({
                  uiShowPending: hasPendingUiShow,
                  visibilityTarget: target,
                  requireParentSurface: true,
                }),
              async () => {
                const left = passkeyRotateRemainingMs(request.context.expiresAt)
                const entries = passkeyPrfSaltEntries(request.stagedNewWrapMeta)
                const challenge = passkeyRotateVerifyChallengeBytes(request.context)
                const prf = await assertPasskeyPrfWithAssertion(
                  entries,
                  rpId(),
                  challenge,
                  controller.signal,
                  left,
                  request.context.factor.credentialId,
                )
                try {
                  unlockResult = {
                    kind: "passkey-rotate-unlock",
                    assertion: prf.assertion,
                    prfOutput: bytesToBase64(prf.prfOutput),
                    prfSalt: bytesToBase64(prf.prfSalt),
                  }
                } finally {
                  prf.prfOutput.fill(0)
                }
              },
            ).finally(() => {
              clearTimeout(expiryTimer)
              window.removeEventListener("pagehide", abortOnUnload)
            }),
            () => {
              if (!unlockResult) throw new RpcError("authorization_result_invalid", "passkey rotation verification result is missing")
              return unlockResult
            },
          )
          return
        }

        // Two-passkeys Step 3: always show 「取消」; keep card open with failed: true
        // on cancelled Face ID or local unwrap failure (max 5 tries, unchanged expiresAt,
        // zero key persistence across retries); route expiry/exhaustion to fail-safe
        // time-over-unknown (madePasskey: true) awaiting host resolvePasskeyRotateExpired.
        let verifyExpired = false
        let verifyDone = false
        const renderVerifyExpired = (outcome: PasskeyRotateExpiredOutcome = "unknown", flow: PasskeyRotateMode = verifyFlow): void => {
          if (verifyDone) return
          verifyExpired = true
          clearTimeout(expiryTimer)
          const spec = passkeyRotateExpiredCard({ vaultHost: request.context.vaultHost, outcome, flow })
          const r = showCard(spec.title, spec.subtitle)
          document.body.classList.add("confirming", "compact-confirm")
          r.card.classList.add("confirm-card", "compact-card")
          renderPasskeyRotateTarget(r.body, spec.passkeyRotate)
          const closeBtn = operationButton("passkeyTwoKeys.close")
          closeBtn.addEventListener("click", () => {
            verifyDone = true
            window.removeEventListener("message", onVerifyControlMessage)
            window.removeEventListener("pagehide", abortOnUnload)
            window.close()
          })
          r.footer.append(closeBtn)
        }
        const onVerifyControlMessage = (event: MessageEvent): void => {
          if (event.origin !== window.location.origin) return
          if (requester && event.source !== requester) return
          const msg = event.data as AuthorizationChannelMessage | undefined
          if (!msg || msg.id !== id || !sameBuild(msg.build)) return
          if (msg.type === "passkey-rotate-step2-expired") {
            renderVerifyExpired(msg.outcome, msg.flow)
          } else if (msg.type === "authorization-dismiss") {
            verifyDone = true
            clearTimeout(expiryTimer)
            window.removeEventListener("message", onVerifyControlMessage)
            window.removeEventListener("pagehide", abortOnUnload)
            window.close()
          }
        }
        window.addEventListener("message", onVerifyControlMessage)
        window.addEventListener("pagehide", abortOnUnload, { once: true })
        const expiryTimer = setTimeout(
          () => controller.abort(new RpcError("passkey_rotate_expired", "passkey rotation expired", true, undefined, { madePasskey: true })),
          remaining,
        )

        const runStep3 = async (): Promise<void> => {
          let attempts = 0
          let failed = false
          while (!controller.signal.aborted && !verifyExpired) {
            let retryWithFailed = false
            const card = passkeyRotateVerifyCard(request.context, {
              ...(request.uiContext?.newProviderId !== undefined
                ? { newProviderId: request.uiContext.newProviderId }
                : {}),
              ...(failed ? { failed: true } : {}),
            })
            await confirmOperationInActiveSlot(
              card,
              controller.signal,
              (target) =>
                monitorConfirmSurface({
                  uiShowPending: hasPendingUiShow,
                  visibilityTarget: target,
                  requireParentSurface: true,
                }),
              async () => {
                const left = passkeyRotateRemainingMs(request.context.expiresAt)
                const entries = passkeyPrfSaltEntries(request.stagedNewWrapMeta)
                const challenge = passkeyRotateVerifyChallengeBytes(request.context)
                let prf: Awaited<ReturnType<typeof assertPasskeyPrfWithAssertion>> | undefined
                let testVmk: Uint8Array | undefined
                try {
                  prf = await assertPasskeyPrfWithAssertion(
                    entries,
                    rpId(),
                    challenge,
                    controller.signal,
                    left,
                    request.context.factor.credentialId,
                  )
                  // Local self-test unwrap in cold Sandbox #2: never persists key material across retries!
                  const match = await unwrapVmkWithMatch(request.stagedNewWrapMeta, {
                    kind: "passkey",
                    prfOutput: prf.prfOutput,
                    prfSalt: prf.prfSalt,
                    ...serializedAssertionFactor(prf.assertion),
                  })
                  testVmk = match.vmk
                  testVmk.fill(0)
                  testVmk = undefined
                  unlockResult = {
                    kind: "passkey-rotate-unlock",
                    assertion: prf.assertion,
                    prfOutput: bytesToBase64(prf.prfOutput),
                    prfSalt: bytesToBase64(prf.prfSalt),
                  }
                } catch (error) {
                  const isCancelledFaceId =
                    isWebAuthnCancellationError(error) ||
                    (error instanceof Error && error.message === "passkey-cancelled")
                  if (isCancelledFaceId) {
                    // Do not count a cancelled Face ID against the 5-retry cap;
                    // the unchanged 5-min expiresAt still bounds cancellations cleanly.
                    if (Date.now() < expiresAtMs) {
                      retryWithFailed = true
                      return
                    }
                    throw new RpcError(
                      "passkey_rotate_expired",
                      "passkey rotation expired",
                      true,
                      undefined,
                      { madePasskey: true },
                    )
                  }
                  const isFailedVerifyAttempt =
                    (error instanceof Error && error.message === "passkey-prf-unavailable") ||
                    (error instanceof RpcError &&
                      [
                        "passkey_prf_unavailable",
                        "passkey_prf_mismatch",
                        "passkey_wrong_credential",
                        "passkey_uv_missing",
                      ].includes(error.code))
                  if (isFailedVerifyAttempt) {
                    attempts += 1
                    if (attempts < PASSKEY_ROTATE_MAX_CREATE_ATTEMPTS && Date.now() < expiresAtMs) {
                      retryWithFailed = true
                      return
                    }
                    throw new RpcError(
                      "passkey_rotate_expired",
                      "passkey verification retry limit reached",
                      true,
                      undefined,
                      { madePasskey: true },
                    )
                  }
                  throw error
                } finally {
                  testVmk?.fill(0)
                  prf?.prfOutput.fill(0)
                }
              },
            )
            if (unlockResult) return
            if (retryWithFailed) {
              failed = true
              continue
            }
            throw new RpcError("authorization_result_invalid", "passkey rotation verification result is missing")
          }
          throw controller.signal.reason ?? new RpcError("passkey_rotate_expired", "passkey rotation expired", true, undefined, { madePasskey: true })
        }

        void runStep3().then(
          () => {
            verifyDone = true
            clearTimeout(expiryTimer)
            window.removeEventListener("message", onVerifyControlMessage)
            window.removeEventListener("pagehide", abortOnUnload)
            if (!unlockResult) {
              fail(new RpcError("authorization_result_invalid", "passkey rotation verification result is missing"))
              return
            }
            reply({ type: "authorization-approved", build: BUILD, id, result: unlockResult })
            setTimeout(() => window.close(), 250)
          },
          (error) => {
            clearTimeout(expiryTimer)
            if (error instanceof RpcError && (error.code === "passkey_rotate_expired" || error.code === "context_expired")) {
              renderVerifyExpired("unknown", verifyFlow)
              reply({
                type: "authorization-error",
                build: BUILD,
                id,
                code: "passkey_rotate_expired",
                message: "passkey rotation expired",
                retryable: true,
                madePasskey: true,
              })
              return
            }
            verifyDone = true
            window.removeEventListener("message", onVerifyControlMessage)
            window.removeEventListener("pagehide", abortOnUnload)
            fail(error)
          },
        )
        return
      }
      if (request.kind !== "signing-policy-downgrade") {
        fail(new RpcError("authorization_request_invalid", "authorization request kind is invalid"))
        return
      }
      try {
        policyRemainingMs(request.context)
      } catch (error) {
        fail(error)
        return
      }
      let assertion: SerializedCredential | undefined
      let probeResult: StandardUvPrfProbeResult | undefined
      const card = policyAuthorizationCard(request.context)
      complete(
        confirmOperationInActiveSlot(
          card,
          controller.signal,
          (target) =>
            monitorConfirmSurface({
              uiShowPending: hasPendingUiShow,
              visibilityTarget: target,
              requireParentSurface: true,
            }),
          async () => {
            policyRemainingMs(request.context)
            const res = await requestPolicyAssertionWithProbe(request.context, controller.signal, request.prfProbe)
            assertion = res.assertion
            probeResult = res.prfProbe
          },
        ),
        () => {
          if (!assertion) throw new RpcError("authorization_result_invalid", "policy assertion is missing")
          return { kind: "assertion", assertion, ...(probeResult ? { prfProbe: probeResult } : {}) }
        },
      )
      return
    }

    if (request.passkey !== "unlock") {
      let result: TopLevelAuthorizationResult = { kind: "confirmed" }
      const activate = async (): Promise<void> => {
        if (request.passkey === "none") return
        if (!request.prompt.challenge) throw new RpcError("invalid_payload", "authorization challenge is missing")
        await confirmPasskeyUvWithAbort({
          wrapMeta: request.wrapMeta,
          challenge: request.prompt.challenge,
          abortSignals: [controller.signal],
        })
      }
      complete(confirmOperationInActiveSlot(authorizationCard(request.prompt), controller.signal, undefined, activate), () => result)
      return
    }

    // Top-level Protected unlock (approveRelease / reveal / sign) with in-window
    // 「一把变了」 failover: passkey_prf_mismatch stays in the SAME window,
    // offers 「改用 <另一把> 继续」 when an undrifted sibling exists (or
    // 「两把通行密钥都打不开保护档」 / 「这把通行密钥打不开保护档了」 when all
    // copies have mismatched), never counts user cancel as a failed key, and
    // returns driftedCopyIndices on failover success.
    let unlockResult: TopLevelAuthorizationResult | undefined
    const totalCopies = parseWrapMeta(request.wrapMeta).copies.length
    const indexedEntries = indexedPasskeyPrfSaltEntries(request.wrapMeta)
    const entries = indexedEntries.map((item) => item.entry)
    const driftedSet = new Set<number>()
    const driftedDiagnosticsByCopy = new Map<number, PasskeyErrorDiagnostics>()
    let sawPrfMismatch = false
    let lastMismatchDiagnostics: PasskeyErrorDiagnostics | undefined
    const buildPopupMismatchRejection = (
      overrideLastDiagnostics?: PasskeyErrorDiagnostics,
      extraUnindexed?: PasskeyErrorDiagnostics,
    ): RpcError => {
      const driftedCopyIndices = Array.from(driftedSet).sort((a, b) => a - b)
      const driftedDiagnostics = [
        ...orderedDriftedDiagnostics(driftedDiagnosticsByCopy),
        ...(extraUnindexed ? [extraUnindexed] : []),
      ]
      return new RpcError(
        "passkey_prf_mismatch",
        undefined,
        false,
        overrideLastDiagnostics ?? lastMismatchDiagnostics,
        {
          ...(driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
          ...(driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
        },
      )
    }
    let targetPreferredCred: string | undefined = request.preferredCredentialId
    let failoverView: UnlockFailoverView = { kind: "initial" }
    const subjectText =
      request.uiContext?.subject ??
      (typeof request.prompt.subtitle === "object" && "text" in request.prompt.subtitle
        ? request.prompt.subtitle.text
        : t("passkeyRotate.vault"))

    const runUnlockWithInWindowFailover = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        let nextView: UnlockFailoverView | undefined
        const card =
          failoverView.kind === "initial"
            ? authorizationCard(request.prompt)
            : failoverView.kind === "open-with-other"
              ? passkeyRotateOpenWithOtherCard({
                  subject: subjectText,
                  failedKey: resolveUnlockDisplayKey(request.uiContext, indexedEntries, failoverView.failedIndex),
                  otherKey: resolveUnlockDisplayKey(request.uiContext, indexedEntries, failoverView.otherIndex),
                })
              : passkeyRotateNothingOpensCard({ subject: subjectText, only: failoverView.only })

        try {
          await confirmOperationInActiveSlot(card, controller.signal, undefined, async () => {
            let assertion: Awaited<ReturnType<typeof assertPasskeyPrf>> | undefined
            let testVmk: Uint8Array | undefined
            try {
              assertion = await assertPasskeyPrf(entries, rpId(), controller.signal, targetPreferredCred)
              const match = await unwrapVmkWithMatch(request.wrapMeta, {
                kind: "passkey",
                prfOutput: assertion.prfOutput,
                prfSalt: assertion.prfSalt,
                ...(assertion.credentialId ? { credentialId: assertion.credentialId } : {}),
                ...(assertion.uv !== undefined ? { uv: assertion.uv } : {}),
                ...(assertion.authFlags ? { authFlags: assertion.authFlags } : {}),
              })
              testVmk = match.vmk
              testVmk.fill(0)
              testVmk = undefined
              driftedSet.delete(match.copyIndex) // it has just opened: not a changed key
              const driftedCopyIndices = Array.from(driftedSet).sort((a, b) => a - b)
              const driftedDiagnostics = orderedDriftedDiagnostics(driftedDiagnosticsByCopy)
              unlockResult = {
                kind: "unlock",
                prfOutput: bytesToBase64(assertion.prfOutput),
                prfSalt: bytesToBase64(assertion.prfSalt),
                ...(assertion.credentialId ? { credentialId: assertion.credentialId } : {}),
                ...(assertion.uv !== undefined ? { uv: assertion.uv } : {}),
                ...(assertion.authFlags ? { authFlags: assertion.authFlags } : {}),
                ...(driftedCopyIndices.length > 0 ? { driftedCopyIndices } : {}),
                ...(driftedDiagnostics.length > 0 ? { driftedDiagnostics } : {}),
              }
            } catch (error) {
              if (isWebAuthnCancellationError(error) || (error instanceof Error && error.message === "passkey-cancelled")) {
                // Cancel is NEVER a failed key: on failover views, stay pointing to the
                // same target key (never bounce back to the drifted key!).
                if (failoverView.kind !== "initial") {
                  nextView = failoverView
                  return
                }
                throw error
              }
              if (error instanceof RpcError && error.code === "passkey_prf_mismatch") {
                const failedIndex = error.diagnostics?.copy_index ?? (totalCopies === 1 ? 0 : undefined)
                const cleanDiag = sanitizeDiagnostics(error.diagnostics)
                // Nobody said which of two it was: blame neither, answer as today
                // (still preserving any earlier recorded drifted copies).
                if (failedIndex === undefined) {
                  if (sawPrfMismatch) throw buildPopupMismatchRejection(cleanDiag, cleanDiag)
                  throw error
                }
                sawPrfMismatch = true
                lastMismatchDiagnostics = cleanDiag
                if (cleanDiag) driftedDiagnosticsByCopy.set(failedIndex, cleanDiag)
                driftedSet.add(failedIndex)
                // Notify the requesting iframe immediately BEFORE rendering the failover
                // card so even a direct popup window close preserves passkey_prf_mismatch
                // + ALL drifted copy indices and closed diagnostics for vault_audit.
                reply({
                  type: "authorization-unlock-mismatch",
                  build: BUILD,
                  id,
                  copyIndex: failedIndex,
                  ...(cleanDiag ? { diagnostics: cleanDiag } : {}),
                })
                const otherItem = indexedEntries.find(
                  (item) => item.copyIndex !== failedIndex && !driftedSet.has(item.copyIndex),
                )
                if (otherItem) {
                  targetPreferredCred = otherItem.entry.credentialId
                  nextView = { kind: "open-with-other", failedIndex, otherIndex: otherItem.copyIndex }
                } else {
                  targetPreferredCred = undefined
                  nextView = { kind: "nothing-opens", only: totalCopies <= 1 }
                }
                return
              }
              throw error
            } finally {
              testVmk?.fill(0)
              assertion?.prfOutput.fill(0)
            }
          })
        } catch (error) {
          if (sawPrfMismatch && isUnlockAbortOrCancelError(error)) {
            throw buildPopupMismatchRejection()
          }
          throw error
        }

        if (unlockResult) return
        if (nextView) {
          failoverView = nextView
          continue
        }
        throw new RpcError("authorization_failed", "vault unlock did not complete")
      }
      if (sawPrfMismatch) {
        throw buildPopupMismatchRejection()
      }
      throw new RpcError("authorization_cancelled", "authorization cancelled", true)
    }

    complete(runUnlockWithInWindowFailover(), () => {
      if (!unlockResult) throw new RpcError("authorization_result_invalid", "authorization unlock result is missing")
      return unlockResult
    })
  }
  const onMessage = (event: MessageEvent): void => {
    if (event.origin !== window.location.origin) return
    const message = event.data as AuthorizationChannelMessage | undefined
    if (!message || message.id !== id || !sameBuild(message.build)) return
    if (message.type === "authorization-dismiss") {
      if (followUp && !started && event.source === requester) {
        started = true
        if (readyTimer) clearInterval(readyTimer)
        if (followUpTimer) clearTimeout(followUpTimer)
        window.removeEventListener("message", onMessage)
        window.close()
      }
      return
    }
    if (message.type !== "authorization-request" || started) return
    const source = followUp ? (event.source === requester ? requester : undefined) : requesterCandidates().find((candidate) => candidate === event.source)
    if (!source) return
    requester = source
    try {
      start(decodeAuthorizationRequest(message.request))
    } catch (error) {
      const failure = rpcFailure(error, "authorization_request_invalid")
      reply({
        type: "authorization-error", build: BUILD,
        id,
        ...failure.toPayload(),
      })
    }
  }
  window.addEventListener("message", onMessage)
  postReady()
  readyTimer = setInterval(postReady, 500)
}

// A direct visit to this origin explains what it is. The setup and authorization
// windows render their own content, and an embedded frame shows no chrome.
function introTopLevelView(): void {
  if (window.self !== window.top || ceremonyParameters().has("mode")) return
  const body = document.querySelector<HTMLElement>("#page .body")
  if (body) setElementText(body, "sandbox.intro")
}

// handshake — the parent confirms our build + pins the session. We echo the
// build hash so the parent can compare it against its locally-pinned manifest
// (defence-in-depth; the parent's fetch-and-hash check is the primary proof).
server.register("handshake", (payload) => {
  const p = (payload ?? {}) as Record<string, unknown>
  const expected = typeof p.expectedBuildHash === "string" ? p.expectedBuildHash : null
  if (typeof p.parentOrigin !== "string" || typeof p.nonce !== "string" || p.nonce.length < 16) {
    throw new RpcError("invalid_handshake", "handshake must include parentOrigin and nonce")
  }
  if (expected !== null && expected !== BUILD.buildHash) {
    throw new RpcError("build_hash_mismatch", "sandbox build hash does not match parent expectation")
  }
  const appearance = optionalAppearance(p.appearance)
  if (appearance) applyAppearance(appearance)
  const policy = handshakePolicyPinned
    ? currentVaultSessionPolicy()
    : setVaultSessionPolicy(p.policy === undefined ? undefined : parseVaultSessionPolicy(p.policy))
  handshakePolicyPinned = true
  return {
    accepted: true,
    channel: CHANNEL,
    version: VERSION,
    sandboxOrigin: window.location.origin,
    build: BUILD,
    policy,
  }
})

server.register("set-appearance", (payload) => {
  applyAppearance(appearanceRequest(payload))
  return { accepted: true }
})

server.register("status", (payload) => {
  const request = statusRequest(payload)
  try {
    if (request.wrapMeta) vaultStatus(request.wrapMeta)
    const status = vaultStatus()
    const policy = currentVaultSessionPolicy()
    return {
      ...status,
      policy,
      session: {
        ...(status.expiresAt !== undefined ? { expiresAt: status.expiresAt } : {}),
        strict: policy.strictApprovals,
      },
    }
  } catch (error) {
    throw rpcFailure(error, "invalid_wrap_meta")
  }
})
server.register("setup", handleSetup)
server.register("unlock", handleUnlock)
server.register("lock", () => {
  clearAllStandardUpgradeSessions()
  clearAllStandardUpgradeKeySessions()
  abortPasskeyRotateFlow("vault locked")
  const status = lockVault({ broadcast: true, reason: "manual-lock" })
  return { ...status, policy: currentVaultSessionPolicy() }
})
server.register("seal", handleSeal)
server.register("sealHdWallet", handleSealHdWallet)
server.register("reveal", handleReveal)
server.register("sign", handleSign)
server.register("approveRelease", handleApproveRelease)
server.register("deleteAuthzAssertion", handleDeleteAuthzAssertion)
server.register("authorizeSigningPolicyDowngrade", handleAuthorizeSigningPolicyDowngrade)
server.register("authorizeStandardReveal", handleAuthorizeStandardReveal)
server.register("beginStandardUpgrade", handleBeginStandardUpgrade)
server.register("authorizeStandardUpgrade", handleAuthorizeStandardUpgrade)
server.register("completeStandardUpgrade", handleCompleteStandardUpgrade)
server.register("cancelStandardUpgrade", handleCancelStandardUpgrade)
server.register("beginStandardUpgradeKey", handleBeginStandardUpgradeKey)
server.register("authorizeStandardUpgradeKey", handleAuthorizeStandardUpgradeKey)
server.register("completeStandardUpgradeKey", handleCompleteStandardUpgradeKey)
server.register("cancelStandardUpgradeKey", handleCancelStandardUpgradeKey)
server.register("verifyStandardUpgradeKey", handleVerifyStandardUpgradeKey)
server.register("authorizePasskeyRotate", handleAuthorizePasskeyRotate)
server.register("createReplacementPasskey", handleCreateReplacementPasskey)
server.register("verifyReplacementPasskey", handleVerifyReplacementPasskey)
server.register("revokePasskeyRotate", handleRevokePasskeyRotate)
server.register("cancelPasskeyRotate", handleCancelPasskeyRotate)
server.register("resolvePasskeyRotateExpired", handleResolvePasskeyRotateExpired)

onVaultLifecycleReset(() => abortPasskeyRotateFlow("vault lifecycle reset"))
onExclusiveOperationStart((options) => {
  if (!options.preservePasskeyRotateCustody) {
    abortPasskeyRotateFlow("superseded by another vault operation")
  }
})

setVaultStateEventSink((event) => server.emit("vault.state", event))
setUiEventSink((event) => server.emit(event))

await requireReleaseReady()
server.start()

window.addEventListener("pagehide", () => {
  clearAllStandardUpgradeSessions()
  clearAllStandardUpgradeKeySessions()
  abortPasskeyRotateFlow("sandbox unloaded")
  clearVaultOnUnload()
})
window.addEventListener("beforeunload", () => {
  abortPasskeyRotateFlow("passkey rotation interrupted by unload")
})

setupTopLevelView()
authorizationTopLevelView()
introTopLevelView()

// When embedded in an iframe we are a headless crypto worker: drop all chrome
// so the parent app's UI shows through. Only a top-level view (direct visit or
// the setup ceremony window) renders the branded card.
if (window.self !== window.top) {
  document.body.classList.add("embedded")
}
