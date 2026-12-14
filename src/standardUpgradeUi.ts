import { bindText, setRawText } from "./i18n"
import type { AuthorizationCard } from "./authorizationPrompt"
import type { StandardUpgradeContext } from "./standardUpgrade"

// Minimal confirmation card for Standard-to-Protected conversion: renders ONLY
// signed context facts (action, secret name, and field count). Explanatory copy
// belongs once on the Avibe confirmation dialog before this ceremony opens.
export function standardUpgradeAuthorizationCard(
  context: StandardUpgradeContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  standardUpgrade: StandardUpgradeContext
  compact: true
  hideCancel?: boolean
} {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: context,
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function renderStandardUpgradeTarget(target: HTMLElement, context: StandardUpgradeContext): void {
  setRawText(target, "")
  const box = document.createElement("div")
  box.className = "compact-target"
  const name = document.createElement("div")
  name.className = "compact-secret-name"
  setRawText(name, context.target.name)
  box.append(name)

  const count = context.target.fields.length
  const meta = document.createElement("div")
  meta.className = "compact-fields"
  const chip = document.createElement("span")
  chip.className = "compact-field-chip"
  bindText(chip, count === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count })
  meta.append(chip)
  box.append(meta)

  target.append(box)
}
