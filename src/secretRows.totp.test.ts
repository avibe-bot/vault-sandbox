import { afterEach, describe, expect, it, vi } from "vitest"
import { presentSecretRows } from "./secretRows"
import { installCardDocument, type FakeElement } from "./testDom"
import { generateTotpAt, parseTotpSpec } from "./totp"

const SEED = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"

describe("presentSecretRows TOTP live code mode", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("displays a live 6-digit code without putting the seed in the DOM, copies the code (not seed), and wipes on Done", async () => {
    const dom = installCardDocument(vi.stubGlobal)
    const copied: string[] = []
    const rawValue = new TextEncoder().encode(SEED)

    const donePromise = presentSecretRows({
      name: "GITHUB_LOGIN",
      rows: [{ label: "totp", value: rawValue, fieldType: "totp" }],
      clipboard: async (text) => { copied.push(text) },
    })

    // Allow exclusive-operation queue + WebCrypto HMAC computation to populate the live code.
    await new Promise((resolve) => setTimeout(resolve, 30))

    // Seed bytes are wiped immediately after parsing into the TOTP spec.
    expect(Array.from(rawValue).every((b) => b === 0)).toBe(true)

    const codeEl = dom.body.querySelector(".secret-row-totp-code")
    expect(codeEl?.textContent).toMatch(/^\d{3} \d{3}$/)
    expect(dom.body.textContent).not.toContain(SEED)

    const copyBtn = dom.body.querySelector(".secret-row-button") as FakeElement | null
    expect(copyBtn).toBeTruthy()
    copyBtn!.click()
    await new Promise((resolve) => setTimeout(resolve, 30))

    expect(copied).toHaveLength(1)
    expect(copied[0]).toMatch(/^\d{6}$/)
    expect(copied[0]).not.toBe(SEED)
    const expected = await generateTotpAt(parseTotpSpec(SEED), Math.floor(Date.now() / 1000))
    expect(copied[0]).toBe(expected.code)

    const buttons = dom.body.querySelectorAll("button")
    buttons[buttons.length - 1].click()
    await donePromise
  })

  it("fails closed on invalid TOTP seed without exposing raw plaintext and disables Copy", async () => {
    const dom = installCardDocument(vi.stubGlobal)
    const sentinel = "NOT!VALID*SEED_SENTINEL"
    const rawValue = new TextEncoder().encode(sentinel)

    const donePromise = presentSecretRows({
      name: "BROKEN_2FA",
      rows: [{ label: "totp", value: rawValue, fieldType: "totp" }],
    })

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dom.body.textContent).not.toContain(sentinel)
    expect(dom.body.querySelector(".secret-row-totp-invalid")).toBeTruthy()
    const copyBtn = dom.body.querySelector(".secret-row-button") as FakeElement | null
    expect(copyBtn?.disabled).toBe(true)

    const buttons = dom.body.querySelectorAll("button")
    buttons[buttons.length - 1].click()
    await donePromise
  })
})
