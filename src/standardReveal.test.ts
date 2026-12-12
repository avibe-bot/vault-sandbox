import { readFileSync } from "node:fs"
import { sha256 } from "@noble/hashes/sha2.js"
import { afterEach, describe, expect, it, vi } from "vitest"

import { setLocale, t } from "./i18n"
import { stableJson } from "./operationContext"
import { RpcError } from "./rpc"
import {
  STANDARD_REVEAL_DOMAIN,
  STANDARD_REVEAL_PURPOSE,
  parseStandardRevealContext,
  parseStandardRevealPayload,
  standardRevealAssertionOptions,
  standardRevealChallenge,
  standardRevealContextMessage,
  standardRevealRemainingMs,
  validateStandardRevealAssertion,
  type StandardRevealContext,
} from "./standardReveal"
import { bytesToBase64 } from "./vaultCrypto"

const vectorFile = JSON.parse(
  readFileSync(new URL("./fixtures/standard-reveal-wire-vectors.json", import.meta.url), "utf8"),
) as {
  domain: string
  vectors: Array<{
    name: string
    context: StandardRevealContext
    context_canonical_json: string
    challenge_sha256_hex: string
    challenge_base64url: string
  }>
}

const location = { origin: "https://sandbox.avibe.bot", hostname: "sandbox.avibe.bot" }
const validNow = Date.parse("2026-12-12T13:30:30.000Z")

function hex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")
}

function base64url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function makeAssertion(context: StandardRevealContext, overrides?: {
  rawId?: string
  challenge?: string
  origin?: string
  rpId?: string
  flags?: number
  type?: string
  crossOrigin?: boolean
}) {
  const rawIdB64 = overrides?.rawId ?? context.factors[0].credentialId
  const rawIdBytes = Uint8Array.from(atob(rawIdB64), (c) => c.charCodeAt(0))
  const authData = new Uint8Array(37)
  authData.set(sha256(new TextEncoder().encode(overrides?.rpId ?? context.rpId)))
  authData[32] = overrides?.flags ?? 0x05
  const clientData: Record<string, unknown> = {
    type: overrides?.type ?? "webauthn.get",
    challenge: overrides?.challenge ?? base64url(standardRevealChallenge(context)),
    origin: overrides?.origin ?? context.origin,
  }
  if (overrides?.crossOrigin !== undefined) clientData.crossOrigin = overrides.crossOrigin
  const clientBytes = new TextEncoder().encode(JSON.stringify(clientData))
  return {
    id: base64url(rawIdBytes),
    rawId: rawIdB64,
    type: "public-key",
    response: {
      clientDataJSON: bytesToBase64(clientBytes),
      authenticatorData: bytesToBase64(authData),
      signature: "AA==",
      userHandle: null,
    },
  }
}

describe("standard-reveal frozen wire contract", () => {
  afterEach(() => {
    vi.useRealTimers()
    setLocale("en")
  })

  it("matches every published deterministic wire vector", () => {
    expect(vectorFile.domain).toBe(STANDARD_REVEAL_DOMAIN)
    for (const vector of vectorFile.vectors) {
      const parsed = parseStandardRevealContext(vector.context, location, validNow)
      expect(stableJson(parsed)).toBe(vector.context_canonical_json)
      expect(standardRevealContextMessage(parsed)).toBe(`${STANDARD_REVEAL_DOMAIN}${vector.context_canonical_json}`)
      const digest = standardRevealChallenge(parsed)
      expect(hex(digest)).toBe(vector.challenge_sha256_hex)
      expect(base64url(digest)).toBe(vector.challenge_base64url)
    }
  })

  it("rejects unknown fields, origin/rp mismatch, unsorted fields, bad pubkey hash, and expiry/skew", () => {
    const base = vectorFile.vectors[0].context

    expect(() => parseStandardRevealPayload({ context: base, extra: true }, location)).toThrow(RpcError)
    expect(() => parseStandardRevealContext({ ...base, extra: 1 }, location, validNow)).toThrow(/unknown/)
    expect(() => parseStandardRevealContext({ ...base, purpose: "vault-signing-policy-downgrade" }, location, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext(base, { origin: "https://evil.example", hostname: "sandbox.avibe.bot" }, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext(base, { origin: "https://sandbox.avibe.bot", hostname: "evil.example" }, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext({ ...base, recipientPublicKeySha256: "ABCD".repeat(16) }, location, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext({ ...base, target: { ...base.target, fields: [] } }, location, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext({ ...base, target: { ...base.target, fields: ["username", "password"] } }, location, validNow)).toThrow(/sorted/)
    expect(() => parseStandardRevealContext({ ...base, target: { ...base.target, fields: ["value", "value"] } }, location, validNow)).toThrow(/sorted/)
    expect(() => parseStandardRevealContext({ ...base, target: { ...base.target, name: "BAD\nNAME" } }, location, validNow)).toThrow(RpcError)
    expect(() => parseStandardRevealContext({ ...base, factors: [] }, location, validNow)).toThrow(RpcError)

    // Expiry and clock skew fail closed with distinct retryable codes.
    expect(() => standardRevealRemainingMs(base, Date.parse(base.expiresAt))).toThrow(
      expect.objectContaining({ code: "standard_reveal_context_expired", retryable: true }),
    )
    expect(() => standardRevealRemainingMs(base, Date.parse(base.expiresAt) - 151_000)).toThrow(
      expect.objectContaining({ code: "standard_reveal_context_clock_skew", retryable: true }),
    )
  })

  it("builds UV-required assertion options with no PRF extensions", () => {
    vi.useFakeTimers()
    vi.setSystemTime(validNow)
    const context = vectorFile.vectors[0].context
    const options = standardRevealAssertionOptions(context)
    expect(options.rpId).toBe("sandbox.avibe.bot")
    expect(options.userVerification).toBe("required")
    expect(options.extensions).toBeUndefined()
    expect(options.timeout).toBe(90_000)
    expect(options.allowCredentials).toHaveLength(1)
  })

  it("validates a matching assertion and rejects swapped challenge, origin, rpId, UV flag, or factor", () => {
    vi.useFakeTimers()
    vi.setSystemTime(validNow)
    const context = vectorFile.vectors[0].context
    const valid = makeAssertion(context)
    expect(validateStandardRevealAssertion(valid, context)).toEqual(valid)

    expect(() => validateStandardRevealAssertion(makeAssertion(context, { challenge: "AAAA" }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
    expect(() => validateStandardRevealAssertion(makeAssertion(context, { origin: "https://evil.example" }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
    expect(() => validateStandardRevealAssertion(makeAssertion(context, { rpId: "evil.example" }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
    expect(() => validateStandardRevealAssertion(makeAssertion(context, { flags: 0x01 }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
    expect(() => validateStandardRevealAssertion(makeAssertion(context, { crossOrigin: true }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
    expect(() => validateStandardRevealAssertion(makeAssertion(context, { rawId: "AQIDBA==" }), context)).toThrow(
      expect.objectContaining({ code: "authorization_result_invalid" }),
    )
  })

  it("provides aligned minimal EN and ZH copy with no paragraph", () => {
    setLocale("en")
    expect(t("standardReveal.title")).toBe("View or copy value")
    expect(t("standardReveal.confirm")).toBe("Verify with passkey")
    setLocale("zh")
    expect(t("standardReveal.title")).toBe("查看或复制值")
    expect(t("standardReveal.confirm")).toBe("使用通行密钥验证")
    expect(STANDARD_REVEAL_PURPOSE).toBe("vault-standard-reveal")
  })
})
