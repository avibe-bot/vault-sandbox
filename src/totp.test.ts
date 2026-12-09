import { describe, expect, it } from "vitest"
import { decodeBase32, disposeTotpSpec, formatTotpCode, generateTotpAt, MAX_TOTP_SECRET_BYTES, parseTotpSpec, type TotpSpec } from "./totp"

const enc = (s: string) => new TextEncoder().encode(s)

describe("vault-sandbox WebCrypto TOTP (RFC 6238)", () => {
  it("matches all 18 RFC 6238 Appendix B test vectors (SHA-1, SHA-256, SHA-512)", async () => {
    const sha1Spec: TotpSpec = { secret: enc("12345678901234567890"), algorithm: "SHA-1", digits: 8, period: 30 }
    const sha256Spec: TotpSpec = { secret: enc("12345678901234567890123456789012"), algorithm: "SHA-256", digits: 8, period: 30 }
    const sha512Spec: TotpSpec = { secret: enc("1234567890123456789012345678901234567890123456789012345678901234"), algorithm: "SHA-512", digits: 8, period: 30 }

    const vectors: Array<[number, string, string, string]> = [
      [59, "94287082", "46119246", "90693936"],
      [1_111_111_109, "07081804", "68084774", "25091201"],
      [1_111_111_111, "14050471", "67062674", "99943326"],
      [1_234_567_890, "89005924", "91819424", "93441116"],
      [2_000_000_000, "69279037", "90698825", "38618901"],
      [20_000_000_000, "65353130", "77737706", "47863826"],
    ]

    for (const [ts, e1, e256, e512] of vectors) {
      expect((await generateTotpAt(sha1Spec, ts)).code).toBe(e1)
      expect((await generateTotpAt(sha256Spec, ts)).code).toBe(e256)
      expect((await generateTotpAt(sha512Spec, ts)).code).toBe(e512)
    }
  })

  it("parses Base32 with spaces/hyphens/lowercase and otpauth://totp URIs", async () => {
    const b32 = parseTotpSpec("gezd-gnbv gy3t qojq gezd gnbv gy3t qojq===")
    const res = await generateTotpAt(b32, 59)
    expect(res.code).toBe("287082")
    expect(res.remainingSeconds).toBe(1)
    expect(res.expiresAtUnix).toBe(60)
    expect(formatTotpCode(res.code)).toBe("287 082")
    disposeTotpSpec(b32)
    expect(Array.from(b32.secret).every((b) => b === 0)).toBe(true)

    const uri = parseTotpSpec(
      "otpauth://totp/GitHub:alice%40example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&algorithm=SHA1&digits=8&period=30",
    )
    expect((await generateTotpAt(uri, 1_234_567_890)).code).toBe("89005924")
    expect(formatTotpCode("89005924")).toBe("8900 5924")
  })

  it("rejects hotp URIs and invalid inputs without echoing secrets", async () => {
    const sentinel = "JBSWY3DPEHPK3PXP"
    expect(() => parseTotpSpec(`otpauth://hotp/Test?secret=${sentinel}`)).toThrow(/only otpauth:\/\/totp/)
    expect(() => parseTotpSpec("")).toThrow()
    expect(() => parseTotpSpec("BAD!BASE32")).toThrow()
    expect(() => parseTotpSpec(`otpauth://totp/Test?secret=${sentinel}&algorithm=MD5`)).toThrow()
    expect(() => parseTotpSpec(`otpauth://totp/Test?secret=${sentinel}&digits=7`)).toThrow()
    expect(() => parseTotpSpec(`otpauth://totp/Test?secret=${sentinel}&period=0`)).toThrow()
    // Reject Unicode case-folding lookalikes (must be strict ASCII Base32).
    for (const nonAscii of ["ßßßß", "ﬁﬁﬁﬁ", "ſAAA", "KAAA"]) {
      expect(() => decodeBase32(nonAscii)).toThrow(/invalid Base32/)
    }
    // Reject impossible RFC 4648 Base32 unpadded lengths (mod 8 in {1, 3, 6}).
    for (const badLen of ["A", "ABC", "ABCDEF", "AAAAAAAAA", "AAAAAAAAAAA"]) {
      expect(() => decodeBase32(badLen)).toThrow(/invalid Base32 length/)
    }
    // Reject oversized decoded secrets before allocation.
    expect(() => decodeBase32("A".repeat(Math.ceil(((MAX_TOTP_SECRET_BYTES + 1) * 8) / 5) + 8))).toThrow(/exceeds maximum length/)
    // Reject non-finite or negative timestamps.
    const spec = parseTotpSpec(sentinel)
    await expect(generateTotpAt(spec, -1)).rejects.toThrow(/non-negative finite/)
    await expect(generateTotpAt(spec, Number.NaN)).rejects.toThrow(/non-negative finite/)
    await expect(generateTotpAt(spec, Number.POSITIVE_INFINITY)).rejects.toThrow(/non-negative finite/)
  })
})
