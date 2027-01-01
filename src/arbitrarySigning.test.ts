import { describe, expect, it, vi } from "vitest"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1, schnorr } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { encodeFunctionData, hashMessage, serializeTransaction, toRlp, verifyMessage } from "viem"
import {
  ARBITRARY_CONTENT_CONTEXT_KIND,
  BITCOIN_MESSAGE_CONTEXT_KIND,
  EIP191_CONTEXT_KIND,
  PROGRAM_LAYER_KEYS_PREFIX,
  RAW_DIGEST_CONTEXT_KIND,
  SOLANA_OFFCHAIN_CONTEXT_KIND,
  computeBip137Digest,
  computeBip322SimpleDigest,
  computeEip191Digest,
  decodeReadableText,
  extractCanonicalSignInHost,
  inspectProgramLayerKeysPreimage,
  parseEip7702Authorization,
  parseSignInMessage,
  parseSolanaOffchainMessage,
  verifyArbitraryOrMessageContext,
  verifyPreviousProgramLayerKeysEnvelope,
} from "./arbitrarySigning"
import { parseArbitrarySignCard, renderArbitrarySignCard } from "./arbitrarySignUi"
import { parseSigningReview, renderSigningReview } from "./signingReview"
import { prepareSignRequest, signPreparedRequest, signRequestChallenge } from "./signRequest"
import { signedOperationContextMessage, type SignedOperationContext } from "./operationContext"
import { confirmOperationInActiveSlot, runExclusiveOperation } from "./operationUi"
import { installCardDocument } from "./testDom"
import { signFixture, solanaSignFixture, syntheticTransfersMessage } from "./signTestFixtures"
import vectors from "./fixtures/protected-hd-codec-vectors.json"
import { hdEnvelopeFingerprint } from "./protectedHd"
import { sealHdWalletLocally } from "./protectedHdCustody"
import {
  buildWrapMeta,
  bytesToBase64,
  deriveSigningAddresses,
  generateSigningKey,
  protectRootMetadata,
  SIGN_SCHEME_ECDSA_SECP256K1_DER,
  SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE,
  SIGN_SCHEME_ED25519,
  SIGN_SCHEME_SCHNORR_SECP256K1_BIP340,
  SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH,
  taprootOutputKeyXOnly,
  withRootMetadata,
  type SignatureScheme,
} from "./vaultCrypto"
import { base58Encode } from "./solana/base58"

const utf8 = (s: string) => new TextEncoder().encode(s)
const RFC8032_TEST_SEED = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60"

async function makeSecpFixture() {
  const f = await signFixture(SIGN_SCHEME_ECDSA_SECP256K1_DER)
  const buildRequest = (scheme: SignatureScheme, signingContext: Record<string, unknown>, digest: string, reason?: string) => {
    const cloned = structuredClone(f.request) as unknown as {
      material: typeof f.request.material
      scheme: SignatureScheme
      signingContext: Record<string, unknown>
      context: SignedOperationContext
    }
    cloned.scheme = scheme
    cloned.signingContext = structuredClone(signingContext)
    cloned.context.requestId = crypto.randomUUID()
    cloned.context.display.sessionLabel = "Month-end check"
    if (reason) cloned.context.display.reason = reason
    cloned.context.release = {
      name: f.request.material.name,
      scheme,
      digest,
      publicKey: f.publicKey,
      signingContext: structuredClone(signingContext),
    }
    const daemonKey = new Uint8Array(32).fill(0x11)
    cloned.context.signature.value = bytesToBase64(ed25519.sign(utf8(signedOperationContextMessage(cloned.context)), daemonKey))
    return cloned
  }
  return { ...f, buildRequest }
}

async function makeEd25519Fixture() {
  const f = await solanaSignFixture("0102", RFC8032_TEST_SEED)
  const buildRequest = (signingContext: Record<string, unknown>, payload: { messageHex?: string; digest?: string }, reason?: string) => {
    const cloned = structuredClone(f.request) as unknown as {
      material: typeof f.request.material
      scheme: SignatureScheme
      signingContext: Record<string, unknown>
      context: SignedOperationContext
    }
    cloned.scheme = SIGN_SCHEME_ED25519
    cloned.signingContext = structuredClone(signingContext)
    cloned.context.requestId = crypto.randomUUID()
    if (reason) cloned.context.display.reason = reason
    cloned.context.release = {
      name: f.request.material.name,
      scheme: SIGN_SCHEME_ED25519,
      ...(payload.messageHex !== undefined ? { messageHex: payload.messageHex } : { digest: payload.digest }),
      publicKey: f.publicKey,
      signingContext: structuredClone(signingContext),
    }
    const daemonKey = new Uint8Array(32).fill(0x11)
    cloned.context.signature.value = bytesToBase64(ed25519.sign(utf8(signedOperationContextMessage(cloned.context)), daemonKey))
    return cloned
  }
  return { ...f, buildRequest }
}

function buildSolanaOffchainBytes(text: string, format: 0 | 1 | 2 = 1): Uint8Array {
  // Official Solana off-chain header bytes: raw 0xff followed by ASCII "solana offchain" (16 bytes).
  const header = new Uint8Array([0xff, ...utf8("solana offchain")])
  const body = utf8(text)
  const out = new Uint8Array(header.length + 4 + body.length)
  out.set(header, 0)
  out[header.length] = 0
  out[header.length + 1] = format
  out[header.length + 2] = body.length & 0xff
  out[header.length + 3] = (body.length >>> 8) & 0xff
  out.set(body, header.length + 4)
  return out
}

describe("Protected arbitrary signing (A / B / C + Steward 63551 + Deputy 63568 #1..#8)", () => {
  it("A & Deputy #7: SIWE & SIWS show canonical host (strips userinfo @, punycodes IDN), and raw Solana SIWS is A", async () => {
    const f = await makeSecpFixture()
    const ethAddr = deriveSigningAddresses(f.publicKey).eth!
    const siweText = [
      "app.example.org wants you to sign in with your Ethereum account:",
      ethAddr,
      "",
      "Sign in to Example App.",
      "",
      "URI: https://app.example.org/login",
      "Version: 1",
      "Chain ID: 1",
      "Nonce: abcdef123456",
      "Issued At: 2027-01-01T11:00:00Z",
    ].join("\n")
    const digest = computeEip191Digest(utf8(siweText))
    const prep = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, {
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(siweText)),
      digestAlgorithm: "eip191-personal-sign",
      digest,
    }, digest, "Log in to app.example.org"))
    expect(prep.verified.tier).toBe("understood")
    expect(prep.verified.arbitraryCard?.site).toBe("app.example.org")
    expect(prep.verified.arbitraryCard?.agent.why).toBe("Log in to app.example.org")
    expect(prep.verified.arbitraryCard?.effect?.tone).toBe("plain")
    // Strict postMessage card round-trip validation.
    parseArbitrarySignCard(JSON.parse(JSON.stringify(prep.verified.arbitraryCard)))
    const signed = await signPreparedRequest(prep, f.vmk, f.wrapMeta)
    expect(secp256k1.verify(hexToBytes(signed.signature), hexToBytes(digest), hexToBytes(f.publicKey), { prehash: false, lowS: true })).toBe(true)

    // Deputy #7, 63830 #5/#6 & Designer #5/#6/#9: "bank.com@evil.com" keeps plain effect AND stacks specific warnings,
    // "https://app.example.org" is valid EIP-4361, "localhost:3000" keeps its port, and IDN shows xn-- punycode!
    expect(extractCanonicalSignInHost("bank.com@evil.com")).toEqual({ host: "evil.com", hadUserInfoOrSpoof: true })
    expect(extractCanonicalSignInHost("https://app.example.org")).toEqual({ host: "app.example.org", hadUserInfoOrSpoof: false })
    expect(extractCanonicalSignInHost("localhost:3000")).toEqual({ host: "localhost:3000", hadUserInfoOrSpoof: false })
    expect(extractCanonicalSignInHost("аpple.com")?.host.startsWith("xn--")).toBe(true)

    // https:// prefix and localhost:3000 port both parse cleanly with zero warnings
    const httpsSiwe = siweText.replace("app.example.org wants", "https://app.example.org wants")
    const httpsRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(httpsSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(httpsSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(httpsRes.arbitraryCard?.site).toBe("app.example.org")
    expect(httpsRes.arbitraryCard?.effect).toEqual({ tone: "plain", text: "any.effect.siwe" })
    expect(httpsRes.arbitraryCard?.warnings).toBeUndefined()

    const portSiwe = siweText
      .replace("app.example.org wants", "localhost:3000 wants")
      .replace("https://app.example.org/login", "http://localhost:3000/login")
    const portRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(portSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(portSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(portRes.arbitraryCard?.site).toBe("localhost:3000")
    expect(portRes.arbitraryCard?.warnings).toBeUndefined()

    // Stacked sign-in warnings: userinfo spoof + mismatched URI host + wrong address all shown under plain effect!
    const multiWarnSiwe = siweText
      .replace("app.example.org wants", "bank.com@evil.com wants")
      .replace(ethAddr, "0x000000000000000000000000000000000000dead")
      .replace("https://app.example.org/login", "https://other.example/login")
    const multiWarnRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(multiWarnSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(multiWarnSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(multiWarnRes.arbitraryCard?.site).toBe("evil.com")
    expect(multiWarnRes.arbitraryCard?.effect).toEqual({ tone: "plain", text: "any.effect.siwe" })
    expect(multiWarnRes.arbitraryCard?.warnings).toEqual([
      "any.warn.siweUserInfo",
      { key: "any.warn.siweUriMismatch", params: { host: "other.example" } },
      "any.warn.siweAddrMismatch",
    ])
    parseArbitrarySignCard(JSON.parse(JSON.stringify(multiWarnRes.arbitraryCard)))

    // Deputy #7 & 63830 #5: broken sign-in ("begins like a sign-in and cannot be read to the end") shows NO spoofed site and says site unknown.
    const partialSiwe = "evil.com wants you to sign in with your Ethereum account:\nnot-an-address"
    expect(parseSignInMessage(partialSiwe)).toEqual({ status: "partial", chain: "ethereum" })
    const partialRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(partialSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(partialSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(partialRes.arbitraryCard?.site).toBeUndefined()
    expect(partialRes.arbitraryCard?.effect).toEqual({ tone: "warn", text: "any.warn.siweUnknownSite" })

    // Deputy #7 & Designer #8: Solana SIWS raw text over Ed25519 (no \xffsolana offchain header) is recognized as A with "Solana · sign-in message"!
    const fEd = await makeEd25519Fixture()
    const solAddr = base58Encode(hexToBytes(fEd.publicKey))
    const siwsText = [
      "jup.ag wants you to sign in with your Solana account:",
      solAddr,
      "",
      "Sign in to Jupiter.",
      "",
      "URI: https://jup.ag",
      "Nonce: n12345678",
    ].join("\n")
    const siwsHex = bytesToHex(utf8(siwsText))
    const prepSiws = prepareSignRequest(fEd.buildRequest({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: siwsHex,
      hashAlgorithm: "raw-ed25519",
    }, { messageHex: siwsHex }))
    expect(prepSiws.verified.tier).toBe("understood")
    expect(prepSiws.verified.arbitraryCard?.kind).toBe("any.kind.solSignIn")
    expect(prepSiws.verified.arbitraryCard?.site).toBe("jup.ag")
    expect(prepSiws.verified.arbitraryCard?.effect?.tone).toBe("plain")
    const sigSiws = await signPreparedRequest(prepSiws, fEd.vmk, fEd.wrapMeta)
    expect(ed25519.verify(hexToBytes(sigSiws.signature), utf8(siwsText), hexToBytes(fEd.publicKey))).toBe(true)
  })

  it("A: Bitcoin BIP-322 simple (P2TR & P2WPKH only; P2PKH rejected) and BIP-137 (P2PKH), plus Solana off-chain", async () => {
    const f = await makeSecpFixture()
    const msg = utf8("Sign in to Bitcoin site at 2027-01-01")
    const msgHex = bytesToHex(msg)

    // BIP-322 simple P2TR -> schnorr-secp256k1-bip341-keypath
    const p2trDigest = computeBip322SimpleDigest(msg, f.publicKey, "p2tr")
    const prepP2tr = prepareSignRequest(f.buildRequest(SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH, {
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip322-simple",
      network: "bitcoin",
      addressType: "p2tr",
      messageHex: msgHex,
      digestAlgorithm: "bip322-simple-p2tr",
      digest: p2trDigest,
    }, p2trDigest))
    expect(prepP2tr.verified.tier).toBe("understood")
    const sigP2tr = await signPreparedRequest(prepP2tr, f.vmk, f.wrapMeta)
    expect(schnorr.verify(hexToBytes(sigP2tr.signature), hexToBytes(p2trDigest), taprootOutputKeyXOnly(f.publicKey))).toBe(true)

    // BIP-322 simple P2WPKH -> ecdsa-secp256k1-der
    const p2wpkhDigest = computeBip322SimpleDigest(msg, f.publicKey, "p2wpkh")
    const prepP2wpkh = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip322-simple",
      network: "bitcoin",
      addressType: "p2wpkh",
      messageHex: msgHex,
      digestAlgorithm: "bip322-simple-p2wpkh",
      digest: p2wpkhDigest,
    }, p2wpkhDigest))
    expect(prepP2wpkh.verified.tier).toBe("understood")
    const sigP2wpkh = await signPreparedRequest(prepP2wpkh, f.vmk, f.wrapMeta)
    expect(secp256k1.verify(hexToBytes(sigP2wpkh.signature), hexToBytes(p2wpkhDigest), hexToBytes(f.publicKey), { prehash: false, lowS: true, format: "der" })).toBe(true)

    // Deputy 63568: BIP-322 simple MUST reject P2PKH (no witness stack; use BIP-137!)
    expect(() => prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip322-simple",
      network: "bitcoin",
      addressType: "p2pkh",
      messageHex: msgHex,
      digestAlgorithm: "bip322-simple-p2pkh",
      digest: "00".repeat(32),
    }, "00".repeat(32)))).toThrow(/BIP-322 simple requires a SegWit or Taproot/)

    // BIP-137 Legacy P2PKH -> ecdsa-secp256k1-recoverable
    const bip137Digest = computeBip137Digest(msg)
    const prep137 = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, {
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip137",
      network: "bitcoin",
      addressType: "p2pkh",
      messageHex: msgHex,
      digestAlgorithm: "bip137-bitcoin-message",
      digest: bip137Digest,
    }, bip137Digest))
    expect(prep137.verified.tier).toBe("understood")
    const sig137 = await signPreparedRequest(prep137, f.vmk, f.wrapMeta)
    expect(secp256k1.verify(hexToBytes(sig137.signature), hexToBytes(bip137Digest), hexToBytes(f.publicKey), { prehash: false, lowS: true })).toBe(true)

    // Solana off-chain message
    const fEd = await makeEd25519Fixture()
    const rawOffchain = buildSolanaOffchainBytes("Sign in to Solana dApp", 1)
    expect(parseSolanaOffchainMessage(rawOffchain)).not.toBeNull()
    const prepOff = prepareSignRequest(fEd.buildRequest({ kind: SOLANA_OFFCHAIN_CONTEXT_KIND, messageHex: bytesToHex(rawOffchain) }, { messageHex: bytesToHex(rawOffchain) }))
    expect(prepOff.verified.tier).toBe("understood")
    const sigOff = await signPreparedRequest(prepOff, fEd.vmk, fEd.wrapMeta)
    expect(ed25519.verify(hexToBytes(sigOff.signature), rawOffchain, hexToBytes(fEd.publicKey))).toBe(true)
  })

  it("Deputy #6 & Designer #2: program-layer keys list enforces byte-for-byte canonical JSON, diffs by public_key, and warns on missing prev or version gap", async () => {
    const f = await makeSecpFixture()
    const layer1 = generateSigningKey("secp256k1")
    const layer2 = generateSigningKey("secp256k1")

    // Exact Python canonical JSON (`sort_keys=True, separators=(",", ":")`)
    const payload1 = `{"keys":[{"key_id":"program-layer-1","public_key":"${layer1.publicKey}"}],"kind":"keys","schema_version":1,"version":1}`
    const preimage1 = utf8(`${PROGRAM_LAYER_KEYS_PREFIX}${payload1}`)
    const digest1 = bytesToHex(sha256(preimage1))
    const prep1 = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(preimage1),
      hashAlgorithm: "sha256",
      contentName: "keys.json",
      digest: digest1,
    }, digest1))
    expect(prep1.verified.tier).toBe("understood")
    expect(prep1.verified.arbitraryCard?.effect?.tone).toBe("plain")
    expect(prep1.verified.arbitraryCard?.keys?.against).toBe("any.against.first")
    const sig1 = await signPreparedRequest(prep1, f.vmk, f.wrapMeta)

    // Non-canonical JSON (extra space or duplicate key or unsorted top-level keys) -> Card C!
    const nonCanonical = utf8(`${PROGRAM_LAYER_KEYS_PREFIX}{"schema_version":1,"kind":"keys","version":1,"keys":[{"key_id":"program-layer-1","public_key":"${layer1.publicKey}"}]}`)
    const resNonCanon = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(nonCanonical),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(nonCanonical)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(resNonCanon.tier).toBe("partial-tx-caution")
    expect(resNonCanon.arbitraryCard?.cautionConfirm).toBe(true)

    // Version 2 with root-signed v1 AND same key_id swapped to different public_key -> plain A, shows 1 new + 1 gone!
    const prevEnv = JSON.stringify({ schema_version: 1, key_id: "root-1", payload: bytesToBase64(utf8(payload1)), signature: sig1.signature })
    const payload2 = `{"keys":[{"key_id":"program-layer-1","public_key":"${layer2.publicKey}"}],"kind":"keys","schema_version":1,"version":2}`
    const preimage2 = utf8(`${PROGRAM_LAYER_KEYS_PREFIX}${payload2}`)
    const digest2 = bytesToHex(sha256(preimage2))
    const prep2 = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(preimage2),
      hashAlgorithm: "sha256",
      previousSignedKeysEnvelope: prevEnv,
      digest: digest2,
    }, digest2))
    expect(prep2.verified.tier).toBe("understood")
    expect(prep2.verified.arbitraryCard?.effect?.tone).toBe("plain")
    expect(prep2.verified.arbitraryCard?.keys?.list).toEqual([
      { name: "program-layer-1", publicKey: layer2.publicKey, change: "new" },
      { name: "program-layer-1", publicKey: layer1.publicKey, change: "gone" },
    ])

    // Deputy #6, Designer #9 & Product #7: version 2 WITHOUT previous list keeps plain effect and puts warning under it (no grey against line)!
    const prep2NoPrev = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(preimage2),
      hashAlgorithm: "sha256",
      digest: digest2,
    }, digest2))
    expect(prep2NoPrev.verified.arbitraryCard?.effect).toEqual({ tone: "plain", text: "any.effect.layerKeys" })
    expect(prep2NoPrev.verified.arbitraryCard?.warnings).toEqual(["any.warn.keyListNoPrev"])
    expect(prep2NoPrev.verified.arbitraryCard?.keys?.against).toBeUndefined()

    // Deputy #6, Designer #9 & Product #7: version 3 compared with version 1 (gap!) keeps plain effect and warns under it!
    const payload3 = `{"keys":[{"key_id":"program-layer-1","public_key":"${layer2.publicKey}"}],"kind":"keys","schema_version":1,"version":3}`
    const preimage3 = utf8(`${PROGRAM_LAYER_KEYS_PREFIX}${payload3}`)
    const digest3 = bytesToHex(sha256(preimage3))
    const prep3Gap = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(preimage3),
      hashAlgorithm: "sha256",
      previousSignedKeysEnvelope: prevEnv,
      digest: digest3,
    }, digest3))
    expect(prep3Gap.verified.arbitraryCard?.effect).toEqual({ tone: "plain", text: "any.effect.layerKeys" })
    expect(prep3Gap.verified.arbitraryCard?.warnings).toEqual([{ key: "any.warn.keyListGap", params: { version: 1 } }])
    expect(prep3Gap.verified.arbitraryCard?.keys?.against).toBeUndefined()

    // Designer #1 & #3: unreadable / non-canonical key list uses Product #3 heavy words AND shows readable text whole (no "not text")!
    expect(resNonCanon.arbitraryCard?.effect).toEqual({
      tone: "heavy",
      lead: "any.heavy.unreadLayerLead",
      text: "any.heavy.unreadLayerText",
    })
    expect(resNonCanon.arbitraryCard?.content?.text).toContain(PROGRAM_LAYER_KEYS_PREFIX)
    expect(resNonCanon.arbitraryCard?.rows.some((r) => r.label === "any.row.size")).toBe(false)

    // Deputy 63830 #4 & Codex: UTF-8 BOM (`ef bb bf`) before JSON payload is NOT silently stripped -> partial / C!
    const bomKeyList = new Uint8Array([...utf8(PROGRAM_LAYER_KEYS_PREFIX), 0xef, 0xbb, 0xbf, ...utf8(payload1)])
    expect(inspectProgramLayerKeysPreimage(bomKeyList).status).toBe("partial")
    const bomRes = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(bomKeyList),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(bomKeyList)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(bomRes.tier).toBe("partial-tx-caution")
    expect(bomRes.arbitraryCard?.content?.text.charCodeAt(PROGRAM_LAYER_KEYS_PREFIX.length)).toBe(0xfeff)

    // Steward 63551: verify the actual public v1 `desktop/program-layer/keys.json` envelope from avibe master
    // against its actual public root key from `desktop/program-layer/roots.json`.
    const realRootPub = "038c1aac0604aa08334105f9ab2b4f15c1c1409d6a94a207309e300f86b73c2662"
    const realV1Envelope = `{"schema_version":1,"key_id":"program-layer-root-1","payload":"eyJrZXlzIjpbeyJrZXlfaWQiOiJwcm9ncmFtLWxheWVyLTEiLCJwdWJsaWNfa2V5IjoiMDM3NmRjNDdiZTdhMDhjODMxMTc3MmQ5OTZiZWU1MDI1YjIwNjExMjM2YTcwYzE5MWI5OGYzZDRkNWRkNGIxNjEwIn1dLCJraW5kIjoia2V5cyIsInNjaGVtYV92ZXJzaW9uIjoxLCJ2ZXJzaW9uIjoxfQ==","signature":"30440220726a355a229b0be75063b61776e7be3f6dadd5812571a1cadf214953bc67f7ac022019ce530d0d02e0edb09eda6feae795b53c971ea0ba75623e236ef82fcd668741"}`
    expect(verifyPreviousProgramLayerKeysEnvelope(realV1Envelope, realRootPub)).toEqual({
      version: 1,
      keys: [{ key_id: "program-layer-1", public_key: "0376dc47be7a08c8311772d996bee5025b20611236a70c191b98f3d4d5dd4b1610" }],
    })
  })

  it("Steward 63551 & Deputy #1, #2, #3, #4: EIP-7702 (0x05), <0x80+RLP, UTF-8-valid legacy EVM tx, 0x19 0x00, hand-prefixed TapSighash, BIP-143/legacy sighash with any hashType", async () => {
    const f = await makeSecpFixture()

    // 1. Steward 63551 & Deputy #1: EIP-7702 `0x05 || rlp([chain_id=0, contract, nonce=1])` -> dedicated EIP-7702 Card C!
    const contractAddr = "0x1111111111111111111111111111111111111111"
    const authRlp = toRlp(["0x", contractAddr, "0x01"])
    const eip7702Bytes = new Uint8Array([0x05, ...hexToBytes(authRlp.slice(2))])
    expect(parseEip7702Authorization(eip7702Bytes)).toEqual({
      chainId: 0n,
      contractAddress: contractAddr,
      nonce: 1n,
    })
    const res7702 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip7702Bytes),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip7702Bytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(res7702.tier).toBe("eip7702-delegation")
    expect(res7702.arbitraryCard?.cautionConfirm).toBe(true)
    expect(res7702.arbitraryCard?.kind).toBe("any.kind.eip7702")
    expect(res7702.arbitraryCard?.rows.some((r) => r.after === "any.row.chainEvery")).toBe(true)

    // 2. Steward & Deputy #1: future unknown typed byte (e.g. 0x09) + canonical RLP list -> Card C!
    const futureTyped = new Uint8Array([0x09, ...hexToBytes(toRlp(["0x01", "0x02", "0x03"]).slice(2))])
    const resFuture = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(futureTyped),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(futureTyped)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resFuture.tier).toBe("partial-tx-caution")
    expect(resFuture.arbitraryCard?.cautionConfirm).toBe(true)

    // 3. Deputy #2: UTF-8-valid legacy EVM transaction WITHOUT chainId (`0xe9 ...` that literally decodes as valid UTF-8!).
    // 20-byte recipient with all ASCII bytes (0x31..0x31), gasPrice `0x3b9aca00` -> replaced with UTF-8-valid gasPrice `0x77777777`
    // and valid UTF-8 RLP list prefix: 0xe2 0x80 0x84 ... (`U+2004` THREE-PER-EM SPACE = `0xe2 0x80 0x84`!).
    // Payload: nonce=0 (0x80), gasPrice=4 bytes (0x84 0x31 0x31 0x31 0x31), gas=2 bytes (0x82 -> wait: 0x82 is UTF-8 cont byte after 0xc2..0xdf!).
    // Build exact UTF-8-valid 6-item RLP legacy tx:
    // listLen = 34 => prefix 0xe2 (3-byte UTF-8 lead!), followed by 0x80 (nonce=0, cont 1), 0x84 (4-byte gasPrice, cont 2) -> U+2004!
    // gasPrice=0x31313131 (ASCII), gas=0x52 (1 byte ASCII 'R'), to=20 bytes (0x94? wait 0x94 is cont byte -> precede with 0xc2? No, 1-byte value 0x7f is ASCII, 0x80 is cont!).
    // Construct: [nonce=0 (0x80), gasPrice=4B (0x84 31 31 31 31), gas=1B (0x52), to=20B (preceded by 0x94: needs 2-byte lead before it? No: put nonce=0x80, gasPrice=0x84+4B, gas=0x82...):
    // Actually: `0xe2 0x80 0x84` (U+2004) + 4B ASCII gasPrice + `0x52` (gas=82) + `0x94`? We make `gas` end with `0xc2` (2-byte UTF-8 lead) so `0xc2 0x94` is valid UTF-8 U+0094!
    // Wait: `0xe3` = list of 35 bytes:
    //   [nonce=0 (0x80), gasPrice=4B (0x84 0x31 0x31 0x31 0x31), gas=0x01c2 (3B: 0x82? no 0x82 is cont -> put 2-byte gas inside? Let's use `nonce=0 (0x80), gasPrice=0x01 (0x01), gas=0x01 (0x01)`? No!)
    // Exact valid UTF-8 6-item legacy RLP tx:
    //   list prefix 0xe1 (33 bytes): 0xe1 0x80 0x81 => U+1001!
    //     item 0 (nonce): 0x80 (0)
    //     item 1 (gasPrice): 0x81 0xc2 => 1-byte string 0xc2 (valid canonical RLP for 1 byte >= 0x80!), WAIT: 0xc2 followed by 0x94 (item 3's 20-byte prefix) if item 2 is omitted — let item 2 (gas) = 0x81 0xc2!
    //   Check exact bytes of `[0x00, 0x01, 0xc2, 0x31*20, 0x01, 0x00]`:
    //     0x80 (1B), 0x01 (1B), 0x81 0xc2 (2B), 0x94 + 0x31*20 (21B), 0x01 (1B), 0x80 (1B) -> total = 27B -> prefix 0xdb (2-byte lead: 0xdb 0x80 = U+06C0!)
    //     item 1 = 0x01 (ASCII)
    //     item 2 = 0x81 0xc2 -> wait 0x81 needs a lead before it! Make item 1 = `0x81 0xc2`? Even simpler:
    //     prefix 0xdc (28 bytes): 0xdc 0x80 (U+0700! item 0 = 0x80 = nonce 0)
    //     item 1 (gasPrice): 0x7f (1B ASCII) -> wait then 0x94 needs a lead. Put `0xc2` as last byte of item 2!
    //     Specifically: item 0 = 0x80 (nonce=0), item 1 = 0x41 (gasPrice=65), item 2 = 0x42 (gas=66) -> 0x94 still needs a lead!
    //     Put item 2 = `0x81 0xc2`? Needs lead before 0x81 -> make item 1 = `0x81 0xc2`? Still needs lead before 0x81.
    //     Use 3-byte UTF-8 prefix 0xe2 (34 bytes): 0xe2 0x80 0x84 (U+2004!)
    //       item 0: 0x80 (nonce=0)
    //       item 1: 0x84 0x31 0x31 0x31 0xc2 (4-byte gasPrice ending in 0xc2 -> 2-byte lead!)
    //       item 2: 0x82 0x31 0xc2 (2-byte gas starting with 0x82 cont -> U+0082! ending in 0xc2 -> 2-byte lead!)
    //       item 3: 0x94 + 20x 0x31 (20-byte recipient! 0xc2 0x94 = U+0094!)
    //       item 4: 0x31 (value=49, ASCII)
    //       item 5: 0x01 (data=0x01, 1 byte ASCII -> wait empty data is 0x80; with 0xc2 as value -> 0xc2 0x80 = U+0080!)
    //       Wait: value = `0x81 0xc2`? No, value = 2 bytes? Make value = `0x31` (1B) + data = `0x32` (1B)!
    //       Total inner bytes: 1 + 5 + 3 + 21 + 1 + 1 = 32 bytes -> prefix 0xe0? (0xe0 0x80 is overlong UTF-8!)
    //       Add 3 bytes to data (4 bytes total, or 2 bytes to gasPrice = 6 bytes -> 0x86):
    //       item 0: 0x80 (1B), item 1: 0x86 0x31*5 0xc2 (7B), item 2: 0x82 0x31 0xc2 (3B), item 3: 0x94 0x31*20 (21B), item 4: 0x31 (1B), item 5: 0x32 (1B) => total = 34 bytes => prefix `0xe2`!
    //       UTF-8 sequence: `0xe2 0x80 0x86` (U+2006!), `0x31*5`, `0xc2 0x82` (U+0082!), `0x31`, `0xc2 0x94` (U+0094!), `0x31*20`, `0x31`, `0x32` -> 100% VALID STRICT UTF-8!!
    const utf8LegacyHex = toRlp(["0x", "0x3131313131c2", "0x31c2", "0x3131313131313131313131313131313131313131", "0x31", "0x32"])
    const utf8LegacyBytes = hexToBytes(utf8LegacyHex.slice(2))
    // Prove these exact RLP legacy tx bytes literally decode as valid UTF-8!
    expect(() => new TextDecoder("utf-8", { fatal: true }).decode(utf8LegacyBytes)).not.toThrow()
    const resLegacyNoChain = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(utf8LegacyBytes),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(utf8LegacyBytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resLegacyNoChain.tier).toBe("partial-tx-caution")
    expect(resLegacyNoChain.arbitraryCard?.cautionConfirm).toBe(true)
    expect(resLegacyNoChain.arbitraryCard?.kind).toBe("any.kind.unreadEvm")

    // 4. Steward 63551 & Deputy #4: `0x19 0x00 || validatorAddress || data` -> Card C (eip191-validator-data)!
    const eip191v0 = new Uint8Array([0x19, 0x00, ...hexToBytes("22".repeat(20)), ...utf8("safe-order")])
    const resV0 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip191v0),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip191v0)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resV0.tier).toBe("eip191-validator-data")
    expect(resV0.arbitraryCard?.cautionConfirm).toBe(true)
    expect(resV0.arbitraryCard?.kind).toBe("any.kind.eip191Validator")

    // Any other `0x19` byte sequence (e.g. `0x19 0x45` without valid EIP-191 length) -> Card C!
    const other19 = utf8("\x19Ethereum Signed Message:\n999short")
    const resOther19 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(other19),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(other19)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resOther19.tier).toBe("partial-tx-caution")
    expect(resOther19.arbitraryCard?.cautionConfirm).toBe(true)

    // 5. Deputy #3: hand-written doubled `SHA256("TapSighash") || SHA256("TapSighash") || payload` under plain `sha256` -> Card C!
    const tagHash = sha256(utf8("TapSighash"))
    const handTagged = new Uint8Array([...tagHash, ...tagHash, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00])
    const resHandTagged = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(handTagged),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(handTagged)),
    }, SIGN_SCHEME_SCHNORR_SECP256K1_BIP340, f.publicKey)
    expect(resHandTagged.tier).toBe("partial-tx-caution")
    expect(resHandTagged.arbitraryCard?.cautionConfirm).toBe(true)
    expect(resHandTagged.arbitraryCard?.kind).toBe("any.kind.unreadBitcoin")

    // 6. Deputy #3: BIP-143 preimage with non-standard sighash type `0x41` (SIGHASH_FORKID) -> Card C!
    const bip143ForkId = new Uint8Array(4 + 32 + 32 + 36 + 1 + 25 + 8 + 4 + 32 + 4 + 4)
    bip143ForkId[0] = 2 // nVersion = 2
    bip143ForkId[104] = 25 // scriptCode CompactSize = 25
    bip143ForkId[bip143ForkId.length - 4] = 0x41 // non-standard nHashType
    const resBip143 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(bip143ForkId),
      hashAlgorithm: "sha256d",
      digest: bytesToHex(sha256(sha256(bip143ForkId))),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(resBip143.tier).toBe("partial-tx-caution")
    expect(resBip143.arbitraryCard?.cautionConfirm).toBe(true)

    // 7. Deputy #5: readable text forbids control characters except \t and \n (plus \r\n)
    expect(decodeReadableText(utf8("hello\tworld\nnext\r\nline"))).not.toBeNull()
    expect(decodeReadableText(new Uint8Array([0x41, 0x07, 0x42]))).toBeNull() // BEL 0x07 -> NOT readable!
    expect(decodeReadableText(utf8("  0x" + "AB".repeat(32) + "\n"))).not.toBeNull()
    const trimmedUpperHash = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(utf8("  0x" + "AB".repeat(32) + "\n")),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(utf8("  0x" + "AB".repeat(32) + "\n"))),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(trimmedUpperHash.tier).toBe("hash-like-content")
    expect(trimmedUpperHash.arbitraryCard?.cautionConfirm).toBe(true)
  })

  it("Deputy #8: whole EVM or Solana transaction under a foreign hash is SHOWN TRANSLATED (with C warning), not 'Avibe cannot read'", async () => {
    const fSecp = await makeSecpFixture()
    const fEd = await makeEd25519Fixture()

    const rawEvmHex = serializeTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 4,
      maxFeePerGas: 20_000_000_000n,
      maxPriorityFeePerGas: 1_000_000_000n,
      gas: 21_000n,
      to: "0x2222222222222222222222222222222222222222",
      value: 500_000_000_000_000_000n,
      data: "0x",
    })
    const rawEvmBytes = hexToBytes(rawEvmHex.slice(2))
    // Under real keccak256 -> translated EVM tx + disguised warning!
    const promoted = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: rawEvmHex.slice(2),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(rawEvmBytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, fSecp.publicKey)
    expect(promoted.tier).toBe("understood")
    expect(promoted.review?.kind).toBe("review.kind.evmTransaction")
    expect(promoted.review?.warnings).toContain("review.warning.disguisedTransfer")

    // Under FOREIGN hash (sha256) -> STILL shows translated EVM tx (`review.kind.evmTransaction`) + cautionConfirm=true!
    const foreignEvm = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: rawEvmHex.slice(2),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(rawEvmBytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, fSecp.publicKey)
    expect(foreignEvm.tier).toBe("partial-tx-caution")
    expect(foreignEvm.review?.kind).toBe("review.kind.evmTransaction")
    expect(foreignEvm.review?.cautionConfirm).toBe(true)

    // Real Solana tx under secp256k1 sha256 -> STILL shows translated Solana transfer + cautionConfirm=true!
    const solMsgHex = syntheticTransfersMessage(["sol"]).messageHex
    const solBytes = hexToBytes(solMsgHex)
    const foreignSol = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: solMsgHex,
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(solBytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, fSecp.publicKey)
    expect(foreignSol.tier).toBe("partial-tx-caution")
    expect(foreignSol.review?.kind).toBe("review.kind.solanaSystemTransfer")
    expect(foreignSol.review?.cautionConfirm).toBe(true)

    // Same Solana tx under real Ed25519 -> translated + disguisedTransfer warning!
    const promotedSol = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: solMsgHex,
      hashAlgorithm: "raw-ed25519",
    }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(promotedSol.tier).toBe("understood")
    expect(promotedSol.review?.kind).toBe("review.kind.solanaSystemTransfer")
    expect(promotedSol.review?.warnings).toContain("review.warning.disguisedTransfer")
  })

  it("C & UI: raw-digest-v1 sets body.any-cancel-first, focuses Cancel, labels Confirm 'Sign anyway', binds tier into challenge for ALL 5 kinds, and forbids Ed25519", async () => {
    const fSecp = await makeSecpFixture()
    const fEd = await makeEd25519Fixture()
    const digest = "99".repeat(32)

    expect(() => prepareSignRequest(fEd.buildRequest({ kind: RAW_DIGEST_CONTEXT_KIND, digest }, { digest }))).toThrow(/Ed25519|raw digest/)

    for (const scheme of [
      SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE,
      SIGN_SCHEME_ECDSA_SECP256K1_DER,
      SIGN_SCHEME_SCHNORR_SECP256K1_BIP340,
      SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH,
    ] as SignatureScheme[]) {
      const prep = prepareSignRequest(fSecp.buildRequest(scheme, { kind: RAW_DIGEST_CONTEXT_KIND, digest }, digest, "Sign gateway request"))
      expect(prep.verified.tier).toBe("digest-only")
      expect(prep.verified.arbitraryCard?.cautionConfirm).toBe(true)
      expect(prep.verified.arbitraryCard?.confirmLabel).toBe("sign.confirmAnyway")
      expect(bytesToHex(signRequestChallenge(prep.request, "digest-only"))).not.toBe(bytesToHex(signRequestChallenge(prep.request, "understood")))
      const signed = await signPreparedRequest(prep, fSecp.vmk, fSecp.wrapMeta)
      expect(signed.signature.length).toBeGreaterThan(64)
    }

    const dom = installCardDocument((name, value) => vi.stubGlobal(name, value))
    try {
      const prep = prepareSignRequest(fSecp.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, { kind: RAW_DIGEST_CONTEXT_KIND, digest }, digest, "Sign gateway request"))
      const promise = runExclusiveOperation((signal) =>
        confirmOperationInActiveSlot({
          title: "sign.title",
          subtitle: { text: fSecp.request.material.name },
          arbitraryCard: prep.verified.arbitraryCard,
          confirmLabel: prep.verified.arbitraryCard?.confirmLabel ?? "sign.confirm",
        }, signal),
      )
      await Promise.resolve()
      expect(dom.body.classList.contains("any-cancel-first")).toBe(true)
      const buttons = dom.footer.querySelectorAll("button")
      expect(buttons.length).toBe(2)
      const [cancelBtn, confirmBtn] = buttons
      expect(cancelBtn.focused).toBe(true)
      expect(confirmBtn.textContent).toBe("Sign anyway")
      expect(dom.content.querySelector(".any-heavy")).not.toBeNull()
      expect(dom.content.querySelector(".any-agent")).not.toBeNull()
      cancelBtn.click()
      await expect(promise).rejects.toThrow("operation-cancelled")
      expect(dom.body.classList.contains("any-cancel-first")).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it("HD wallets: supports BIP-322 Taproot, EVM arbitrary text with inline U+XXXX pills, Solana SIWS/arbitrary, and rejects C for Solana", async () => {
    const vector = vectors.cases[0]
    const name = "PUBLIC_HD"
    const vmk = new Uint8Array(32).fill(0x44)
    const daemonKey = new Uint8Array(32).fill(0x11)
    const rootMetadata = { daemon: { verificationKeys: [{ alg: "ed25519" as const, keyId: "public-test-daemon", publicKey: bytesToBase64(ed25519.getPublicKey(daemonKey)) }] } }
    const wrapBase = await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: new Uint8Array(32).fill(0x22), prfSalt: new Uint8Array(32).fill(0x33) }])
    const wrapMeta = withRootMetadata(wrapBase, await protectRootMetadata(vmk, rootMetadata, wrapBase))
    const sealed = await sealHdWalletLocally({ name, words: vector.words, passphrase: vector.passphrase, vmk, wrapMeta, assertCurrent() {} })
    const envHash = hdEnvelopeFingerprint(sealed.envelope)

    const buildHdReq = (
      selection: { chain: "evm"; account: number } | { chain: "solana"; account: number } | { chain: "bitcoin"; account: number; address_type: "p2pkh" | "p2wpkh" | "p2tr" },
      scheme: SignatureScheme,
      signingContext: Record<string, unknown>,
      payload: { digest?: string; messageHex?: string },
    ) => {
      const row = sealed.accounts[selection.account]
      const pub = selection.chain === "bitcoin"
        ? (selection.address_type === "p2pkh" ? row.bitcoin_p2pkh : selection.address_type === "p2wpkh" ? row.bitcoin_p2wpkh : row.bitcoin)
        : row[selection.chain]
      const context: SignedOperationContext = {
        v: 2,
        purpose: "sign",
        requestId: crypto.randomUUID(),
        display: { secrets: [{ name, kind: "keypair" }], command: "public synthetic protected HD sign" },
        release: {
          name,
          scheme,
          ...(payload.messageHex !== undefined ? { messageHex: payload.messageHex } : { digest: payload.digest }),
          publicKey: pub,
          signingContext: structuredClone(signingContext),
          signingKey: { secret_id: name, public_key: pub, envelope_sha256: envHash },
          derivation: selection,
        },
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
        signature: { alg: "ed25519", keyId: "public-test-daemon", value: "" },
      }
      context.signature.value = bytesToBase64(ed25519.sign(utf8(signedOperationContextMessage(context)), daemonKey))
      return { material: { name, envelope: sealed.envelope }, scheme, signingContext, context }
    }

    // HD Taproot BIP-322 simple
    const btcPub = sealed.accounts[0].bitcoin
    const msg = utf8("HD Taproot login")
    const bip322Digest = computeBip322SimpleDigest(msg, btcPub, "p2tr")
    const prepHdBtc = prepareSignRequest(buildHdReq({ chain: "bitcoin", account: 0, address_type: "p2tr" }, SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH, {
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip322-simple",
      network: "bitcoin",
      addressType: "p2tr",
      messageHex: bytesToHex(msg),
      digestAlgorithm: "bip322-simple-p2tr",
      digest: bip322Digest,
    }, { digest: bip322Digest }))
    expect(prepHdBtc.verified.tier).toBe("understood")
    expect(prepHdBtc.verified.arbitraryCard?.rows.some((r) => r.label === "review.field.walletAccount")).toBe(true)
    const sigHdBtc = await signPreparedRequest(prepHdBtc, vmk, wrapMeta)
    expect(schnorr.verify(hexToBytes(sigHdBtc.signature), hexToBytes(bip322Digest), taprootOutputKeyXOnly(btcPub))).toBe(true)

    // HD EVM arbitrary text with bidi/invisible chars rendered as U+XXXX pills!
    const evmText = "Line 1\nPay to: \u202etcartnoc\u200b\nLine 3"
    const evmDigest = bytesToHex(keccak_256(utf8(evmText)))
    const prepHdEvm = prepareSignRequest(buildHdReq({ chain: "evm", account: 1 }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(utf8(evmText)),
      hashAlgorithm: "keccak256",
      digest: evmDigest,
    }, { digest: evmDigest }))
    expect(prepHdEvm.verified.tier).toBe("arbitrary-content")
    const dom = installCardDocument((n, v) => vi.stubGlobal(n, v))
    try {
      const p = runExclusiveOperation((signal) =>
        confirmOperationInActiveSlot({
          title: "sign.title",
          subtitle: { text: name },
          arbitraryCard: prepHdEvm.verified.arbitraryCard,
          confirmLabel: "sign.confirm",
        }, signal),
      )
      await Promise.resolve()
      const pills = dom.content.querySelectorAll(".any-hidden").map((n) => n.textContent)
      expect(pills).toEqual(["U+202E", "U+200B"])
      expect(dom.content.querySelector(".any-hidden-note")).not.toBeNull()
      dom.footer.querySelectorAll("button")[0].click()
      await expect(p).rejects.toThrow("operation-cancelled")
    } finally {
      vi.unstubAllGlobals()
    }
    const sigHdEvm = await signPreparedRequest(prepHdEvm, vmk, wrapMeta)
    expect(secp256k1.verify(hexToBytes(sigHdEvm.signature), hexToBytes(evmDigest), hexToBytes(sealed.accounts[1].evm), { prehash: false, lowS: true })).toBe(true)

    // HD Solana raw-digest rejected
    expect(() => prepareSignRequest(buildHdReq({ chain: "solana", account: 2 }, SIGN_SCHEME_ED25519, {
      kind: RAW_DIGEST_CONTEXT_KIND,
      digest: "11".repeat(32),
    }, { digest: "11".repeat(32) }))).toThrow()
  })

  it("Foreign/external vectors (Steward 63816 & Deputy 63830): viem EIP-191, official BIP-322 P2WPKH, BIP-137, and raw 0xff Solana off-chain", async () => {
    // 1. Ethereum EIP-191 verified independently by viem `hashMessage` + `verifyMessage`
    const f = await makeSecpFixture()
    const ethAddr = deriveSigningAddresses(f.publicKey).eth! as `0x${string}`
    const msg = "Sign in to external verifier at 2027-01-01"
    const digest = computeEip191Digest(utf8(msg))
    expect(`0x${digest}`).toBe(hashMessage(msg))
    const prep = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, {
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(msg)),
      digestAlgorithm: "eip191-personal-sign",
      digest,
    }, digest))
    const signed = await signPreparedRequest(prep, f.vmk, f.wrapMeta)
    expect(signed.recovery_id).toBeDefined()
    const vHex = (27 + signed.recovery_id!).toString(16).padStart(2, "0")
    expect(await verifyMessage({ address: ethAddr, message: msg, signature: `0x${signed.signature}${vHex}` })).toBe(true)

    // 2. Official BIP-322 P2WPKH test vectors straight from BIP-0322 (Deputy 63830 bip322-vectors.test.ts)
    const bip322PubKey = "02c7f12003196442943d8588e01aee840423cc54fc1521526a3b85c2b0cbd58872"
    const officialBip322Vectors: Array<[string, string]> = [
      ["", "AkcwRAIgM2gBAQqvZX15ZiysmKmQpDrG83avLIT492QBzLnQIxYCIBaTpOaD20qRlEylyxFSeEA2ba9YOixpX8z46TSDtS40ASECx/EgAxlkQpQ9hYjgGu6EBCPMVPwVIVJqO4XCsMvViHI="],
      ["Hello World", "AkcwRAIgZRfIY3p7/DoVTty6YZbWS71bc5Vct9p9Fia83eRmw2QCICK/ENGfwLtptFluMGs2KsqoNSk89pO7F29zJLUx9a/sASECx/EgAxlkQpQ9hYjgGu6EBCPMVPwVIVJqO4XCsMvViHI="],
    ]
    for (const [text, b64Witness] of officialBip322Vectors) {
      const w = Uint8Array.from(atob(b64Witness), (c) => c.charCodeAt(0))
      const sigItemLen = w[1]
      const derSig = w.slice(2, 2 + sigItemLen - 1) // strip trailing SIGHASH_ALL (0x01)
      const pubFromWitness = bytesToHex(w.slice(2 + sigItemLen + 1))
      expect(pubFromWitness).toBe(bip322PubKey)
      const computed = computeBip322SimpleDigest(utf8(text), bip322PubKey, "p2wpkh")
      expect(secp256k1.verify(derSig, hexToBytes(computed), hexToBytes(bip322PubKey), { prehash: false, format: "der", lowS: false })).toBe(true)
    }

    // 3. Bitcoin BIP-137 canonical Bitcoin Core vector: sha256d("\x18Bitcoin Signed Message:\n\x0bHello World")
    // Verified independently: double-SHA256 of 18 || "Bitcoin Signed Message:\n" || 0b || "Hello World"
    const bip137VectorBytes = new Uint8Array([0x18, ...utf8("Bitcoin Signed Message:\n"), 11, ...utf8("Hello World")])
    expect(computeBip137Digest(utf8("Hello World"))).toBe(bytesToHex(sha256(sha256(bip137VectorBytes))))

    // 4. Solana official Off-Chain Message binary spec vector (raw byte 0xff, NOT UTF-8 c3 bf!)
    // Spec wire bytes for v0 format 0 "Hello world":
    //   ff 736f6c616e61206f6666636861696e 00 00 0b00 48656c6c6f20776f726c64
    const officialSolanaOffchainHex = "ff736f6c616e61206f6666636861696e00000b0048656c6c6f20776f726c64"
    const officialSolanaBytes = hexToBytes(officialSolanaOffchainHex)
    const parsedOfficial = parseSolanaOffchainMessage(officialSolanaBytes)
    expect(parsedOfficial).not.toBeNull()
    expect(new TextDecoder().decode(parsedOfficial!.messageBytes)).toBe("Hello world")
    // Wrong UTF-8 encoded `\xff` (`c3 bf`) MUST be rejected!
    const brokenUtf8HeaderBytes = new Uint8Array([...utf8("\xffsolana offchain"), 0x00, 0x00, 0x0b, 0x00, ...utf8("Hello world")])
    expect(brokenUtf8HeaderBytes[0]).toBe(0xc3)
    expect(brokenUtf8HeaderBytes[1]).toBe(0xbf)
    expect(parseSolanaOffchainMessage(brokenUtf8HeaderBytes)).toBeNull()

    const fEd = await makeEd25519Fixture()
    const solDirect = verifyArbitraryOrMessageContext({ kind: SOLANA_OFFCHAIN_CONTEXT_KIND, messageHex: officialSolanaOffchainHex }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(solDirect.tier).toBe("understood")
    expect(solDirect.arbitraryCard?.content?.text).toBe("Hello world")
    const solAsAny = verifyArbitraryOrMessageContext({ kind: ARBITRARY_CONTENT_CONTEXT_KIND, contentHex: officialSolanaOffchainHex, hashAlgorithm: "raw-ed25519" }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(solAsAny.tier).toBe("understood")
    expect(solAsAny.arbitraryCard?.content?.text).toBe("Hello world")
  })

  it("Round 2 regressions (Steward 63816, Deputy 63830, Designer 63900): BTC v3/SIGHASH_NONE/129-in/TapSighash-elements, EVM-to-Ed25519, 4-space text, disguised approve/agent box, 32B text, CRLF, ETH-only 7702/0x00, hidden Agent chars", async () => {
    const f = await makeSecpFixture()
    const fEd = await makeEd25519Fixture()
    const cat = (...a: Uint8Array[]) => {
      const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0))
      let p = 0
      for (const x of a) { o.set(x, p); p += x.length }
      return o
    }
    const le = (n: number, b = 4) => Uint8Array.from({ length: b }, (_, i) => Math.floor(n / 2 ** (8 * i)) & 0xff)
    const cs = (n: number) => (n < 0xfd ? Uint8Array.of(n) : cat(Uint8Array.of(0xfd), le(n, 2)))
    const spk = cat(hexToBytes("76a914"), new Uint8Array(20).fill(9), hexToBytes("88ac"))
    const out = cat(le(5000, 8), Uint8Array.of(25), spk)
    const legacy = (ver: number, ins: number, outs: Uint8Array[], type: number) => {
      const input = (i: number) => cat(new Uint8Array(32).fill(3), le(i), i ? Uint8Array.of(0) : cat(Uint8Array.of(25), spk), le(0xffffffff))
      return cat(le(ver), cs(ins), ...Array.from({ length: ins }, (_, i) => input(i)), cs(outs.length), ...outs, le(0), le(type))
    }
    const bip143 = (ver: number) => cat(le(ver), new Uint8Array(32).fill(1), new Uint8Array(32).fill(2), new Uint8Array(36).fill(3), Uint8Array.of(25), spk, le(5000, 8), le(0xffffffff), new Uint8Array(32).fill(4), le(0), le(1))

    // Steward #1, #2, #3 & Deputy #2, #3: BTC v3, SIGHASH_NONE (0 outputs), 129 inputs, BIP-143 v3 -> ALL C (`any.kind.unreadBitcoin`)!
    for (const bytes of [legacy(3, 1, [out], 1), legacy(2, 1, [], 2), legacy(2, 129, [out], 1), bip143(3)]) {
      const res = verifyArbitraryOrMessageContext({
        kind: ARBITRARY_CONTENT_CONTEXT_KIND,
        contentHex: bytesToHex(bytes),
        hashAlgorithm: "sha256d",
        digest: bytesToHex(sha256(sha256(bytes))),
      }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
      expect(res.tier).toBe("partial-tx-caution")
      expect(res.arbitraryCard?.kind).toBe("any.kind.unreadBitcoin")
      expect(res.arbitraryCard?.cautionConfirm).toBe(true)
    }

    // Steward #4: Liquid `TapSighash/elements` over 0x01*200 -> Bitcoin C, NEVER Solana!
    const liquidPayload = new Uint8Array(200).fill(1)
    const th = sha256(utf8("TapSighash/elements"))
    const resLiquid = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(liquidPayload),
      hashAlgorithm: "bip340-tagged",
      tag: "TapSighash/elements",
      digest: bytesToHex(sha256(cat(th, th, liquidPayload))),
    }, SIGN_SCHEME_SCHNORR_SECP256K1_BIP341_KEYPATH, f.publicKey)
    expect(resLiquid.tier).toBe("partial-tx-caution")
    expect(resLiquid.arbitraryCard?.kind).toBe("any.kind.unreadBitcoin")

    // Codex PRRT_kwDOTQav-c7LChL3 & Designer #4: valid EVM tx handed to Ed25519 key translates cleanly with Solana signer + heavyWarning + agent box!
    const validEvmTransferHex = serializeTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 0,
      maxPriorityFeePerGas: 1_000_000_000n,
      maxFeePerGas: 20_000_000_000n,
      gas: 21_000n,
      to: "0x3535353535353535353535353535353535353535",
      value: 1_000_000_000_000_000_000n,
      data: "0x",
    }).slice(2)
    const resEvmToEd = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: validEvmTransferHex,
      hashAlgorithm: "raw-ed25519",
    }, SIGN_SCHEME_ED25519, fEd.publicKey, undefined, { why: "Sign login", chat: "Ops" })
    expect(resEvmToEd.tier).toBe("partial-tx-caution")
    expect(resEvmToEd.review?.kind).toBe("review.kind.evmTransaction")
    expect(resEvmToEd.review?.signer.value).toBe(base58Encode(hexToBytes(fEd.publicKey)))
    expect(resEvmToEd.review?.heavyWarning).toEqual({ lead: "any.heavy.foreignTxLead", text: "any.heavy.foreignTxText" })
    expect(resEvmToEd.review?.agent).toEqual({ why: "Sign login", chat: "Ops" })
    expect(resEvmToEd.review?.cautionConfirm).toBe(true)
    parseSigningReview(JSON.parse(JSON.stringify(resEvmToEd.review)))

    // Damaged typed EIP-1559 bytes (bad RLP length `02ec...`) STILL caught as `any.kind.unreadEvm` (Card C), NEVER B!
    const damagedEvmHex = "02ec0180843b9aca008504a817c800825208943535353535353535353535353535353535353535880de0b6b3a764000080c0"
    const resDamagedEvm = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: damagedEvmHex,
      hashAlgorithm: "raw-ed25519",
    }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(resDamagedEvm.tier).toBe("partial-tx-caution")
    expect(resDamagedEvm.arbitraryCard?.kind).toBe("any.kind.unreadEvm")

    // Designer #4 & Product #5: disguised ERC-20 `approve` uses `disguisedTransaction` (NOT "transfer") AND includes `.any-agent`!
    const approveData = encodeFunctionData({
      abi: [{ name: "approve", type: "function", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] }],
      functionName: "approve",
      args: ["0x3333333333333333333333333333333333333333", 1000n],
    })
    const approveTxHex = serializeTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 1,
      maxFeePerGas: 10_000_000_000n,
      maxPriorityFeePerGas: 1_000_000_000n,
      gas: 60_000n,
      to: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
      value: 0n,
      data: approveData,
    }).slice(2)
    const approveRes = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: approveTxHex,
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(hexToBytes(approveTxHex))),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey, undefined, { why: "Routine check", chat: "Finance" })
    expect(approveRes.review?.kind).toBe("review.kind.tokenApprove")
    expect(approveRes.review?.warnings).toContain("review.warning.disguisedTransaction")
    expect(approveRes.review?.warnings).not.toContain("review.warning.disguisedTransfer")
    expect(approveRes.review?.agent).toEqual({ why: "Routine check", chat: "Finance" })

    // Designer #2 & Deputy 63973: 4-space indented text >= 1,100 bytes MUST stay ordinary text (B), NOT Solana!
    const indentedText = "    " + "ordinary indented release note line\n".repeat(35)
    expect(utf8(indentedText).length).toBeGreaterThan(1100)
    const resIndented = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(utf8(indentedText)),
      hashAlgorithm: "sha256",
      digest: bytesToHex(sha256(utf8(indentedText))),
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(resIndented.tier).toBe("arbitrary-content")
    expect(resIndented.arbitraryCard?.kind).toBe("any.kind.text")

    // Designer #2 check: Solana v1 (`0x81`) partial tx STILL caught as `any.kind.unreadSolana`!
    const solV1Partial = new Uint8Array([0x81, 1, 0, 1, 2, ...new Uint8Array(64).fill(0x22), ...new Uint8Array(32).fill(0x33)])
    const resSolV1 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(solV1Partial),
      hashAlgorithm: "raw-ed25519",
    }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(resSolV1.tier).toBe("partial-tx-caution")
    expect(resSolV1.arbitraryCard?.kind).toBe("any.kind.unreadSolana")

    // Deputy 63830 #5d & Designer 64365 #1/#2 / Product 64369:
    // - 32-byte readable text -> ordinary text title ("Ethereum · text message"), drops digest row, keeps C heavy box + text!
    // - 32 raw bytes or 64 hex chars -> "Digest" row shows the Agent's exact 32 bytes (replaces text block for 64 hex); computed digest in Details!
    // - 5 non-text bytes in EIP-191 / BTC / Solana -> `<Chain> · unreadable message`!
    const text32 = utf8("Please sign in, nonce 0123456789")
    expect(text32.length).toBe(32)
    const resText32 = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(text32),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(text32),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resText32.tier).toBe("hash-like-content")
    expect(resText32.arbitraryCard?.kind).toBe("any.kind.eip191")
    expect(resText32.arbitraryCard?.rows.some((r) => r.label === "any.row.digest")).toBe(false)
    expect(resText32.arbitraryCard?.content?.text).toBe("Please sign in, nonce 0123456789")

    // Designer 64365 #1: 32 raw bytes (e.g. Safe hash) & 64 hex chars show Agent's exact 32 bytes in `any.row.digest` (no duplicate text block),
    // with the computed EIP-191/SHA-256 signature digest moved to Details as `any.row.computedDigest`!
    const safeHashBytes = hexToBytes("de".repeat(32))
    const safeEip191Digest = computeEip191Digest(safeHashBytes)
    const resSafe32 = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(safeHashBytes),
      digestAlgorithm: "eip191-personal-sign",
      digest: safeEip191Digest,
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resSafe32.arbitraryCard?.kind).toBe("any.kind.digest")
    expect(resSafe32.arbitraryCard?.rows.find((r) => r.label === "any.row.digest")?.value).toBe("de".repeat(32))
    expect(resSafe32.arbitraryCard?.details.find((d) => d.label === "any.row.computedDigest")?.value).toBe(safeEip191Digest)
    expect(resSafe32.arbitraryCard?.content).toBeUndefined()

    const hex64Text = utf8("0x" + "AB".repeat(32))
    const hex64SigDigest = bytesToHex(sha256(hex64Text))
    const resHex64 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(hex64Text),
      hashAlgorithm: "sha256",
      digest: hex64SigDigest,
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(resHex64.arbitraryCard?.kind).toBe("any.kind.digest")
    expect(resHex64.arbitraryCard?.rows.find((r) => r.label === "any.row.digest")?.value).toBe("ab".repeat(32))
    expect(resHex64.arbitraryCard?.details.find((d) => d.label === "any.row.computedDigest")?.value).toBe(hex64SigDigest)
    expect(resHex64.arbitraryCard?.content).toBeUndefined()

    // Designer 64365 #4 + Product 64369: EIP-7702 to 0x0000...0000 (revocation) uses revocation title & C heavy box!
    const eip7702RevokeBytes = new Uint8Array([0x05, ...hexToBytes(toRlp(["0x", "0x0000000000000000000000000000000000000000", "0x02"]).slice(2))])
    const res7702Revoke = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip7702RevokeBytes),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip7702RevokeBytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(res7702Revoke.tier).toBe("eip7702-delegation")
    expect(res7702Revoke.arbitraryCard?.kind).toBe("any.kind.eip7702Revoke")
    expect(res7702Revoke.arbitraryCard?.effect).toEqual({
      tone: "heavy",
      lead: "any.heavy.eip7702RevokeLead",
      text: "any.heavy.eip7702RevokeText",
    })
    expect(res7702Revoke.arbitraryCard?.cautionConfirm).toBe(true)

    // Codex PRRT_kwDOTQav-c7LCvYv: EIP-191 personal-sign preimage with numeric message ("123") parses as A, not length 3123!
    const eip191NumericPreimage = utf8("\x19Ethereum Signed Message:\n3123")
    const resNumeric191 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip191NumericPreimage),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip191NumericPreimage)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resNumeric191.tier).toBe("understood")
    expect(resNumeric191.arbitraryCard?.kind).toBe("any.kind.eip191")
    expect(resNumeric191.arbitraryCard?.content?.text).toBe("123")

    // Deputy 64375 #1 & Codex PRRT_kwDOTQav-c7LCvYq: foreign/wrong-key Solana tx names ACTUAL signing key, scheme, pubkey, digest!
    const otherPayer = ed25519.getPublicKey(new Uint8Array(32).fill(8))
    const foreignSolTx = cat(
      Uint8Array.of(1, 0, 1, 3),
      otherPayer,
      new Uint8Array(32).fill(5),
      new Uint8Array(32),
      new Uint8Array(32).fill(3),
      Uint8Array.of(1, 2, 2, 0, 1, 12, 2, 0, 0, 0),
      Uint8Array.of(0, 0xca, 0x9a, 0x3b, 0, 0, 0, 0),
    )
    const resForeignSolEd = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(foreignSolTx),
      hashAlgorithm: "raw-ed25519",
    }, SIGN_SCHEME_ED25519, fEd.publicKey)
    expect(resForeignSolEd.review?.signer).toMatchObject({ label: "review.field.signingKey", value: base58Encode(hexToBytes(fEd.publicKey)) })
    expect(resForeignSolEd.review?.details[0].fields.find((x) => x.label === "review.field.publicKey")?.value).toBe(fEd.publicKey.toLowerCase())

    const foreignSolSha = bytesToHex(sha256(foreignSolTx))
    const resForeignSolSecp = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(foreignSolTx),
      hashAlgorithm: "sha256",
      digest: foreignSolSha,
    }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
    expect(resForeignSolSecp.review?.signer).toMatchObject({ label: "review.field.signingAddress", value: deriveSigningAddresses(f.publicKey).eth })
    expect(resForeignSolSecp.review?.details[0].fields.find((x) => x.label === "review.field.scheme")?.value).toBe(SIGN_SCHEME_ECDSA_SECP256K1_DER)
    expect(resForeignSolSecp.review?.details[0].fields.find((x) => x.label === "review.field.publicKey")?.value).toBe(f.publicKey.toLowerCase())
    expect(resForeignSolSecp.review?.details[0].fields.find((x) => x.label === "review.field.digest")?.value).toBe(foreignSolSha)
    parseSigningReview(JSON.parse(JSON.stringify(resForeignSolSecp.review)))

    // Deputy 64375 #2: ordinary text of 1..600 bytes NEVER falsely triggers BIP-143 Bitcoin payment by length alone!
    for (let size = 1; size <= 600; size += 1) {
      for (const letter of [" ", "x", "é"]) {
        const textBytes = utf8(letter.repeat(size))
        if (textBytes.length === 32) continue
        const resNote = verifyArbitraryOrMessageContext({
          kind: ARBITRARY_CONTENT_CONTEXT_KIND,
          contentHex: bytesToHex(textBytes),
          hashAlgorithm: "sha256",
          digest: bytesToHex(sha256(textBytes)),
        }, SIGN_SCHEME_ECDSA_SECP256K1_DER, f.publicKey)
        expect(resNote.arbitraryCard?.kind).toBe("any.kind.text")
      }
    }

    const bin5 = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04])
    const resBinEth = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(bin5),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(bin5),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resBinEth.arbitraryCard?.kind).toBe("any.kind.ethUnreadableMessage")

    const resBinBtc = verifyArbitraryOrMessageContext({
      kind: BITCOIN_MESSAGE_CONTEXT_KIND,
      standard: "bip137",
      network: "bitcoin",
      addressType: "p2pkh",
      messageHex: bytesToHex(bin5),
      digestAlgorithm: "bip137-bitcoin-message",
      digest: computeBip137Digest(bin5),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resBinBtc.arbitraryCard?.kind).toBe("any.kind.btcUnreadableMessage")

    // Designer #11: EIP-7702 and EIP-191 0x00 show ONLY ETH address (no BTC) and row label `any.row.contract`!
    const eip7702Bytes = new Uint8Array([0x05, ...hexToBytes(toRlp(["0x", "0x1111111111111111111111111111111111111111", "0x01"]).slice(2))])
    const res7702 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip7702Bytes),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip7702Bytes)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(res7702.arbitraryCard?.rows.some((r) => r.label === "any.row.contract")).toBe(true)
    expect(res7702.arbitraryCard?.rows.some((r) => r.label === "any.row.btcAddress")).toBe(false)

    const eip191v0 = new Uint8Array([0x19, 0x00, ...hexToBytes("22".repeat(20)), ...utf8("order")])
    const resV0 = verifyArbitraryOrMessageContext({
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(eip191v0),
      hashAlgorithm: "keccak256",
      digest: bytesToHex(keccak_256(eip191v0)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(resV0.arbitraryCard?.rows.some((r) => r.label === "any.row.contract")).toBe(true)
    expect(resV0.arbitraryCard?.rows.some((r) => r.label === "any.row.btcAddress")).toBe(false)

    // Designer #10 & Deputy #7: CRLF (\r\n) leaves zero U+000D pills; standalone \r and Agent hidden/bidi chars DO get marked!
    installCardDocument((n, v) => vi.stubGlobal(n, v))
    try {
      const target = document.createElement("div")
      renderArbitrarySignCard(target, {
        kind: "any.kind.text",
        rows: [],
        agent: { why: "check\u200bme", chat: "room\u202e1", file: "a\u200cb.txt" },
        content: { label: "any.row.fullText", text: "line1\r\nline2\r\nline3" },
        details: [],
      })
      const textPills = target.querySelector(".any-text")!.querySelectorAll(".any-hidden")
      expect(textPills.length).toBe(0)
      const agentPills = Array.from(target.querySelector(".any-agent")!.querySelectorAll(".any-hidden")).map((n) => n.textContent)
      expect(agentPills).toEqual(["U+200B", "U+202E", "U+200C"])

      // Disguised review card renders BOTH heavyWarning and agent box in DOM!
      const reviewTarget = document.createElement("div")
      renderSigningReview(reviewTarget, resEvmToEd.review!)
      expect(reviewTarget.querySelector(".any-heavy")).not.toBeNull()
      expect(reviewTarget.querySelector(".any-agent")).not.toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
