import { bindText, isI18nKey, t, type I18nKey, type I18nParams } from "./i18n"
import { RpcError } from "./rpc"

// Approved visual card renderer for Protected arbitrary/message signing (A, B, C),
// built directly from `design/signAny.ts` on the sandbox's own tokens & strict i18n keys.
// Every label/heading/effect across the postMessage boundary must be a known I18nKey
// (or { key, params }), so the channel carries exact verified values and Agent words
// (clearly boxed as untrusted), never untrusted markup or spoofed sandbox labels.

export type CardText = I18nKey | { key: I18nKey; params?: Record<string, string | number> }

export type ArbitraryCardRow = {
  label: CardText
  value: string
  elide?: boolean
  after?: CardText
}

export type ArbitraryCardDetailRow = {
  label: CardText
  /** Optional raw identifier (e.g. a layer key_id) used as the label when label is `any.detail.rawLabel`. */
  rawLabel?: string
  value: string
}

export type ArbitraryCardListedKey = {
  name: string
  publicKey: string
  change?: "new" | "gone"
}

export type ArbitrarySignCard = {
  /** Sign-in only: the site domain, first and large, never shortened. */
  site?: string
  /** What it is, read by the sandbox from the content itself. */
  kind: CardText
  /** What signing does: plain line for A, warning line for B, heavy box for C. */
  effect?:
    | { tone: "plain" | "warn"; text: CardText }
    | { tone: "heavy"; lead: CardText; text: CardText }
  /** Additional warning lines shown directly under `effect` (e.g. stacked sign-in or key-list warnings). */
  warnings?: CardText[]
  /** Avibe program-layer keys list. */
  keys?: { list: ArbitraryCardListedKey[]; against?: CardText }
  rows: ArbitraryCardRow[]
  /** Untrusted Agent metadata, explicitly boxed and labelled as not checked by Avibe. */
  agent: { why?: string; chat?: string; file?: string }
  content?: { label: CardText; text: string; prose?: boolean }
  /** B with readable text: formatted byte size shown beside the wrapped screen-line count above buttons. */
  textSize?: string
  details: ArbitraryCardDetailRow[]
  /** C-strength posture: Cancel is filled & focused; Confirm is bordered secondary ("Sign anyway"). */
  cautionConfirm?: boolean
  confirmLabel?: I18nKey
}

// Mark every control/invisible/bidi code point EXCEPT tab (\t), LF (\n), and CR immediately before LF (\r\n).
const HIDDEN_CHARS = /\r(?!\n)|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u3164\ufeff\uffa0\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/gu

const TRIANGLE_PATHS = [
  "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  "M12 9v4.5",
  "M12 17h.01",
]

function resolveCardText(spec: CardText): string {
  if (typeof spec === "string") return t(spec)
  return t(spec.key, spec.params as I18nParams | undefined)
}

function bindCardText(node: HTMLElement, spec: CardText): void {
  if (typeof spec === "string") bindText(node, spec)
  else bindText(node, spec.key, spec.params as I18nParams | undefined)
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function warningTriangle(): HTMLElement | SVGElement {
  if (typeof document.createElementNS !== "function") return el("span", "review-notice-icon", "!")
  const ns = "http://www.w3.org/2000/svg"
  const icon = document.createElementNS(ns, "svg")
  for (const [k, v] of Object.entries({
    class: "review-notice-icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })) {
    icon.setAttribute(k, v)
  }
  for (const d of TRIANGLE_PATHS) {
    const path = document.createElementNS(ns, "path")
    path.setAttribute("d", d)
    icon.append(path)
  }
  return icon
}

export function appendMarkedText(target: HTMLElement, text: string): number {
  let at = 0
  let hiddenCount = 0
  for (const match of text.matchAll(HIDDEN_CHARS)) {
    const idx = match.index ?? 0
    if (idx > at) target.append(el("span", "", text.slice(at, idx)))
    const cp = match[0].codePointAt(0)!
    target.append(el("span", "any-hidden", `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`))
    at = idx + match[0].length
    hiddenCount += 1
  }
  if (at < text.length || text.length === 0) {
    target.append(el("span", "", text.slice(at)))
  }
  return hiddenCount
}

/** Shared C-strength heavy warning box (used by both ArbitrarySignCard and disguised foreign-hash SigningReview). */
export function renderHeavyBox(leadSpec: CardText, textSpec: CardText): HTMLElement {
  const box = el("div", "any-heavy")
  const lead = el("p", "any-heavy-lead")
  const leadText = el("span")
  bindCardText(leadText, leadSpec)
  lead.append(warningTriangle() as unknown as Node, leadText)
  const body = el("p", "any-heavy-text")
  bindCardText(body, textSpec)
  box.append(lead, body)
  return box
}

/** Shared untrusted Agent box with inline hidden/bidi marking (used by both ArbitrarySignCard and disguised SigningReview). */
export function renderAgentBox(meta: { why?: string; chat?: string; file?: string }): HTMLElement {
  const agent = el("div", "any-agent")
  const agentLabel = el("p", "any-agent-label")
  bindText(agentLabel, "any.agent.heading")
  const agentWhy = el("p", "any-agent-why")
  if (meta.why) appendMarkedText(agentWhy, meta.why)
  else bindText(agentWhy, "any.agent.noReason")
  agent.append(agentLabel, agentWhy)
  if (meta.chat || meta.file) {
    const from = el("p", "any-agent-from")
    if (meta.chat) {
      from.append(el("span", "", t("any.agent.chat")))
      appendMarkedText(from, meta.chat)
    }
    if (meta.chat && meta.file) {
      from.append(el("span", "", " · "))
    }
    if (meta.file) {
      from.append(el("span", "", t("any.agent.file")))
      appendMarkedText(from, meta.file)
    }
    agent.append(from)
  }
  return agent
}

/**
 * Render exact text with every hidden/control/bidi code point visibly highlighted
 * as a `U+XXXX` badge (never silently stripped).
 */
export function buildExactTextNode(text: string): { node: HTMLElement; hiddenCount: number } {
  const node = el("div", "any-text")
  const hiddenCount = appendMarkedText(node, text)
  return { node, hiddenCount }
}

function renderRow(item: ArbitraryCardRow): HTMLElement {
  const line = el("div", "review-field review-field-inline")
  const label = el("span", "review-label")
  bindCardText(label, item.label)
  const value = el("div", "review-value")
  const shown = item.elide && item.value.length > 18 ? `${item.value.slice(0, 8)}…${item.value.slice(-6)}` : item.value
  if (item.elide && item.value.length > 18) {
    const button = el("button", "review-mono review-elided", shown)
    button.type = "button"
    button.setAttribute("aria-expanded", "false")
    button.addEventListener("click", () => {
      button.textContent = item.value
      button.setAttribute("aria-expanded", "true")
    })
    value.append(button)
  } else if (item.value) {
    value.append(el("span", "review-mono", shown))
  }
  if (item.after) {
    const afterEl = el("span", item.value ? "review-notes" : "any-plain")
    bindCardText(afterEl, item.after)
    value.append(afterEl)
  }
  line.append(label, value)
  return line
}

export function renderArbitrarySignCard(target: HTMLElement, card: ArbitrarySignCard): void {
  target.textContent = ""
  const root = el("div", "review any")
  const head = el("div", "review-heading")
  if (card.site) {
    const over = el("p", "any-over")
    bindCardText(over, card.kind)
    head.append(over, el("p", "any-site", card.site))
  } else {
    const kind = el("p", "review-kind")
    bindCardText(kind, card.kind)
    head.append(kind)
  }
  root.append(head)

  const effect = card.effect
  if (effect?.tone === "plain") {
    const p = el("p", "review-info")
    bindCardText(p, effect.text)
    root.append(p)
  } else if (effect?.tone === "warn") {
    const line = el("p", "review-notice any-warn")
    const span = el("span", "review-notice-text")
    bindCardText(span, effect.text)
    line.append(warningTriangle() as unknown as Node, span)
    root.append(line)
  } else if (effect?.tone === "heavy") {
    root.append(renderHeavyBox(effect.lead, effect.text))
  }

  for (const warn of card.warnings ?? []) {
    const line = el("p", "review-notice any-warn")
    const span = el("span", "review-notice-text")
    bindCardText(span, warn)
    line.append(warningTriangle() as unknown as Node, span)
    root.append(line)
  }

  if (card.keys) {
    const list = el("ul", "any-keys")
    for (const key of card.keys.list) {
      const item = el("li", key.change === "gone" ? "any-key any-key-gone" : "any-key")
      const name = el("p", "any-key-name")
      name.append(el("span", "", key.name))
      if (key.change) {
        const badge = el("span", "any-key-change")
        bindText(badge, key.change === "new" ? "any.key.new" : "any.key.removed")
        name.append(badge)
      }
      const shortPk = key.publicKey.length > 22 ? `${key.publicKey.slice(0, 10)}…${key.publicKey.slice(-8)}` : key.publicKey
      item.append(name, el("p", "any-key-public", shortPk))
      list.append(item)
    }
    const block = el("div")
    block.append(list)
    if (card.keys.against) {
      const against = el("p", "any-keys-against")
      bindCardText(against, card.keys.against)
      block.append(against)
    }
    root.append(block)
  }

  if (card.rows.length > 0) {
    const facts = el("div", "review-summary")
    facts.append(...card.rows.map(renderRow))
    root.append(facts)
  }

  // Separated Agent box — always labelled as not verified by Avibe.
  // Deputy 63830 #7: mark hidden/bidi chars in why, chat, and file identically to text!
  root.append(renderAgentBox(card.agent))

  if (card.content) {
    const block = el("div", "any-content")
    const { node, hiddenCount } = buildExactTextNode(card.content.text)
    const headRow = el("div", "review-raw-head")
    const label = el("span", "review-label")
    bindCardText(label, card.content.label)
    const copy = el("button", "review-copy")
    copy.type = "button"
    bindText(copy, "review.copy")
    const rawToCopy = card.content.text
    copy.addEventListener("click", () => {
      const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined
      if (clipboard && typeof clipboard.writeText === "function") {
        void clipboard.writeText(rawToCopy).then(
          () => bindText(copy, "review.copied"),
          () => bindText(copy, "review.copySelected"),
        )
      } else {
        bindText(copy, "review.copySelected")
      }
    })
    headRow.append(label, copy)
    block.append(headRow)
    if (hiddenCount > 0) {
      const hiddenNote = el("p", "any-hidden-note")
      bindText(hiddenNote, hiddenCount === 1 ? "any.hidden.one" : "any.hidden.many", { count: hiddenCount })
      block.append(hiddenNote)
    }
    if (card.content.prose) node.classList.add("any-prose")
    block.append(node)
    root.append(block)
  }

  const details = el("details", "review-details")
  const toggle = el("summary", "review-details-toggle")
  bindText(toggle, "review.details")
  const body = el("div", "review-details-body")
  for (const item of card.details) {
    const field = el("div", "review-field")
    const label = el("span", "review-label")
    if (item.rawLabel) label.textContent = item.rawLabel
    else bindCardText(label, item.label)
    const value = el("div", "review-value")
    value.append(el("span", "review-mono", item.value))
    field.append(label, value)
    body.append(field)
  }
  details.append(toggle, body)
  root.append(details)
  target.append(root)
}

/**
 * Live wrapped-line counter right above the footer buttons (Gate Deputy 63464):
 * counts visual wrapped lines as rendered on screen, not raw `\n` breaks,
 * and returns a cleanup callback.
 */
export function attachWrappedLineCounter(scroll: HTMLElement, footer: HTMLElement, card: ArbitrarySignCard): () => void {
  const text = scroll.querySelector(".any-text") as HTMLElement | null
  if (!text) return () => {}
  const note = el("p", "any-more dynamic")
  footer.prepend(note)
  const update = (): void => {
    const hasMetrics =
      typeof getComputedStyle === "function"
      && typeof text.getBoundingClientRect === "function"
      && typeof scroll.getBoundingClientRect === "function"
    if (!hasMetrics) {
      if (card.textSize) {
        const lines = Math.max(1, (card.content?.text ?? "").split("\n").length)
        note.textContent = t(lines === 1 ? "any.lines.wholeOne" : "any.lines.wholeMany", { count: lines, size: card.textSize })
      }
      return
    }
    const style = getComputedStyle(text)
    const line = Number.parseFloat(style.lineHeight)
    if (!Number.isFinite(line) || line <= 0) return
    const rect = text.getBoundingClientRect()
    const scrollRect = scroll.getBoundingClientRect()
    const end = rect.bottom - (Number.parseFloat(style.paddingBottom) || 0) - (Number.parseFloat(style.borderBottomWidth) || 0)
    const start = rect.top + (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.borderTopWidth) || 0)
    const all = Math.max(1, Math.round((end - start) / line))
    const left = Math.min(all, Math.max(0, Math.ceil((end - scrollRect.bottom - 0.5) / line)))
    const whole = card.textSize
      ? t(all === 1 ? "any.lines.wholeOne" : "any.lines.wholeMany", { count: all, size: card.textSize })
      : ""
    const below = left > 0
      ? t(left === 1 ? "any.lines.belowOne" : "any.lines.belowMany", { count: left })
      : ""
    const joined = [whole, below].filter(Boolean).join(" · ")
    note.textContent = joined
    if (joined) note.removeAttribute("hidden")
    else note.setAttribute("hidden", "")
  }
  const onScroll = () => update()
  if (typeof scroll.addEventListener === "function") scroll.addEventListener("scroll", onScroll, { passive: true })
  let observer: ResizeObserver | null = null
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(update)
    observer.observe(scroll)
    observer.observe(text)
  }
  update()
  return () => {
    if (typeof scroll.removeEventListener === "function") scroll.removeEventListener("scroll", onScroll)
    observer?.disconnect()
  }
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

// Strict cross-window validator (never accepts untrusted labels or markup).
function invalid(detail: string): never {
  throw new RpcError("invalid_payload", `arbitrary sign card is malformed: ${detail}`)
}

function asObj(value: unknown, path: string, allowed: readonly string[]): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid(`${path} must be an object`)
  const rec = value as Record<string, unknown>
  for (const key of Object.keys(rec)) {
    if (!allowed.includes(key)) invalid(`${path}.${key} is not an allowed field`)
  }
  return rec
}

function parseCardText(value: unknown, path: string): CardText {
  if (typeof value === "string") {
    if (!isI18nKey(value)) invalid(`${path} must be a known i18n key`)
    return value
  }
  const rec = asObj(value, path, ["key", "params"])
  if (typeof rec.key !== "string" || !isI18nKey(rec.key)) invalid(`${path}.key must be a known i18n key`)
  let params: Record<string, string | number> | undefined
  if (rec.params !== undefined) {
    if (!rec.params || typeof rec.params !== "object" || Array.isArray(rec.params)) invalid(`${path}.params must be an object`)
    params = {}
    for (const [k, v] of Object.entries(rec.params as Record<string, unknown>)) {
      if (typeof v !== "string" && (typeof v !== "number" || !Number.isFinite(v))) invalid(`${path}.params.${k} must be string or finite number`)
      params[k] = v
    }
  }
  return params ? { key: rec.key, params } : rec.key
}

function parseRow(value: unknown, path: string): ArbitraryCardRow {
  const rec = asObj(value, path, ["label", "value", "elide", "after"])
  if (typeof rec.value !== "string") invalid(`${path}.value must be a string`)
  if (rec.elide !== undefined && typeof rec.elide !== "boolean") invalid(`${path}.elide must be a boolean`)
  return {
    label: parseCardText(rec.label, `${path}.label`),
    value: rec.value,
    ...(rec.elide !== undefined ? { elide: rec.elide } : {}),
    ...(rec.after !== undefined ? { after: parseCardText(rec.after, `${path}.after`) } : {}),
  }
}

function parseDetailRow(value: unknown, path: string): ArbitraryCardDetailRow {
  const rec = asObj(value, path, ["label", "rawLabel", "value"])
  if (typeof rec.value !== "string") invalid(`${path}.value must be a string`)
  if (rec.rawLabel !== undefined && typeof rec.rawLabel !== "string") invalid(`${path}.rawLabel must be a string`)
  return {
    label: parseCardText(rec.label, `${path}.label`),
    ...(rec.rawLabel !== undefined ? { rawLabel: rec.rawLabel } : {}),
    value: rec.value,
  }
}

export function parseArbitrarySignCard(value: unknown): ArbitrarySignCard {
  const rec = asObj(
    value,
    "arbitraryCard",
    ["site", "kind", "effect", "warnings", "keys", "rows", "agent", "content", "textSize", "details", "cautionConfirm", "confirmLabel"],
  )
  if (rec.site !== undefined && typeof rec.site !== "string") invalid("arbitraryCard.site must be a string")
  const kind = parseCardText(rec.kind, "arbitraryCard.kind")
  let effect: ArbitrarySignCard["effect"]
  if (rec.effect !== undefined) {
    const eff = asObj(rec.effect, "arbitraryCard.effect", ["tone", "lead", "text"])
    if (eff.tone === "plain" || eff.tone === "warn") {
      if (eff.lead !== undefined) invalid("arbitraryCard.effect.lead is only allowed for heavy tone")
      effect = { tone: eff.tone, text: parseCardText(eff.text, "arbitraryCard.effect.text") }
    } else if (eff.tone === "heavy") {
      effect = {
        tone: "heavy",
        lead: parseCardText(eff.lead, "arbitraryCard.effect.lead"),
        text: parseCardText(eff.text, "arbitraryCard.effect.text"),
      }
    } else {
      invalid("arbitraryCard.effect.tone is invalid")
    }
  }
  let warnings: CardText[] | undefined
  if (rec.warnings !== undefined) {
    if (!Array.isArray(rec.warnings)) invalid("arbitraryCard.warnings must be an array")
    warnings = rec.warnings.map((w, idx) => parseCardText(w, `arbitraryCard.warnings[${idx}]`))
  }
  let keys: ArbitrarySignCard["keys"]
  if (rec.keys !== undefined) {
    const kObj = asObj(rec.keys, "arbitraryCard.keys", ["list", "against"])
    if (!Array.isArray(kObj.list)) invalid("arbitraryCard.keys.list must be an array")
    const list = kObj.list.map((entry, idx): ArbitraryCardListedKey => {
      const item = asObj(entry, `arbitraryCard.keys.list[${idx}]`, ["name", "publicKey", "change"])
      if (typeof item.name !== "string" || typeof item.publicKey !== "string") invalid(`arbitraryCard.keys.list[${idx}] invalid`)
      if (item.change !== undefined && item.change !== "new" && item.change !== "gone") invalid(`arbitraryCard.keys.list[${idx}].change invalid`)
      return { name: item.name, publicKey: item.publicKey, ...(item.change ? { change: item.change } : {}) }
    })
    keys = {
      list,
      ...(kObj.against !== undefined ? { against: parseCardText(kObj.against, "arbitraryCard.keys.against") } : {}),
    }
  }
  if (!Array.isArray(rec.rows)) invalid("arbitraryCard.rows must be an array")
  const rows = rec.rows.map((r, i) => parseRow(r, `arbitraryCard.rows[${i}]`))
  const agentObj = asObj(rec.agent, "arbitraryCard.agent", ["why", "chat", "file"])
  if (agentObj.why !== undefined && typeof agentObj.why !== "string") invalid("arbitraryCard.agent.why must be a string")
  if (agentObj.chat !== undefined && typeof agentObj.chat !== "string") invalid("arbitraryCard.agent.chat must be a string")
  if (agentObj.file !== undefined && typeof agentObj.file !== "string") invalid("arbitraryCard.agent.file must be a string")
  const agent: ArbitrarySignCard["agent"] = {
    ...(agentObj.why !== undefined ? { why: agentObj.why } : {}),
    ...(agentObj.chat !== undefined ? { chat: agentObj.chat } : {}),
    ...(agentObj.file !== undefined ? { file: agentObj.file } : {}),
  }
  let content: ArbitrarySignCard["content"]
  if (rec.content !== undefined) {
    const cObj = asObj(rec.content, "arbitraryCard.content", ["label", "text", "prose"])
    if (typeof cObj.text !== "string") invalid("arbitraryCard.content.text must be a string")
    if (cObj.prose !== undefined && typeof cObj.prose !== "boolean") invalid("arbitraryCard.content.prose must be a boolean")
    content = {
      label: parseCardText(cObj.label, "arbitraryCard.content.label"),
      text: cObj.text,
      ...(cObj.prose !== undefined ? { prose: cObj.prose } : {}),
    }
  }
  if (rec.textSize !== undefined && typeof rec.textSize !== "string") invalid("arbitraryCard.textSize must be a string")
  if (!Array.isArray(rec.details)) invalid("arbitraryCard.details must be an array")
  const details = rec.details.map((d, i) => parseDetailRow(d, `arbitraryCard.details[${i}]`))
  if (rec.cautionConfirm !== undefined && typeof rec.cautionConfirm !== "boolean") invalid("arbitraryCard.cautionConfirm must be a boolean")
  let confirmLabel: I18nKey | undefined
  if (rec.confirmLabel !== undefined) {
    if (typeof rec.confirmLabel !== "string" || !isI18nKey(rec.confirmLabel)) invalid("arbitraryCard.confirmLabel must be a known i18n key")
    confirmLabel = rec.confirmLabel
  }
  return {
    ...(rec.site !== undefined ? { site: rec.site } : {}),
    kind,
    ...(effect !== undefined ? { effect } : {}),
    ...(warnings !== undefined ? { warnings } : {}),
    ...(keys !== undefined ? { keys } : {}),
    rows,
    agent,
    ...(content !== undefined ? { content } : {}),
    ...(rec.textSize !== undefined ? { textSize: rec.textSize } : {}),
    details,
    ...(rec.cautionConfirm !== undefined ? { cautionConfirm: rec.cautionConfirm } : {}),
    ...(confirmLabel !== undefined ? { confirmLabel } : {}),
  }
}

export { resolveCardText }
