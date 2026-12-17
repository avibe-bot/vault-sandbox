import { bindText, setRawText, type I18nKey, type I18nParams } from "./i18n"
import type { AuthorizationCard } from "./authorizationPrompt"
import type { PasskeyRotateAuthorizeContext, PasskeyRotateVerifyContext } from "./passkeyRotate"

// Compact confirmation cards for the 3-tap Passkey Change ceremony on
// sandbox.avibe.bot:
//   - Tap 1 (change-tap1): confirm with OLD Passkey (signed vaultHost & protectedCount)
//   - Tap 1 -> Tap 2 waiting state inside the same popup
//   - Tap 2 (change-tap2): create NEW Passkey (verified vaultHost from Tap 1 session only)
//   - Tap 3 (change-tap3): verify with NEW Passkey in fresh Sandbox #2 (signed vaultHost)
//
// All DOM rendering uses bindText/setRawText (never innerHTML) so untrusted
// text cannot inject markup.

export type PasskeyRotateCardFacts =
  | { stage: "authorize"; vaultHost: string; protectedCount: number }
  | { stage: "create"; vaultHost: string }
  | { stage: "verify"; vaultHost: string }

export type PasskeyRotateWaitingSpec = {
  title: I18nKey
  subtitle: I18nKey
  status: I18nKey
}

export function passkeyRotateAuthorizeCard(
  context: PasskeyRotateAuthorizeContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  passkeyRotate: PasskeyRotateCardFacts
  compact: true
  hideCancel?: boolean
} {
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
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  passkeyRotate: PasskeyRotateCardFacts
  compact: true
  hideCancel?: boolean
} {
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

export function passkeyRotateVerifyCard(
  context: PasskeyRotateVerifyContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  passkeyRotate: PasskeyRotateCardFacts
  compact: true
  hideCancel?: boolean
} {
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

export function passkeyRotateWaitingSpec(): PasskeyRotateWaitingSpec {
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

export function renderPasskeyRotateTarget(target: HTMLElement, facts: PasskeyRotateCardFacts): void {
  setRawText(target, "")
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
}
