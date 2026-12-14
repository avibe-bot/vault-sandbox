import { bindText, setRawText } from "./i18n"
import type { AuthorizationCard } from "./authorizationPrompt"
import {
  deriveVerifyDisplayAddresses,
  type StandardUpgradeKeyContext,
  type StandardUpgradeKeyVerifyContext,
} from "./standardUpgradeKey"

// Step 1 & Step 2 confirmation cards for Standard-to-Protected signing key / HD
// wallet conversion. Both cards reuse the exact compact card shell (same color &
// icon, NEVER the everyday transaction-signing card style) and render ONLY signed
// facts: action, name, plain-language kind (钱包 / 签名密钥), account count (HD),
// and full wrapping monospace addresses (never middle-truncated).

export type StandardUpgradeKeyCardFacts = {
  name: string
  mode: "keypair-secp256k1" | "keypair-ed25519" | "hd-seed"
  enabledAccountCount?: number
  addresses: { eth?: string; btc_taproot?: string; solana?: string }
}

export function factsFromKeyUpgradeContext(context: StandardUpgradeKeyContext): StandardUpgradeKeyCardFacts {
  const t = context.target
  if (t.mode === "keypair-secp256k1") {
    return { name: t.name, mode: t.mode, addresses: { eth: t.addresses.eth, btc_taproot: t.addresses.btc_taproot } }
  }
  if (t.mode === "keypair-ed25519") {
    return { name: t.name, mode: t.mode, addresses: { solana: t.addresses.solana } }
  }
  return {
    name: t.name,
    mode: t.mode,
    enabledAccountCount: t.enabledAccountCount,
    addresses: {
      eth: t.account0Addresses.eth,
      btc_taproot: t.account0Addresses.btc_taproot,
      solana: t.account0Addresses.solana,
    },
  }
}

export function factsFromKeyVerifyContext(context: StandardUpgradeKeyVerifyContext): StandardUpgradeKeyCardFacts {
  return {
    name: context.name,
    mode: context.mode,
    ...(context.enabledAccountCount !== undefined ? { enabledAccountCount: context.enabledAccountCount } : {}),
    addresses: deriveVerifyDisplayAddresses(context),
  }
}

export function standardUpgradeKeyAuthorizationCard(
  context: StandardUpgradeKeyContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  standardUpgradeKey: StandardUpgradeKeyCardFacts
  compact: true
  hideCancel?: boolean
} {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: factsFromKeyUpgradeContext(context),
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function standardUpgradeKeyVerifyAuthorizationCard(
  context: StandardUpgradeKeyVerifyContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  standardUpgradeKey: StandardUpgradeKeyCardFacts
  compact: true
  hideCancel?: boolean
} {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: factsFromKeyVerifyContext(context),
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

function appendAddressRow(list: HTMLElement, label: string, address: string): void {
  const row = document.createElement("div")
  row.className = "compact-address-row"
  const tag = document.createElement("span")
  tag.className = "compact-address-label"
  setRawText(tag, label)
  const val = document.createElement("span")
  val.className = "compact-address-value"
  setRawText(val, address)
  row.append(tag, val)
  list.append(row)
}

export function renderStandardUpgradeKeyTarget(target: HTMLElement, facts: StandardUpgradeKeyCardFacts): void {
  setRawText(target, "")
  const box = document.createElement("div")
  box.className = "compact-target"

  const name = document.createElement("div")
  name.className = "compact-secret-name"
  setRawText(name, facts.name)
  box.append(name)

  const meta = document.createElement("div")
  meta.className = "compact-fields"
  const kindChip = document.createElement("span")
  kindChip.className = "compact-field-chip"
  bindText(kindChip, facts.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey")
  meta.append(kindChip)

  if (facts.mode === "hd-seed" && facts.enabledAccountCount !== undefined) {
    const countChip = document.createElement("span")
    countChip.className = "compact-field-chip"
    bindText(
      countChip,
      facts.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: facts.enabledAccountCount },
    )
    meta.append(countChip)
  }
  box.append(meta)

  const addresses = document.createElement("div")
  addresses.className = "compact-address-list"
  if (facts.addresses.eth) appendAddressRow(addresses, "ETH", facts.addresses.eth)
  if (facts.addresses.btc_taproot) appendAddressRow(addresses, "BTC", facts.addresses.btc_taproot)
  if (facts.addresses.solana) appendAddressRow(addresses, "SOL", facts.addresses.solana)
  box.append(addresses)

  target.append(box)
}
