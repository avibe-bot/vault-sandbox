import { afterEach, describe, expect, it, vi } from "vitest"
import { presentSecretRows } from "./secretRows"
import { installCardDocument, type FakeElement } from "./testDom"
import * as totpMod from "./totp"

const SEED = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"

describe("presentSecretRows TOTP live code mode", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("displays a live 6-digit code without putting the seed in the DOM, copies synchronously from the click handler, and wipes on Done", async () => {
    const dom = installCardDocument(vi.stubGlobal)
    const copied: string[] = []
    const rawValue = new TextEncoder().encode(SEED)

    const donePromise = presentSecretRows({
      name: "GITHUB_LOGIN",
      rows: [{ label: "totp", value: rawValue, fieldType: "totp" }],
      clipboard: (text) => {
        copied.push(text)
        return Promise.resolve()
      },
    })

    // Allow exclusive-operation queue + initial WebCrypto HMAC computation to populate the cached window.
    await new Promise((resolve) => setTimeout(resolve, 30))

    // Seed bytes are wiped immediately after parsing into the TOTP spec.
    expect(Array.from(rawValue).every((b) => b === 0)).toBe(true)

    const codeEl = dom.body.querySelector(".secret-row-totp-code")
    expect(codeEl?.textContent).toMatch(/^\d{3} \d{3}$/)
    expect(dom.body.textContent).not.toContain(SEED)

    const copyBtn = dom.body.querySelector(".secret-row-button") as FakeElement | null
    expect(copyBtn).toBeTruthy()
    copyBtn!.click()
    // Synchronous invocation before any microtask/await proves Safari/WebKit user activation is preserved.
    expect(copied).toHaveLength(1)
    expect(copied[0]).toMatch(/^\d{6}$/)
    expect(copied[0]).not.toBe(SEED)
    const expected = await totpMod.generateTotpAt(totpMod.parseTotpSpec(SEED), Math.floor(Date.now() / 1000))
    expect(copied[0]).toBe(expected.code)

    const buttons = dom.body.querySelectorAll("button")
    buttons[buttons.length - 1].click()
    await donePromise
  })

  it("enforces Strict prepareCopy passkey gating on TOTP Copy and resets prepared after copying", async () => {
    const dom = installCardDocument(vi.stubGlobal)
    const copied: string[] = []
    let prepareCalls = 0
    let failNextPrepare = true
    const rawValue = new TextEncoder().encode(SEED)

    const donePromise = presentSecretRows({
      name: "GITHUB_STRICT",
      rows: [{
        label: "totp",
        value: rawValue,
        fieldType: "totp",
        prepareCopy: async () => {
          prepareCalls += 1
          if (failNextPrepare) throw new Error("passkey-cancelled")
        },
      }],
      clipboard: (text) => {
        copied.push(text)
        return Promise.resolve()
      },
    })

    await new Promise((resolve) => setTimeout(resolve, 30))
    const copyBtn = dom.body.querySelector(".secret-row-button") as FakeElement

    // 1. Rejected prepareCopy must block clipboard write.
    copyBtn.click()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(prepareCalls).toBe(1)
    expect(copied).toHaveLength(0)

    // 2. Approved prepareCopy arms one-shot copy without writing clipboard yet.
    failNextPrepare = false
    copyBtn.click()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(prepareCalls).toBe(2)
    expect(copied).toHaveLength(0)

    // 3. Second click copies synchronously and resets prepared state.
    copyBtn.click()
    expect(copied).toHaveLength(1)
    expect(copied[0]).toMatch(/^\d{6}$/)
    await new Promise((resolve) => setTimeout(resolve, 10))

    // 4. Subsequent click requires prepareCopy again.
    copyBtn.click()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(prepareCalls).toBe(3)
    expect(copied).toHaveLength(1)

    const buttons = dom.body.querySelectorAll("button")
    buttons[buttons.length - 1].click()
    await donePromise
  })

  it("clears intervals and zeroizes parsed TOTP spec secret on abort", async () => {
    installCardDocument(vi.stubGlobal)
    const clearSpy = vi.spyOn(globalThis, "clearInterval")
    let capturedSpec: totpMod.TotpSpec | null = null
    const origParse = totpMod.parseTotpSpec
    vi.spyOn(totpMod, "parseTotpSpec").mockImplementation((raw) => {
      capturedSpec = origParse(raw)
      return capturedSpec
    })

    const abortController = new AbortController()
    const rawValue = new TextEncoder().encode(SEED)
    const donePromise = presentSecretRows({
      name: "ABORT_2FA",
      rows: [{ label: "totp", value: rawValue, fieldType: "totp" }],
      abortSignal: abortController.signal,
    })

    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(capturedSpec).not.toBeNull()
    expect(Array.from(capturedSpec!.secret).some((b) => b !== 0)).toBe(true)

    abortController.abort(new Error("window-closed"))
    await expect(donePromise).rejects.toThrow("window-closed")
    expect(clearSpy).toHaveBeenCalled()
    expect(Array.from(capturedSpec!.secret).every((b) => b === 0)).toBe(true)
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
