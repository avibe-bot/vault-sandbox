import { t } from "./i18n"
import { appendDynamic, button, hideCard, i18nText, rawText, runExclusiveOperation, setElementText, showCard, status } from "./operationUi"
import type { RevealFieldType } from "./revealRequest"
import { disposeTotpSpec, formatTotpCode, generateTotpAt, parseTotpSpec, type TotpSpec } from "./totp"

/** One field of a protected secret, shown in the secure window. */
export type SecretRow = {
  /** The field name; undefined for an unlabelled default field. */
  label: string | undefined
  value: Uint8Array
  /** Optional display hint (`"totp"` renders a live RFC 6238 code and copies the code, never the seed). */
  fieldType?: RevealFieldType
  /** Strict: a passkey check before this row's Copy. */
  prepareCopy?: (signal: AbortSignal) => Promise<void>
}

const MASK = "••••••••"

function abortReason(signal: AbortSignal): Error {
  const reason = (signal as AbortSignal & { reason?: unknown }).reason
  return reason instanceof Error ? reason : new Error("operation-superseded")
}

/**
 * The whole secret in this window: one row per field, each with Copy. A single
 * value is shown at once; several are hidden until that row's Show. A hidden
 * value is never in the DOM, and Copy works without showing it. Resolves on
 * Done; every value buffer is wiped when the window settles.
 */
export function presentSecretRows(input: { name: string; rows: SecretRow[]; abortSignal?: AbortSignal; clipboard?: (text: string) => Promise<void> }): Promise<void> {
  return runExclusiveOperation(async (signal) => {
    const totpSpecs: TotpSpec[] = []
    const timers: Array<ReturnType<typeof setInterval>> = []
    try {
      if (signal.aborted) throw abortReason(signal)
      if (input.abortSignal?.aborted) throw abortReason(input.abortSignal)
      const single = input.rows.length === 1
      const allTotp = input.rows.length > 0 && input.rows.every((row) => row.fieldType === "totp")
      const r = showCard(
        allTotp ? "plaintext.totpTitle" : "plaintext.title",
        rawText(input.name),
        allTotp ? "plaintext.totpBody" : "plaintext.body",
      )
      const list = document.createElement("div")
      list.className = "secret-rows"
      // Only a Strict passkey step or a failed copy speaks here; "Copied" is the button itself.
      // Always present (an empty live region collapses by CSS) so its text is announced.
      const warning = status()
      warning.classList.add("secret-status")
      warning.setAttribute("role", "status")
      const say = (text: Parameters<typeof setElementText>[1] | null): void => {
        if (text === null) { warning.textContent = ""; return }
        setElementText(warning, text)
      }
      const write = input.clipboard ?? ((text: string) => navigator.clipboard.writeText(text))
      const copyButtons: Array<{ node: HTMLButtonElement; reset: () => void }> = []
      let settled = false
      let busy = false
      const controllers = new Set<AbortController>()
      const decode = (row: SecretRow): string => new TextDecoder().decode(row.value)

      for (const row of input.rows) {
        const item = document.createElement("div")
        item.className = "secret-row"
        const name = row.label ?? t("plaintext.valueLabel")
        const label = document.createElement("span")
        label.className = "secret-row-label"
        label.textContent = name
        const actions = document.createElement("div")
        actions.className = "secret-row-actions"

        if (row.fieldType === "totp") {
          const box = document.createElement("div")
          box.className = "secret-row-totp"
          let parsedSpec: TotpSpec | null = null
          try {
            parsedSpec = parseTotpSpec(decode(row))
            totpSpecs.push(parsedSpec)
          } catch {
            parsedSpec = null
          } finally {
            // Wipe raw seed bytes immediately; only the parsed spec remains until settle.
            row.value.fill(0)
          }

          const copy = button("plaintext.copy")
          copy.classList.add("secondary", "secret-row-button")
          copy.setAttribute("aria-label", t("plaintext.copyRow", { label: name }))

          if (!parsedSpec) {
            const invalid = document.createElement("span")
            invalid.className = "secret-row-totp-invalid"
            invalid.textContent = t("plaintext.totpInvalid")
            box.append(invalid)
            copy.disabled = true
          } else {
            const spec = parsedSpec
            const codeEl = document.createElement("span")
            codeEl.className = "secret-row-totp-code"
            const timerEl = document.createElement("span")
            timerEl.className = "secret-row-totp-timer"
            box.append(codeEl, timerEl)

            let lastCode = ""
            let lastRemaining = -1
            const refreshCode = (): Promise<void> => {
              if (settled) return Promise.resolve()
              const nowSecs = Math.floor(Date.now() / 1000)
              return generateTotpAt(spec, nowSecs).then((live) => {
                if (settled) return
                if (live.code !== lastCode) {
                  lastCode = live.code
                  codeEl.textContent = formatTotpCode(live.code)
                }
                if (live.remainingSeconds !== lastRemaining) {
                  lastRemaining = live.remainingSeconds
                  timerEl.textContent = t("plaintext.totpCountdown", { seconds: live.remainingSeconds })
                  if (live.remainingSeconds <= 5) timerEl.classList.add("secret-row-totp-timer-urgent")
                  else timerEl.classList.remove("secret-row-totp-timer-urgent")
                }
              }, () => {
                if (settled) return
                codeEl.textContent = ""
                timerEl.textContent = t("plaintext.totpInvalid")
              })
            }
            void refreshCode()
            timers.push(setInterval(() => { void refreshCode() }, 500))

            let prepared = !row.prepareCopy
            copyButtons.push({ node: copy, reset: () => {
              setElementText(copy, "plaintext.copy")
              copy.setAttribute("aria-label", t("plaintext.copyRow", { label: name }))
            } })
            copy.addEventListener("click", () => {
              if (settled || busy) return
              busy = true
              copy.disabled = true
              const controller = new AbortController()
              controllers.add(controller)
              const attempt = row.prepareCopy && !prepared
                ? row.prepareCopy(controller.signal).then(() => {
                    if (controller.signal.aborted || settled) return
                    prepared = true
                    say(single ? "plaintext.copyReady" : i18nText("plaintext.copyReadyRow", { label: name }))
                  })
                : generateTotpAt(spec, Math.floor(Date.now() / 1000))
                    .then((live) => {
                      if (controller.signal.aborted || settled) return
                      return write(live.code)
                    })
                    .then(() => {
                      if (controller.signal.aborted || settled) return
                      if (row.prepareCopy) prepared = false
                      for (const other of copyButtons) other.reset()
                      setElementText(copy, "plaintext.copied")
                      copy.setAttribute("aria-label", t("plaintext.copiedRow", { label: name }))
                      say(null)
                    })
              void attempt.then(
                () => undefined,
                () => { if (!controller.signal.aborted && !settled) say("plaintext.copyFailed") },
              ).finally(() => {
                controllers.delete(controller)
                busy = false
                if (!settled) copy.disabled = false
              })
            })
          }

          actions.append(copy)
          item.append(label, box, actions)
          list.append(item)
          continue
        }

        const value = document.createElement("pre")
        value.className = "secret-row-value plaintext"
        let shown = single
        const render = (): void => {
          value.textContent = ""
          if (shown) {
            value.textContent = decode(row)
            value.classList.remove("secret-row-hidden")
            return
          }
          // The bullets are decoration; assistive technology reads "Hidden".
          const mask = document.createElement("span")
          mask.setAttribute("aria-hidden", "true")
          mask.textContent = MASK
          const spoken = document.createElement("span")
          spoken.className = "secret-row-spoken"
          spoken.textContent = t("plaintext.hiddenValue")
          value.append(mask, spoken)
          value.classList.add("secret-row-hidden")
        }
        render()
        if (!single) {
          const toggle = button("plaintext.show")
          toggle.classList.add("secondary", "secret-row-button")
          toggle.setAttribute("aria-label", t("plaintext.showRow", { label: name }))
          toggle.addEventListener("click", () => {
            if (settled) return
            shown = !shown
            render()
            setElementText(toggle, shown ? "plaintext.hide" : "plaintext.show")
            toggle.setAttribute("aria-label", t(shown ? "plaintext.hideRow" : "plaintext.showRow", { label: name }))
          })
          actions.append(toggle)
        }
        const copy = button("plaintext.copy")
        copy.classList.add("secondary", "secret-row-button")
        copy.setAttribute("aria-label", t("plaintext.copyRow", { label: name }))
        let prepared = !row.prepareCopy
        copyButtons.push({ node: copy, reset: () => {
          setElementText(copy, "plaintext.copy")
          copy.setAttribute("aria-label", t("plaintext.copyRow", { label: name }))
        } })
        copy.addEventListener("click", () => {
          if (settled || busy) return
          busy = true
          copy.disabled = true
          const controller = new AbortController()
          controllers.add(controller)
          const attempt = row.prepareCopy && !prepared
            ? row.prepareCopy(controller.signal).then(() => {
                if (controller.signal.aborted || settled) return
                prepared = true
                say(single ? "plaintext.copyReady" : i18nText("plaintext.copyReadyRow", { label: name }))
              })
            : write(decode(row)).then(() => {
                if (controller.signal.aborted || settled) return
                if (row.prepareCopy) prepared = false
                for (const other of copyButtons) other.reset()
                setElementText(copy, "plaintext.copied")
                copy.setAttribute("aria-label", t("plaintext.copiedRow", { label: name }))
                say(null)
              })
          void attempt.then(
            () => undefined,
            () => { if (!controller.signal.aborted && !settled) say("plaintext.copyFailed") },
          ).finally(() => {
            controllers.delete(controller)
            busy = false
            if (!settled) copy.disabled = false
          })
        })
        actions.append(copy)
        item.append(label, value, actions)
        list.append(item)
      }
      const done = button("common.done")
      appendDynamic(r.card, list)
      appendDynamic(r.card, warning)
      appendDynamic(r.card, done)

      await new Promise<void>((resolve, reject) => {
        const settle = (callback: () => void): void => {
          if (settled) return
          settled = true
          for (const controller of controllers) controller.abort(new Error("operation-superseded"))
          signal.removeEventListener("abort", onAbort)
          input.abortSignal?.removeEventListener("abort", onExternalAbort)
          callback()
        }
        const onAbort = (): void => settle(() => reject(abortReason(signal)))
        const onExternalAbort = (): void => settle(() => reject(abortReason(input.abortSignal!)))
        signal.addEventListener("abort", onAbort, { once: true })
        input.abortSignal?.addEventListener("abort", onExternalAbort, { once: true })
        done.addEventListener("click", () => settle(resolve), { once: true })
      })
    } finally {
      for (const timer of timers) clearInterval(timer)
      for (const spec of totpSpecs) disposeTotpSpec(spec)
      for (const row of input.rows) row.value.fill(0)
      hideCard()
    }
  })
}
