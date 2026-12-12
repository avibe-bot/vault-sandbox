import { setRawText } from "./i18n"
import type { AuthorizationCard } from "./authorizationPrompt"
import type { StandardRevealContext } from "./standardReveal"

// Minimal confirmation card for Standard-tier owner reveal: entry name and one
// passkey button, with no explanatory paragraph. Built locally from the parsed
// context in both launcher and paired top-level window.
export function standardRevealAuthorizationCard(
  context: StandardRevealContext,
  options: { hideCancel?: boolean } = {},
): AuthorizationCard & {
  standardReveal: StandardRevealContext
  compact: true
  hideCancel?: boolean
} {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: context,
    compact: true,
    ...(options.hideCancel ? { hideCancel: true } : {}),
  }
}

export function renderStandardRevealTarget(target: HTMLElement, context: StandardRevealContext): void {
  setRawText(target, "")
  const box = document.createElement("div")
  box.className = "compact-target"
  const name = document.createElement("div")
  name.className = "compact-secret-name"
  setRawText(name, context.target.name)
  box.append(name)

  const showFields = context.target.fields.length > 1
    || (context.target.fields.length === 1 && context.target.fields[0] !== "value")
  if (showFields) {
    const fields = document.createElement("div")
    fields.className = "compact-fields"
    for (const field of context.target.fields) {
      const chip = document.createElement("span")
      chip.className = "compact-field-chip"
      setRawText(chip, field)
      fields.append(chip)
    }
    box.append(fields)
  }
  target.append(box)
}
