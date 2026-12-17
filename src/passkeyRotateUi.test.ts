import { describe, expect, it } from "vitest"
import { isI18nKey, setLocale, t } from "./i18n"
import {
  PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  PASSKEY_ROTATE_VERIFY_PURPOSE,
  type PasskeyRotateAuthorizeContext,
  type PasskeyRotateVerifyContext,
} from "./passkeyRotate"
import {
  passkeyRotateAuthorizeCard,
  passkeyRotateCreateCard,
  passkeyRotateVerifyCard,
  passkeyRotateWaitingSpec,
  renderPasskeyRotateTarget,
  type PasskeyRotateCardFacts,
} from "./passkeyRotateUi"

type FakeElement = {
  tagName: string
  className: string
  textContent: string
  dataset: Record<string, string>
  children: FakeElement[]
  append: (...nodes: FakeElement[]) => void
}

function makeFakeElement(tag: string): FakeElement {
  return {
    tagName: tag.toUpperCase(),
    className: "",
    textContent: "",
    dataset: {},
    children: [],
    append(...nodes) {
      this.children.push(...nodes)
    },
  }
}

function renderFacts(facts: PasskeyRotateCardFacts): FakeElement {
  const prevDoc = globalThis.document
  ;(globalThis as unknown as { document: { createElement: (tag: string) => FakeElement } }).document = {
    createElement: makeFakeElement,
  }
  try {
    const root = makeFakeElement("div")
    renderPasskeyRotateTarget(root as unknown as HTMLElement, facts)
    return root
  } finally {
    ;(globalThis as unknown as { document: typeof prevDoc }).document = prevDoc
  }
}

function collectRows(root: FakeElement): Array<{ label: string; value: string; mono: boolean }> {
  const dl = root.children[0]
  expect(dl?.tagName).toBe("DL")
  return dl.children.map((row) => {
    const [dt, dd] = row.children
    expect(dt.tagName).toBe("DT")
    expect(dd.tagName).toBe("DD")
    return {
      label: dt.textContent,
      value: dd.textContent,
      mono: dd.className.split(/\s+/).includes("compact-fact-mono"),
    }
  })
}

const authorizeContext = (overrides: Partial<PasskeyRotateAuthorizeContext> = {}): PasskeyRotateAuthorizeContext => ({
  v: 1,
  purpose: PASSKEY_ROTATE_AUTHORIZE_PURPOSE,
  rotationId: "rotation_ui_test_1234",
  challengeId: "chg_tap1",
  nonce: "nonce_tap1_1234567890",
  expiresAt: new Date(Date.now() + 90_000).toISOString(),
  rpId: "sandbox.avibe.bot",
  origin: "https://sandbox.avibe.bot",
  vaultHost: "max-app.avibe.bot",
  protectedCount: 5,
  oldRootSha256: "aa".repeat(32),
  factors: [{ factorId: "fac_1", credentialId: "AQIDBA==" }],
  ...overrides,
})

const verifyContext = (overrides: Partial<PasskeyRotateVerifyContext> = {}): PasskeyRotateVerifyContext => ({
  v: 1,
  purpose: PASSKEY_ROTATE_VERIFY_PURPOSE,
  rotationId: "rotation_ui_test_1234",
  challengeId: "chg_tap3",
  nonce: "nonce_tap3_1234567890",
  serverNonce: "server_nonce_1234567890",
  expiresAt: new Date(Date.now() + 90_000).toISOString(),
  rpId: "sandbox.avibe.bot",
  origin: "https://sandbox.avibe.bot",
  vaultHost: "max-app.avibe.bot",
  protectedCount: 5,
  oldRootSha256: "aa".repeat(32),
  newRootSha256: "bb".repeat(32),
  factor: { factorId: "fac_2", credentialId: "BQYHCA==" },
  ...overrides,
})

describe("passkeyRotateUi Tap 1 / Waiting / Tap 2 / Tap 3 cards", () => {
  it("renders exact owner-approved ZH copy from passkey.design.tsx verbatim", () => {
    setLocale("zh")

    // Tap 1 (change-tap1)
    const tap1 = passkeyRotateAuthorizeCard(authorizeContext({ protectedCount: 5 }), { hideCancel: true })
    expect(tap1.compact).toBe(true)
    expect(tap1.hideCancel).toBe(true)
    expect(t(tap1.subtitle as string)).toBe("更换通行密钥 · 第 1 次，共 3 次")
    expect(t(tap1.title as string)).toBe("用旧通行密钥确认")
    expect(t(tap1.confirmLabel as string)).toBe("用旧通行密钥确认")
    expect(collectRows(renderFacts(tap1.passkeyRotate))).toEqual([
      { label: "保险库", value: "max-app.avibe.bot", mono: true },
      { label: "保护档条目", value: "5 个，原样不变", mono: false },
    ])

    // Tap 1 singular count in ZH
    const tap1One = passkeyRotateAuthorizeCard(authorizeContext({ protectedCount: 1 }))
    expect(collectRows(renderFacts(tap1One.passkeyRotate))[1]).toEqual({
      label: "保护档条目",
      value: "1 个，原样不变",
      mono: false,
    })

    // Tap 1 -> Tap 2 waiting state
    const waiting = passkeyRotateWaitingSpec()
    expect(t(waiting.subtitle)).toBe("更换通行密钥 · 第 2 次，共 3 次")
    expect(t(waiting.status)).toBe("正在准备下一步…")

    // Tap 2 (change-tap2)
    const tap2 = passkeyRotateCreateCard("max-app.avibe.bot", { hideCancel: true })
    expect(tap2.compact).toBe(true)
    expect(t(tap2.subtitle as string)).toBe("更换通行密钥 · 第 2 次，共 3 次")
    expect(t(tap2.title as string)).toBe("创建新的通行密钥")
    expect(t(tap2.confirmLabel as string)).toBe("创建新的通行密钥")
    expect(collectRows(renderFacts(tap2.passkeyRotate))).toEqual([
      { label: "保险库", value: "max-app.avibe.bot", mono: true },
      { label: "旧通行密钥", value: "试开成功前照常能用", mono: false },
    ])

    // Tap 3 (change-tap3)
    const tap3 = passkeyRotateVerifyCard(verifyContext(), { hideCancel: true })
    expect(tap3.compact).toBe(true)
    expect(t(tap3.subtitle as string)).toBe("更换通行密钥 · 第 3 次，共 3 次")
    expect(t(tap3.title as string)).toBe("用新通行密钥试开")
    expect(t(tap3.confirmLabel as string)).toBe("用新通行密钥试开")
    expect(collectRows(renderFacts(tap3.passkeyRotate))).toEqual([
      { label: "保险库", value: "max-app.avibe.bot", mono: true },
      { label: "试开成功后", value: "旧通行密钥停用", mono: false },
    ])
  })

  it("renders matching EN copy with singular/plural protectedCount", () => {
    setLocale("en")

    const tap1One = passkeyRotateAuthorizeCard(authorizeContext({ protectedCount: 1 }))
    expect(t(tap1One.subtitle as string)).toBe("Change Passkey · 1 of 3")
    expect(t(tap1One.title as string)).toBe("Confirm with old Passkey")
    expect(t(tap1One.confirmLabel as string)).toBe("Confirm with old Passkey")
    expect(collectRows(renderFacts(tap1One.passkeyRotate))).toEqual([
      { label: "Vault", value: "max-app.avibe.bot", mono: true },
      { label: "Protected items", value: "1 item, unchanged", mono: false },
    ])

    const tap1Many = passkeyRotateAuthorizeCard(authorizeContext({ protectedCount: 5 }))
    expect(collectRows(renderFacts(tap1Many.passkeyRotate))[1]).toEqual({
      label: "Protected items",
      value: "5 items, unchanged",
      mono: false,
    })

    const waiting = passkeyRotateWaitingSpec()
    expect(t(waiting.subtitle)).toBe("Change Passkey · 2 of 3")
    expect(t(waiting.status)).toBe("Preparing next step…")

    const tap2 = passkeyRotateCreateCard("max-app.avibe.bot")
    expect(t(tap2.subtitle as string)).toBe("Change Passkey · 2 of 3")
    expect(t(tap2.title as string)).toBe("Create new Passkey")
    expect(t(tap2.confirmLabel as string)).toBe("Create new Passkey")
    expect(collectRows(renderFacts(tap2.passkeyRotate))).toEqual([
      { label: "Vault", value: "max-app.avibe.bot", mono: true },
      { label: "Old Passkey", value: "Still works until verification succeeds", mono: false },
    ])

    const tap3 = passkeyRotateVerifyCard(verifyContext())
    expect(t(tap3.subtitle as string)).toBe("Change Passkey · 3 of 3")
    expect(t(tap3.title as string)).toBe("Verify with new Passkey")
    expect(t(tap3.confirmLabel as string)).toBe("Verify with new Passkey")
    expect(collectRows(renderFacts(tap3.passkeyRotate))).toEqual([
      { label: "Vault", value: "max-app.avibe.bot", mono: true },
      { label: "After verification", value: "Old Passkey is deactivated", mono: false },
    ])
  })

  it("renders vaultHost via raw textContent only (XSS-safe) across all three cards", () => {
    setLocale("en")
    const xssHost = '<img src=x onerror="alert(1)">'
    for (const facts of [
      passkeyRotateAuthorizeCard(authorizeContext({ vaultHost: xssHost })).passkeyRotate,
      passkeyRotateCreateCard(xssHost).passkeyRotate,
      passkeyRotateVerifyCard(verifyContext({ vaultHost: xssHost })).passkeyRotate,
    ]) {
      const root = renderFacts(facts)
      const dd = root.children[0].children[0].children[1]
      expect(dd.textContent).toBe(xssHost)
      expect(dd.children).toHaveLength(0)
      expect(dd.dataset.i18nKey).toBeUndefined()
    }
  })

  it("maintains EN/ZH translation parity for every passkeyRotate i18n key", () => {
    const keys = [
      "passkeyRotate.vault",
      "passkeyRotate.tap1Step",
      "passkeyRotate.tap1Title",
      "passkeyRotate.tap1ProtectedItems",
      "passkeyRotate.tap1ProtectedCountOne",
      "passkeyRotate.tap1ProtectedCountMany",
      "passkeyRotate.tap1Confirm",
      "passkeyRotate.tap2Step",
      "passkeyRotate.tap2Waiting",
      "passkeyRotate.tap2Title",
      "passkeyRotate.tap2OldPasskey",
      "passkeyRotate.tap2OldPasskeyValue",
      "passkeyRotate.tap2Confirm",
      "passkeyRotate.tap3Step",
      "passkeyRotate.tap3Title",
      "passkeyRotate.tap3AfterVerify",
      "passkeyRotate.tap3AfterVerifyValue",
      "passkeyRotate.tap3Confirm",
    ] as const
    for (const key of keys) {
      expect(isI18nKey(key)).toBe(true)
      setLocale("en")
      const enVal = t(key, { count: 3 })
      setLocale("zh")
      const zhVal = t(key, { count: 3 })
      expect(enVal).not.toBe(key)
      expect(zhVal).not.toBe(key)
      expect(zhVal).not.toBe(enVal)
    }
  })
})
