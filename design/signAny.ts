// PROPOSED, not shipped: the confirmation card when a Protected key signs something that is no
// transaction or typed order Avibe can translate. Drawn with the real shell, the real confirmation
// component and the review's own styles; what is new lives here and in signAny.css.
//
//   A  message   the chain's own form for messages (EIP-191, sign-in with Ethereum, BIP-322/137, Solana off-chain)
//   B  content   Avibe does not know what it is for: text is shown whole, anything else says that it cannot be read
//   C  digest    no content at all (or 32 bytes, or 64 hex digits, whatever they were called), a typed-data hash without
//                its fields, or something that begins like a transaction and cannot be read to its end: the heaviest,
//                and "cancel" is the filled button
//   D  disguised content that parses as a transaction is shown as that, and says what the Agent had called it
//
// Two origins never mix: what the sandbox read itself, and the Agent's own words, which stand in one box that says so.
import { getLocale } from "../src/i18n.ts"

type Two = { zh: string; en: string }
export const say = (text: Two | string): string => (typeof text === "string" ? text : text[getLocale() === "zh" ? "zh" : "en"])

/** `value` is exact and the sandbox's own; `after` is a word of the sandbox beside it, or alone. */
export type Row = { label: Two; value: string; elide?: boolean; after?: Two }
/** A key in a list of program signing keys. Old and new are told apart by the public key, never by the name. */
export type ListedKey = { name: string; publicKey: string; change?: "new" | "gone" }
export type Card = {
  key: string
  /** Sign-in only: the site, first and large, exactly as the text names it. */
  site?: string
  /** The list Avibe's own program signing keys stand in. `against` says what it was compared with. */
  keys?: { list: ListedKey[]; against: Two }
  /** What it is, read by the sandbox from the content itself. */
  kind: Two
  /** What signing does: a plain line for A, a warning line for B, a box for C. */
  effect?: { tone: "plain" | "warn"; text: Two } | { tone: "heavy"; lead: Two; text: Two }
  rows: Row[]
  /** Untrusted, and labelled so: why, which chat, and the name it gave a file. */
  agent: { why?: Two; chat: Two; file?: string }
  content?: { label: Two; text: string; prose?: boolean }
  /** B with a text: its size stands beside the button, and the button to sign stands after the text. */
  afterText?: Two
  details: Row[]
  confirm?: Two
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

const TRIANGLE = ["M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z", "M12 9v4.5", "M12 17h.01"]
function triangle(): SVGElement {
  const ns = "http://www.w3.org/2000/svg"
  const icon = document.createElementNS(ns, "svg")
  for (const [k, v] of Object.entries({ class: "review-notice-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) icon.setAttribute(k, v)
  for (const d of TRIANGLE) {
    const path = document.createElementNS(ns, "path")
    path.setAttribute("d", d)
    icon.append(path)
  }
  return icon
}

/** Characters that take no place or turn the reading direction round. They are written out, never dropped. */
const HIDDEN = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/gu

function exactText(text: string): { node: HTMLElement; hidden: number } {
  const node = el("div", "any-text")
  let at = 0
  let hidden = 0
  for (const match of text.matchAll(HIDDEN)) {
    node.append(text.slice(at, match.index))
    node.append(el("span", "any-hidden", `U+${match[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`))
    at = match.index! + match[0].length
    hidden++
  }
  node.append(text.slice(at))
  return { node, hidden }
}

function row(item: Row): HTMLElement {
  const line = el("div", "review-field review-field-inline")
  const value = el("div", "review-value")
  const shown = item.elide ? `${item.value.slice(0, 8)}…${item.value.slice(-6)}` : item.value
  if (item.elide) {
    const button = el("button", "review-mono review-elided", shown)
    button.type = "button"
    button.addEventListener("click", () => { button.textContent = item.value; button.setAttribute("aria-expanded", "true") })
    value.append(button)
  } else if (item.value) value.append(el("span", "review-mono", shown))
  if (item.after) value.append(el("span", item.value ? "review-notes" : "any-plain", say(item.after)))
  line.append(el("span", "review-label", say(item.label)), value)
  return line
}

export function renderCard(target: HTMLElement, card: Card): void {
  target.textContent = ""
  const root = el("div", "review any")
  const head = el("div", "review-heading")
  if (card.site) head.append(el("p", "any-over", say(card.kind)), el("p", "any-site", card.site))
  else head.append(el("p", "review-kind", say(card.kind)))
  root.append(head)

  const effect = card.effect
  if (effect?.tone === "plain") root.append(el("p", "review-info", say(effect.text)))
  if (effect?.tone === "warn") {
    const line = el("p", "review-notice any-warn")
    line.append(triangle(), el("span", "review-notice-text", say(effect.text)))
    root.append(line)
  }
  if (effect?.tone === "heavy") {
    const box = el("div", "any-heavy")
    const lead = el("p", "any-heavy-lead")
    lead.append(triangle(), el("span", "", say(effect.lead)))
    box.append(lead, el("p", "any-heavy-text", say(effect.text)))
    root.append(box)
  }

  if (card.keys) {
    const list = el("ul", "any-keys")
    for (const key of card.keys.list) {
      const item = el("li", key.change === "gone" ? "any-key any-key-gone" : "any-key")
      const name = el("p", "any-key-name")
      name.append(el("span", "", key.name))
      if (key.change) name.append(el("span", "any-key-change", say(key.change === "new" ? { zh: "新加", en: "New" } : { zh: "去掉", en: "Removed" })))
      item.append(name, el("p", "any-key-public", `${key.publicKey.slice(0, 10)}…${key.publicKey.slice(-8)}`))
      list.append(item)
    }
    const block = el("div")
    block.append(list, el("p", "any-keys-against", say(card.keys.against)))
    root.append(block)
  }

  const facts = el("div", "review-summary")
  facts.append(...card.rows.map(row))
  root.append(facts)

  const agent = el("div", "any-agent")
  agent.append(el("p", "any-agent-label", say({ zh: "Agent 的说法，Avibe 没有核对", en: "In the Agent's words, not checked by Avibe" })))
  agent.append(el("p", "any-agent-why", card.agent.why ? say(card.agent.why) : say({ zh: "没有说明用途。", en: "No reason given." })))
  const from = el("p", "any-agent-from")
  from.append(say({ zh: "对话：", en: "Chat: " }), say(card.agent.chat))
  if (card.agent.file) from.append(say({ zh: " · 文件名：", en: " · File name: " }), card.agent.file)
  agent.append(from)
  root.append(agent)

  if (card.content) {
    const block = el("div", "any-content")
    const { node, hidden } = exactText(card.content.text)
    const title = el("div", "review-raw-head")
    title.append(el("span", "review-label", say(card.content.label)))
    const copy = el("button", "review-copy", say({ zh: "复制", en: "Copy" }))
    copy.type = "button"
    title.append(copy)
    block.append(title)
    if (hidden) block.append(el("p", "any-hidden-note", say({ zh: `有 ${hidden} 个看不见的字符，已在原文里标出来。`, en: `${hidden} invisible character${hidden > 1 ? "s" : ""}, marked in the text.` })))
    if (card.content.prose) node.classList.add("any-prose")
    block.append(node)
    root.append(block)
  }

  const details = el("details", "review-details")
  details.append(el("summary", "review-details-toggle", say({ zh: "详情", en: "Details" })))
  const body = el("div", "review-details-body")
  for (const item of card.details) {
    const field = el("div", "review-field")
    const value = el("div", "review-value")
    value.append(el("span", "review-mono", item.value))
    field.append(el("span", "review-label", say(item.label)), value)
    body.append(field)
  }
  details.append(body)
  root.append(details)
  target.append(root)
}

/**
 * What lies below the edge is said in the footer. With `afterText` (B) the button to sign stands after the text: until
 * its end has been on the screen once, that place holds "go to the end", which is no green button and signs nothing.
 */
export function tellWhatIsBelow(scroll: HTMLElement, footer: HTMLElement, card: Card): void {
  const text = scroll.querySelector<HTMLElement>(".any-text")
  if (!text) return
  const note = el("p", "any-more")
  footer.prepend(note)
  // The lines of the text itself, not the lines they wrap into here.
  const lines = text.textContent!.trimEnd().split("\n").length
  const sign = footer.querySelector<HTMLButtonElement>(".action:not(.secondary)")!
  const label = sign.textContent
  let waiting = card.afterText !== undefined
  let since = 0
  const update = (): void => {
    const box = text.getBoundingClientRect()
    const unseen = (box.bottom - 12 - scroll.getBoundingClientRect().bottom) / box.height
    const left = Math.max(1, Math.ceil(unseen * lines))
    const below = unseen <= 0 ? "" : say({ zh: `下面还有 ${left} 行`, en: left === 1 ? "1 more line below" : `${left} more lines below` })
    note.textContent = [card.afterText && say(card.afterText), below].filter(Boolean).join(" · ")
    note.hidden = !note.textContent
    if (waiting && unseen <= 0) {
      waiting = false
      since = performance.now()
    }
    document.body.classList.toggle("any-not-yet", waiting)
    sign.textContent = waiting ? say({ zh: "看到最后", en: "Go to the end" }) : label
  }
  sign.addEventListener("click", (event) => {
    // The second half of a double press must not fall on the button that has just become "sign".
    if (!waiting && (since === 0 || performance.now() - since > 600)) return
    event.stopImmediatePropagation()
    event.preventDefault()
    if (waiting) scroll.scrollTop += text.getBoundingClientRect().bottom - scroll.getBoundingClientRect().bottom + 16
  }, { capture: true })
  scroll.addEventListener("scroll", update, { passive: true })
  new ResizeObserver(update).observe(scroll)
  update()
  since = 0
}
