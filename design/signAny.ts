// SYNTHETIC contexts for design/sign-any.html: what an Agent may hand over for a Protected key to sign that is
// no plain transaction. Keys are the published test keys (secp256k1 private key 1, RFC 8032 test 1), names and
// texts are invented. The frame runs the real readers over them, so a card cannot drift from the product.
import { ed25519 } from "@noble/curves/ed25519.js"
import { secp256k1 } from "@noble/curves/secp256k1.js"
import { sha256 } from "@noble/hashes/sha2.js"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { bytesToHex, concatBytes, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js"
import { serializeTransaction, toRlp } from "viem"
import { computeBip322SimpleDigest, computeEip191Digest, type ArbitraryOrMessageSigningContext } from "../src/arbitrarySigning.ts"
import type { SignatureScheme } from "../src/vaultCrypto.ts"

type Two = readonly [zh: string, en: string]
export type Case = { key: string; scheme: SignatureScheme; context: ArbitraryOrMessageSigningContext; why?: Two; chat: Two }

const TEST_KEY = hexToBytes("01".padStart(64, "0"))
export const SECP_PUBLIC = bytesToHex(secp256k1.getPublicKey(TEST_KEY, true))
export const ED_PUBLIC = bytesToHex(ed25519.getPublicKey(hexToBytes("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60")))
const ETH = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf"
const OTHER = "0x2222222222222222222222222222222222222222"

const DER = "ecdsa-secp256k1-der"
const EVM = "ecdsa-secp256k1-recoverable"
const ED = "ed25519"
const bytes = (value: string | Uint8Array): Uint8Array => (typeof value === "string" ? utf8ToBytes(value) : value)
const fromHex = (value: string): Uint8Array => hexToBytes(value.replace(/^0x/, ""))

type Extra = { contentName?: string; previousSignedKeysEnvelope?: string }
const content = (value: string | Uint8Array, hashAlgorithm: "sha256" | "keccak256" | "raw-ed25519" = "sha256", extra: Extra = {}): ArbitraryOrMessageSigningContext => {
  const raw = bytes(value)
  const digest = hashAlgorithm === "raw-ed25519" ? {} : { digest: bytesToHex(hashAlgorithm === "sha256" ? sha256(raw) : keccak_256(raw)) }
  return { kind: "arbitrary-content-v1", contentHex: bytesToHex(raw), hashAlgorithm, ...extra, ...digest }
}
const message = (value: string | Uint8Array): ArbitraryOrMessageSigningContext =>
  ({ kind: "eip-191-personal-sign-v1", messageHex: bytesToHex(bytes(value)), digestAlgorithm: "eip191-personal-sign", digest: computeEip191Digest(bytes(value)) })

const signIn = (site: string, { uri = "https://app.example.org/login", address = ETH, chain = "Ethereum" } = {}): string =>
  `${site} wants you to sign in with your ${chain} account:\n${address}\n\nSign in to view your portfolio. This request will not trigger a blockchain transaction or cost any gas fees.\n\nURI: ${uri}\nVersion: 1\nChain ID: 1\nNonce: k3J9vQ2mLx7TzR8p\nIssued At: 2027-01-01T03:10:00.000Z`

const DOMAIN = "avibe:program-layer:keys:v1\n"
const OLD: [string, string] = ["layer-2026-12", "02f9308a019258c31049344f85f89d5229b531c845836f99b08601f113bce036f9"]
const NEW: [string, string] = ["layer-2027-01", "02c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5"]
const list = (version: number, [key_id, public_key]: [string, string]): string => JSON.stringify({ keys: [{ key_id, public_key }], kind: "keys", schema_version: 1, version })
const firstSigned = JSON.stringify({
  schema_version: 1, key_id: "root", payload: btoa(list(1, OLD)),
  signature: bytesToHex(secp256k1.sign(sha256(utf8ToBytes(DOMAIN + list(1, OLD))), TEST_KEY, { prehash: false, lowS: true, format: "der" })),
})

const noise = (length: number): Uint8Array => Uint8Array.from({ length }, (_, i) => (i * 73 + 161) & 255)
const sums = Array.from({ length: 64 }, (_, i) => `${bytesToHex(sha256(utf8ToBytes(`file ${i}`)))}  ui/dist/assets/part-${String(i).padStart(2, "0")}.js`).join("\n") + "\n"
const evm = (change: { value?: bigint; data?: `0x${string}` } = {}): Uint8Array => fromHex(serializeTransaction({
  chainId: 1, type: "eip1559", nonce: 9, maxFeePerGas: 30_000_000_000n, maxPriorityFeePerGas: 1_500_000_000n, gas: 21_000n, to: OTHER, value: 500_000_000_000_000_000n, ...change,
}))
const approve = evm({ value: 0n, data: `0x095ea7b3${"33".repeat(20).padStart(64, "0")}${"ff".repeat(32)}` })
const solTransfer = fromHex("01000103d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c0000000000000000000000000000000000000000000000000000000000000000c3a31d0d0fb5cc1047ecf3c8316bb8fdaadee46efcc68d5848a3f6644f597f4401020200010c020000008096980000000000")
const handOver = (contract: `0x${string}`): Uint8Array => concatBytes(fromHex("05"), fromHex(toRlp(["0x01", contract, "0x07"])))
const owned = "I own this address."

const layer = { key: "PROGRAM_KEYS_ROOT", scheme: DER, chat: ["机器直接签", "Signing by machine"] } as const
const release = { key: "RELEASE_KEY", scheme: DER, chat: ["发 3.3.1", "Ship 3.3.1"] } as const
const wallet = { key: "MAIN_WALLET", scheme: EVM } as const
const solana = { key: "SOLANA_WALLET", scheme: ED } as const
const login = { ...wallet, why: ["登录 app.example.org，查一下持仓。", "Sign in to app.example.org to look at the portfolio."], chat: ["月底对账", "Month-end check"] } as const
const innocent = { why: ["登录签一下，不花钱。", "Just a sign-in, it costs nothing."], chat: ["领空投", "Airdrop"] } as const

export const CASES: Record<string, Case> = {
  // Understood.
  keys: { ...layer, why: ["让新的程序签名钥匙生效，旧的作废。", "Put the new program signing key in force and retire the old one."], context: content(DOMAIN + list(2, NEW), "sha256", { contentName: "keys.json", previousSignedKeysEnvelope: firstSigned }) },
  "keys-first": { ...layer, why: ["第一次给程序签名钥匙作保。", "Vouch for the program signing key for the first time."], context: content(DOMAIN + list(1, OLD), "sha256", { contentName: "keys.json" }) },
  "keys-no-previous": { ...layer, context: content(DOMAIN + list(2, NEW), "sha256", { contentName: "keys.json" }) },
  "keys-gap": { ...layer, context: content(DOMAIN + list(3, NEW), "sha256", { contentName: "keys.json", previousSignedKeysEnvelope: firstSigned }) },
  "sign-in": { ...login, context: message(signIn("app.example.org")) },
  "sign-in-odd": { ...login, context: message(signIn("bank.example@evil.example", { uri: "https://login.example.org/a", address: OTHER })) },
  "sign-in-no-site": { ...login, context: message(signIn("")) },
  "sign-in-solana": { ...solana, chat: ["月底对账", "Month-end check"], context: content(signIn("app.example.org", { chain: "Solana", address: "FVen3X669xLzsi6N2V91DoiyzHzg1uAgqiT8jZ9nS96Z" }), "raw-ed25519") },
  hidden: { ...wallet, why: ["确认活动报名。", "Confirm the sign-up."], chat: ["活动报名", "Event sign-up"], context: message("I confirm my registration for the January meetup.\nPay to: \u202etcartnoc ym\u202c\nTicket\u200b: 1") },
  bitcoin: { key: "MAIN_WALLET", scheme: DER, chat: ["证明地址", "Prove the address"], context: { kind: "bitcoin-message-v1", standard: "bip322-simple", network: "bitcoin", addressType: "p2wpkh", messageHex: bytesToHex(utf8ToBytes(owned)), digestAlgorithm: "bip322-simple-p2wpkh", digest: computeBip322SimpleDigest(utf8ToBytes(owned), SECP_PUBLIC, "p2wpkh") } },
  // Called a message, and is a transaction.
  disguised: { ...wallet, ...innocent, context: content(evm(), "keccak256") },
  "disguised-approve": { ...wallet, ...innocent, context: content(approve, "keccak256") },
  "disguised-solana": { ...solana, ...innocent, context: content(solTransfer, "raw-ed25519") },
  // Not understood.
  text: { ...release, why: ["给 3.3.1 的版本说明签名，下载的人用它核对。", "Sign the version note of 3.3.1, so whoever downloads it can check."], context: content(`{\n  "version": "3.3.1",\n  "file": "avibe-3.3.1.tar.gz",\n  "sha256": "${bytesToHex(sha256(utf8ToBytes("archive")))}"\n}`, "sha256", { contentName: "latest.json" }) },
  long: { ...release, why: ["给 3.3.1 的文件清单签名，发布时别人用它核对。", "Sign the file list of 3.3.1, so others can check the release."], context: content(sums, "sha256", { contentName: "SHA256SUMS" }) },
  file: { ...release, chat: ["铭文试验", "Inscription trial"], context: content(noise(49_357), "sha256", { contentName: "reveal-leaf.bin" }) },
  // The heaviest: "cancel" is the filled button.
  digest: { ...wallet, why: ["给网关的请求签名。", "Sign the request for the gateway."], chat: ["接新网关", "New gateway"], context: { kind: "raw-digest-v1", digest: bytesToHex(sha256(utf8ToBytes("gateway"))) } },
  "message-digest": { ...wallet, chat: ["多签确认", "Confirm the multisig"], context: message(noise(32)) },
  "message-32": { ...wallet, chat: ["活动报名", "Event sign-up"], context: message("I agree to the meetup terms, ok!") },
  "message-unreadable": { ...wallet, chat: ["活动报名", "Event sign-up"], context: message(noise(200)) },
  "typed-hash": { ...wallet, why: ["登录签一下。", "Just a sign-in."], chat: ["换币", "Swap"], context: content(concatBytes(fromHex("1901"), sha256(utf8ToBytes("domain")), sha256(utf8ToBytes("order"))), "keccak256") },
  unread: { ...solana, why: ["把 USDC 存进新的理财池。", "Put the USDC into the new pool."], chat: ["Solana 理财", "Solana yield"], context: content(concatBytes(fromHex("81"), solTransfer), "raw-ed25519") },
  "other-hash": { ...wallet, scheme: DER, ...innocent, context: content(approve, "sha256") },
  "keys-unread": { ...layer, context: content(DOMAIN + JSON.stringify(JSON.parse(list(2, NEW)), null, 2), "sha256", { contentName: "keys.json" }) },
  "hand-over": { ...wallet, chat: ["升级钱包", "Upgrade the wallet"], context: content(handOver("0x3333333333333333333333333333333333333333"), "keccak256") },
  "take-back": { ...wallet, chat: ["升级钱包", "Upgrade the wallet"], context: content(handOver("0x0000000000000000000000000000000000000000"), "keccak256") },
  "one-contract": { ...wallet, chat: ["多签确认", "Confirm the multisig"], context: content(concatBytes(fromHex("1900"), fromHex("44".repeat(20)), utf8ToBytes("order 1")), "keccak256") },
}
