import { describe, expect, it } from "vitest"
import { setLocale, t } from "./i18n"
import { deriveHdAccounts, HD_PROFILE, hdAccount0Addresses } from "./protectedHd"
import {
  computeStagedEnvelopeSha256,
  expectedVerifySlotsForMode,
  parseStandardUpgradeKeyContext,
  parseVerifyStandardUpgradeKeyPayload,
} from "./standardUpgradeKey"
import {
  renderStandardUpgradeKeyTarget,
  standardUpgradeKeyAuthorizationCard,
  standardUpgradeKeyVerifyAuthorizationCard,
  type StandardUpgradeKeyCardFacts,
} from "./standardUpgradeKeyUi"
import {
  buildWrapMeta,
  bytesToBase64,
  deriveSigningAddresses,
  deriveSolanaAddress,
  newPasskeyPrfSalt,
  newVmk,
  packProtectedRecord,
  sealProtected,
} from "./vaultCrypto"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"

const ORIGIN = "https://sandbox.avibe.bot"
const HOSTNAME = "sandbox.avibe.bot"
const FUTURE = () => new Date(Date.now() + 90_000).toISOString()

type FakeElement = {
  tagName: string
  className: string
  textContent: string
  dataset: Record<string, string>
  children: FakeElement[]
  append: (...nodes: FakeElement[]) => void
  replaceChildren: (...nodes: FakeElement[]) => void
}

function makeFakeElement(tag: string): FakeElement {
  const el: FakeElement = {
    tagName: tag.toUpperCase(),
    className: "",
    textContent: "",
    dataset: {},
    children: [],
    append(...nodes) {
      this.children.push(...nodes)
    },
    replaceChildren(...nodes) {
      this.children = [...nodes]
    },
  }
  return el
}

function collectText(el: FakeElement): string[] {
  const out: string[] = []
  if (el.textContent) out.push(el.textContent)
  for (const child of el.children) out.push(...collectText(child))
  return out
}

function renderFacts(facts: StandardUpgradeKeyCardFacts): FakeElement {
  const prevDoc = globalThis.document
  ;(globalThis as unknown as { document: { createElement: (tag: string) => FakeElement } }).document = {
    createElement: makeFakeElement,
  }
  try {
    const root = makeFakeElement("div")
    renderStandardUpgradeKeyTarget(root as unknown as HTMLElement, facts)
    return root
  } finally {
    ;(globalThis as unknown as { document: typeof prevDoc }).document = prevDoc
  }
}

describe("standardUpgradeKeyUi Step 1 & Step 2 cards", () => {
  it("renders full untruncated monospace addresses on Step 1 and distinct non-transaction wording on Step 2 (ZH & EN)", async () => {
    const scalar = hexToBytes("0000000000000000000000000000000000000000000000000000000000000001")
    const secpPk = bytesToHex(secp256k1.getPublicKey(scalar, true))
    const secpAddrs = deriveSigningAddresses(secpPk)

    const step1Ctx = parseStandardUpgradeKeyContext(
      {
        v: 1,
        purpose: "vault-standard-upgrade-key",
        challengeId: "vop_ui_1",
        nonce: bytesToBase64(new Uint8Array(32).fill(5)),
        expiresAt: FUTURE(),
        rpId: HOSTNAME,
        origin: ORIGIN,
        target: {
          secretId: "sec_1",
          name: "ETH_TREASURY",
          mode: "keypair-secp256k1",
          expectedPublicKey: secpPk,
          addresses: secpAddrs,
        },
        recipientPublicKeySha256: "aa".repeat(32),
        factors: [{ factorId: "fac_1", credentialId: bytesToBase64(new Uint8Array(16).fill(6)) }],
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )

    setLocale("zh")
    const card1 = standardUpgradeKeyAuthorizationCard(step1Ctx, { hideCancel: true })
    expect(card1.compact).toBe(true)
    expect(t(card1.title as "standardUpgrade.title")).toBe("改为保护档")
    const text1 = collectText(renderFacts(card1.standardUpgradeKey))
    expect(text1).toContain("ETH_TREASURY")
    expect(text1).toContain("签名密钥")
    expect(text1).toContain(secpAddrs.eth)
    expect(text1).toContain(secpAddrs.btc_taproot)
    expect(text1.join(" ")).not.toContain("…")

    // Step 2 card for HD wallet (using real 112B seed-only protected record framing)
    const hdSeed = hexToBytes(
      "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
    )
    const accounts = deriveHdAccounts(hdSeed)
    const acct0 = hdAccount0Addresses(accounts[0])
    const vmk = newVmk()
    const baseWrap = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(4), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array(8).fill(5)) },
    ])
    const hdMeta = { kind: "hd-seed" as const, profile: HD_PROFILE, accounts }
    const hdCtx = { name: "MULTI_WALLET", kind: "hd-seed" as const, hd: hdMeta }
    const sealed = await sealProtected(new Uint8Array(96).fill(1), vmk, hdCtx)
    const stagedEnv = packProtectedRecord(sealed, baseWrap, hdCtx)
    const step2 = parseVerifyStandardUpgradeKeyPayload(
      {
        context: {
          v: 1,
          purpose: "vault-standard-upgrade-key-verify",
          verifyChallengeId: "vfy_ui_1",
          secretId: "sec_hd_1",
          name: "MULTI_WALLET",
          mode: "hd-seed",
          proofNonce: "11".repeat(32),
          stagedEnvelopeSha256: computeStagedEnvelopeSha256(stagedEnv),
          expiresAt: FUTURE(),
          rpId: HOSTNAME,
          origin: ORIGIN,
          slots: expectedVerifySlotsForMode("hd-seed", 2),
          expectedAccounts: accounts,
          enabledAccountCount: 2,
        },
        stagedEnvelope: stagedEnv,
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    // Verify wire/parsed idempotence (the popup re-runs parseVerifyStandardUpgradeKeyPayload on step2).
    expect(parseVerifyStandardUpgradeKeyPayload(step2, { origin: ORIGIN, hostname: HOSTNAME }).context).toEqual(step2.context)

    const card2 = standardUpgradeKeyVerifyAuthorizationCard(step2.context, { hideCancel: true })
    expect(card2.compact).toBe(true)
    expect(t(card2.title as "standardUpgradeKey.verifyTitle")).toBe("改为保护档 · 试签确认")
    expect(t(card2.subtitle as "standardUpgradeKey.verifySubtitle")).toBe("这不是一笔交易：只用新密钥试签一次，确认它能用。")
    const text2 = collectText(renderFacts(card2.standardUpgradeKey))
    expect(text2).toContain("MULTI_WALLET")
    expect(text2).toContain("钱包")
    expect(text2).toContain("2 个账户")
    expect(text2).toContain(acct0.eth)
    expect(text2).toContain(acct0.btc_taproot)
    expect(text2).toContain(acct0.solana)

    // Verify EN locale strings
    setLocale("en")
    expect(t(card2.title as "standardUpgradeKey.verifyTitle")).toBe("Move to Protected · Verify key")
    expect(t(card2.subtitle as "standardUpgradeKey.verifySubtitle")).toBe(
      "Not a transaction: tests the new key with one check signature to confirm it works.",
    )
    const solPk = bytesToHex(ed25519.getPublicKey(new Uint8Array(32).fill(9)))
    const textSol = collectText(
      renderFacts({ name: "SOL_KEY", mode: "keypair-ed25519", addresses: { solana: deriveSolanaAddress(solPk) } }),
    )
    expect(textSol).toContain("Signing key")
    expect(textSol).toContain(deriveSolanaAddress(solPk))
  })
})
