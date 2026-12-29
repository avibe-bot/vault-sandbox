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
  passkeyRotateExpiredCard,
  passkeyRotateNothingOpensCard,
  passkeyRotateOpenWithOtherCard,
  passkeyRotateRevokeCard,
  passkeyRotateVerifyCard,
  passkeyRotateWaitingSpec,
  renderPasskeyRotateTarget,
  type PasskeyRotateCardFacts,
} from "./passkeyRotateUi"

type FakeElement = {
  tagName: string
  className: string
  textContent: string
  open?: boolean
  dataset: Record<string, string>
  attributes: Record<string, string>
  children: FakeElement[]
  append: (...nodes: FakeElement[]) => void
  setAttribute: (name: string, value: string) => void
}

function makeFakeElement(tag: string): FakeElement {
  return {
    tagName: tag.toUpperCase(),
    className: "",
    textContent: "",
    dataset: {},
    attributes: {},
    children: [],
    append(...nodes) {
      this.children.push(...nodes)
    },
    setAttribute(name, value) {
      this.attributes[name] = value
    },
  }
}

function collectText(node: FakeElement): string {
  if (node.children.length === 0) return node.textContent
  return node.children.map(collectText).join("")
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
    expect(t(waiting.subtitle as string)).toBe("更换通行密钥 · 第 2 次，共 3 次")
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
    expect(t(waiting.subtitle as string)).toBe("Change Passkey · 2 of 3")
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

  it("renders approved two-passkeys single-window screens verbatim in ZH with zero delete advice, locked unrecorded/held/time-over variants, and EN parity", () => {
    setLocale("zh")

    // Add Step 1 & Step 2 refusals
    const add1 = passkeyRotateAuthorizeCard(authorizeContext({ mode: "add" }), {
      existingProviderId: "apple_passwords",
    })
    expect(t(add1.title as string)).toBe("添加第二把通行密钥")
    expect(t(add1.confirmLabel as string)).toBe("用现有通行密钥确认")
    expect(collectText(renderFacts(add1.passkeyRotate))).toContain("没有 1Password，还能存到哪里？")

    // Same-place refusal: zero delete advice!
    const add2Same = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: "apple_passwords",
      refusal: "same-place",
    })
    const sameText = collectText(renderFacts(add2Same.passkeyRotate))
    expect(sameText).toContain("这把也存在苹果「密码」里，和第一把是同一个位置，没有加到保险库里。请选别的位置再试一次。")
    expect(sameText).toContain("苹果「密码」里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
    expect(sameText).not.toContain("可以删掉")
    expect(add2Same.quietConfirmLabel).toBeUndefined()

    // passkey_same_store_blocked ("held"): 「没有再建」 ONLY, NO aside, NO override link!
    const add2Held = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: null,
      refusal: "held",
    })
    const heldText = collectText(renderFacts(add2Held.passkeyRotate))
    expect(heldText).toContain("这个位置已经有一把了，没有再建。请选别的位置再试一次。")
    expect(heldText).not.toContain("多出今天建的这把")
    expect(add2Held.quietConfirmLabel).toBeUndefined()
    expect(add2Held.quietConfirmHint).toBeUndefined()

    // Legacy Apple unconfirmed (add & replace): exact Designer copy + quiet hint + quiet override link
    const add2Unrec = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: null,
      refusal: "legacy-apple-unconfirmed",
      confirmAttemptId: 2,
    })
    const add2UnrecText = collectText(renderFacts(add2Unrec.passkeyRotate))
    expect(add2UnrecText).toContain("第一把存在哪里没有记录，它可能也在苹果「密码」里，所以这把没有加到保险库里。请把这把存到别的地方。")
    expect(add2UnrecText).toContain("苹果「密码」里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
    expect(t(add2Unrec.quietConfirmHint as string)).toBe("拿不准就打开「密码」搜 avibe-vault：不止一把，第一把多半就在里面。")
    expect(t(add2Unrec.quietConfirmLabel as string)).toBe("第一把不在苹果「密码」里，就存这里")
    expect(add2Unrec.quietConfirmAttemptId).toBe(2)

    const rep2Unrec = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "replace",
      twoKey: true,
      existingProviderId: null,
      refusal: "legacy-apple-unconfirmed",
      confirmAttemptId: 3,
    })
    expect(t(rep2Unrec.quietConfirmHint as string)).toBe("拿不准就打开「密码」搜 avibe-vault：不止一把，另一把多半就在里面。")
    expect(t(rep2Unrec.quietConfirmLabel as string)).toBe("另一把不在苹果「密码」里，就存这里")
    expect(t(rep2Unrec.secondaryLinkLabel as string)).toBe("手边没有新的，先让旧的作废")

    // Designer #2: Layer 2 same-place refusal when staying key has NO known name (null / undefined / "unknown")
    // MUST NOT guess Apple Passwords in the refusal alert or aside!
    const refusalAlertAndAside = (facts: Parameters<typeof renderFacts>[0]) => {
      const root = renderFacts(facts)
      const hits: string[] = []
      const walk = (node: typeof root) => {
        if (node.className.includes("pk-two-alert") || node.className.includes("pk-two-aside")) {
          hits.push(collectText(node))
        }
        for (const child of node.children) walk(child)
      }
      walk(root)
      return hits.join(" ")
    }
    for (const unknownStaying of [null, undefined, "unknown"] as const) {
      const noNameAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "add",
        existingProviderId: unknownStaying,
        refusal: "same-place",
      })
      const noNameAddText = refusalAlertAndAside(noNameAdd.passkeyRotate)
      expect(noNameAddText).toContain("这把和第一把存在同一个位置，没有加到保险库里。请选别的位置再试一次。")
      expect(noNameAddText).toContain("那个位置里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
      expect(noNameAddText).not.toContain("苹果「密码」")

      const noNameRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "replace",
        twoKey: true,
        existingProviderId: unknownStaying,
        refusal: "same-place",
      })
      const noNameRepText = refusalAlertAndAside(noNameRep.passkeyRotate)
      expect(noNameRepText).toContain("这把和另一把存在同一个位置，没有加到保险库里。请选别的位置再试一次。")
      expect(noNameRepText).toContain("那个位置里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
      expect(noNameRepText).not.toContain("苹果「密码」")
    }

    // Layer 3 unknown-store-unconfirmed (ZH): verbatim copy + CRITICAL hint visibility rule
    for (const stayingWithHint of ["apple_passwords", "unknown", null, undefined] as const) {
      const unkAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "add",
        existingProviderId: stayingWithHint,
        refusal: "unknown-store-unconfirmed",
        confirmAttemptId: 2,
      })
      const unkAddText = collectText(renderFacts(unkAdd.passkeyRotate))
      expect(unkAddText).toContain("认不出这把存在哪里，它可能和第一把在同一个位置，所以没有加到保险库里。请把这把存到别的地方。")
      expect(unkAddText).toContain("那个位置里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
      expect(t(unkAdd.quietConfirmHint as string)).toBe("拿不准就打开「密码」搜 avibe-vault：不止一把，这把和第一把多半都在里面。")
      expect(t(unkAdd.quietConfirmLabel as string)).toBe("它和第一把不在同一个位置，就存这里")
      expect(unkAdd.quietConfirmAttemptId).toBe(2)

      const unkRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "replace",
        twoKey: true,
        existingProviderId: stayingWithHint,
        refusal: "unknown-store-unconfirmed",
        confirmAttemptId: 3,
      })
      const unkRepText = collectText(renderFacts(unkRep.passkeyRotate))
      expect(unkRepText).toContain("认不出这把存在哪里，它可能和另一把在同一个位置，所以没有加到保险库里。请把这把存到别的地方。")
      expect(unkRepText).toContain("那个位置里会多出今天建的这把，留着不碍事。先别去删，免得删错原来那把。")
      expect(t(unkRep.quietConfirmHint as string)).toBe("拿不准就打开「密码」搜 avibe-vault：不止一把，这把和另一把多半都在里面。")
      expect(t(unkRep.quietConfirmLabel as string)).toBe("它和另一把不在同一个位置，就存这里")
    }
    // Staying key known to be non-Apple -> MUST OMIT hint line completely, keeping ONLY quiet confirm link!
    for (const nonApple of [
      "1password",
      "bitwarden",
      "dashlane",
      "proton_pass",
      "keepassxc",
      "google_password_manager",
      "chrome_mac",
      "security_key",
    ] as const) {
      const unkNoHintAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "add",
        existingProviderId: nonApple,
        refusal: "unknown-store-unconfirmed",
        confirmAttemptId: 4,
      })
      expect(unkNoHintAdd.quietConfirmHint).toBeUndefined()
      expect(t(unkNoHintAdd.quietConfirmLabel as string)).toBe("它和第一把不在同一个位置，就存这里")

      const unkNoHintRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
        mode: "replace",
        twoKey: true,
        existingProviderId: nonApple,
        refusal: "unknown-store-unconfirmed",
        confirmAttemptId: 4,
      })
      expect(unkNoHintRep.quietConfirmHint).toBeUndefined()
      expect(t(unkNoHintRep.quietConfirmLabel as string)).toBe("它和另一把不在同一个位置，就存这里")
    }

    // Replace Step 1 locked backup wording + Revoke card
    const rep1 = passkeyRotateAuthorizeCard(authorizeContext({ mode: "replace" }), {
      twoKey: true,
      uiContext: {
        targetKey: { providerId: "apple_passwords", createdAt: "2025-12-27T08:00:00Z" },
        otherKey: { providerId: "1password", createdAt: "2026-01-04T08:00:00Z" },
      },
    })
    expect(collectText(renderFacts(rep1.passkeyRotate))).toContain(
      "换完后旧通行密钥再也打不开现在的保险库；但更早的备份抹不掉，谁拿到旧备份和旧通行密钥，里面的内容他仍能打开。",
    )
    const revCard = passkeyRotateRevokeCard("demo-app.avibe.bot", {
      targetKey: { providerId: "apple_passwords" },
      otherKey: { providerId: "1password" },
    })
    expect(t(revCard.title as string)).toBe("先让旧的作废")
    expect(t(revCard.cancelLabel as string)).toBe("返回")
    expect(t(revCard.confirmLabel as string)).toBe("确认作废旧钥匙")

    // TimeOverWindow: unknown NEVER says 「保险库没有改动」; unchanged / unchanged-made do; single 「关闭」 button
    const expUnknownAdd = passkeyRotateExpiredCard({ vaultHost: "demo-app.avibe.bot", outcome: "unknown", flow: "add" })
    expect(t(expUnknownAdd.title as string)).toBe("时间到了")
    expect(expUnknownAdd.hideCancel).toBe(true)
    expect(t(expUnknownAdd.confirmLabel as string)).toBe("关闭")
    const expUnknownAddText = collectText(renderFacts(expUnknownAdd.passkeyRotate))
    expect(expUnknownAddText).toBe("暂时无法确认添加结果。请先保留新旧两个通行密钥，稍后重新确认。")
    expect(expUnknownAddText).not.toContain("保险库没有改动")

    const expUnchanged = passkeyRotateExpiredCard({ vaultHost: "demo-app.avibe.bot", outcome: "unchanged", flow: "replace" })
    expect(t(expUnchanged.title as string)).toBe("时间到了，保险库没有改动")
    expect(collectText(renderFacts(expUnchanged.passkeyRotate))).toBe(
      "这几步要在 5 分钟内做完。现有的通行密钥照常能用，关掉这个窗口再从头来一次就好。",
    )

    const expMade = passkeyRotateExpiredCard({ vaultHost: "demo-app.avibe.bot", outcome: "unchanged-made", flow: "add" })
    expect(collectText(renderFacts(expMade.passkeyRotate))).toContain("今天建的那把没有用上，留着不碍事，先别去删。")

    // Failover cards: other-key + none-open + none-open-only
    const otherKey = passkeyRotateOpenWithOtherCard({
      subject: "STRIPE_LIVE_KEY",
      failedKey: { providerId: "apple_passwords" },
      otherKey: { providerId: "1password" },
    })
    expect(collectText(renderFacts(otherKey.passkeyRotate))).toContain("条目都在，用另一把就能打开。")
    const noneBoth = passkeyRotateNothingOpensCard({ subject: "STRIPE_LIVE_KEY", only: false })
    expect(t(noneBoth.title as string)).toBe("两把通行密钥都打不开保护档")
    const noneOnly = passkeyRotateNothingOpensCard({ subject: "STRIPE_LIVE_KEY", only: true })
    expect(t(noneOnly.title as string)).toBe("这把通行密钥打不开保护档了")

    // EN parity smoke + Designer #6/#7 checks
    setLocale("en")
    expect(t(expUnknownAdd.title as string)).toBe("Time is up")
    expect(collectText(renderFacts(expUnknownAdd.passkeyRotate))).not.toContain("nothing changed")
    expect(t(expUnchanged.title as string)).toBe("Time is up — nothing changed")
    expect(t(rep2Unrec.secondaryLinkLabel as string)).toBe("Can't create a new one now? Revoke the old one first")

    // Capitalize "Passkey created ..." at start of EN OpenWithOther title
    const unplacedFailEn = passkeyRotateOpenWithOtherCard({
      subject: "STRIPE_LIVE_KEY",
      failedKey: { createdAt: "2025-12-27T08:00:00Z" },
      otherKey: { providerId: "1password", createdAt: "2026-01-04T08:00:00Z" },
    })
    expect(t((unplacedFailEn.title as { key: string; params: Record<string, string> }).key, (unplacedFailEn.title as { key: string; params: Record<string, string> }).params)).toMatch(/^Passkey created /)

    // Designer #2 & #3 & Layer 3 exact EN copy
    const enNoNameAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: "unknown",
      refusal: "same-place",
    })
    const enNoNameAddText = refusalAlertAndAside(enNoNameAdd.passkeyRotate)
    expect(enNoNameAddText).toContain(
      "This passkey was saved in the same place as the first one, so it was not added to your vault. Choose another place and try again.",
    )
    expect(enNoNameAddText).not.toContain("Apple Passwords")

    const enNoNameRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "replace",
      twoKey: true,
      existingProviderId: null,
      refusal: "same-place",
    })
    const enNoNameRepText = refusalAlertAndAside(enNoNameRep.passkeyRotate)
    expect(enNoNameRepText).toContain(
      "This passkey was saved in the same place as the other one, so it was not added to your vault. Choose another place and try again.",
    )
    expect(enNoNameRepText).not.toContain("Apple Passwords")

    const enLegAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: null,
      refusal: "legacy-apple-unconfirmed",
      confirmAttemptId: 1,
    })
    expect(t(enLegAdd.quietConfirmHint as string)).toBe(
      "If unsure, search for avibe-vault in Passwords: if there is more than one, the first passkey is likely there too.",
    )
    const enLegRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "replace",
      twoKey: true,
      existingProviderId: null,
      refusal: "legacy-apple-unconfirmed",
      confirmAttemptId: 1,
    })
    expect(t(enLegRep.quietConfirmHint as string)).toBe(
      "If unsure, search for avibe-vault in Passwords: if there is more than one, the other passkey is likely there too.",
    )

    const enUnkAdd = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "add",
      existingProviderId: "apple_passwords",
      refusal: "unknown-store-unconfirmed",
      confirmAttemptId: 2,
    })
    expect(collectText(renderFacts(enUnkAdd.passkeyRotate))).toContain(
      "Avibe can't tell where this passkey is stored. It may be in the same place as the first one, so it was not added to your vault. Save it in a different place.",
    )
    expect(t(enUnkAdd.quietConfirmHint as string)).toBe(
      "If unsure, search for avibe-vault in Passwords: if there is more than one, this one and the first are likely both there.",
    )
    expect(t(enUnkAdd.quietConfirmLabel as string)).toBe("It is not in the same place as the first one — save it here")

    const enUnkRep = passkeyRotateCreateCard("demo-app.avibe.bot", {
      mode: "replace",
      twoKey: true,
      existingProviderId: "unknown",
      refusal: "unknown-store-unconfirmed",
      confirmAttemptId: 2,
    })
    expect(collectText(renderFacts(enUnkRep.passkeyRotate))).toContain(
      "Avibe can't tell where this passkey is stored. It may be in the same place as the other one, so it was not added to your vault. Save it in a different place.",
    )
    expect(t(enUnkRep.quietConfirmHint as string)).toBe(
      "If unsure, search for avibe-vault in Passwords: if there is more than one, this one and the other are likely both there.",
    )
    expect(t(enUnkRep.quietConfirmLabel as string)).toBe("It is not in the same place as the other one — save it here")

    // Waiting spec for two-passkeys add/replace uses 「第 2 步，共 3 步」 (not legacy 「更换通行密钥 · 第 2 次」)
    setLocale("zh")
    const addWaiting = passkeyRotateWaitingSpec("add", "demo-app.avibe.bot")
    expect(t(addWaiting.title)).toBe("在另一个位置创建第二把")
    expect((addWaiting.subtitle as { text: string }).text).toBe("第 2 步，共 3 步 · demo-app.avibe.bot")
    const repWaiting = passkeyRotateWaitingSpec("replace", "demo-app.avibe.bot")
    expect(t(repWaiting.title)).toBe("创建新的通行密钥")
    expect((repWaiting.subtitle as { text: string }).text).toBe("第 2 步，共 3 步 · demo-app.avibe.bot")

    // Two-passkeys Step 1 and Step 3 cards keep Cancel visible (hideCancel omitted) & Step 3 failed renders retry alert
    expect(add1.hideCancel).toBeUndefined()
    const add3Failed = passkeyRotateVerifyCard(verifyContext({ mode: "add" }), {
      newProviderId: "1password",
      failed: true,
    })
    expect(add3Failed.hideCancel).toBeUndefined()
    expect(collectText(renderFacts(add3Failed.passkeyRotate))).toContain("这一次没能打开，现有设置没有改动。可以再试一次。")
  })
})
