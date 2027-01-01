# Avibe Vault Sandbox

The cross-origin crypto sandbox for [Avibe](https://avibe.bot) Vaults, served at
`https://sandbox.avibe.bot`.

## Why this exists

Protected Vault secrets are end-to-end encrypted **in the browser**. This sandbox isolates all
protected-vault crypto — passkey (WebAuthn-PRF) ceremonies, the Vault Master Key (VMK), signing,
and DEK release — into a **separate origin** that the main Avibe web app cannot script into. An XSS
in the main app cannot read the VMK, because the VMK lives only in this iframe's JavaScript realm.

The main app talks to this sandbox **only** through a narrow, typed `postMessage` RPC. The VMK, PRF
output, private keys, and plaintext **never** cross that boundary — only operation results (sealed
envelopes, signatures, blind boxes, status, WebAuthn assertions) do.

After an authenticated-decryption failure, `passkey_wrong_credential`, `passkey_uv_missing`,
and `passkey_prf_mismatch` may include `error.diagnostics`: optional boolean `auth_flags`
(`up`, `uv`, `be`, `bs`), `factor_match` (`matched`, `unmatched`, or `unknown`), and a
zero-based `copy_index` only for a match. These hints never authorize or block an unlock.
No credential IDs, key material, or exception text belong in diagnostics.

Full design lives in the Avibe repo: `docs/plans/vault-sandbox-protocol-v2.md`.

## Public & auditable by design

This repository is public on purpose. It is part of the integrity model: builds
publish source-derived immutable releases and exact hash manifests. New Avibe
parents verify the locally packaged pin before protected execution; old installed
parents remain on an explicitly frozen compatibility root. See
[`docs/integrity.md`](docs/integrity.md) for the source/build/retention contract,
accepted HTML-navigation equivocation residual and separately authorized rollout.
This source change is not a claim that a release has been deployed. **Avibe's
servers serve code here, never secrets.**

## Architecture at a glance

- **Setup (passkey registration / `create`)** runs in a **top-level** context on this origin
  (popup or full-page redirect) — Safari blocks WebAuthn `create()` in a cross-origin iframe.
- **Daily operations** (unlock, seal, approveRelease, reveal, sign, delete-authz) run **inside the
  cross-origin iframe**.
- **Policy downgrades** use `authorizeSigningPolicyDowngrade` in the same top-level authorization window, but require fresh user verification against the server-frozen factor allowlist and never unlock the vault, invoke PRF, or carry signing material.
- **Standard-tier value reveal** uses `authorizeStandardReveal` in the same top-level authorization window with a minimal card (entry name and one passkey button, no paragraph) that verifies fresh user verification against the server-frozen factor allowlist bound to `(secretId, name, fields, recipientPublicKeySha256)` and never unlocks the vault, invokes PRF, or handles plaintext.
- **Standard-to-Protected conversion** uses `beginStandardUpgrade`, `authorizeStandardUpgrade`, `completeStandardUpgrade`, and `cancelStandardUpgrade`. The sandbox generates and holds the ephemeral X25519 keypair, verifies before prompting Passkey that `context.recipientPublicKeySha256` equals that sandbox session's own key digest, displays only signed context facts (action, secret name, field count) in the top-level window, combines UV authorization with PRF VMK unlock in one Passkey tap when locked, opens `avault rebox` blind boxes into `Uint8Array` buffers inside this origin only, seals under VMK, and byte-for-byte self-verifies every sealed envelope before zeroing plaintext and returning Protected ciphertexts.
- **Standard-to-Protected signing key & HD wallet conversion** uses a strict two-phase ceremony (`beginStandardUpgradeKey`, `authorizeStandardUpgradeKey`, `completeStandardUpgradeKey`, `cancelStandardUpgradeKey`, and `verifyStandardUpgradeKey`) with domain-separated `avault rebox-key` blind boxes (`standard-upgrade-keypair` / `standard-upgrade-hd-seed`) and a 96-byte seed-only Protected HD payload (`avibe:protected-hd-seed-only:v1\n`, 112-byte AES-256-GCM ciphertext, identical 20-account `record_meta`). Phase 1 seals under VMK and returns only the candidate Protected envelope. Phase 2 (`verifyStandardUpgradeKey`) validates `stagedEnvelopeSha256` (`SHA-256(u32_be(len(utf8(ciphertext))) || utf8(ciphertext) || u32_be(len(utf8(nonce))) || utf8(nonce) || u32_be(len(utf8(wrap_meta))) || utf8(wrap_meta))` over the verbatim wire strings) and `stagedEnvelope` metadata/framing before prompting Passkey #2, locks any cached VMK, forces a fresh Passkey PRF unlock through the shared everyday Protected unlock/open/sign path, checks all derived public keys/addresses (including all 20×5 HD public keys), generates domain-separated length-prefixed proof signatures internally (zero signing oracle), and locks/wipes the freshly unlocked VMK in `finally` before returning.
- **1-for-1 Passkey Change (VMK root rotation)** uses a 3-tap ceremony across four additive v2 operations (`authorizePasskeyRotate`, `createReplacementPasskey`, `verifyReplacementPasskey`, and `cancelPasskeyRotate`) that re-wraps the existing VMK under a brand-new Passkey without re-encrypting any Protected record. Tap 1 (`authorizePasskeyRotate`) locks any cached VMK first, verifies the daemon-signed rotation context (or pinned parent hostname for pre-v3.2.6 unpinned legacy roots), prompts the OLD Passkey for live UV + PRF inside the top-level sandbox window, holds `oldVmk` transiently in memory (5-minute TTL) while subscribed to cross-tab lock broadcasts, and on non-iOS browsers keeps the same top-level window open in a calm waiting state (30-second handoff timeout) so Tap 2 transitions cleanly without popup blockers (on iOS the Tap 1 window closes immediately so the parent wakes up for Tap 2). Tap 2 (`createReplacementPasskey`) rejects any caller-supplied `rootMetadata`, enforces distinct `vaultUserHandle` and WebAuthn `user.id` before calling `credentials.create`, creates the NEW Passkey with a fresh PRF salt, wraps `oldVmk` into `newWrapMeta` (preserving only `root_meta` already authenticated by `oldVmk`; unpinned legacy roots remain unpinned), computes `tag1 = HMAC-SHA256(HKDF-SHA256(VMK, "avibe:vault:passkey-rotate-proof-key:v1"), canonical(domain, rotationId, serverNonce, newWrapMeta))`, and zeroes `oldVmk` and custody immediately in `finally`. Tap 3 (`verifyReplacementPasskey`) refuses to run in the same sandbox frame while a Step-1 custody session is active (`rotation_fresh_sandbox_required`), locks any cached VMK, prompts the NEW Passkey in a fresh sandbox instance, authenticates `stagedNewWrapMeta` and `root_meta`, performs mandatory real DEK continuity unwrap on a supplied Protected `sampleRecord` (never opening plaintext), computes `tag2`, and wipes all transient key buffers before returning. `cancelPasskeyRotate` aborts any in-flight rotation prompt, closes any waiting popup, zeroes custody, and is idempotent.
- **Two Independent Passkeys (`add`, VMK-renewing `replace`, and `revokePasskeyRotate`)** extends the 1-for-1 Passkey Change protocol to 1-or-2-copy shared-`prf_salt` Protected roots (`1 <= copies.length <= 2`, strict fail-closed validation on write/mutation paths; resilient read/unlock that skips corrupt sibling copies, tries matched copy first then all other copies so swapped labels still open, and reports non-secret `otherCopyCorrupt: boolean`). `unlock` supports multi-copy roots, returns `{ copyIndex, credentialId, otherCopyCorrupt }`, and accepts an optional `preferredCredentialId` to target one key on failover. `mode: "add"` (`1 -> 2`) preserves the existing VMK and `copies[0]` byte-identically, checks AAGUID provider independence (refusing Apple-beside-Apple with `passkey_same_store_apple`, legacy unrecorded-place + Apple Passwords with `passkey_legacy_apple_unconfirmed` unless explicitly confirmed with `allowLegacyAppleConfirm: true`, same synced cloud store or WebAuthn `InvalidStateError` with `passkey_same_store`, and accepting all-zero/unlisted AAGUIDs as `independence: "unverified"`), and supports `protectedCount === 0` (`sampleRecord: null`). `mode: "replace"` (`1 -> 1` or `2 -> 2`) renews the 32-byte VMK, re-wraps all Protected DEKs (`rewrapProtectedDek`, zero plaintext decryption) into canonical `rewrappedRecords` bound via `rewrappedDigest` into v2 proof tags (`avibe:vault:passkey-rotate-proof:v2`), and verifies real ciphertext decryption on `sampleRecord` at Tap 3. `revokePasskeyRotate` (`2 -> 1`, zero extra tap from an authorized 2-key `replace` session) renews the VMK for the surviving key only, re-wraps all DEKs, self-tests `new_wrap_meta`, `root_meta`, and `sampleRecord` before wiping key material, and returns `{ rotation_id, new_wrap_meta, rewrapped_records, rewrapped_digest }`. Standard UV ceremonies (`authorizeStandardReveal`, `authorizeSigningPolicyDowngrade`) accept an optional domain-separated `prfProbe` via `eval.first` (`avault:passkey-probe-salt:v1\0` / `avault:passkey-probe-fp:v1\0`) with a mandatory `UV=0` guard (`passkey_uv_missing`) before drift classification and legacy tolerance for absent PRF results.
- **Sensitive approvals** render in a top-level authorization window on this origin. The parent app opens that window from its own approval click and names it in the request; without one, the
  iframe shows a launcher card that opens it. Protocol v2 uses risk tiers: R1 operations are silent
  while unlocked, R2 operations require an in-sandbox confirmation while unlocked, and R3 signing
  always requires a fresh passkey. If the vault is locked, the confirmation click in that window
  invokes the PRF `get()` prompt, then the sandbox verifies the daemon-signed context before
  releasing or using any protected material.
- **RP ID is this origin** (`sandbox.avibe.bot`), stable regardless of how the main app is reached
  (localhost / tunnel / raw IP), and isolated from the main-app origin.

## Protocol v2

The sandbox serves only the v2 postMessage protocol on `avibe.vault.crypto`:

- request envelopes use `version: 2`; v1 operations are not accepted;
- ordinary RPC is accepted only by an embedded sandbox from its actual immediate `window.parent`, in addition to origin/source/handshake pinning; an allow-listed opener or sibling cannot initialize a top-level RPC server. Setup and authorization windows keep their separate same-build paired protocol;
- `ready` advertises the v2 operation list, and `handshake` returns the enforced vault session
  policy (`windowSeconds`, `strictApprovals`, `parentValueSealAllowed`);
- sandbox-to-parent events use `kind: "event"` for `vault.state`, `ui.show`, and `ui.hide`;
- R2/R3 request envelopes carry a request-scoped parent-frame `surface` attestation, and parents
  may refresh it after `ui.show` with a pinned-source `kind: "event"`,
  `event: "confirm.surface"`, `id: <request id>` message;
  the attestation includes a parent measurement timestamp (`sampledAt` / `measuredAt`) plus
  (`frame.width`, `frame.height`, `frame.intersectionRatio`, `frame.visibleByIntersectionObserver`,
  `frame.opacity`, `frame.pointerEvents`); embedded confirmations fail closed if that attestation is
  missing, stale, clipped, or visually hidden;
- R2/R3 request envelopes may carry `authorizationWindow`, the id of the authorization window the
  parent reserved for that request (`/v/<source-id>/index.html#mode=authorize&id=<id>`);
  the parent navigates its inert preopen only after integrity verification. The
  sandbox skips its launcher card and pairs only with a matching-build window;
- `seal` accepts parent-provided static values only, while protected keypairs are generated
  silently inside the sandbox and return ciphertext plus public addresses;
- `approveRelease` replaces `releaseDEK` with a batch-first signed-context flow that produces one
  blind box per approved item;
- `reveal` replaces `unseal`. It takes one `{material, context}` or a whole
  secret as `{items:[{material, context}, …], defaultFieldLabel?}` (1–32 fields of
  one secret, one signed reveal per field, all on one root). Each item's
  daemon-signed `release.name` and `release.envelopeHash: {alg:"sha256", digest}`
  must bind its exact captured envelope. This is SHA256 of the canonical envelope
  **object** (ciphertext, nonce, raw wrap string), not the HD string-array
  fingerprint below. One approval covers the secret and consumes every field's
  context. The values are never shown in the embedded frame. They go to the
  top-level window that approved the request, kept open for exactly one follow-up
  from the same requester; if that window is gone (a page frozen behind it, as on
  iOS, resumes only after it closes: the window waits 5 s, says "Continue in
  Avibe." and closes), a frame card with no value opens a fresh window from a
  click, whose first request is the display. The window shows one row per field. A
  single value is shown at once; several stay hidden (not in the DOM) until that
  row's Show. Copy works on a hidden row; under Strict each Copy first needs a
  passkey over `reveal-copy:<requestId>:<record name>`. The window bounds the
  display itself: 5 minutes from display and never past the unlocked session's end,
  re-checked on resume, and a page hide wipes it. Done, closing the window, its
  limit, a lock, or a newer operation ends the display; once the rows were handed
  over, any of these completes the reveal, and an ending that is not a lock leaves
  the vault as Done would.
  The default field's label is parent-supplied display text (non-default labels
  come from the signed record name); signing it is a later contract step.

## Protected seed wallets (source implementation; not release enablement)

The frozen v1 contract is `docs/plans/vault-protected-hd-wallets.md` revision 0.6
in the Avibe repository. This additive branch leaves ordinary `seal`, standard HD,
existing Passkeys/RP, legacy encrypted-record AAD and ordinary-key signing intact.
A source merge does not enable or publish this feature; its new immutable build,
parent pin and acceptance have separate gates.

### Browser-only create/import

The capability is `sealHdWallet`. Its payload is exactly `{name, mode, wrapMeta}`:
mode is `create` or `import`, and wrapMeta is a raw existing **base/root** wrap
with valid Passkey PRF copies, never a record envelope. A parent-preopened
`authorizationWindow` ID is required in the RPC envelope, not the payload; missing
handles fail closed without falling back to `seal` or a parent secret form.

The separate sandbox window owns all words, the three-position backup quiz,
optional passphrase and account #0 review. Create uses 128-bit entropy and confirms
the final passphrase twice. Import accepts valid 12/15/18/21/24-word English BIP39
phrases and one original-passphrase entry; address comparison is the check. Word
normalization/checksum follows the existing standard flow. Passphrases use BIP39
NFKD without trimming or case folding. Before sealing, the popup obtains a fresh
local PRF assertion even if the iframe is already unlocked. It unwraps locally,
seals, reopens and compares final entropy **and** seed, honesty bit and all public
keys, then cleans up. It never commits or broadcasts an unlocked popup session.

The exact public RPC result is `{envelope, accounts, expectedAccount0,
establishingVmk}`. No registration, words, passphrase, entropy, seed, PRF output,
VMK, DEK or derived secret crosses this new channel. Existing parent lifecycle
wrappers own any same-setup registration attachment. The iframe holds the full
reusable-root/epoch/generation/fresh-setup snapshot, including while locked;
the HD human ceremony may survive an **automatic** session lock that wipes the
session VMK and advances the epoch, but an explicit lock/reset, root change,
unload or supersession invalidates it. Its absolute 2,100,000-millisecond
(35-minute) deadline includes pairing. The coordinated parent consumer is
expected to allow 2,105,000 milliseconds with bounded transport margin; that
follow-on consumer change is separate and is not implied by this sandbox
source. If an auto-locked HD ceremony is superseded by any new same-root bound
operation (another HD ceremony, or an ordinary reveal/sign that must unlock),
the new generation inherits provisional-root cleanup ownership but never the
old popup approval, the VMK or the HD auto-lock survival; ordinary operations
keep their existing fresh-setup and epoch semantics. Only the current owner may
preserve a completed handoff or clear an abandoned root. If an auto-locked
first-setup ceremony or its successor is canceled, fails or expires before
completion, that owner releases the provisional fresh root rather than leaving
an ownerless locked setup behind.
Cancellation aborts custody and waits for owned in-flight buffers to be cleaned
before sending a terminal result. Browser suspension can delay error delivery,
never authorize a late success.

### Secret and public identity

One typed `record_meta.kind:"hd-seed"` envelope holds BIP39 entropy, the 64-byte
seed and encrypted `passphrase_required` bit. The bit is an honest derivation hint,
not a factor or the stored passphrase. There is no v1 phrase re-view/export RPC.
Both payload and wrapped-DEK AEAD authenticate the existing v2 AAD with the entire
new immutable metadata table. Legacy AAD bytes remain unchanged.

Profile `bitcoin-address-types-v1` commits 20 ordered rows, each exactly
`{account, evm, bitcoin, solana, bitcoin_p2pkh, bitcoin_p2wpkh}`. EVM and Bitcoin
use receiving address index i at hardened account 0; Solana uses hardened index i.
BTC44 and BTC84 are public precommitments only: this protected branch displays and
signs Taproot only. No custom path, xpub, chain code or account settings enter AAD.
All five expected #0 addresses are public consistency outputs, not permission to
offer protected non-Taproot spending.

New HD raw wraps have their own 65,536-byte, depth/scalar, metadata and canonical
base64/exact-size validation. An iterative discriminator honors escaped JSON names
and last-duplicate-wins before selecting that bounded branch; it is not a validator
or an identity source. The legacy parser is not blanket-restricted by HD limits.

### Signing and value-outlet refusal

HD still uses the four-key sign payload `{material, scheme, signingContext,
context}`. Only signed `context.release.derivation` chooses the account/chain;
`signingKey:{secret_id,public_key,envelope_sha256}` and `release.publicKey` bind
that exact point and raw envelope. The fingerprint is the unchanged Python compact
ASCII string-array SHA256 of `[ciphertext,nonce,wrap_meta]`, preserving the original
raw wrap string. EVM permits recoverable ECDSA with transaction or EIP-712 context;
Solana signs the original message; Bitcoin requires explicit `address_type:"p2tr"`,
BIP341 key-path scheme and the bounded Bitcoin context. Missing types are not
normalized in the sandbox. No generic agent-operation or raw-digest HD fallback.

A locked HD sign performs unlock → authenticate root/context/AAD/selected seed key
→ review actual account/path/address → approval → revalidation, sign and one-use
claim. When this request's own passkey unlocked the vault, that is its passkey: the
authenticated review is approved with Confirm sign, without a second passkey, in
the same window kept open after the unlock, or (when that window is gone, as for a
page frozen behind it) in a fresh window opened from a frame card click; the click
counts only while that operation's unlock lease is still current. Strict keeps a fresh
operation-bound UV for the approval. Already unlocked begins at authenticated
review and still requires UV. The required HD identity survives an accepted typed-data prose-review
fallback. Signature results keep exactly `{scheme,signature,recovery_id}`; a public
signature is not independent proof of a specific Passkey ceremony.

Reveal, approveRelease/agent delivery and the DEK release primitive allow only
explicit static or existing legacy-static records, refusing genuine HD/unknown
kinds before use. Ordinary-key signing helpers refuse HD too. Mutable owned secret
buffers and per-step secret DOM are cleared on success, cancel and error; immutable
JS strings, BigInts, engine/library copies and GC remain honest erasure limits.

Public NEVER-FUND fixture provenance is in `src/fixtures/README.md`. Focused tests
exercise real crypto and RPC paths with synthetic external browser/passkey
surfaces, plus cancellation/root/broadcast/replay races and reopen fault injection.
They are not physical-authenticator, installed-consumer, publication or funds
acceptance. `design/hd-wallet.html` drives the real popup without saving;
`design/hd-sign.html` is explicitly an inert real-parser/review frame.

## Signing schemes and approval binding

### Ed25519 / Solana exact-message signing

The generate-only `seal` request accepts `curve: "ed25519"` for sandbox-born
32-byte seeds. The response contains only the encrypted envelope, lowercase
32-byte public-key hex and `addresses.solana` (raw Base58 public key). Only these
new records add `record_meta.curve: "ed25519"` to authenticated metadata. Existing
secp256k1 records keep their original metadata and byte-identical AAD; omitted
curve still means secp256k1. There is no protected private-key import or creation
picker in the sandbox.

The discriminated wire contract:

```json
{
  "scheme": "ed25519",
  "signingContext": { "kind": "solana-transaction-v1", "messageHex": "72" }
}
```

`messageHex` is nonempty lowercase even hex of the exact serialized unsigned
Solana **message**, not a signed transaction, digest, prehash or UTF-8 string.
One shared transport/custody limit caps decoded exact messages at **1 MiB**;
wire fields are length-checked before canonical traversal/sandbox snapshot cloning/hex scanning,
and primitives before decoding/copying/crypto or protected-key decryption. Primitive
message inputs are hex strings or native Uint8Array only; other buffer/ArrayLike forms
are rejected rather than delegated to an unbounded generic converter. They
reject, never truncate or hash oversized input. This is not structural acceptance:
the Solana parser separately enforces the signed-packet size including signatures.
The byte `72` above is only a wire example, **not** a valid Solana structure, and
such a request is refused.
`v1` versions the Avibe contract, not the Solana message format. CLI/API producers
may use `message_hex` at their own request boundary, but the sandbox context and
signed release use camelCase `messageHex` only. The daemon's existing signed v2
operation must bind:

```text
purpose: "sign"
release: { name, scheme: "ed25519", messageHex, publicKey, signingContext }
```

The key is lowercase Ed25519 public-key hex and `signingContext` is the complete
context. No `digest`/`digestAlgorithm` alias, generic `avault-agent-operation`
Ed25519 path or secp256k1/standard fallback exists. The shared binding helper and
whole-operation UV challenge support this shape; exact-message crypto/custody
primitives self-check signatures and decrypted seed/public-key consistency.

**What is verified before any approval.** `prepareSignRequest` reads the record
identity from the envelope's authenticated metadata and requires an Ed25519
record, the `ed25519` scheme and a `solana-transaction-v1` context together; any
other combination is refused, in both directions. The bytes must be one canonical
legacy or v0 Solana message (`src/solana/message.ts`: upstream decode and
sanitize rules, full consumption, the 1232-byte packet with its signature slots)
in which **the protected record's own public key is a required signer**. v1 and
every later version are unsupported. The signed release must name the same bytes,
key, scheme and context. A refusal is `invalid_payload` with the parser's reason
in the message; nothing is shown and no key is touched.

**What is not policed.** Instruction content. Exact System `Transfer`, SPL
Token `Transfer` / `TransferChecked` and System `AdvanceNonceAccount` layouts are
decoded; everything else (Token-2022, compute budget, memo, swaps, any other
program, near misses of the decoded layouts, accounts loaded through address
tables) is valid, reviewed as raw bytes, and approvable with the single
blind-signing notice. There is no RPC, token list, address-table resolution or
execution claim.

`AdvanceNonceAccount` is decoded only in its exact layout: data is the u32 LE
discriminator 4 alone, and the three accounts are the nonce account, the
RecentBlockhashes sysvar (`SysvarRecentB1ockHashes11111111111111111111`) and the
nonce authority, all carried in the message. The review shows the nonce account
and the authority as encoded; it does not claim the nonce's stored value, its
current authority, that the instruction will succeed, or that the transaction
cannot expire. A nonce advance is never counted or labelled as a transfer, and
account privileges are not narrowed (the authority may also be the fee payer).

**At use.** After the asynchronous approval, `signPreparedRequest` re-derives
everything from the request and its envelope (record identity, structure,
binding) and verifies the daemon signature, expiry and replay state with the
vault key. The prepared object is a cache for the prompt: its payload must equal
the re-derived one, and its record identity, review and display are not inputs.
Ed25519 then signs the exact message bytes; the decrypted seed must match the
record key and the signature is self-verified. The record name is bound by the
envelope's associated data, so a renamed request fails when the key is opened.
Signing always takes the R3 route: a fresh passkey over the whole daemon-signed
operation when the vault is unlocked, or the unlocking passkey when it is locked.
Seed wallets and new Bitcoin Legacy/Native SegWit review only after the vault is
open; a request that unlocked the vault itself is then approved with Confirm sign
in the secure window, without a second passkey (Strict asks a second,
content-bound passkey).

The returned signature is public proof over the message and key. It is not a
server-verifiable proof that a particular passkey ceremony took place; the
sandbox's own key-use path is what enforces it.

### Signing review

Solana and EVM transaction approvals show a structured review
(`src/signingReview.ts`) built by `src/signingReviewFacts.ts` from verified facts
only: the parser's facts for Solana, the verified transaction for EVM. Labels are
sandbox translation keys; values are shown unchanged.

- Summary: the transaction kind, the requesting session's label when the signed
  request has one, then the decoded facts. The first screen answers what
  leaves, to whom and what it costs before any identity: amounts and
  destinations first, then where it applies (chain, domain, network), and the
  signer last (the Base58 key for Solana; for EVM the `0x` address derived from
  the record key). The signer also heads Details, complete. A System transfer
  shows exact SOL beside raw lamports. SPL transfers show raw base units and
  token accounts, with the mint and decimals only when the instruction encodes
  them: no symbol, owner or converted token amount. EVM shows destination and
  value (ether only on chains whose native unit is ETH, raw wei otherwise), the
  decoded call or the raw selector, then the chain id.
- On the first screen a long identifier the adapter marks (an address, key or
  program id) shows its first 8 and last 6 characters and expands on tap; a
  short fact shares its label's line. Amounts are never shortened, and every
  value is complete in Details.
- One notice, `Some content is not decoded; approving it is blind signing.` /
  `部分内容未解析，批准即为盲签。`, when any part is undecoded. It sits directly
  under the headline and session line, before every summary row,
  so it is on the first screen however long the summary is.
- One collapsed Details section: the daemon-signed request rows, every account
  and instruction with its exact data, and the complete copyable bytes to sign.
  A summary is kept short by counting, never by dropping facts, and a request is
  never refused because its summary would be long.
- A message of exactly one instruction shows that instruction: the transfer's
  facts above, a nonce advance, or one `Undecoded instruction` row. Any other
  message follows one rule: the instruction count, then in message order a
  headed block for each of the first three decoded transfers (numbered among the
  transfers: amount, destination, and mint when the instruction encodes one) and
  an unnumbered `Undecoded instruction` row with the program address for each of
  the first three undecoded instructions, then `and N more, see Details` for
  each kind that has more. Nonce advances move nothing and come after, as one
  line, `Includes a durable-nonce advance instruction` (with a count only above
  one); their accounts are in Details. The line claims nothing about expiry: the
  instruction may sit anywhere and its nonce is never compared with chain state. A plain SPL `Transfer` encodes no mint; its heading reads
  `Token transfer · mint not in instruction` and it has no mint row. Details
  number every instruction by its position and carry sources, authorities and
  every remaining fact.
- Bitcoin: `Bitcoin · transfer`, the high-fee warning first when the verifier
  flags it, then each output in order on one line: `Send <BTC> → <recipient>`,
  or `Returning to this key <BTC>` for the one output whose script equals the
  spent output (this key's address is not repeated); then the fee in sats with
  its rate, and the exact net leaving this key in BTC. A self-transfer has no
  recipient line. Then each complete recipient address, the network marked as
  the requester's selection and not chain proof, and the signing address (this
  key's Taproot output, encoded for the selected network). Details carry the scheme, internal and output keys,
  input outpoint and amount, every output, signed size, sequence and RBF,
  locktime, unsigned transaction ID, digest and the complete unsigned
  transaction. The values are the verifier's own: no change to parsing, bounds,
  fee rules, thresholds or the digest.
- EVM transactions keep their structured review (destination, value, decoded
  call or raw selector first; gas and nonce in Details). The chain ID shows a
  static name only for a few well-known ids (`1 · Ethereum`); an unknown id is
  shown as it is and marked unrecognized. A name describes the encoded id; it
  does not prove the network. Ether is named only on chains whose native unit
  is ETH: Ethereum, OP Mainnet, Base, Arbitrum One and their Sepolia testnets.
- EIP-712 typed data (`src/eip712Review.ts`), after the unchanged verifier has
  hashed it to the signed digest: each hashed message field by path and type
  (first eight; all in Details), then the chain ID, domain name, verifying
  contract and primary type, and the signing address from the record key. Coverage
  follows viem's `hashTypedData` exactly: a domain value outside the effective
  `EIP712Domain` type (for example a string `chainId` with an inferred type),
  any message key the primary type does not declare, and the whole message when
  the primary type is `EIP712Domain` are marked as outside the typed-data hash.
  They remain part of the daemon-signed request. Details carry every hashed
  field, the public key, scheme, digest, and the complete types and typed data.
  The traversal takes viem's `encodeField` branches in its order (a declared
  type name is a struct, read by property even from an array; then `bytes` and
  `string`; then arrays, an empty one shown as `[]`; then atomic values). Fields
  nested deeper than 32 levels are counted as more in the raw data, never as
  outside the hash; a field path over 512 characters is shortened with a note.
  Chain names are looked up as own entries only.
- Token authorizations are recognized only by the exact hashed structure (type
  names, field names, order and types, and every referenced type), never by a
  name or a field key: ERC-2612 `Permit`, Permit2 `PermitSingle` / `PermitBatch`
  (uint160 amounts) and Permit2 `PermitTransferFrom` / `PermitBatchTransferFrom`.
  They get a red token-authorization warning; an amount equal to its field's
  maximum (as viem encodes it, `BigInt(value)`) adds an unlimited-allowance
  warning, or for the one-time transfer families a maximum-one-time-amount
  warning. Every batch entry is checked, also past the three listed. The summary
  leads with the spender, then the amount, then the deadline. Amounts are raw
  token units; a lasting allowance at its field's maximum reads `Unlimited`, a
  one-time transfer at its maximum reads `Maximum, for one transfer only`, and
  the exact value stays in Details. Deadlines and Permit2 expirations are
  explained, not converted. Any other shape, including witness transfers and DAI-style permits,
  is generic typed data. The review never changes what is accepted: a shape it
  cannot describe keeps the prose review.
- Warnings the verified facts establish (the Bitcoin high fee, a token
  authorization) are alert lines first in the card, before the blind-signing
  notice and every row.
- The daemon-signed request rows come last in Details, after every verified
  fact. In a signing prompt the egress row reads `Returns` and an environment
  source reads `requested as`; release and reveal prompts are unchanged. The
  session line is one line and never pushes a warning off the first screen; its
  full text is in the request rows.

The review travels with the prompt through every surface (in-frame launcher card,
serialized request to the authorization window, locked and unlocked paths;
`src/authorizationPrompt.ts`). The window rebuilds it with `parseSigningReview`,
which accepts only this build's translation keys and plain values. Agent
operations keep their prose review.

### Existing secp256k1 signing

- `ecdsa-secp256k1-recoverable` and `ecdsa-secp256k1-der` keep their existing digest-signing behavior.
- `schnorr-secp256k1-bip340` remains **raw, untweaked BIP340**. Its approval describes the internal x-only key, not the tweaked `btc_taproot` receiving address.
- `schnorr-secp256k1-bip341-keypath` is supported only for the bounded `bitcoin-taproot-keypath-v1` context: the sandbox independently parses the one-input, one-or-two-output BIP86 key-path payment, checks the supplied prevout and Q binding, shows the complete review, and signs only after fresh R3 authorization. There is no raw-digest fallback, generic operation fallback, script tree, annex or full-transaction/PSBT path.
- Protected Bitcoin spending is limited to this typed workflow and compatible sandbox bundle. Existing `btc_legacy` and `btc_segwit` addresses remain unsupported as protected inputs; `btc_taproot` addresses should not be treated as safe new deposit destinations until the matching sandbox bundle is deployed and the user's funding/chain state is independently verified. Public BIP341/BIP86 address derivation keeps the same output Q and correctly handles zero tweak, overflow and infinity edge cases.

There is **no Merkle-root/script-tree option**. Unsupported options are rejected, not ignored. Mutable private-key and auxiliary-randomness buffers owned by the signer are cleared on success and failure. JavaScript BigInts, engine copies and library internals cannot be reliably zeroized; this is best-effort hygiene, not a claim of guaranteed memory erasure or constant-time JavaScript.

The RPC verifies EVM transactions, EIP-712 typed data, bounded Bitcoin Taproot key-path contexts and domain-separated `avault-agent-operation` canonical preimages. Bitcoin contexts require `schnorr-secp256k1-bip341-keypath`; EVM contexts require ECDSA. An agent operation must start with the exact prefix `avault-agent-operation:v1\n` (including a newline) followed by nonempty operation text. Its digest remains SHA256 of the entire UTF-8 preimage, prefix included. Unprefixed legacy contexts are rejected: arbitrary UTF-8 SHA256 preimages are not a safe substitute for typed transaction approval. Generic operation prompts show the bound scheme and public key, not a chain address. There is no raw-digest or Bitcoin-context fallback.

EVM transaction review shows every serialized legacy/EIP-1559 field (absent quantities as the zero they serialize to), the destination or contract creation, the selector (up to four leading bytes) and the complete calldata, never truncated. Built-in ERC-20/ERC-721 calls are summarized only when the calldata is byte-for-byte their canonical ABI encoding; that is a structural decode, not verification of the contract's behavior. Contract-creation init code is never ABI-interpreted. Any other well-formed calldata (unknown selector, short data, trailing bytes, noncanonical arguments, init code) is signable as raw bytes after one notice that approving it is blind signing. There is no ABI registry, RPC or network lookup. Malformed hex, unsupported envelope types or fields (access lists, authorizations, blobs, `gasPrice` on EIP-1559, EIP-1559 fee fields on an explicit legacy type, even when zero), chain mismatch and digest mismatch remain errors. `VerifiedSigningContext.evm` carries the same review as structured fields with stable call identifiers, plus the exact serialized unsigned transaction whose keccak256 is the digest.

Signing contexts accept only plain JSON, finite safe-integer numbers and well-formed Unicode; large EVM quantities must be strings. Floats, unsafe integers, lone UTF-16 surrogates and unexpected top-level keys are rejected before approval. Canonical signing uses compact JSON with JavaScript UTF-16 code-unit key ordering; the Avibe producer must match it.

For every protected **secp256k1** sign request, the daemon's existing v2 signed context must contain:

```text
purpose: "sign"
release: { name, scheme, digest, publicKey, signingContext }
```

Here `digest` is lowercase 64-digit hex; `publicKey` is the record's compressed secp256k1 public key; `signingContext` is the complete persisted verifiable context. The sandbox compares all five fields to the immutable request snapshot and protected record metadata, verifies the pinned daemon signature, and revalidates at use time after fresh R3 passkey approval. Its UV challenge hashes the whole signed operation message. Decryption still authenticates record metadata and verifies that the decrypted private key matches the record's public key. Expiry and replay checks remain mandatory; no signature is returned if the final replay claim fails.

Missing/legacy semantic bindings fail with `invalid_sign_binding`; recreate those pending requests. **Rollout order:** update the Avibe producer to emit these fields before enabling this hardened sandbox bundle. The transport and encrypted record formats are unchanged, but an old producer cannot satisfy the new consumer. An old sandbox remains vulnerable to parent-side scheme/context substitution until its actual pinned bundle is updated. This source change does not deploy a bundle, update a pin, or disable integrity verification.

Offline tests cover published BIP340 signatures, BIP341/86 public-address vectors, public Core BIP341 digest/signature vectors, independent Bitcoin address/policy vectors across supported networks, parser mutation negatives, both input and output parities, zero/invalid public tweaks, real supported signatures through encrypted key envelopes, a Python producer binding fixture, the concrete unprefixed-preimage regression, and the actual `main.ts` RPC with a simulated authorization-window ceremony. The latter tests fresh-UV policy and fail-closed binding/cancellation/replay behavior, not physical passkey hardware or chain membership. Vector provenance is in `src/fixtures/README.md`.

### Isolated Core acceptance and design review

`python scripts/core-acceptance.py --bin-dir /path/to/core/bin --framework /path/to/core/test/functional --output /new/receipt/directory`
runs the actual `main.ts` RPC against disposable, locally mined regtest coins.
Only public scalars 1/2/6/11 are used. It disables peers/listening/discovery,
redirects HOME/XDG/config/datadir, starts no wallet, and shuts down only the
process it started. Four RPC signatures must pass Core `testmempoolaccept`;
false-amount RPC signatures, false-script primitive signatures, raw-P primitive
signatures and post-sign output tampering must fail. The typed RPC itself rejects
a wrong script before UV. No transaction is broadcast or added to the mempool.
The receipt records public transactions, Core results and source/binary hashes.
This optional test needs existing Core binaries/framework and is not part of the
ordinary CI suite; Node type declarations are a test-only dev dependency.

`design/bitcoin.html` renders the structured Bitcoin review through the real
verifier, review adapter and confirmation component with public codec/policy
fixtures (`?locale=zh&theme=dark`, `?high-fee`, `?open`).
Serve with the repository Vite dev server; it never imports the main runtime,
creates a key, calls WebAuthn or signs. The parent card design lives in Avibe's
`ui/design/frames/vault/signing.design.tsx`. Both are previews, not an approval
of an actual request. A retained acceptance report is in `docs/bitcoin-acceptance.md`.

`design/signing.html` renders the structured signing review (`src/signingReview.ts`)
in the same real confirmation component: a compact summary of verified facts, at
most one blind-signing notice, and one collapsed Details section holding the
complete copyable content. Its cases
(`?case=sol-transfer|token-transfer-checked|solana-unknown|evm-unknown`, with
`&locale=zh`, `&theme=light`, `&open`) use synthetic public values from
`design/signingFixtures.ts`, not the acceptance corpus. The notice is a single
alert-coloured line with a warning icon. The review is a display contract: labels are sandbox translation keys and values
are shown unchanged. A native amount (SOL, or ETH when the verified chain id is
1) is shown as the exact decimal figure beside the unchanged base-unit integer;
every other amount stays a raw integer.

`design/sign-any.html` draws the confirmation card for content that is no plain
transaction: a chain message or sign-in, a text, an unreadable file, a list of program
signing keys, only a digest, and transactions an Agent called something else. It runs
the real readers, prompt decoder and confirmation card over the synthetic contexts of
`design/signAny.ts`, whose names are its cases (`?card=<name>`, with `&locale=zh`,
`&theme=light`, `&open`). It unlocks, approves and signs nothing.

`design/sign-flow.html` is a test parent for the real runtime: it embeds
`index.html`, performs the handshake and sends one `sign` request built from the
public acceptance corpus (`?case=<solana corpus id>` or `?case=evm:<evm corpus
id>`, with `&locale=zh`, `&theme=light`, `&session=<label>`), or from a
synthetic multi-instruction message (`?case=transfers:sol,spl-checked,spl,raw`). The frame verifies
the request and shows its launcher card; Continue opens the real authorization
window with the serialized review. Only the transport is a stand-in: keys are
published test keys, the vault stays locked and no passkey exists, so nothing is
unlocked, decrypted or signed.

## Security posture

- Strict CSP: `default-src 'none'`, `script-src 'self'`, `connect-src 'none'` (no network),
  `worker-src 'none'` (no service workers), `frame-ancestors` limited to Avibe origins.
- No cookies, no sessions, no dynamic data, no APIs — pure static code distribution.
- Immutable, versioned asset paths; reproducible build; published hash manifest.
- One piece of host metadata outside the releases: an Apple app association that lets the Avibe
  iOS app and the Avibe macOS Desktop App use this origin's passkeys in their web views
  (`docs/integrity.md`, "Host app association").

## Develop

```bash
npm ci --ignore-scripts
npm run dev       # local dev server only; dev is never a versioned release identity
npm test          # crypto/RPC and immutable release negative tests
npm run build     # reproduce retained current release twice, then assemble all → dist/
```

When build inputs change, stage the source files and run `npm run release:stage`
first. Production runs `npm run release:assemble` to copy only reviewed static
snapshots; it does not recompile. The full release/legacy/pin workflow and merge
boundary are in `docs/integrity.md`.

## Status

The complete v2 sandbox RPC surface is implemented: VMK lifecycle, parent-value static seal,
sandbox-born keypair seal, reveal, verified signing, daemon-signed batch DEK release, delete
authorization assertions, policy/events, and build hash manifest generation.
