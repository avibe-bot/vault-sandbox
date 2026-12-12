import { readFileSync } from "node:fs"
import { afterEach, describe, expect, it, vi } from "vitest"

import { setLocale } from "./i18n"
import { parseStandardRevealContext, type StandardRevealContext } from "./standardReveal"
import { renderStandardRevealTarget, standardRevealAuthorizationCard } from "./standardRevealUi"

class FakeElement {
  className = ""
  textContent = ""
  readonly dataset: Record<string, string> = {}
  readonly children: FakeElement[] = []
  constructor(readonly tagName: string) {}
  append(...nodes: FakeElement[]): void { this.children.push(...nodes) }
  all(className: string): FakeElement[] {
    const out: FakeElement[] = []
    const walk = (node: FakeElement): void => {
      if (node.className.split(/\s+/).includes(className)) out.push(node)
      node.children.forEach(walk)
    }
    this.children.forEach(walk)
    return out
  }
  byTag(tagName: string): FakeElement[] {
    const out: FakeElement[] = []
    const walk = (node: FakeElement): void => {
      if (node.tagName === tagName) out.push(node)
      node.children.forEach(walk)
    }
    this.children.forEach(walk)
    return out
  }
}

const vectors = JSON.parse(
  readFileSync(new URL("./fixtures/standard-reveal-wire-vectors.json", import.meta.url), "utf8"),
) as { vectors: Array<{ context: unknown }> }
const location = { origin: "https://sandbox.avibe.bot", hostname: "sandbox.avibe.bot" }
const now = Date.parse("2026-12-12T13:30:30.000Z")
const contextAt = (index: number): StandardRevealContext => parseStandardRevealContext(vectors.vectors[index].context, location, now)

function render(context: StandardRevealContext): FakeElement {
  vi.stubGlobal("document", { createElement: (tag: string) => new FakeElement(tag) })
  const root = new FakeElement("div")
  renderStandardRevealTarget(root as unknown as HTMLElement, context)
  return root
}

describe("standard reveal minimal authorization card", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    setLocale("en")
  })

  it("renders only the entry name with no paragraph or default field chip for a single-value secret", () => {
    const context = contextAt(0)
    const card = standardRevealAuthorizationCard(context, { hideCancel: true })
    expect(card.title).toBe("standardReveal.title")
    expect(card.confirmLabel).toBe("standardReveal.confirm")
    expect(card.compact).toBe(true)
    expect(card.hideCancel).toBe(true)
    expect(card.body).toBeUndefined()

    const root = render(context)
    expect(root.byTag("p")).toHaveLength(0)
    expect(root.all("compact-secret-name").map((n) => n.textContent)).toEqual(["PHONE_PROXY_PASSWORD"])
    expect(root.all("compact-field-chip")).toHaveLength(0)
  })

  it("shows compact field chips alongside the entry name for a multi-field secret, still with no paragraph", () => {
    const context = contextAt(1)
    const root = render(context)
    expect(root.byTag("p")).toHaveLength(0)
    expect(root.all("compact-secret-name").map((n) => n.textContent)).toEqual(["PHONE_PROXY_LOGIN"])
    expect(root.all("compact-field-chip").map((n) => n.textContent)).toEqual(["password", "username"])
  })
})
