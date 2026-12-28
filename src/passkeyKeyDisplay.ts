// Display names and phrasing for a vault's passkeys inside the security window
// (matching avibe/ui/design/kit/vault-keys.ts for zh and en). Purely for UI
// presentation — never trusted for cryptographic or authorization decisions.
import type { AppearanceLocale } from "./rpc"
import type { PasskeyProviderId } from "./passkeyProvider"

export type PasskeyDisplayInfo = {
  /** Known store ID, "unknown"/null when browser did not say, undefined for legacy unrecorded key. */
  providerId?: PasskeyProviderId | null
  /** ISO-8601 timestamp when the key was created (used when place is absent/unknown). */
  createdAt?: string
}

export const APPLE_PASSWORDS_ZH = "苹果「密码」"
export const APPLE_PASSWORDS_EN = "Apple Passwords"

export function providerDisplayPlace(
  providerId: PasskeyProviderId | null | undefined,
  locale: AppearanceLocale,
): string | null | undefined {
  if (providerId === undefined) return undefined
  if (providerId === null || providerId === "unknown") return null
  switch (providerId) {
    case "apple_passwords":
      return locale === "zh" ? APPLE_PASSWORDS_ZH : APPLE_PASSWORDS_EN
    case "1password":
      return "1Password"
    case "bitwarden":
      return "Bitwarden"
    case "dashlane":
      return "Dashlane"
    case "proton_pass":
      return "Proton Pass"
    case "keepassxc":
      return "KeePassXC"
    case "google_password_manager":
      return locale === "zh" ? "Google 密码管理工具" : "Google Password Manager"
    case "chrome_mac":
      return "Chrome"
    case "security_key":
      return locale === "zh" ? "硬件安全密钥" : "Hardware security key"
  }
}

export function isValidIsoDate(iso?: string): iso is string {
  if (typeof iso !== "string" || iso.length === 0) return false
  return Number.isFinite(Date.parse(iso))
}

export function isSameDay(a: string, b: string): boolean {
  if (!isValidIsoDate(a) || !isValidIsoDate(b)) return false
  return new Date(a).toDateString() === new Date(b).toDateString()
}

export function isCreatedToday(createdAt?: string, now = Date.now()): boolean {
  if (!isValidIsoDate(createdAt)) return false
  return isSameDay(createdAt, new Date(now).toISOString())
}

export function formatVaultDay(iso: string, locale: AppearanceLocale, now = Date.now()): string {
  const day = new Date(iso)
  const old = now - day.getTime() > 365 * 86_400_000
  const lang = locale === "zh" ? "zh-CN" : "en-US"
  const text = new Intl.DateTimeFormat(lang, {
    month: "long",
    day: "numeric",
    ...(old ? { year: "numeric" } : {}),
  }).format(day)
  return locale === "zh" ? text.replace(/\d+/g, " $& ").trim() : text
}

function formatClock(iso: string, locale: AppearanceLocale): string {
  const lang = locale === "zh" ? "zh-CN" : "en-US"
  return new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" }).format(new Date(iso))
}

function sameDayUnplacedClash(
  key: PasskeyDisplayInfo,
  beside: PasskeyDisplayInfo | null | undefined,
  locale: AppearanceLocale,
): boolean {
  if (!beside) return false
  const placeA = providerDisplayPlace(key.providerId, locale)
  const placeB = providerDisplayPlace(beside.providerId, locale)
  if (placeA || placeB) return false
  if (!isValidIsoDate(key.createdAt) || !isValidIsoDate(beside.createdAt)) return false
  return isSameDay(key.createdAt, beside.createdAt)
}

const LATIN_START = /^(?=[A-Za-z0-9])/
const LATIN_END = /(?<=[A-Za-z0-9])$/

/** Insert thin spacing where a Latin/digit place name meets Chinese text. */
export function setIntoZh(name: string): string {
  return name.replace(LATIN_START, " ").replace(LATIN_END, " ")
}

/**
 * The place a passkey takes up so a second one there is refused; null when
 * Avibe cannot tell. A legacy key from before places were recorded
 * (`providerId === undefined`) is treated as Apple Passwords for guidance.
 */
export function passkeyTakenPlace(
  key: PasskeyDisplayInfo | undefined,
  locale: AppearanceLocale,
): string | null {
  if (!key || key.providerId === undefined) {
    return locale === "zh" ? APPLE_PASSWORDS_ZH : APPLE_PASSWORDS_EN
  }
  const place = providerDisplayPlace(key.providerId, locale)
  if (!place) return null
  return locale === "zh" ? setIntoZh(place) : place
}

export function isAppleTakenPlace(key: PasskeyDisplayInfo | undefined): boolean {
  return !key || key.providerId === undefined || key.providerId === "apple_passwords"
}

/**
 * What a passkey is called everywhere: "1Password", "12 月 27 日建的通行密钥",
 * or "12 月 28 日 14:20 建的通行密钥".
 */
export function formatPasskeyName(
  key: PasskeyDisplayInfo | undefined,
  locale: AppearanceLocale,
  beside?: PasskeyDisplayInfo | null,
  now = Date.now(),
): string {
  if (!key) return locale === "zh" ? "现有通行密钥" : "your existing passkey"
  const place = providerDisplayPlace(key.providerId, locale)
  if (place) return place
  if (!isValidIsoDate(key.createdAt)) {
    return locale === "zh" ? "现有通行密钥" : "your existing passkey"
  }
  const day = formatVaultDay(key.createdAt, locale, now)
  if (locale === "zh") {
    return `${sameDayUnplacedClash(key, beside, locale) ? `${day} ${formatClock(key.createdAt, locale)} ` : day}建的通行密钥`
  }
  return sameDayUnplacedClash(key, beside, locale)
    ? `passkey created ${day} at ${formatClock(key.createdAt, locale)}`
    : `passkey created ${day}`
}

/** Inside a sentence: " 1Password ", "「12 月 27 日建的通行密钥」". */
export function formatPasskeyInText(
  key: PasskeyDisplayInfo | undefined,
  locale: AppearanceLocale,
  beside?: PasskeyDisplayInfo | null,
  now = Date.now(),
): string {
  if (!key) return locale === "zh" ? "另一把通行密钥" : "the other passkey"
  const place = providerDisplayPlace(key.providerId, locale)
  if (place) return locale === "zh" ? setIntoZh(place) : place
  const name = formatPasskeyName(key, locale, beside, now)
  return locale === "zh" ? `「${name}」` : `the ${name}`
}

/** As the thing acted on: "存在 1Password 里的那把" or "「12 月 27 日建的通行密钥」". */
export function formatPasskeyItself(
  key: PasskeyDisplayInfo | undefined,
  locale: AppearanceLocale,
  beside?: PasskeyDisplayInfo | null,
  now = Date.now(),
): string {
  if (!key) return locale === "zh" ? "旧通行密钥" : "the old passkey"
  const place = providerDisplayPlace(key.providerId, locale)
  if (place) {
    return locale === "zh" ? `存在${setIntoZh(place)}里的那把` : `the passkey in ${place}`
  }
  return formatPasskeyInText(key, locale, beside, now)
}

/** Short enough for a button: " 1Password ", " 12 月 27 日那把", " 14:20 那把". */
export function formatPasskeyShort(
  key: PasskeyDisplayInfo | undefined,
  locale: AppearanceLocale,
  beside?: PasskeyDisplayInfo | null,
  now = Date.now(),
): string {
  if (!key) return locale === "zh" ? "另一把" : "the other passkey"
  const place = providerDisplayPlace(key.providerId, locale)
  if (place) return locale === "zh" ? setIntoZh(place) : place
  if (!isValidIsoDate(key.createdAt)) {
    return locale === "zh" ? "另一把" : "the other passkey"
  }
  if (locale === "zh") {
    return sameDayUnplacedClash(key, beside, locale)
      ? ` ${formatClock(key.createdAt, locale)} 那把`
      : setIntoZh(`${formatVaultDay(key.createdAt, locale, now)}那把`)
  }
  return sameDayUnplacedClash(key, beside, locale)
    ? `the ${formatClock(key.createdAt, locale)} passkey`
    : `the ${formatVaultDay(key.createdAt, locale, now)} passkey`
}
