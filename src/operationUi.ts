import {
  bindText,
  setRawText,
  type I18nKey,
  type I18nParams,
} from "./i18n"
import { attachWrappedLineCounter, renderArbitrarySignCard, type ArbitrarySignCard } from "./arbitrarySignUi"
import { renderPolicyDowngradeReview } from "./signingPolicyUi"
import { renderSigningReview, type SigningReview } from "./signingReview"
import { renderStandardRevealTarget } from "./standardRevealUi"
import { renderStandardUpgradeTarget } from "./standardUpgradeUi"
import { renderStandardUpgradeKeyTarget, type StandardUpgradeKeyCardFacts } from "./standardUpgradeKeyUi"
import { renderPasskeyRotateTarget, type PasskeyRotateCardFacts } from "./passkeyRotateUi"
import type { PolicyDowngradeContext } from "./signingPolicyDowngrade"
import type { StandardRevealContext } from "./standardReveal"
import type { StandardUpgradeContext } from "./standardUpgrade"

export type TextSpec = I18nKey | { key: I18nKey; params?: I18nParams } | { text: string }

export type ConfirmationDetailRow =
  | { label: TextSpec; value: TextSpec; variant?: "text" | "command" | "mono" }
  | { label: TextSpec; values: TextSpec[]; variant: "chips"; tone?: "default" | "warning" }

export type ConfirmationDetails = {
  rows: ConfirmationDetailRow[]
}

export type ConfirmationGuardLease = {
  ready: Promise<void>
  assertCurrent: () => void
  dispose: () => void
}

type CardRefs = {
  title: HTMLElement
  subtitle: HTMLElement
  body: HTMLElement
  card: HTMLElement
  scroll: HTMLElement
  footer: HTMLElement
}

let uiEventSink: ((event: "ui.show" | "ui.hide") => void) | null = null
let uiShowPendingUntil = 0

export function setUiEventSink(sink: ((event: "ui.show" | "ui.hide") => void) | null): void {
  uiEventSink = sink
}

export function hasPendingUiShow(): boolean {
  return Date.now() < uiShowPendingUntil
}

function emitUiShow(): void {
  uiShowPendingUntil = Date.now() + 150
  uiEventSink?.("ui.show")
}

function emitUiHide(): void {
  uiShowPendingUntil = 0
  uiEventSink?.("ui.hide")
}

function refs(): CardRefs {
  const page = document.getElementById("page")
  const card = page?.querySelector(".card")
  const title = page?.querySelector("h1")
  const subtitle = page?.querySelector(".sub")
  const body = page?.querySelector(".body")
  const scroll = page?.querySelector(".card-scroll")
  const footer = page?.querySelector(".card-footer")
  if (!card || !title || !subtitle || !body || !scroll || !footer) {
    throw new Error("sandbox UI is unavailable")
  }
  return {
    card: card as HTMLElement,
    title: title as HTMLElement,
    subtitle: subtitle as HTMLElement,
    body: body as HTMLElement,
    scroll: scroll as HTMLElement,
    footer: footer as HTMLElement,
  }
}

function clearDynamic(card: Element): void {
  card.querySelectorAll(".dynamic").forEach((node) => node.remove())
}

export function rawText(text: string): TextSpec {
  return { text }
}

export function i18nText(key: I18nKey, params?: I18nParams): TextSpec {
  return { key, params }
}

export function setElementText(element: HTMLElement, value: TextSpec): void {
  if (typeof value === "string") {
    bindText(element, value)
    return
  }
  if ("text" in value) {
    setRawText(element, value.text)
    return
  }
  bindText(element, value.key, value.params)
}

export function showCard(titleText: TextSpec, subtitleText: TextSpec, bodyText?: TextSpec): CardRefs {
  const r = refs()
  document.body.classList.add("interactive")
  document.body.classList.remove("confirming")
  document.body.classList.remove("compact-confirm")
  document.body.classList.remove("any-cancel-first")
  emitUiShow()
  r.card.classList.remove("confirm-card")
  r.card.classList.remove("compact-card")
  setElementText(r.title, titleText)
  setElementText(r.subtitle, subtitleText)
  bodyText ? setElementText(r.body, bodyText) : setRawText(r.body, "")
  clearDynamic(r.card)
  return r
}

export function hideCard(): void {
  document.body.classList.remove("interactive")
  document.body.classList.remove("confirming")
  document.body.classList.remove("compact-confirm")
  document.body.classList.remove("any-cancel-first")
  const card = document.getElementById("page")?.querySelector(".card")
  if (card) {
    card.classList.remove("confirm-card")
    card.classList.remove("compact-card")
    clearDynamic(card)
  }
  emitUiHide()
}

export function appendDynamic(card: Element, node: Node): void {
  node instanceof HTMLElement && node.classList.add("dynamic")
  const target = card.querySelector(".card-scroll") ?? card
  target.append(node)
}

function appendFooterDynamic(card: Element, node: Node): void {
  node instanceof HTMLElement && node.classList.add("dynamic")
  const footer = card.querySelector(".card-footer")
  if (!footer) throw new Error("sandbox confirmation footer is unavailable")
  footer.append(node)
}

function detailValue(row: ConfirmationDetailRow): HTMLElement {
  const value = document.createElement("div")
  value.className = "detail-value"
  if (row.variant === "chips") {
    value.classList.add("detail-chips")
    for (const item of row.values) {
      const chip = document.createElement("span")
      chip.className = `detail-chip${row.tone === "warning" ? " detail-chip-warning" : ""}`
      setElementText(chip, item)
      value.append(chip)
    }
    return value
  }

  const content = document.createElement(row.variant === "command" ? "code" : "span")
  content.className = row.variant === "command" ? "detail-command" : row.variant === "mono" ? "detail-mono" : "detail-text"
  setElementText(content, row.value)
  if (row.variant === "mono") content.title = content.textContent ?? ""
  value.append(content)
  return value
}

function confirmationDetailRows(details: ConfirmationDetails): HTMLElement {
  const list = document.createElement("div")
  list.className = "confirmation-details"
  for (const detail of details.rows) {
    const row = document.createElement("div")
    row.className = "detail-row"
    const label = document.createElement("span")
    label.className = "detail-label"
    setElementText(label, detail.label)
    row.append(label, detailValue(detail))
    list.append(row)
  }
  return list
}

function renderConfirmationDetails(body: HTMLElement, details: ConfirmationDetails, note?: TextSpec): void {
  setRawText(body, "")
  body.append(confirmationDetailRows(details))
  if (note) {
    const noteElement = document.createElement("p")
    noteElement.className = "confirmation-note"
    setElementText(noteElement, note)
    body.append(noteElement)
  }
}

export function button(label: TextSpec): HTMLButtonElement {
  const btn = document.createElement("button")
  btn.type = "button"
  btn.className = "action dynamic"
  setElementText(btn, label)
  return btn
}

export function status(text: TextSpec = rawText("")): HTMLParagraphElement {
  const el = document.createElement("p")
  el.className = "setup-status dynamic"
  setElementText(el, text)
  return el
}

export type ExclusiveOperationOptions = {
  preservePasskeyRotateCustody?: boolean
}

let activeOperation: AbortController | null = null
const exclusiveOperationStartListeners = new Set<(options: ExclusiveOperationOptions) => void>()

export function onExclusiveOperationStart(listener: (options: ExclusiveOperationOptions) => void): () => void {
  exclusiveOperationStartListeners.add(listener)
  return () => exclusiveOperationStartListeners.delete(listener)
}

function operationSupersededError(): Error {
  return new Error("operation-superseded")
}

function abortReason(signal: AbortSignal): Error {
  const reason = (signal as AbortSignal & { reason?: unknown }).reason
  return reason instanceof Error ? reason : operationSupersededError()
}


export function runExclusiveOperation<T>(
  executor: (signal: AbortSignal) => Promise<T> | T,
  options: ExclusiveOperationOptions = {},
): Promise<T> {
  for (const listener of exclusiveOperationStartListeners) listener(options)
  activeOperation?.abort(operationSupersededError())
  const controller = new AbortController()
  activeOperation = controller
  return Promise.resolve()
    .then(() => executor(controller.signal))
    .finally(() => {
      if (activeOperation === controller) activeOperation = null
    })
}

export function confirmOperationInActiveSlot(
  input: {
    title: TextSpec
    subtitle: TextSpec
    body?: TextSpec
    details?: ConfirmationDetails
    /** Structured policy authorization. It replaces all other body/review content. */
    policyDowngrade?: PolicyDowngradeContext
    /** Minimal Standard-tier owner reveal target. Replaces all other body/review content. */
    standardReveal?: StandardRevealContext
    /** Minimal Standard-to-Protected conversion target. Replaces all other body/review content. */
    standardUpgrade?: StandardUpgradeContext
    /** Minimal Standard-to-Protected signing key / wallet target (Step 1 or Step 2). */
    standardUpgradeKey?: StandardUpgradeKeyCardFacts
    /** Compact Passkey Change card (Tap 1, Tap 2, or Tap 3). */
    passkeyRotate?: PasskeyRotateCardFacts
    /** Compact card sizing for minimal single-purpose prompts. */
    compact?: boolean
    /** Omit the secondary Cancel button when the window chrome provides dismissal. */
    hideCancel?: boolean
    /** Structured signing review. It replaces `body`, so a notice is never shown twice. */
    review?: SigningReview
    /** Approved A/B/C arbitrary/message signing card. Replaces `body`. */
    arbitraryCard?: ArbitrarySignCard
    /** With `review`: the requesting session's label from the signed request context. */
    reviewSession?: string
    confirmLabel: TextSpec
  },
  signal: AbortSignal,
  guard?: (target: HTMLElement) => ConfirmationGuardLease,
  activate?: () => Promise<void>,
): Promise<void> {
  const r = showCard(input.title, input.subtitle, input.review || input.arbitraryCard ? undefined : input.body)
  document.body.classList.add("confirming")
  r.card.classList.add("confirm-card")
  if (input.compact) {
    document.body.classList.add("compact-confirm")
    r.card.classList.add("compact-card")
  }
  let detachLineCounter: (() => void) | undefined
  if (input.standardReveal) {
    renderStandardRevealTarget(r.body, input.standardReveal)
  } else if (input.standardUpgrade) {
    renderStandardUpgradeTarget(r.body, input.standardUpgrade)
  } else if (input.standardUpgradeKey) {
    renderStandardUpgradeKeyTarget(r.body, input.standardUpgradeKey)
  } else if (input.passkeyRotate) {
    renderPasskeyRotateTarget(r.body, input.passkeyRotate)
  } else if (input.policyDowngrade) {
    renderPolicyDowngradeReview(r.body, input.policyDowngrade)
  } else if (input.arbitraryCard) {
    renderArbitrarySignCard(r.body, input.arbitraryCard)
    detachLineCounter = attachWrappedLineCounter(r.scroll, r.footer, input.arbitraryCard)
  } else if (input.review) {
    renderSigningReview(r.body, input.review, {
      session: input.reviewSession,
      rows: input.details && confirmationDetailRows(input.details),
    })
  } else if (input.details) renderConfirmationDetails(r.body, input.details, input.body)
  const cautionConfirm = input.arbitraryCard?.cautionConfirm === true || input.review?.cautionConfirm === true
  const confirm = button(input.confirmLabel)
  const cancel = input.hideCancel ? null : button("common.cancel")
  if (cautionConfirm) {
    document.body.classList.add("any-cancel-first")
  }
  if (cancel) {
    cancel.classList.add("secondary")
    appendFooterDynamic(r.card, cancel)
  }
  appendFooterDynamic(r.card, confirm)
  if (cautionConfirm) {
    cancel?.focus()
  }
  confirm.disabled = true
  return new Promise((resolve, reject) => {
    let settled = false
    let guardLease: ConfirmationGuardLease | undefined
    const enableTimer = setTimeout(() => {
      try {
        guardLease = guard?.(r.card)
      } catch (error) {
        settle(() => reject(error))
        return
      }
      const ready = guardLease?.ready ?? Promise.resolve()
      void ready.then(
        () => {
          if (!settled && !signal.aborted) confirm.disabled = false
        },
        (error: unknown) => settle(() => reject(error)),
      )
    }, 500)
    const cancelPending = (): void => {
      settle(() => reject(abortReason(signal)))
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") settle(() => reject(new Error("operation-cancelled")))
    }
    const settle = (callback: () => void): void => {
      if (settled) return
      settled = true
      clearTimeout(enableTimer)
      detachLineCounter?.()
      guardLease?.dispose()
      signal.removeEventListener("abort", cancelPending)
      if (input.hideCancel && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
        window.removeEventListener("keydown", onKeyDown)
      }
      hideCard()
      callback()
    }
    if (signal.aborted) {
      cancelPending()
      return
    }
    signal.addEventListener("abort", cancelPending, { once: true })
    if (input.hideCancel && typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("keydown", onKeyDown)
    }
    confirm.addEventListener("click", () => {
      if (confirm.disabled) return
      confirm.disabled = true
      if (cancel) cancel.disabled = true
      let activation: Promise<void>
      try {
        guardLease?.assertCurrent()
        // Evaluate activate() directly in the click handler so mobile browsers
        // retain the transient user activation required by WebAuthn.
        activation = activate ? activate() : Promise.resolve()
      } catch (error) {
        settle(() => reject(error))
        return
      }
      void activation.then(
        () => settle(resolve),
        (error: unknown) => settle(() => reject(error)),
      )
    })
    cancel?.addEventListener(
      "click",
      () => {
        settle(() => reject(new Error("operation-cancelled")))
      },
      { once: true },
    )
  })
}

export function confirmOperation(input: {
  title: TextSpec
  subtitle: TextSpec
  body?: TextSpec
  details?: ConfirmationDetails
  confirmLabel: TextSpec
}): Promise<void> {
  return runExclusiveOperation((signal) => confirmOperationInActiveSlot(input, signal))
}
