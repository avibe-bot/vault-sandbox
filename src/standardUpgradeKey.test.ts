import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ed25519 } from "@noble/curves/ed25519.js"
import { schnorr, secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import {
  HD_PROFILE,
  decodeHdPayload,
  decodeHdSigningSeed,
  deriveHdAccounts,
  encodeHdSeedOnlyPayload,
  hdAccount0Addresses,
} from "./protectedHd"
import {
  assertStandardUpgradeKeySessionRecipient,
  beginStandardUpgradeKeySession,
  buildKeyUpgradeProofMessage,
  cancelStandardUpgradeKeySession,
  completeStandardUpgradeKeySession,
  computeStagedEnvelopeSha256,
  expectedVerifySlotsForMode,
  markStandardUpgradeKeySessionAuthorized,
  parseStandardUpgradeKeyContext,
  parseVerifyStandardUpgradeKeyPayload,
  verifyAndSignStagedUpgradeKey,
} from "./standardUpgradeKey"
import {
  BLIND_BOX_HPKE_INFO,
  base64ToBytes,
  blindBoxAad,
  blindBoxAadHex,
  blindBoxStandardUpgradeHdSeedOperationHash,
  blindBoxStandardUpgradeKeypairOperationHash,
  buildWrapMeta,
  bytesToBase64,
  deriveSigningAddresses,
  deriveSolanaAddress,
  newVmk,
  sealBlindBox,
  standardRevealBlindBoxContext,
  standardUpgradeHdSeedBlindBoxContext,
  standardUpgradeKeypairBlindBoxContext,
} from "./vaultCrypto"

const ORIGIN = "https://sandbox.avibe.bot"
const HOSTNAME = "sandbox.avibe.bot"
const FUTURE = () => new Date(Date.now() + 90_000).toISOString()

function taprootTweakedOutputXOnly(internalCompressedHex: string): Uint8Array {
  const internalX = hexToBytes(internalCompressedHex).slice(1)
  const tweak = BigInt(`0x${bytesToHex(schnorr.utils.taggedHash("TapTweak", internalX))}`)
  const point = secp256k1.Point.fromBytes(new Uint8Array([2, ...internalX]))
  const output = tweak === 0n ? point : point.add(secp256k1.Point.BASE.multiply(tweak))
  return output.toBytes(true).slice(1)
}

async function makeWrapMeta(vmk: Uint8Array, seedByte: number): Promise<string> {
  const salt = new Uint8Array(32).fill(seedByte)
  const prf = new Uint8Array(32).fill(seedByte + 1)
  return buildWrapMeta(vmk, [
    {
      kind: "passkey",
      credentialId: bytesToBase64(new Uint8Array(16).fill(seedByte + 2)),
      prfOutput: prf,
      prfSalt: salt,
    },
  ])
}

async function sealHpkeForTest(recipientPubKeyB64: string, plaintext: Uint8Array, context: Parameters<typeof sealBlindBox>[2]) {
  const rawPk = base64ToBytes(recipientPubKeyB64)
  const fp = bytesToHex(sha256(rawPk))
  return sealBlindBox(plaintext, { public_key: recipientPubKeyB64, fingerprint: fp }, context)
}

describe("standardUpgradeKey cross-language vectors, seed-only HD codec, and 2-phase proof verification", () => {
  it("matches all 3 avault#69 rebox-key known-answer vectors byte-for-byte and rejects standard-reveal AAD", async () => {
    // Exact vectors pinned in avibe-bot/avault@184529d874b68431337e30787b249f1905f80831
    // (tests/vectors/rebox_standard_upgrade_key.json)
    const recipientSkHex = "101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f"
    const recipientPkB64 = "2J47rXlDfb7Z+ENBgwT0YP8Fx/6B/kqVd6gEy5Nn/2Y="
    const encB64 = "Z13VdO13iTELPS52gfN5C0ZsdzsVIf7PNld5WDcepS8="
    const secpPkHex = "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"
    const edPkHex = "79b5562e8fe654f94078b112e8a98ba7901f853ae695bed7e0e3910bad049664"
    const hdAcct0 = {
      evm: "0237b0bb7a8288d38ed49a524b5dc98cff3eb5ca824c9f9dc0dfdb3d9cd600f299",
      bitcoin: "03cc8a4bc64d897bddc5fbc2f670f7a8ba0b386779106cf1223c6fc5d7cd6fc115",
      solana: "f036276246a75b9de3349ed42b15e232f6518fc20f5fcd4f1d64e81f9bd258f7",
    }

    const secpCtx = await standardUpgradeKeypairBlindBoxContext(
      "vop_vec_upgrade_secp_1",
      "ETH_TEST_KEY",
      "secp256k1",
      secpPkHex,
      recipientPkB64,
    )
    expect(
      bytesToHex(
        await blindBoxStandardUpgradeKeypairOperationHash(
          "vop_vec_upgrade_secp_1",
          "ETH_TEST_KEY",
          "secp256k1",
          secpPkHex,
          recipientPkB64,
        ),
      ),
    ).toBe("a27988ed58cf9ead0dfb8ff30374d8ccaefda5be981226259e827b8d0a0f554d")
    expect(blindBoxAadHex(secpCtx)).toBe(
      "617661756c743a626c696e642d626f783a6161643a7631000000187374616e646172642d757067726164652d6b6579706169720000000c4554485f544553545f4b4559000000116d616368696e652d61657367636d2d7631000000010100000016766f705f7665635f757067726164655f736563705f310000000000000009736563703235366b3100000000000000000000000000000020a27988ed58cf9ead0dfb8ff30374d8ccaefda5be981226259e827b8d0a0f554d",
    )

    const edCtx = await standardUpgradeKeypairBlindBoxContext(
      "vop_vec_upgrade_ed_1",
      "SOL_TEST_KEY",
      "ed25519",
      edPkHex,
      recipientPkB64,
    )
    expect(
      bytesToHex(
        await blindBoxStandardUpgradeKeypairOperationHash(
          "vop_vec_upgrade_ed_1",
          "SOL_TEST_KEY",
          "ed25519",
          edPkHex,
          recipientPkB64,
        ),
      ),
    ).toBe("5f1de5737abe87a0e86bbf818c0737acf77508d487acc317f9fcf506ecd55994")
    expect(blindBoxAadHex(edCtx)).toBe(
      "617661756c743a626c696e642d626f783a6161643a7631000000187374616e646172642d757067726164652d6b6579706169720000000c534f4c5f544553545f4b4559000000116d616368696e652d61657367636d2d7631000000010100000014766f705f7665635f757067726164655f65645f31000000000000000765643235353139000000000000000000000000000000205f1de5737abe87a0e86bbf818c0737acf77508d487acc317f9fcf506ecd55994",
    )

    const hdCtx = await standardUpgradeHdSeedBlindBoxContext("vop_vec_upgrade_hd_1", "HD_TEST_WALLET", hdAcct0, recipientPkB64)
    expect(
      bytesToHex(
        await blindBoxStandardUpgradeHdSeedOperationHash("vop_vec_upgrade_hd_1", "HD_TEST_WALLET", hdAcct0, recipientPkB64),
      ),
    ).toBe("34aa020303ff37d496816f861d75fa3f440d3d5a6a169002ce37e13a94d8d2a2")
    expect(blindBoxAadHex(hdCtx)).toBe(
      "617661756c743a626c696e642d626f783a6161643a7631000000187374616e646172642d757067726164652d68642d736565640000000e48445f544553545f57414c4c4554000000116d616368696e652d61657367636d2d7631000000010100000014766f705f7665635f757067726164655f68645f31000000000000000768642d736565640000000000000000000000000000002034aa020303ff37d496816f861d75fa3f440d3d5a6a169002ce37e13a94d8d2a2",
    )

    // Independently decrypt ALL THREE Rust/avault published boxes via @hpke/core AND reject standard-reveal AAD!
    const { CipherSuite, HkdfSha256, Aes256Gcm } = await import("@hpke/core")
    const { DhkemX25519HkdfSha256 } = await import("@hpke/dhkem-x25519")
    const suite = new CipherSuite({ kem: new DhkemX25519HkdfSha256(), kdf: new HkdfSha256(), aead: new Aes256Gcm() })
    const rKey = await suite.kem.deserializePrivateKey(hexToBytes(recipientSkHex).buffer)
    const enc = base64ToBytes(encB64)
    const info = new TextEncoder().encode(BLIND_BOX_HPKE_INFO)

    const publishedCases = [
      {
        ctx: secpCtx,
        reqId: "vop_vec_upgrade_secp_1",
        name: "ETH_TEST_KEY",
        ct: "9F5GIRgMbKkmWztnQeMtOydhMn8y4fUyz0WgkRfW6YelplUSmt7IbSHQnoCpphO9",
        plaintextHex: "0000000000000000000000000000000000000000000000000000000000000001",
      },
      {
        ctx: edCtx,
        reqId: "vop_vec_upgrade_ed_1",
        name: "SOL_TEST_KEY",
        ct: "9VxFJR0Ka6EvUTBrTO0iKzZzIWsn9+Iq1l+7jQrI9qbuxzAk2vxh986veAwMPcR6",
        plaintextHex: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20",
      },
      {
        ctx: hdCtx,
        reqId: "vop_vec_upgrade_hd_1",
        name: "HD_TEST_WALLET",
        ct: "qu5NnMT8BaFu0pPM0LZ7ukKU9iz+WatCTl8OR+EMtkfvNu5q7MFAwfCyN9KrPxlonTUZ3rYIuYKcFpBIWA139WzF3FAxD0MIDcpxGl0NXc0=",
        plaintextHex:
          "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
      },
    ] as const
    for (const item of publishedCases) {
      const opened = new Uint8Array(
        await suite.open({ recipientKey: rKey, enc: enc.buffer, info }, base64ToBytes(item.ct).buffer, blindBoxAad(item.ctx).buffer),
      )
      expect(bytesToHex(opened)).toBe(item.plaintextHex)
      const revealCtx = await standardRevealBlindBoxContext(item.reqId, item.name, recipientPkB64)
      await expect(
        suite.open({ recipientKey: rKey, enc: enc.buffer, info }, base64ToBytes(item.ct).buffer, blindBoxAad(revealCtx).buffer),
      ).rejects.toThrow()
    }
  })

  it("encodes 96B seed-only Protected HD payload cleanly, decodes via decodeHdSigningSeed, and rejects in strict decodeHdPayload", () => {
    const seed = new Uint8Array(64).map((_, i) => (i * 7 + 3) & 0xff)
    const encoded = encodeHdSeedOnlyPayload(seed)
    expect(encoded.length).toBe(96)
    expect(decodeHdSigningSeed(encoded)).toEqual(seed)
    expect(() => decodeHdPayload(encoded)).toThrow(/invalid protected HD payload/)
    expect(() => encodeHdSeedOnlyPayload(new Uint8Array(32))).toThrow(/invalid protected HD seed-only payload/)
  })

  it("completes 2-phase local secp256k1 upgrade and verifies ECDSA + BIP-341 Taproot proof signatures against old pubkey", async () => {
    const vmk = newVmk()
    const wrapMeta = await makeWrapMeta(vmk, 11)
    const scalar = hexToBytes("0000000000000000000000000000000000000000000000000000000000000001")
    const pkHex = bytesToHex(secp256k1.getPublicKey(scalar, true))
    const addrs = deriveSigningAddresses(pkHex)

    const session = await beginStandardUpgradeKeySession()
    const ctx = parseStandardUpgradeKeyContext(
      {
        v: 1,
        purpose: "vault-standard-upgrade-key",
        challengeId: "vop_secp_1",
        nonce: bytesToBase64(new Uint8Array(32).fill(1)),
        expiresAt: FUTURE(),
        rpId: HOSTNAME,
        origin: ORIGIN,
        target: {
          secretId: "sec_eth_1",
          name: "ETH_HOT",
          mode: "keypair-secp256k1",
          expectedPublicKey: pkHex,
          addresses: addrs,
        },
        recipientPublicKeySha256: session.recipientPublicKeySha256,
        factors: [{ factorId: "fac_1", credentialId: bytesToBase64(new Uint8Array(16).fill(13)) }],
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    assertStandardUpgradeKeySessionRecipient(session.upgradeSessionId, ctx)
    markStandardUpgradeKeySessionAuthorized(session.upgradeSessionId, ctx, wrapMeta)

    const box = await sealHpkeForTest(
      session.recipientPublicKey,
      scalar,
      await standardUpgradeKeypairBlindBoxContext("vop_secp_1", "ETH_HOT", "secp256k1", pkHex, session.recipientPublicKey),
    )
    const phase1 = await completeStandardUpgradeKeySession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: "vop_secp_1",
      blindBox: box,
      vmk,
      wrapMeta,
    })
    expect(phase1.name).toBe("ETH_HOT")
    expect(phase1.mode).toBe("keypair-secp256k1")

    // Phase 2: independent verification against verbatim staged envelope
    const stagedDigest = computeStagedEnvelopeSha256(phase1.envelope)
    const proofNonce = "ab".repeat(32)
    const parsedVerify = parseVerifyStandardUpgradeKeyPayload(
      {
        context: {
          v: 1,
          purpose: "vault-standard-upgrade-key-verify",
          verifyChallengeId: "vfy_secp_1",
          secretId: "sec_eth_1",
          name: "ETH_HOT",
          mode: "keypair-secp256k1",
          proofNonce,
          stagedEnvelopeSha256: stagedDigest,
          expiresAt: FUTURE(),
          rpId: HOSTNAME,
          origin: ORIGIN,
          slots: expectedVerifySlotsForMode("keypair-secp256k1"),
          expectedPublicKey: pkHex,
        },
        stagedEnvelope: phase1.envelope,
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    const res = await verifyAndSignStagedUpgradeKey({
      context: parsedVerify.context,
      stagedEnvelope: parsedVerify.stagedEnvelope,
      vmk,
      activeWrapMeta: wrapMeta,
    })
    expect(res.actualEnvelopeSha256).toBe(stagedDigest)

    // Verify ECDSA recoverable signature against OLD public key
    const ecdsaMsg = buildKeyUpgradeProofMessage({
      verifyChallengeId: "vfy_secp_1",
      secretId: "sec_eth_1",
      name: "ETH_HOT",
      proofNonceHex: proofNonce,
      actualEnvelopeSha256Hex: stagedDigest,
      slot: "local:secp256k1:ecdsa",
    })
    expect(
      secp256k1.verify(hexToBytes(res.signatures["local:secp256k1:ecdsa"].signature), sha256(ecdsaMsg), hexToBytes(pkHex), {
        prehash: false,
      }),
    ).toBe(true)

    // Verify Taproot BIP-341 Schnorr signature against INDEPENDENTLY DERIVED tweaked output key
    const tapMsg = buildKeyUpgradeProofMessage({
      verifyChallengeId: "vfy_secp_1",
      secretId: "sec_eth_1",
      name: "ETH_HOT",
      proofNonceHex: proofNonce,
      actualEnvelopeSha256Hex: stagedDigest,
      slot: "local:secp256k1:taproot",
    })
    expect(
      schnorr.verify(
        hexToBytes(res.signatures["local:secp256k1:taproot"].signature),
        sha256(tapMsg),
        taprootTweakedOutputXOnly(pkHex),
      ),
    ).toBe(true)
  })

  it("completes 2-phase local ed25519 upgrade and verifies Solana proof signature against old pubkey", async () => {
    const vmk = newVmk()
    const wrapMeta = await makeWrapMeta(vmk, 21)
    const seed = hexToBytes("0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20")
    const pkHex = bytesToHex(ed25519.getPublicKey(seed))
    const solAddr = deriveSolanaAddress(pkHex)

    const session = await beginStandardUpgradeKeySession()
    const ctx = parseStandardUpgradeKeyContext(
      {
        v: 1,
        purpose: "vault-standard-upgrade-key",
        challengeId: "vop_ed_1",
        nonce: bytesToBase64(new Uint8Array(32).fill(2)),
        expiresAt: FUTURE(),
        rpId: HOSTNAME,
        origin: ORIGIN,
        target: {
          secretId: "sec_sol_1",
          name: "SOL_HOT",
          mode: "keypair-ed25519",
          expectedPublicKey: pkHex,
          addresses: { solana: solAddr },
        },
        recipientPublicKeySha256: session.recipientPublicKeySha256,
        factors: [{ factorId: "fac_1", credentialId: bytesToBase64(new Uint8Array(16).fill(23)) }],
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    markStandardUpgradeKeySessionAuthorized(session.upgradeSessionId, ctx, wrapMeta)
    const box = await sealHpkeForTest(
      session.recipientPublicKey,
      seed,
      await standardUpgradeKeypairBlindBoxContext("vop_ed_1", "SOL_HOT", "ed25519", pkHex, session.recipientPublicKey),
    )
    const phase1 = await completeStandardUpgradeKeySession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: "vop_ed_1",
      blindBox: box,
      vmk,
      wrapMeta,
    })

    const stagedDigest = computeStagedEnvelopeSha256(phase1.envelope)
    const proofNonce = "cd".repeat(32)
    const parsedVerify = parseVerifyStandardUpgradeKeyPayload(
      {
        context: {
          v: 1,
          purpose: "vault-standard-upgrade-key-verify",
          verifyChallengeId: "vfy_ed_1",
          secretId: "sec_sol_1",
          name: "SOL_HOT",
          mode: "keypair-ed25519",
          proofNonce,
          stagedEnvelopeSha256: stagedDigest,
          expiresAt: FUTURE(),
          rpId: HOSTNAME,
          origin: ORIGIN,
          slots: expectedVerifySlotsForMode("keypair-ed25519"),
          expectedPublicKey: pkHex,
        },
        stagedEnvelope: phase1.envelope,
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    const res = await verifyAndSignStagedUpgradeKey({
      context: parsedVerify.context,
      stagedEnvelope: parsedVerify.stagedEnvelope,
      vmk,
      activeWrapMeta: wrapMeta,
    })
    const msg = buildKeyUpgradeProofMessage({
      verifyChallengeId: "vfy_ed_1",
      secretId: "sec_sol_1",
      name: "SOL_HOT",
      proofNonceHex: proofNonce,
      actualEnvelopeSha256Hex: stagedDigest,
      slot: "local:ed25519",
    })
    expect(ed25519.verify(hexToBytes(res.signatures["local:ed25519"].signature), msg, hexToBytes(pkHex))).toBe(true)

    // B6-1 (local ed25519): 1-byte ciphertext flip fails closed
    const badEdCt = base64ToBytes(phase1.envelope.ciphertext)
    badEdCt[0] ^= 0x01
    const badEdEnv = { ...phase1.envelope, ciphertext: bytesToBase64(badEdCt) }
    await expect(
      verifyAndSignStagedUpgradeKey({
        context: { ...parsedVerify.context, stagedEnvelopeSha256: computeStagedEnvelopeSha256(badEdEnv) },
        stagedEnvelope: badEdEnv,
        vmk,
        activeWrapMeta: wrapMeta,
      }),
    ).rejects.toThrow()

    // B6-2 (local ed25519): 1-byte canonical wrap_meta drift fails closed
    const driftEdEnv = { ...phase1.envelope, wrap_meta: `${phase1.envelope.wrap_meta} ` }
    expect(() =>
      parseVerifyStandardUpgradeKeyPayload(
        { context: parsedVerify.context, stagedEnvelope: driftEdEnv },
        { origin: ORIGIN, hostname: HOSTNAME },
      ),
    ).toThrow(/digest does not match/)

    // B6-3 (local ed25519): different Passkey root / VMK fails closed
    const otherEdVmk = newVmk()
    const otherEdWrap = await makeWrapMeta(otherEdVmk, 88)
    await expect(
      verifyAndSignStagedUpgradeKey({
        context: parsedVerify.context,
        stagedEnvelope: parsedVerify.stagedEnvelope,
        vmk: otherEdVmk,
        activeWrapMeta: otherEdWrap,
      }),
    ).rejects.toThrow(/root disagrees/)
  })

  it("completes 2-phase HD wallet upgrade (112B ciphertext, 20x5 pubkeys, multi-account 8-slot proof) and enforces B6 fault rejections", async () => {
    const vmk = newVmk()
    const wrapMeta = await makeWrapMeta(vmk, 31)
    const hdSeed = hexToBytes(
      "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
    )
    const accounts = deriveHdAccounts(hdSeed)
    const acct0Addrs = hdAccount0Addresses(accounts[0])

    const session = await beginStandardUpgradeKeySession()
    const ctx = parseStandardUpgradeKeyContext(
      {
        v: 1,
        purpose: "vault-standard-upgrade-key",
        challengeId: "vop_hd_1",
        nonce: bytesToBase64(new Uint8Array(32).fill(3)),
        expiresAt: FUTURE(),
        rpId: HOSTNAME,
        origin: ORIGIN,
        target: {
          secretId: "sec_hd_1",
          name: "MAIN_WALLET",
          mode: "hd-seed",
          enabledAccountCount: 3,
          expectedAccount0: { evm: accounts[0].evm, bitcoin: accounts[0].bitcoin, solana: accounts[0].solana },
          account0Addresses: {
            eth: acct0Addrs.eth,
            btc_taproot: acct0Addrs.btc_taproot,
            solana: acct0Addrs.solana,
          },
        },
        recipientPublicKeySha256: session.recipientPublicKeySha256,
        factors: [{ factorId: "fac_1", credentialId: bytesToBase64(new Uint8Array(16).fill(33)) }],
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    markStandardUpgradeKeySessionAuthorized(session.upgradeSessionId, ctx, wrapMeta)

    const box = await sealHpkeForTest(
      session.recipientPublicKey,
      hdSeed,
      await standardUpgradeHdSeedBlindBoxContext(
        "vop_hd_1",
        "MAIN_WALLET",
        { evm: accounts[0].evm, bitcoin: accounts[0].bitcoin, solana: accounts[0].solana },
        session.recipientPublicKey,
      ),
    )
    const phase1 = await completeStandardUpgradeKeySession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: "vop_hd_1",
      blindBox: box,
      vmk,
      wrapMeta,
    })
    expect(base64ToBytes(phase1.envelope.ciphertext).length).toBe(112)
    expect(JSON.parse(phase1.envelope.wrap_meta).record_meta.profile).toBe(HD_PROFILE)

    const stagedDigest = computeStagedEnvelopeSha256(phase1.envelope)
    const proofNonce = "ef".repeat(32)
    const slots = expectedVerifySlotsForMode("hd-seed", 3)
    expect(slots).toEqual([
      "hd:0:evm",
      "hd:0:btc:p2pkh",
      "hd:0:btc:p2wpkh",
      "hd:0:btc:p2tr",
      "hd:0:solana",
      "hd:2:evm",
      "hd:2:btc:p2tr",
      "hd:2:solana",
    ])
    const parsedVerify = parseVerifyStandardUpgradeKeyPayload(
      {
        context: {
          v: 1,
          purpose: "vault-standard-upgrade-key-verify",
          verifyChallengeId: "vfy_hd_1",
          secretId: "sec_hd_1",
          name: "MAIN_WALLET",
          mode: "hd-seed",
          proofNonce,
          stagedEnvelopeSha256: stagedDigest,
          expiresAt: FUTURE(),
          rpId: HOSTNAME,
          origin: ORIGIN,
          slots,
          expectedAccounts: accounts,
          enabledAccountCount: 3,
        },
        stagedEnvelope: phase1.envelope,
      },
      { origin: ORIGIN, hostname: HOSTNAME },
    )
    const res = await verifyAndSignStagedUpgradeKey({
      context: parsedVerify.context,
      stagedEnvelope: parsedVerify.stagedEnvelope,
      vmk,
      activeWrapMeta: wrapMeta,
    })

    // Independently verify ALL 8 proof signatures against pre-conversion public keys!
    for (const slot of slots) {
      const msg = buildKeyUpgradeProofMessage({
        verifyChallengeId: "vfy_hd_1",
        secretId: "sec_hd_1",
        name: "MAIN_WALLET",
        proofNonceHex: proofNonce,
        actualEnvelopeSha256Hex: stagedDigest,
        slot,
      })
      const sig = hexToBytes(res.signatures[slot].signature)
      const acctIdx = slot.startsWith("hd:2:") ? 2 : 0
      const row = accounts[acctIdx]
      if (slot.endsWith(":evm")) {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(row.evm), { prehash: false })).toBe(true)
      } else if (slot.endsWith(":btc:p2pkh")) {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(row.bitcoin_p2pkh), { prehash: false, format: "der" })).toBe(true)
      } else if (slot.endsWith(":btc:p2wpkh")) {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(row.bitcoin_p2wpkh), { prehash: false, format: "der" })).toBe(true)
      } else if (slot.endsWith(":btc:p2tr")) {
        expect(schnorr.verify(sig, sha256(msg), taprootTweakedOutputXOnly(row.bitcoin))).toBe(true)
      } else {
        expect(ed25519.verify(sig, msg, hexToBytes(row.solana))).toBe(true)
      }
    }

    // B6-1: Flip 1 byte in staged ciphertext -> fails closed (both with stale digest AND recomputed digest!)
    const badCtBytes = base64ToBytes(phase1.envelope.ciphertext)
    badCtBytes[0] ^= 0x01
    const flippedCtEnv = { ...phase1.envelope, ciphertext: bytesToBase64(badCtBytes) }
    expect(() =>
      parseVerifyStandardUpgradeKeyPayload(
        { context: { ...parsedVerify.context, expectedAccounts: accounts, enabledAccountCount: 3 }, stagedEnvelope: flippedCtEnv },
        { origin: ORIGIN, hostname: HOSTNAME },
      ),
    ).toThrow()
    await expect(
      verifyAndSignStagedUpgradeKey({
        context: { ...parsedVerify.context, stagedEnvelopeSha256: computeStagedEnvelopeSha256(flippedCtEnv) },
        stagedEnvelope: flippedCtEnv,
        vmk,
        activeWrapMeta: wrapMeta,
      }),
    ).rejects.toThrow()

    // B6-2: 1-byte canonical wrap_meta drift -> fails closed!
    const driftedWrapEnv = { ...phase1.envelope, wrap_meta: `${phase1.envelope.wrap_meta} ` }
    expect(() =>
      parseVerifyStandardUpgradeKeyPayload(
        {
          context: {
            v: 1,
            purpose: "vault-standard-upgrade-key-verify",
            verifyChallengeId: "vfy_hd_1",
            secretId: "sec_hd_1",
            name: "MAIN_WALLET",
            mode: "hd-seed",
            proofNonce,
            stagedEnvelopeSha256: stagedDigest,
            expiresAt: FUTURE(),
            rpId: HOSTNAME,
            origin: ORIGIN,
            slots,
            expectedAccounts: accounts,
            enabledAccountCount: 3,
          },
          stagedEnvelope: driftedWrapEnv,
        },
        { origin: ORIGIN, hostname: HOSTNAME },
      ),
    ).toThrow(/digest does not match/)

    // B6-3: Different Passkey VMK / root in Step 2 -> fails closed!
    const otherVmk = newVmk()
    const otherWrapMeta = await makeWrapMeta(otherVmk, 99)
    await expect(
      verifyAndSignStagedUpgradeKey({
        context: parsedVerify.context,
        stagedEnvelope: parsedVerify.stagedEnvelope,
        vmk: otherVmk,
        activeWrapMeta: otherWrapMeta,
      }),
    ).rejects.toThrow(/root disagrees/)
    await expect(
      verifyAndSignStagedUpgradeKey({
        context: parsedVerify.context,
        stagedEnvelope: parsedVerify.stagedEnvelope,
        vmk: otherVmk,
        activeWrapMeta: wrapMeta,
      }),
    ).rejects.toThrow()
  })

  it("enforces B1 anti-oracle rules and Guardrail #1 zero cross-instance storage/IPC inheritance", () => {
    // Reject newline / invalid secret name in proof message builder
    expect(() =>
      buildKeyUpgradeProofMessage({
        verifyChallengeId: "vfy_1",
        secretId: "sec_1",
        name: "BAD\nNAME",
        proofNonceHex: "aa".repeat(32),
        actualEnvelopeSha256Hex: "bb".repeat(32),
        slot: "local:ed25519",
      }),
    ).toThrow(/invalid secret name/)

    // Reject invalid / non-allowlisted slot directly inside proof message builder (B1)
    expect(() =>
      buildKeyUpgradeProofMessage({
        verifyChallengeId: "vfy_1",
        secretId: "sec_1",
        name: "VALID_KEY",
        proofNonceHex: "aa".repeat(32),
        actualEnvelopeSha256Hex: "bb".repeat(32),
        slot: "hd:99:evm",
      }),
    ).toThrow(/invalid slot/)

    // Pinned cross-language B2 stagedEnvelopeSha256 known-answer vector (UTF-8 wire strings, u32_be length-prefixed)
    // Independently verifiable in Python via:
    //   hashlib.sha256(b"".join(len(s.encode()).to_bytes(4,"big")+s.encode() for s in ("Y3Q=","bm9uY2U=","{\"v\":2}"))).hexdigest()
    expect(
      computeStagedEnvelopeSha256({
        ciphertext: "Y3Q=",
        nonce: "bm9uY2U=",
        wrap_meta: '{"v":2}',
      }),
    ).toBe("5d30e109f2c9c455431ea1d0722e5bc3480eb82812a8987ee6906c466eb536b8")

    // Static source check: standardUpgradeKey.ts must NEVER touch cross-instance storage/IPC
    const source = readFileSync(new URL("./standardUpgradeKey.ts", import.meta.url), "utf8")
    const codeOnly = source.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
    for (const forbidden of ["sessionStorage", "localStorage", "indexedDB", "BroadcastChannel", "serviceWorker", "window.opener"]) {
      expect(codeOnly).not.toContain(forbidden)
    }
    cancelStandardUpgradeKeySession()
  })
})
