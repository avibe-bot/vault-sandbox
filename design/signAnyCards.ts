// SYNTHETIC values only: addresses of published test keys, invented names, hashes of nothing.
import type { Card, Row } from "./signAny.ts"

const ETH = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf"
const BTC = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4"
const SOL = "4zvwRjXUKGfvwnParsHAS3HuSVzV5cA4McphgmoCtajS"
const PUBLIC = "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"
const eth: Row = { label: { zh: "签名地址", en: "Signing address" }, value: ETH, elide: true }
const addresses: Row[] = [
  { label: { zh: "ETH 地址", en: "ETH address" }, value: ETH, elide: true },
  { label: { zh: "BTC 地址", en: "BTC address" }, value: BTC, elide: true, after: { zh: "等 3 个", en: "and 2 more" } },
]
const allAddresses: Row[] = [
  { label: { zh: "ETH 地址", en: "ETH address" }, value: ETH },
  { label: { zh: "BTC 地址 · SegWit", en: "BTC address · SegWit" }, value: BTC },
  { label: { zh: "BTC 地址 · Taproot", en: "BTC address · Taproot" }, value: "bc1pmfr3p9j00pfxjh0zmgp99y8zftmd3s5pmedqhyptwy6lm87hf5sspknck9" },
  { label: { zh: "BTC 地址 · Legacy", en: "BTC address · Legacy" }, value: "1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH" },
]
const whole = (rows: Row[]): Row[] => rows.map((r) => ({ ...r, elide: false }))
const publicKey: Row = { label: { zh: "公钥", en: "Public key" }, value: PUBLIC }
const how = (value: string): Row => ({ label: { zh: "签名方式", en: "How it is signed" }, value })
const sha = (value: string): Row => ({ label: { zh: "SHA-256", en: "SHA-256" }, value })
const signed = (value: string): Row => ({ label: { zh: "算出的签名摘要", en: "Digest computed here" }, value })
const size = (zh: string, en: string): Row => ({ label: { zh: "大小", en: "Size" }, value: "", after: { zh, en } })

const SIWE = `app.example.org wants you to sign in with your Ethereum account:
${ETH}

Sign in to view your portfolio. This request will not trigger a blockchain transaction or cost any gas fees.

URI: https://app.example.org/login
Version: 1
Chain ID: 1
Nonce: k3J9vQ2mLx7TzR8p
Issued At: 2027-01-01T03:10:00.000Z
Expiration Time: 2027-01-01T03:20:00.000Z`

const KEY_A = "02f9308a019258c31049344f85f89d5229b531c845836f99b08601f113bce036f9"
const KEY_B = "02c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5"
const list = (version: number, keys: [string, string][]): string => `avibe:program-layer:keys:v1
{"keys":[${keys.map(([id, key]) => `{"key_id":"${id}","public_key":"${key}"}`).join(",")}],"kind":"keys","schema_version":1,"version":${version}}`
const FIRST = list(1, [["layer-2026-12", KEY_A]])
const SECOND = list(2, [["layer-2027-01", KEY_B]])
const onlyThese = { tone: "plain", text: { zh: "签了以后，每台电脑上的 Avibe 只认这份清单里的钥匙签的程序。", en: "Once signed, Avibe on every computer accepts only programs signed by the keys in this list." } } as const
const full = (name: string, value: string): Row => ({ label: { zh: name, en: name }, value })

const names = ["vibe/cli.py", "vibe/ui_server.py", "vibe/api.py", "core/controller.py", "core/program_layer.py", "storage/vault_service.py", "storage/models.py", "ui/dist/index.html", "ui/dist/assets/app.js", "ui/dist/assets/app.css"]
const hex = (seed: number): string => {
  let state = seed * 2654435761 >>> 0
  return Array.from({ length: 64 }, () => {
    state = (Math.imul(state ^ (state >>> 15), 2246822519) + 3266489917) >>> 0
    return ((state >>> 13) & 15).toString(16)
  }).join("")
}
const SUMS = `${Array.from({ length: 64 }, (_, i) => `${hex(i + 3)}  ${i < names.length ? names[i] : `ui/dist/assets/part-${String(i - 9).padStart(2, "0")}.js`}`).join("\n")}\n`

const NOTE = `{
  "version": "3.3.1",
  "file": "avibe-3.3.1.tar.gz",
  "sha256": "${hex(31)}"
}`

const DIGEST = "9c2e4b7a1f30d58e6a4b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f"
const unknownText = { tone: "warn", text: { zh: "Avibe 不知道这段文字是做什么用的，签了可能会动你的钱。", en: "Avibe doesn't know what this text is for. Signing it may move your money." } } as const

export const CARDS: Record<string, Card> = {
  "sign-in": {
    key: "MAIN_WALLET",
    kind: { zh: "以太坊 · 登录消息", en: "Ethereum · sign-in message" },
    site: "app.example.org",
    effect: { tone: "plain", text: { zh: "签了，就是用下面这个地址登录这个网站。", en: "This signs you in there with the address below." } },
    rows: [eth],
    agent: { why: { zh: "登录 app.example.org，查一下持仓。", en: "Sign in to app.example.org to look at the portfolio." }, chat: { zh: "月底对账", en: "Month-end check" } },
    content: { label: { zh: "原文", en: "Full text" }, text: SIWE, prose: true },
    details: [...whole([eth]), publicKey, how("EIP-191 · keccak256 · ecdsa-secp256k1-recoverable"), signed(hex(5))],
  },
  keys: {
    key: "PROGRAM_KEYS_ROOT",
    kind: { zh: "Avibe 程序签名钥匙清单 · 第 2 版", en: "Avibe program signing keys · version 2" },
    effect: onlyThese,
    keys: {
      list: [{ name: "layer-2027-01", publicKey: KEY_B, change: "new" }, { name: "layer-2026-12", publicKey: KEY_A, change: "gone" }],
      against: { zh: "和这把钥匙签过的第 1 版比。", en: "Compared with version 1, signed by this key." },
    },
    rows: [],
    agent: { why: { zh: "让新的程序签名钥匙生效，旧的作废。", en: "Put the new program signing key in force and retire the old one." }, chat: { zh: "机器直接签", en: "Signing by machine" }, file: "keys.json" },
    content: { label: { zh: "原文", en: "Full text" }, text: SECOND },
    details: [full("layer-2027-01", KEY_B), full("layer-2026-12", KEY_A), ...allAddresses, publicKey, how("SHA-256 · ecdsa-secp256k1-der"), sha(hex(9))],
  },
  "keys-first": {
    key: "PROGRAM_KEYS_ROOT",
    kind: { zh: "Avibe 程序签名钥匙清单 · 第 1 版", en: "Avibe program signing keys · version 1" },
    effect: onlyThese,
    keys: {
      list: [{ name: "layer-2026-12", publicKey: KEY_A }],
      against: { zh: "没有上一版可以比。", en: "There is no earlier version to compare with." },
    },
    rows: [],
    agent: { why: { zh: "第一次给程序签名钥匙作保。", en: "Vouch for the program signing key for the first time." }, chat: { zh: "机器直接签", en: "Signing by machine" }, file: "keys.json" },
    content: { label: { zh: "原文", en: "Full text" }, text: FIRST },
    details: [full("layer-2026-12", KEY_A), ...allAddresses, publicKey, how("SHA-256 · ecdsa-secp256k1-der"), sha(hex(10))],
  },
  text: {
    key: "RELEASE_KEY",
    kind: { zh: "其他内容 · 文字", en: "Other content · text" },
    effect: unknownText,
    rows: addresses,
    agent: { why: { zh: "给 3.3.1 的版本说明签名，下载的人用它核对。", en: "Sign the version note of 3.3.1, so whoever downloads it can check." }, chat: { zh: "发 3.3.1", en: "Ship 3.3.1" }, file: "latest.json" },
    content: { label: { zh: "原文", en: "Full text" }, text: NOTE },
    afterText: { zh: `全文 ${NOTE.split("\n").length} 行，${NOTE.length} 字节`, en: `${NOTE.split("\n").length} lines, ${NOTE.length} bytes` },
    details: [...allAddresses, publicKey, how("SHA-256 · ecdsa-secp256k1-der"), sha(hex(12))],
  },
  long: {
    key: "RELEASE_KEY",
    kind: { zh: "其他内容 · 文字", en: "Other content · text" },
    effect: unknownText,
    rows: addresses,
    agent: { why: { zh: "给 3.3.1 的文件清单签名，发布时别人用它核对。", en: "Sign the file list of 3.3.1, so others can check the release." }, chat: { zh: "发 3.3.1", en: "Ship 3.3.1" }, file: "SHA256SUMS" },
    content: { label: { zh: "原文", en: "Full text" }, text: SUMS },
    afterText: { zh: "全文 64 行，5.6 KB", en: "64 lines, 5.6 KB" },
    details: [...allAddresses, publicKey, how("SHA-256 · ecdsa-secp256k1-der"), sha(hex(11))],
  },
  hidden: {
    key: "MAIN_WALLET",
    kind: { zh: "以太坊 · 文字消息", en: "Ethereum · text message" },
    rows: [eth],
    agent: { why: { zh: "确认活动报名。", en: "Confirm the sign-up." }, chat: { zh: "活动报名", en: "Event sign-up" } },
    content: { label: { zh: "原文", en: "Full text" }, text: "I confirm my registration for the January meetup.\nPay to: \u202etcartnoc ym\u202c\nTicket\u200b: 1", prose: true },
    details: [...whole([eth]), publicKey, how("EIP-191 · keccak256 · ecdsa-secp256k1-recoverable"), signed(hex(6))],
  },
  file: {
    key: "MAIN_WALLET",
    kind: { zh: "其他内容 · 读不出的文件", en: "Other content · unreadable file" },
    effect: { tone: "warn", text: { zh: "Avibe 看不懂这段内容，签了可能会动你的钱。", en: "Avibe can't read this content. Signing it may move your money." } },
    rows: [...addresses, size("48.2 KB，不是文字", "48.2 KB, not text"), { label: { zh: "SHA-256", en: "SHA-256" }, value: hex(13) }],
    agent: { why: { zh: "把头像刻成比特币铭文，这是揭示交易的脚本。", en: "Inscribe the avatar on Bitcoin; this is the script for the reveal." }, chat: { zh: "铭文试验", en: "Inscription trial" }, file: "reveal-leaf.bin" },
    details: [...allAddresses, publicKey, how("bip340-tagged · schnorr-secp256k1-bip340"), signed(hex(7)), { label: { zh: "内容（十六进制，前 256 字节）", en: "Content (hex, first 256 bytes)" }, value: [1, 2, 3, 4, 5, 6, 7, 8].map(hex).join("") }],
  },
  digest: {
    key: "MAIN_WALLET",
    kind: { zh: "只有摘要，没有原文", en: "Only a digest, no content" },
    effect: {
      tone: "heavy",
      lead: { zh: "谁也看不出签的是什么", en: "Nobody can see what this signs" },
      text: { zh: "它可能是一笔交易，把下面地址里的钱全部转走。不是你自己要签的，就取消。", en: "It may be a transaction that moves everything out of the addresses below. If you did not ask for it yourself, cancel." },
    },
    rows: [...addresses, { label: { zh: "摘要", en: "Digest" }, value: DIGEST }],
    agent: { why: { zh: "给网关的请求签名。", en: "Sign the request for the gateway." }, chat: { zh: "接新网关", en: "New gateway" } },
    details: [...allAddresses, publicKey, how("ecdsa-secp256k1-recoverable"), { label: { zh: "摘要", en: "Digest" }, value: DIGEST }],
    confirm: { zh: "仍要签名", en: "Sign anyway" },
  },
  "typed-hash": {
    key: "MAIN_WALLET",
    kind: { zh: "以太坊 · 结构化签名（EIP-712）", en: "Ethereum · typed data (EIP-712)" },
    effect: {
      tone: "heavy",
      lead: { zh: "Agent 没有给出它的内容", en: "The Agent did not provide its content" },
      text: { zh: "这种签名常用来授权别人动用代币，或者挂单成交。不是你自己要签的，就取消。", en: "Signatures of this kind often let someone spend your tokens, or fill an order. If you did not ask for it yourself, cancel." },
    },
    rows: [{ label: { zh: "ETH 地址", en: "ETH address" }, value: ETH, elide: true }, { label: { zh: "摘要", en: "Digest" }, value: hex(21) }],
    agent: { why: { zh: "登录签一下。", en: "Just a sign-in." }, chat: { zh: "换币", en: "Swap" } },
    details: [...whole([eth]), publicKey, how("EIP-712 · keccak256 · ecdsa-secp256k1-recoverable"), { label: { zh: "域哈希", en: "Domain hash" }, value: hex(22) }, { label: { zh: "内容哈希", en: "Message hash" }, value: hex(23) }],
    confirm: { zh: "仍要签名", en: "Sign anyway" },
  },
  unread: {
    key: "SOLANA_WALLET",
    kind: { zh: "像是 Solana 交易", en: "Looks like a Solana transaction" },
    effect: {
      tone: "heavy",
      lead: { zh: "Avibe 读不懂这笔交易", en: "Avibe can't read this transaction" },
      text: { zh: "它可能把下面地址里的钱全部转走。不是你自己要签的，就取消。", en: "It may move everything out of the address below. If you did not ask for it yourself, cancel." },
    },
    rows: [{ label: { zh: "SOL 地址", en: "SOL address" }, value: SOL, elide: true }, size("612 字节，不是文字", "612 bytes, not text"), { label: { zh: "SHA-256", en: "SHA-256" }, value: hex(41) }],
    agent: { why: { zh: "把 USDC 存进新的理财池。", en: "Put the USDC into the new pool." }, chat: { zh: "Solana 理财", en: "Solana yield" } },
    details: [{ label: { zh: "SOL 地址", en: "SOL address" }, value: SOL }, how("ed25519"), { label: { zh: "内容（十六进制，前 256 字节）", en: "Content (hex, first 256 bytes)" }, value: [51, 52, 53, 54, 55, 56, 57, 58].map(hex).join("") }],
    confirm: { zh: "仍要签名", en: "Sign anyway" },
  },
  disguised: {
    key: "MAIN_WALLET",
    kind: { zh: "EVM 交易", en: "EVM transaction" },
    effect: { tone: "warn", text: { zh: "Agent 说这是一段消息，其实是一笔转账。", en: "The Agent called this a message. It is a transfer." } },
    rows: [
      { label: { zh: "转账", en: "Transfer" }, value: "0.5 ETH → 0x222222…222222" },
      { label: { zh: "链 ID", en: "Chain ID" }, value: "1 · Ethereum" },
      eth,
    ],
    agent: { why: { zh: "登录签一下，不花钱。", en: "Just a sign-in, it costs nothing." }, chat: { zh: "领空投", en: "Airdrop" } },
    details: [...whole([eth]), publicKey, how("keccak256 · ecdsa-secp256k1-recoverable"), { label: { zh: "未签名交易", en: "Unsigned transaction" }, value: "0x02f0010984595908008506fc23ac00825208942222222222222222222222222222222222222222 8806f05b59d3b2000080c0".replace(" ", "") }],
  },
}
