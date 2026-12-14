import { afterEach, describe, expect, it, vi } from "vitest"

import { setLocale, t } from "./i18n"
import { parseStandardUpgradeContext, type StandardUpgradeContext } from "./standardUpgrade"
import { renderStandardUpgradeTarget, standardUpgradeAuthorizationCard } from "./standardUpgradeUi"
import { bytesToBase64 } from "./vaultCrypto"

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

const location = { origin: "https://sandbox.avibe.bot", hostname: "sandbox.avibe.bot" }
const now = Date.parse("2026-12-14T12:00:00.000Z")

function makeContext(name: string, fields: string[]): StandardUpgradeContext {
  return parseStandardUpgradeContext(
    {
      v: 1,
      purpose: "vault-standard-upgrade",
      challengeId: "vop_ui_test_1",
      nonce: bytesToBase64(new Uint8Array(32).fill(5)),
      expiresAt: "2026-12-14T12:02:00.000Z",
      rpId: "sandbox.avibe.bot",
      origin: "https://sandbox.avibe.bot",
      target: { secretId: "vlt_ui_1", name, fields },
      recipientPublicKeySha256: "b".repeat(64),
      factors: [{ factorId: "vf_1", credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4])) }],
    },
    location,
    now,
  )
}

function render(context: StandardUpgradeContext): FakeElement {
  vi.stubGlobal("document", { createElement: (tag: string) => new FakeElement(tag) })
  const root = new FakeElement("div")
  renderStandardUpgradeTarget(root as unknown as HTMLElement, context)
  return root
}

describe("standard upgrade minimal signed-facts authorization card", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    setLocale("en")
  })

  it("renders only signed action, secret name, and field count with no explanatory paragraph (EN & ZH)", () => {
    const single = makeContext("OPENAI_API_KEY", ["value"])
    const card = standardUpgradeAuthorizationCard(single, { hideCancel: true })
    expect(card.title).toBe("standardUpgrade.title")
    expect(card.confirmLabel).toBe("standardUpgrade.confirm")
    expect(card.compact).toBe(true)
    expect(card.hideCancel).toBe(true)
    expect(card.body).toBeUndefined()
    expect(t("standardUpgrade.title")).toBe("Move to Protected")
    expect(t("standardUpgrade.confirm")).toBe("Move to Protected")

    const rootEn = render(single)
    expect(rootEn.byTag("p")).toHaveLength(0)
    expect(rootEn.all("compact-secret-name").map((n) => n.textContent)).toEqual(["OPENAI_API_KEY"])
    expect(rootEn.all("compact-field-chip").map((n) => n.textContent)).toEqual(["1 field"])

    setLocale("zh")
    expect(t("standardUpgrade.title")).toBe("改为保护档")
    expect(t("standardUpgrade.confirm")).toBe("改为保护档")

    const multi = makeContext("PROD_DB_CREDS", ["host", "password", "totp", "username"])
    const rootZh = render(multi)
    expect(rootZh.byTag("p")).toHaveLength(0)
    expect(rootZh.all("compact-secret-name").map((n) => n.textContent)).toEqual(["PROD_DB_CREDS"])
    expect(rootZh.all("compact-field-chip").map((n) => n.textContent)).toEqual(["4 个字段"])
  })
})
