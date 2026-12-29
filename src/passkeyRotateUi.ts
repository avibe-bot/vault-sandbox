import { bindText, getLocale, setRawText, t, type I18nKey, type I18nParams } from "./i18n"
import type { AuthorizationCard } from "./authorizationPrompt"
import { i18nText, rawText, type TextSpec } from "./operationUi"
import {
  APPLE_PASSWORDS_EN,
  APPLE_PASSWORDS_ZH,
  formatPasskeyInText,
  formatPasskeyItself,
  formatPasskeyName,
  formatPasskeyShort,
  isAppleTakenPlace,
  passkeyTakenPlace,
  providerDisplayPlace,
  setIntoZh,
  type PasskeyDisplayInfo,
} from "./passkeyKeyDisplay"
import type { PasskeyProviderId } from "./passkeyProvider"
import type { PasskeyRotateAuthorizeContext, PasskeyRotateMode, PasskeyRotateVerifyContext } from "./passkeyRotate"

// Confirmation cards for Passkey Change / Two-Passkeys ceremonies on
// sandbox.avibe.bot:
//   - Legacy 1-for-1 (mode === undefined): compact Tap 1 / Waiting / Tap 2 / Tap 3
//   - Two-passkeys (mode === "add" | "replace"): approved single-window cards
//     matching avibe/ui/design/kit/vault-key-window.tsx (add 1..3, replace 1..3,
//     halfway revoke, preparing, re-encrypting, expired, and failover screens).
//
// All DOM rendering uses bindText/setRawText/document.createElement (never
// innerHTML) so untrusted text cannot inject markup.

export type PasskeyRotateUiContext = {
  /** Existing single key (mode === "add") or surviving key (2-key "replace"). */
  firstKey?: PasskeyDisplayInfo
  /** Key being replaced/revoked (mode === "replace"). */
  targetKey?: PasskeyDisplayInfo
  /** Surviving key confirming the replacement (2-key "replace"); null for 1-key. */
  otherKey?: PasskeyDisplayInfo | null
  /** New passkey's detected place for Step 3 display. */
  newProviderId?: PasskeyProviderId | null
}

export type Step2RefusalKind =
  | "same-place"
  | "held"
  | "unsupported"
  | "legacy-apple-unconfirmed"
  | "unknown-store-unconfirmed"

export type PasskeyRotateExpiredOutcome = "unknown" | "unchanged" | "unchanged-made"

export type PasskeyRotateCardFacts =
  | { stage: "authorize"; vaultHost: string; protectedCount: number }
  | { stage: "create"; vaultHost: string }
  | { stage: "verify"; vaultHost: string }
  | {
      stage: "two-keys-add-step1"
      vaultHost: string
      firstKey?: PasskeyDisplayInfo
      placesOpen?: boolean
    }
  | {
      stage: "two-keys-add-step2"
      vaultHost: string
      firstKey?: PasskeyDisplayInfo
      phone?: boolean
      placesOpen?: boolean
      refusal?: Step2RefusalKind
      confirmAttemptId?: number
    }
  | {
      stage: "two-keys-add-step3"
      vaultHost: string
      newProviderId?: PasskeyProviderId | null
      failed?: boolean
    }
  | {
      stage: "two-keys-replace-step1"
      vaultHost: string
      targetKey?: PasskeyDisplayInfo
      otherKey?: PasskeyDisplayInfo | null
      twoKey: boolean
    }
  | {
      stage: "two-keys-replace-step2"
      vaultHost: string
      otherKey?: PasskeyDisplayInfo | null
      twoKey: boolean
      phone?: boolean
      refusal?: Step2RefusalKind
      confirmAttemptId?: number
    }
  | {
      stage: "two-keys-revoke"
      vaultHost: string
      targetKey?: PasskeyDisplayInfo
      otherKey?: PasskeyDisplayInfo
    }
  | {
      stage: "two-keys-replace-step3"
      vaultHost: string
      failed?: boolean
    }
  | {
      stage: "two-keys-preparing"
      vaultHost: string
    }
  | {
      stage: "two-keys-reencrypting"
      vaultHost: string
    }
  | {
      stage: "two-keys-expired"
      vaultHost: string
      outcome: PasskeyRotateExpiredOutcome
      flow: PasskeyRotateMode
    }
  | {
      stage: "two-keys-open-with-other"
      subject: string
      failedKey: PasskeyDisplayInfo
      otherKey: PasskeyDisplayInfo
    }
  | {
      stage: "two-keys-nothing-opens"
      subject: string
      only: boolean
    }

export type PasskeyRotateWaitingSpec = {
  title: I18nKey
  subtitle: TextSpec
  status: I18nKey
}

export type PasskeyRotateCardSpec = AuthorizationCard & {
  passkeyRotate: PasskeyRotateCardFacts
  compact: true
  hideCancel?: boolean
  cancelLabel?: TextSpec
  /** Secondary text link under buttons (e.g. halfway revoke on 2-key replace Step 2). */
  secondaryLinkLabel?: TextSpec
  /** Quiet secondary hint & link for legacy-Apple confirmation bound to exact attemptId. */
  quietConfirmHint?: TextSpec
  quietConfirmLabel?: TextSpec
  quietConfirmAttemptId?: number
}

function stepSubtitle(step: 1 | 2 | 3, vaultHost: string): TextSpec {
  return rawText(`${t("passkeyTwoKeys.step", { step })} · ${vaultHost}`)
}

export function passkeyRotateAuthorizeCard(
  context: PasskeyRotateAuthorizeContext,
  options: {
    hideCancel?: boolean
    existingProviderId?: PasskeyProviderId | null
    uiContext?: PasskeyRotateUiContext
    twoKey?: boolean
  } = {},
): PasskeyRotateCardSpec {
  if (context.mode === "add") {
    const firstKey: PasskeyDisplayInfo | undefined = options.uiContext?.firstKey ?? (
      options.existingProviderId !== undefined
        ? { providerId: options.existingProviderId === null ? undefined : options.existingProviderId }
        : undefined
    )
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: stepSubtitle(1, context.vaultHost),
      confirmLabel: "passkeyTwoKeys.addStep1Confirm",
      passkeyRotate: {
        stage: "two-keys-add-step1",
        vaultHost: context.vaultHost,
        ...(firstKey ? { firstKey } : {}),
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
    }
  }
  if (context.mode === "replace") {
    const locale = getLocale()
    const twoKey = options.twoKey ?? Boolean(options.uiContext?.otherKey)
    const targetKey = options.uiContext?.targetKey
    const otherKey: PasskeyDisplayInfo | null | undefined = twoKey
      ? (options.uiContext?.otherKey ?? (
          options.existingProviderId !== undefined
            ? { providerId: options.existingProviderId === null ? undefined : options.existingProviderId }
            : undefined
        ))
      : null
    const confirmLabel: TextSpec = twoKey
      ? i18nText("passkeyTwoKeys.replaceStep1ConfirmTwo", {
          otherShort: formatPasskeyShort(otherKey ?? undefined, locale, targetKey),
        })
      : "passkeyTwoKeys.replaceStep1ConfirmOne"
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: stepSubtitle(1, context.vaultHost),
      confirmLabel,
      passkeyRotate: {
        stage: "two-keys-replace-step1",
        vaultHost: context.vaultHost,
        ...(targetKey ? { targetKey } : {}),
        otherKey: twoKey ? (otherKey ?? null) : null,
        twoKey,
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
    }
  }
  return {
    title: "passkeyRotate.tap1Title",
    subtitle: "passkeyRotate.tap1Step",
    confirmLabel: "passkeyRotate.tap1Confirm",
    passkeyRotate: {
      stage: "authorize",
      vaultHost: context.vaultHost,
      protectedCount: context.protectedCount,
    },
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function passkeyRotateCreateCard(
  verifiedVaultHost: string,
  options: {
    hideCancel?: boolean
    mode?: PasskeyRotateMode
    twoKey?: boolean
    phone?: boolean
    existingProviderId?: PasskeyProviderId | null
    uiContext?: PasskeyRotateUiContext
    refusal?: Step2RefusalKind
    confirmAttemptId?: number
  } = {},
): PasskeyRotateCardSpec {
  if (options.mode === "add") {
    const firstKey: PasskeyDisplayInfo | undefined = options.uiContext?.firstKey ?? (
      options.existingProviderId !== undefined
        ? { providerId: options.existingProviderId === null ? undefined : options.existingProviderId }
        : undefined
    )
    const isLegacyApple = options.refusal === "legacy-apple-unconfirmed" && options.confirmAttemptId !== undefined
    const isUnknownStore = options.refusal === "unknown-store-unconfirmed" && options.confirmAttemptId !== undefined
    const stayingProvider = firstKey?.providerId ?? options.existingProviderId
    const showUnknownStoreAppleHint =
      stayingProvider === undefined ||
      stayingProvider === null ||
      stayingProvider === "unknown" ||
      stayingProvider === "apple_passwords"
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: stepSubtitle(2, verifiedVaultHost),
      confirmLabel: "passkeyTwoKeys.addStep2Confirm",
      passkeyRotate: {
        stage: "two-keys-add-step2",
        vaultHost: verifiedVaultHost,
        ...(firstKey ? { firstKey } : {}),
        ...(options.phone ? { phone: true } : {}),
        ...(options.refusal ? { refusal: options.refusal } : {}),
        ...(options.confirmAttemptId !== undefined ? { confirmAttemptId: options.confirmAttemptId } : {}),
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
      ...(isLegacyApple
        ? {
            quietConfirmHint: "passkeyTwoKeys.legacyAppleHintAdd" as const,
            quietConfirmLabel: "passkeyTwoKeys.legacyAppleConfirmAdd" as const,
            quietConfirmAttemptId: options.confirmAttemptId,
          }
        : isUnknownStore
          ? {
              ...(showUnknownStoreAppleHint
                ? { quietConfirmHint: "passkeyTwoKeys.unknownStoreHintAdd" as const }
                : {}),
              quietConfirmLabel: "passkeyTwoKeys.unknownStoreConfirmAdd" as const,
              quietConfirmAttemptId: options.confirmAttemptId,
            }
          : {}),
    }
  }
  if (options.mode === "replace") {
    const twoKey = options.twoKey === true
    const otherKey: PasskeyDisplayInfo | null | undefined = twoKey
      ? (options.uiContext?.otherKey ?? (
          options.existingProviderId !== undefined
            ? { providerId: options.existingProviderId === null ? undefined : options.existingProviderId }
            : undefined
        ))
      : null
    const isLegacyApple = options.refusal === "legacy-apple-unconfirmed" && options.confirmAttemptId !== undefined
    const isUnknownStore = options.refusal === "unknown-store-unconfirmed" && options.confirmAttemptId !== undefined
    const stayingProvider = otherKey?.providerId ?? options.existingProviderId
    const showUnknownStoreAppleHint =
      stayingProvider === undefined ||
      stayingProvider === null ||
      stayingProvider === "unknown" ||
      stayingProvider === "apple_passwords"
    return {
      title: "passkeyTwoKeys.replaceStep2Title",
      subtitle: stepSubtitle(2, verifiedVaultHost),
      confirmLabel: "passkeyTwoKeys.replaceStep2Confirm",
      passkeyRotate: {
        stage: "two-keys-replace-step2",
        vaultHost: verifiedVaultHost,
        otherKey: twoKey ? (otherKey ?? null) : null,
        twoKey,
        ...(options.phone ? { phone: true } : {}),
        ...(options.refusal ? { refusal: options.refusal } : {}),
        ...(options.confirmAttemptId !== undefined ? { confirmAttemptId: options.confirmAttemptId } : {}),
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
      ...(twoKey ? { secondaryLinkLabel: "passkeyTwoKeys.replaceStep2RevokeLink" as const } : {}),
      ...(isLegacyApple
        ? {
            quietConfirmHint: "passkeyTwoKeys.legacyAppleHintReplace" as const,
            quietConfirmLabel: "passkeyTwoKeys.legacyAppleConfirmReplace" as const,
            quietConfirmAttemptId: options.confirmAttemptId,
          }
        : isUnknownStore
          ? {
              ...(showUnknownStoreAppleHint
                ? { quietConfirmHint: "passkeyTwoKeys.unknownStoreHintReplace" as const }
                : {}),
              quietConfirmLabel: "passkeyTwoKeys.unknownStoreConfirmReplace" as const,
              quietConfirmAttemptId: options.confirmAttemptId,
            }
          : {}),
    }
  }
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    confirmLabel: "passkeyRotate.tap2Confirm",
    passkeyRotate: {
      stage: "create",
      vaultHost: verifiedVaultHost,
    },
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function passkeyRotateRevokeCard(
  verifiedVaultHost: string,
  options: {
    targetKey?: PasskeyDisplayInfo
    otherKey?: PasskeyDisplayInfo
  } = {},
): PasskeyRotateCardSpec {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: rawText(verifiedVaultHost),
    confirmLabel: "passkeyTwoKeys.revokeConfirm",
    cancelLabel: "passkeyTwoKeys.back",
    passkeyRotate: {
      stage: "two-keys-revoke",
      vaultHost: verifiedVaultHost,
      ...(options.targetKey ? { targetKey: options.targetKey } : {}),
      ...(options.otherKey ? { otherKey: options.otherKey } : {}),
    },
    compact: true,
  }
}

export function passkeyRotateVerifyCard(
  context: PasskeyRotateVerifyContext,
  options: {
    hideCancel?: boolean
    newProviderId?: PasskeyProviderId | null
    failed?: boolean
  } = {},
): PasskeyRotateCardSpec {
  if (context.mode === "add") {
    return {
      title: "passkeyTwoKeys.addStep3Title",
      subtitle: stepSubtitle(3, context.vaultHost),
      confirmLabel: "passkeyTwoKeys.step3Confirm",
      passkeyRotate: {
        stage: "two-keys-add-step3",
        vaultHost: context.vaultHost,
        ...(options.newProviderId !== undefined ? { newProviderId: options.newProviderId } : {}),
        ...(options.failed ? { failed: true } : {}),
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
    }
  }
  if (context.mode === "replace") {
    return {
      title: "passkeyTwoKeys.addStep3Title",
      subtitle: stepSubtitle(3, context.vaultHost),
      confirmLabel: "passkeyTwoKeys.step3Confirm",
      passkeyRotate: {
        stage: "two-keys-replace-step3",
        vaultHost: context.vaultHost,
        ...(options.failed ? { failed: true } : {}),
      },
      compact: true,
      ...(options.hideCancel ? { hideCancel: true } : {}),
    }
  }
  return {
    title: "passkeyRotate.tap3Title",
    subtitle: "passkeyRotate.tap3Step",
    confirmLabel: "passkeyRotate.tap3Confirm",
    passkeyRotate: {
      stage: "verify",
      vaultHost: context.vaultHost,
    },
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function passkeyRotateExpiredCard(input: {
  vaultHost: string
  outcome: PasskeyRotateExpiredOutcome
  flow: PasskeyRotateMode
}): PasskeyRotateCardSpec {
  return {
    title: input.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: rawText(input.vaultHost),
    confirmLabel: "passkeyTwoKeys.close",
    hideCancel: true,
    passkeyRotate: {
      stage: "two-keys-expired",
      vaultHost: input.vaultHost,
      outcome: input.outcome,
      flow: input.flow,
    },
    compact: true,
  }
}

export type UnlockFailoverKeyDisplay = PasskeyDisplayInfo & { label?: string }

export function passkeyRotateOpenWithOtherCard(input: {
  subject: string
  failedKey: UnlockFailoverKeyDisplay
  otherKey: UnlockFailoverKeyDisplay
  hideCancel?: boolean
}): PasskeyRotateCardSpec {
  const locale = getLocale()
  const rawFailedName =
    input.failedKey.label && input.failedKey.label.length > 0
      ? input.failedKey.label
      : formatPasskeyName(input.failedKey, locale, input.otherKey)
  const failedName =
    locale === "en" && rawFailedName.length > 0
      ? rawFailedName.charAt(0).toUpperCase() + rawFailedName.slice(1)
      : rawFailedName
  const otherShort =
    input.otherKey.label && input.otherKey.label.length > 0
      ? (locale === "zh" ? setIntoZh(input.otherKey.label) : input.otherKey.label)
      : formatPasskeyShort(input.otherKey, locale, input.failedKey)
  return {
    title: i18nText("passkeyTwoKeys.otherKeyTitle", { failedName }),
    subtitle: rawText(input.subject),
    confirmLabel: i18nText("passkeyTwoKeys.otherKeyConfirm", { otherShort }),
    passkeyRotate: {
      stage: "two-keys-open-with-other",
      subject: input.subject,
      failedKey: input.failedKey,
      otherKey: input.otherKey,
    },
    compact: true,
    ...(input.hideCancel ? { hideCancel: true } : {}),
  }
}

export function passkeyRotateNothingOpensCard(input: {
  subject: string
  only: boolean
  hideCancel?: boolean
}): PasskeyRotateCardSpec {
  return {
    title: input.only ? "passkeyTwoKeys.noneOpenOnlyTitle" : "passkeyTwoKeys.noneOpenTitle",
    subtitle: rawText(input.subject),
    confirmLabel: "passkeyTwoKeys.tryAgain",
    passkeyRotate: {
      stage: "two-keys-nothing-opens",
      subject: input.subject,
      only: input.only,
    },
    compact: true,
    ...(input.hideCancel ? { hideCancel: true } : {}),
  }
}

export function passkeyRotateWaitingSpec(
  mode?: PasskeyRotateMode,
  vaultHost?: string,
): PasskeyRotateWaitingSpec {
  if (mode === "add" || mode === "replace") {
    return {
      title: mode === "add" ? "passkeyTwoKeys.addStep2Title" : "passkeyTwoKeys.replaceStep2Title",
      subtitle: vaultHost ? stepSubtitle(2, vaultHost) : i18nText("passkeyTwoKeys.step", { step: 2 }),
      status: "passkeyRotate.tap2Waiting",
    }
  }
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting",
  }
}

function appendFactRow(
  list: HTMLElement,
  labelKey: I18nKey,
  value: { raw: string; mono?: boolean } | { key: I18nKey; params?: I18nParams },
): void {
  const row = document.createElement("div")
  row.className = "compact-fact-row"

  const dt = document.createElement("dt")
  dt.className = "compact-fact-label"
  bindText(dt, labelKey)

  const dd = document.createElement("dd")
  dd.className = "raw" in value && value.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value"
  if ("raw" in value) {
    setRawText(dd, value.raw)
  } else {
    bindText(dd, value.key, value.params)
  }

  row.append(dt, dd)
  list.append(row)
}

function makeParagraph(text: { key: I18nKey; params?: I18nParams } | { raw: string }, className?: string): HTMLParagraphElement {
  const p = document.createElement("p")
  if (className) p.className = className
  if ("raw" in text) setRawText(p, text.raw)
  else bindText(p, text.key, text.params)
  return p
}

function appendOtherPlacesDisclosure(container: HTMLElement, open?: boolean): void {
  const details = document.createElement("details")
  details.className = "pk-two-details"
  if (open) details.open = true

  const summary = document.createElement("summary")
  bindText(summary, "passkeyTwoKeys.otherPlacesSummary")

  const ul = document.createElement("ul")
  const li1 = document.createElement("li")
  const lead1 = document.createElement("span")
  lead1.className = "pk-two-details-lead"
  bindText(lead1, "passkeyTwoKeys.otherPlacesHardwareLead")
  const note1 = document.createElement("span")
  bindText(note1, "passkeyTwoKeys.otherPlacesHardwareNote")
  li1.append(lead1, note1)

  const li2 = document.createElement("li")
  const lead2 = document.createElement("span")
  lead2.className = "pk-two-details-lead"
  bindText(lead2, "passkeyTwoKeys.otherPlacesOtherLead")
  const note2 = document.createElement("span")
  bindText(note2, "passkeyTwoKeys.otherPlacesOtherNote")
  li2.append(lead2, note2)

  ul.append(li1, li2)
  details.append(summary, ul)
  container.append(details)
}

function appendPutElsewhereParagraph(
  container: HTMLElement,
  stays: PasskeyDisplayInfo | undefined,
  phone: boolean | undefined,
): void {
  const locale = getLocale()
  const taken = passkeyTakenPlace(stays, locale)
  if (isAppleTakenPlace(stays)) {
    container.append(
      makeParagraph({
        key: phone ? "passkeyTwoKeys.putElsewhereApplePhone" : "passkeyTwoKeys.putElsewhereAppleDesktop",
      }),
    )
    return
  }
  if (taken) {
    container.append(makeParagraph({ key: "passkeyTwoKeys.putElsewhereOther", params: { taken: taken.trimEnd() } }))
    return
  }
  container.append(makeParagraph({ key: "passkeyTwoKeys.putElsewhereUnknown" }))
}

function appendStep2Refusal(
  container: HTMLElement,
  refusal: Step2RefusalKind,
  context: {
    mode: "add" | "replace"
    stays?: PasskeyDisplayInfo
  },
): void {
  const locale = getLocale()
  const knownPlace = providerDisplayPlace(context.stays?.providerId, locale)
  const alert = document.createElement("p")
  alert.className = "pk-two-alert"
  alert.setAttribute("role", "alert")

  if (refusal === "held") {
    bindText(alert, "passkeyTwoKeys.refusedHeld")
    container.append(alert)
    return
  }

  if (refusal === "unsupported") {
    bindText(alert, "passkeyTwoKeys.refusedUnsupported")
    container.append(alert)
    container.append(makeParagraph({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"))
    return
  }

  if (refusal === "legacy-apple-unconfirmed") {
    const applePlace = locale === "zh" ? APPLE_PASSWORDS_ZH : APPLE_PASSWORDS_EN
    bindText(
      alert,
      context.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace",
    )
    container.append(alert)
    container.append(makeParagraph({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: applePlace } }, "pk-two-aside"))
    return
  }

  if (refusal === "unknown-store-unconfirmed") {
    bindText(
      alert,
      context.mode === "add" ? "passkeyTwoKeys.unknownStoreErrorAdd" : "passkeyTwoKeys.unknownStoreErrorReplace",
    )
    container.append(alert)
    container.append(makeParagraph({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"))
    return
  }

  // same-place (zero delete advice anywhere; Designer #2: never guess Apple when staying passkey has no known name)
  if (!knownPlace) {
    bindText(
      alert,
      context.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceNoNameAdd" : "passkeyTwoKeys.refusedSamePlaceNoNameReplace",
    )
    container.append(alert)
    container.append(makeParagraph({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"))
    return
  }
  const formattedPlace = locale === "zh" ? setIntoZh(knownPlace) : knownPlace
  bindText(
    alert,
    context.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: formattedPlace },
  )
  container.append(alert)
  container.append(
    makeParagraph({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: knownPlace } }, "pk-two-aside"),
  )
}

function appendBusyStatus(container: HTMLElement, statusKey: I18nKey): void {
  const wrap = document.createElement("div")
  wrap.className = "pk-two-busy"
  wrap.setAttribute("role", "status")
  const spinner = document.createElement("span")
  spinner.className = "pk-two-spinner"
  spinner.setAttribute("aria-hidden", "true")
  const text = document.createElement("span")
  bindText(text, statusKey)
  wrap.append(spinner, text)
  container.append(wrap)
}

export function renderPasskeyRotateTarget(target: HTMLElement, facts: PasskeyRotateCardFacts): void {
  setRawText(target, "")

  // --- Legacy 1-for-1 compact fact tables (mode === undefined) ---
  if (facts.stage === "authorize" || facts.stage === "create" || facts.stage === "verify") {
    const dl = document.createElement("dl")
    dl.className = "compact-facts"

    appendFactRow(dl, "passkeyRotate.vault", { raw: facts.vaultHost, mono: true })

    if (facts.stage === "authorize") {
      appendFactRow(dl, "passkeyRotate.tap1ProtectedItems", {
        key: facts.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
        params: { count: facts.protectedCount },
      })
    } else if (facts.stage === "create") {
      appendFactRow(dl, "passkeyRotate.tap2OldPasskey", {
        key: "passkeyRotate.tap2OldPasskeyValue",
      })
    } else {
      appendFactRow(dl, "passkeyRotate.tap3AfterVerify", {
        key: "passkeyRotate.tap3AfterVerifyValue",
      })
    }

    target.append(dl)
    return
  }

  // --- Approved two-passkeys single-window screens ---
  const box = document.createElement("div")
  box.className = "pk-two-body"
  const locale = getLocale()

  if (facts.stage === "two-keys-add-step1") {
    box.append(makeParagraph({ key: "passkeyTwoKeys.addStep1Body" }))
    const taken = passkeyTakenPlace(facts.firstKey, locale)
    const apple = isAppleTakenPlace(facts.firstKey)
    if (taken) {
      const suggested = apple
        ? (locale === "zh" ? " 1Password " : "1Password")
        : (locale === "zh" ? APPLE_PASSWORDS_ZH : APPLE_PASSWORDS_EN)
      box.append(makeParagraph({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested, taken } }))
    } else {
      box.append(makeParagraph({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }))
    }
    if (apple) appendOtherPlacesDisclosure(box, facts.placesOpen)
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-add-step2") {
    appendPutElsewhereParagraph(box, facts.firstKey, facts.phone)
    if (isAppleTakenPlace(facts.firstKey)) {
      appendOtherPlacesDisclosure(box, facts.placesOpen)
    }
    if (facts.refusal) {
      appendStep2Refusal(box, facts.refusal, { mode: "add", stays: facts.firstKey })
    }
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-add-step3") {
    const place = providerDisplayPlace(facts.newProviderId, locale)
    box.append(
      place
        ? makeParagraph({ key: "passkeyTwoKeys.addStep3BodyPlace", params: { place } })
        : makeParagraph({ key: "passkeyTwoKeys.addStep3Body" }),
    )
    if (facts.failed) {
      const alert = document.createElement("p")
      alert.className = "pk-two-alert"
      alert.setAttribute("role", "alert")
      bindText(alert, "passkeyTwoKeys.addStep3Failed")
      box.append(alert)
    }
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-replace-step1") {
    const oldKey = formatPasskeyItself(facts.targetKey, locale, facts.otherKey)
    box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey } }, "pk-two-lead"))
    if (facts.twoKey) {
      const otherShort = formatPasskeyShort(facts.otherKey ?? undefined, locale, facts.targetKey).trim()
      box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep1BodyTwo", params: { otherShort } }))
    } else {
      box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep1BodyOne" }))
    }
    box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep1BackupNote" }))
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-replace-step2") {
    if (!facts.twoKey) {
      box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep2OnlyWhere" }))
    } else {
      const taken = passkeyTakenPlace(facts.otherKey ?? undefined, locale)
      if (taken && !isAppleTakenPlace(facts.otherKey ?? undefined)) {
        box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken } }))
      } else {
        appendPutElsewhereParagraph(box, facts.otherKey ?? undefined, facts.phone)
      }
    }
    if (facts.refusal) {
      appendStep2Refusal(box, facts.refusal, { mode: "replace", stays: facts.otherKey ?? undefined })
    }
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-revoke") {
    const oldKey = formatPasskeyItself(facts.targetKey, locale, facts.otherKey)
    const otherKey = formatPasskeyInText(facts.otherKey, locale, facts.targetKey)
    box.append(makeParagraph({ key: "passkeyTwoKeys.revokeLead", params: { oldKey } }, "pk-two-lead"))
    box.append(makeParagraph({ key: "passkeyTwoKeys.revokeBody", params: { otherKey } }))
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-replace-step3") {
    box.append(makeParagraph({ key: "passkeyTwoKeys.replaceStep3Body" }))
    if (facts.failed) {
      const alert = document.createElement("p")
      alert.className = "pk-two-alert"
      alert.setAttribute("role", "alert")
      bindText(alert, "passkeyTwoKeys.addStep3Failed")
      box.append(alert)
    }
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-preparing") {
    appendBusyStatus(box, "passkeyTwoKeys.preparingBusy")
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-reencrypting") {
    appendBusyStatus(box, "passkeyTwoKeys.reencryptingBusy")
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-expired") {
    if (facts.outcome === "unknown") {
      box.append(
        makeParagraph({
          key: facts.flow === "add" ? "passkeyTwoKeys.expiredUnknownBodyAdd" : "passkeyTwoKeys.expiredUnknownBodyReplace",
        }),
      )
    } else {
      box.append(makeParagraph({ key: "passkeyTwoKeys.expiredBody" }))
      if (facts.outcome === "unchanged-made") {
        box.append(makeParagraph({ key: "passkeyTwoKeys.expiredMadeAside" }))
      }
    }
    target.append(box)
    return
  }

  if (facts.stage === "two-keys-open-with-other") {
    box.append(makeParagraph({ key: "passkeyTwoKeys.otherKeyBody" }))
    target.append(box)
    return
  }

  // two-keys-nothing-opens
  box.append(makeParagraph({ key: "passkeyTwoKeys.noneOpenBody" }))
  box.append(makeParagraph({ key: "passkeyTwoKeys.noneOpenKeep" }, "pk-two-lead"))
  target.append(box)
}
