import { describe, expect, it, vi } from "vitest"
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1, schnorr } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { serializeTransaction, toRlp } from "viem"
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
  parseEip7702Authorization,
  parseSignInMessage,
  parseSolanaOffchainMessage,
  verifyArbitraryOrMessageContext,
  verifyPreviousProgramLayerKeysEnvelope,
} from "./arbitrarySigning"
import { parseArbitrarySignCard } from "./arbitrarySignUi"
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
  const header = utf8("\xffsolana offchain")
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

    // Deputy #7: "bank.com@evil.com" must display ONLY "evil.com" (and warn!), and IDN must show xn-- punycode!
    expect(extractCanonicalSignInHost("bank.com@evil.com")).toEqual({ host: "evil.com", hadUserInfoOrSpoof: true })
    expect(extractCanonicalSignInHost("аpple.com")?.host.startsWith("xn--")).toBe(true)
    const spoofSiwe = siweText.replace("app.example.org wants", "bank.com@evil.com wants").replace("https://app.example.org/login", "https://evil.com/login")
    const spoofRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(spoofSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(spoofSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(spoofRes.arbitraryCard?.site).toBe("evil.com")
    expect(spoofRes.arbitraryCard?.effect?.tone).toBe("warn")

    // Deputy #7: broken sign-in ("begins like a sign-in and cannot be read to the end") shows NO spoofed site and warns.
    const partialSiwe = "evil.com wants you to sign in with your Ethereum account:\nnot-an-address"
    expect(parseSignInMessage(partialSiwe)).toEqual({ status: "partial", chain: "ethereum" })
    const partialRes = verifyArbitraryOrMessageContext({
      kind: EIP191_CONTEXT_KIND,
      messageHex: bytesToHex(utf8(partialSiwe)),
      digestAlgorithm: "eip191-personal-sign",
      digest: computeEip191Digest(utf8(partialSiwe)),
    }, SIGN_SCHEME_ECDSA_SECP256K1_RECOVERABLE, f.publicKey)
    expect(partialRes.arbitraryCard?.site).toBeUndefined()
    expect(partialRes.arbitraryCard?.effect?.tone).toBe("warn")

    // Deputy #7: Solana SIWS raw text over Ed25519 (no \xffsolana offchain header) is recognized as A!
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

    // Deputy #6: version 2 WITHOUT previous list -> warns (NOT plain)!
    const prep2NoPrev = prepareSignRequest(f.buildRequest(SIGN_SCHEME_ECDSA_SECP256K1_DER, {
      kind: ARBITRARY_CONTENT_CONTEXT_KIND,
      contentHex: bytesToHex(preimage2),
      hashAlgorithm: "sha256",
      digest: digest2,
    }, digest2))
    expect(prep2NoPrev.verified.arbitraryCard?.effect?.tone).toBe("warn")
    expect(prep2NoPrev.verified.arbitraryCard?.keys?.against).toBe("any.against.none")

    // Deputy #6: version 3 compared with version 1 (gap!) -> warns (NOT plain)!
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
    expect(prep3Gap.verified.arbitraryCard?.effect?.tone).toBe("warn")
    expect(prep3Gap.verified.arbitraryCard?.keys?.against).toEqual({ key: "any.against.comparedGap", params: { version: 1 } })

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
})
