import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { ed25519 } from "@noble/curves/ed25519.js"
import { schnorr, secp256k1 } from "@noble/curves/secp256k1.js"
import { bytesToHex, hexToBytes } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"

import { deriveHdAccounts, hdAccount0Addresses } from "./protectedHd"
import {
  buildKeyUpgradeProofMessage,
  computeStagedEnvelopeSha256,
  expectedVerifySlotsForMode,
  standardUpgradeKeyChallenge,
  type StandardUpgradeKeyContext,
  type StandardUpgradeKeyPrfUnlock,
} from "./standardUpgradeKey"
import {
  base64ToBytes,
  buildWrapMeta,
  bytesToBase64,
  newPasskeyPrfSalt,
  newVmk,
  sealBlindBox,
  standardUpgradeHdSeedBlindBoxContext,
  type ProtectedRecordEnvelope,
  type SignatureResult,
} from "./vaultCrypto"
import { BUILD, CHANNEL, VERSION } from "./rpc"

const sandboxOrigin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const messages = new EventTarget()
const replies = new Map<string, (value: Reply) => void>()
const readyOperations: string[] = []

const credentialBytes = new Uint8Array([21, 32, 43, 54, 65, 76, 87, 98])
const credentialIdB64 = bytesToBase64(credentialBytes)
const prfOutputBytes = new Uint8Array(32).fill(0x4b)
const prfSaltBytes = newPasskeyPrfSalt()
const testVmk = newVmk()
let testWrapMeta = ""

const wrongPrfOutputBytes = new Uint8Array(32).fill(0x9e)

let popupRequests: Array<{ kind?: string; context?: unknown; prfUnlock?: StandardUpgradeKeyPrfUnlock }> = []
let customPopupBehavior:
  | ((info: {
      id: string
      popup: { closed: boolean; close: ReturnType<typeof vi.fn>; focus: ReturnType<typeof vi.fn> }
      request: { kind?: string; context?: unknown; prfUnlock?: StandardUpgradeKeyPrfUnlock }
    }) => void)
  | null = null

vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    runExclusiveOperation: async (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
    confirmOperationInActiveSlot: async (_card: unknown, _signal: unknown, _guard: unknown, activate: () => Promise<void>) =>
      activate(),
  }
})

type Reply = { id: string; ok: boolean; result?: unknown; error?: { code: string; message?: string } }

function dispatch(origin: string, source: unknown, data: unknown): void {
  const event = new Event("message")
  Object.assign(event, { origin, source, data })
  messages.dispatchEvent(event)
}

function validKeyAssertion(c: StandardUpgradeKeyContext): Record<string, unknown> {
  const authData = new Uint8Array(37)
  authData.set(sha256(new TextEncoder().encode(c.rpId)))
  authData[32] = 0x05
  const clientDataJSON = new TextEncoder().encode(
    JSON.stringify({
      type: "webauthn.get",
      challenge: bytesToBase64(standardUpgradeKeyChallenge(c)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
      origin: c.origin,
    }),
  )
  return {
    id: bytesToBase64(credentialBytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    rawId: bytesToBase64(credentialBytes),
    type: "public-key",
    response: {
      clientDataJSON: bytesToBase64(clientDataJSON),
      authenticatorData: bytesToBase64(authData),
      signature: "AA==",
      userHandle: null,
    },
  }
}

const parent = {
  postMessage(value: Reply & { type?: string; capabilities?: { operations?: string[] } }) {
    if (value.type === "ready") {
      readyOperations.push(...(value.capabilities?.operations ?? []))
      return
    }
    replies.get(value.id)?.(value)
  },
}

const fakeWindow = {
  location: { origin: sandboxOrigin, hostname: "sandbox.avibe.bot", href: sandboxOrigin, search: "", hash: "" },
  self: {},
  top: {},
  parent,
  addEventListener: messages.addEventListener.bind(messages),
  removeEventListener: messages.removeEventListener.bind(messages),
  open(url: string) {
    const id = new URLSearchParams(new URL(url).hash.slice(1)).get("id")!
    const popup = {
      closed: false,
      close: vi.fn(),
      focus: vi.fn(),
      postMessage(message: { request: { kind?: string; context?: unknown; prfUnlock?: StandardUpgradeKeyPrfUnlock } }) {
        popupRequests.push(message.request)
        if (customPopupBehavior) {
          customPopupBehavior({ id, popup, request: message.request })
          return
        }
        if (message.request.kind === "standard-upgrade-key") {
          const ctx = message.request.context as StandardUpgradeKeyContext
          const result = message.request.prfUnlock
            ? {
                kind: "standard-upgrade-unlock",
                assertion: validKeyAssertion(ctx),
                prfOutput: bytesToBase64(prfOutputBytes),
                prfSalt: bytesToBase64(prfSaltBytes),
              }
            : { kind: "assertion", assertion: validKeyAssertion(ctx) }
          queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result }))
          return
        }
        if (message.request.kind === "standard-upgrade-key-verify") {
          const result = {
            kind: "unlock",
            prfOutput: bytesToBase64(prfOutputBytes),
            prfSalt: bytesToBase64(prfSaltBytes),
          }
          queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result }))
          return
        }
        throw new Error(`unexpected popup kind: ${message.request.kind}`)
      },
    }
    queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id }))
    return popup
  },
}

async function rpc(op: string, payload: unknown): Promise<Reply> {
  const id = crypto.randomUUID()
  const result = new Promise<Reply>((resolve) => replies.set(id, resolve))
  dispatch(parentOrigin, parent, { channel: CHANNEL, version: VERSION, id, op, payload })
  return result.finally(() => replies.delete(id))
}

function taprootTweakedOutputXOnly(internalCompressedHex: string): Uint8Array {
  const internalX = hexToBytes(internalCompressedHex).slice(1)
  const tweak = BigInt(`0x${bytesToHex(schnorr.utils.taggedHash("TapTweak", internalX))}`)
  const point = secp256k1.Point.fromBytes(new Uint8Array([2, ...internalX]))
  const output = tweak === 0n ? point : point.add(secp256k1.Point.BASE.multiply(tweak))
  return output.toBytes(true).slice(1)
}

beforeAll(async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-14T12:00:30.000Z"))
  testWrapMeta = await buildWrapMeta(testVmk, [
    { kind: "passkey", prfOutput: prfOutputBytes, prfSalt: prfSaltBytes, credentialId: credentialIdB64 },
  ])
  vi.stubGlobal("window", fakeWindow)
  vi.stubGlobal("document", {
    body: { classList: { add: vi.fn(), remove: vi.fn() } },
    documentElement: { getAttribute: () => "dark", setAttribute: vi.fn() },
  })
  vi.stubGlobal("navigator", {
    locks: { request: async (_name: string, _options: unknown, operation: () => unknown) => operation() },
  })
  await import("./main")
  expect(readyOperations).toEqual(
    expect.arrayContaining([
      "beginStandardUpgradeKey",
      "authorizeStandardUpgradeKey",
      "completeStandardUpgradeKey",
      "cancelStandardUpgradeKey",
      "verifyStandardUpgradeKey",
    ]),
  )
  const hs = await rpc("handshake", {
    parentOrigin,
    nonce: "std-upgrade-key-rpc-nonce-1",
    policy: { windowSeconds: 600, strictApprovals: true, parentValueSealAllowed: false },
  })
  expect(hs.ok).toBe(true)
})

beforeEach(async () => {
  popupRequests = []
  customPopupBehavior = null
  vi.setSystemTime(new Date("2026-12-14T12:00:30.000Z"))
  await rpc("lock", {})
})

afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("standardUpgradeKey RPC end-to-end (A2 fresh Passkey #2 + Guardrail #1 cancel + B6 faults)", () => {
  const hdSeed = hexToBytes(
    "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
  )
  const accounts = deriveHdAccounts(hdSeed)
  const acct0 = hdAccount0Addresses(accounts[0])

  async function runPhase1Hd(): Promise<ProtectedRecordEnvelope> {
    const begun = await rpc("beginStandardUpgradeKey", {})
    expect(begun.ok).toBe(true)
    const { upgradeSessionId, recipientPublicKey, recipientPublicKeySha256 } = begun.result as {
      upgradeSessionId: string
      recipientPublicKey: string
      recipientPublicKeySha256: string
    }
    const ctx: StandardUpgradeKeyContext = {
      v: 1,
      purpose: "vault-standard-upgrade-key",
      challengeId: "vop_rpc_hd_1",
      nonce: bytesToBase64(new Uint8Array(32).fill(7)),
      expiresAt: "2026-12-14T12:02:00.000Z",
      rpId: "sandbox.avibe.bot",
      origin: sandboxOrigin,
      target: {
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        mode: "hd-seed",
        enabledAccountCount: 1,
        expectedAccount0: { evm: accounts[0].evm, bitcoin: accounts[0].bitcoin, solana: accounts[0].solana },
        account0Addresses: { eth: acct0.eth, btc_taproot: acct0.btc_taproot, solana: acct0.solana },
      },
      recipientPublicKeySha256,
      factors: [{ factorId: "vf_1", credentialId: credentialIdB64 }],
    }
    const auth = await rpc("authorizeStandardUpgradeKey", { upgradeSessionId, context: ctx, wrapMeta: testWrapMeta })
    expect(auth.ok).toBe(true)

    const rawPk = base64ToBytes(recipientPublicKey)
    const box = await sealBlindBox(
      hdSeed,
      { public_key: recipientPublicKey, fingerprint: bytesToHex(sha256(rawPk)) },
      await standardUpgradeHdSeedBlindBoxContext(
        "vop_rpc_hd_1",
        "RPC_HD_WALLET",
        { evm: accounts[0].evm, bitcoin: accounts[0].bitcoin, solana: accounts[0].solana },
        recipientPublicKey,
      ),
    )
    const comp = await rpc("completeStandardUpgradeKey", {
      upgradeSessionId,
      requestId: "vop_rpc_hd_1",
      wrapMeta: testWrapMeta,
      blindBox: box,
    })
    expect(comp.ok).toBe(true)
    return (comp.result as { envelope: ProtectedRecordEnvelope }).envelope
  }

  it("forces a fresh Passkey #2 tap even when VMK is unlocked from Phase 1 and verifies all 5 Account 0 proof signatures", async () => {
    const stagedEnvelope = await runPhase1Hd()
    expect(base64ToBytes(stagedEnvelope.ciphertext).length).toBe(112)
    // Vault is currently UNLOCKED from Phase 1; verifyStandardUpgradeKey MUST still lock & trigger Passkey #2!
    const statusBefore = await rpc("status", { wrapMeta: testWrapMeta })
    expect((statusBefore.result as { state: string }).state).toBe("unlocked")
    expect(popupRequests.map((r) => r.kind)).toEqual(["standard-upgrade-key"])

    const digest = computeStagedEnvelopeSha256(stagedEnvelope)
    const proofNonce = "55".repeat(32)
    const slots = expectedVerifySlotsForMode("hd-seed", 1)
    const verified = await rpc("verifyStandardUpgradeKey", {
      context: {
        v: 1,
        purpose: "vault-standard-upgrade-key-verify",
        verifyChallengeId: "vfy_rpc_hd_1",
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        mode: "hd-seed",
        proofNonce,
        stagedEnvelopeSha256: digest,
        expiresAt: "2026-12-14T12:04:00.000Z",
        rpId: "sandbox.avibe.bot",
        origin: sandboxOrigin,
        slots,
        expectedAccounts: accounts,
        enabledAccountCount: 1,
      },
      stagedEnvelope,
    })
    expect(verified.ok).toBe(true)
    expect(popupRequests.map((r) => r.kind)).toEqual(["standard-upgrade-key", "standard-upgrade-key-verify"])

    const { signatures } = verified.result as { signatures: Record<string, SignatureResult> }
    for (const slot of slots) {
      const msg = buildKeyUpgradeProofMessage({
        verifyChallengeId: "vfy_rpc_hd_1",
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        proofNonceHex: proofNonce,
        actualEnvelopeSha256Hex: digest,
        slot,
      })
      const sig = hexToBytes(signatures[slot].signature)
      if (slot === "hd:0:evm") {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(accounts[0].evm), { prehash: false })).toBe(true)
      } else if (slot === "hd:0:btc:p2pkh") {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(accounts[0].bitcoin_p2pkh), { prehash: false, format: "der" })).toBe(true)
      } else if (slot === "hd:0:btc:p2wpkh") {
        expect(secp256k1.verify(sig, sha256(msg), hexToBytes(accounts[0].bitcoin_p2wpkh), { prehash: false, format: "der" })).toBe(true)
      } else if (slot === "hd:0:btc:p2tr") {
        expect(schnorr.verify(sig, sha256(msg), taprootTweakedOutputXOnly(accounts[0].bitcoin))).toBe(true)
      } else {
        expect(ed25519.verify(sig, msg, hexToBytes(accounts[0].solana))).toBe(true)
      }
    }
  })

  it("Guardrail #1: cancelling Passkey #2 fails closed with authorization_cancelled and keeps vault locked", async () => {
    const stagedEnvelope = await runPhase1Hd()
    const digest = computeStagedEnvelopeSha256(stagedEnvelope)
    customPopupBehavior = ({ id, popup }) => {
      queueMicrotask(() =>
        dispatch(sandboxOrigin, popup, {
          type: "authorization-error",
          build: BUILD,
          id,
          code: "authorization_cancelled",
          message: "cancelled by user",
          retryable: true,
        }),
      )
    }
    const res = await rpc("verifyStandardUpgradeKey", {
      context: {
        v: 1,
        purpose: "vault-standard-upgrade-key-verify",
        verifyChallengeId: "vfy_rpc_cancel",
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        mode: "hd-seed",
        proofNonce: "66".repeat(32),
        stagedEnvelopeSha256: digest,
        expiresAt: "2026-12-14T12:04:00.000Z",
        rpId: "sandbox.avibe.bot",
        origin: sandboxOrigin,
        slots: expectedVerifySlotsForMode("hd-seed", 1),
        expectedAccounts: accounts,
        enabledAccountCount: 1,
      },
      stagedEnvelope,
    })
    expect(res.ok).toBe(false)
    expect(res.error?.code).toBe("authorization_cancelled")
    const statusAfter = await rpc("status", { wrapMeta: testWrapMeta })
    expect((statusAfter.result as { state: string }).state).toBe("locked")
  })

  it("B6-3 over RPC: wrong Passkey PRF output on Step 2 fails closed and never emits signatures", async () => {
    const stagedEnvelope = await runPhase1Hd()
    const digest = computeStagedEnvelopeSha256(stagedEnvelope)
    customPopupBehavior = ({ id, popup }) => {
      queueMicrotask(() =>
        dispatch(sandboxOrigin, popup, {
          type: "authorization-approved",
          build: BUILD,
          id,
          result: { kind: "unlock", prfOutput: bytesToBase64(wrongPrfOutputBytes), prfSalt: bytesToBase64(prfSaltBytes) },
        }),
      )
    }
    const res = await rpc("verifyStandardUpgradeKey", {
      context: {
        v: 1,
        purpose: "vault-standard-upgrade-key-verify",
        verifyChallengeId: "vfy_rpc_wrong_pk",
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        mode: "hd-seed",
        proofNonce: "77".repeat(32),
        stagedEnvelopeSha256: digest,
        expiresAt: "2026-12-14T12:04:00.000Z",
        rpId: "sandbox.avibe.bot",
        origin: sandboxOrigin,
        slots: expectedVerifySlotsForMode("hd-seed", 1),
        expectedAccounts: accounts,
        enabledAccountCount: 1,
      },
      stagedEnvelope,
    })
    expect(res.ok).toBe(false)
  })

  it("B6-1 over RPC: 1-byte tampered staged ciphertext fails before prompting Passkey #2", async () => {
    const stagedEnvelope = await runPhase1Hd()
    const digest = computeStagedEnvelopeSha256(stagedEnvelope)
    const flipped = base64ToBytes(stagedEnvelope.ciphertext)
    flipped[10] ^= 0x80
    popupRequests = []
    const res = await rpc("verifyStandardUpgradeKey", {
      context: {
        v: 1,
        purpose: "vault-standard-upgrade-key-verify",
        verifyChallengeId: "vfy_rpc_tampered",
        secretId: "sec_rpc_hd_1",
        name: "RPC_HD_WALLET",
        mode: "hd-seed",
        proofNonce: "88".repeat(32),
        stagedEnvelopeSha256: digest,
        expiresAt: "2026-12-14T12:04:00.000Z",
        rpId: "sandbox.avibe.bot",
        origin: sandboxOrigin,
        slots: expectedVerifySlotsForMode("hd-seed", 1),
        expectedAccounts: accounts,
        enabledAccountCount: 1,
      },
      stagedEnvelope: { ...stagedEnvelope, ciphertext: bytesToBase64(flipped) },
    })
    expect(res.ok).toBe(false)
    expect(res.error?.code).toBe("upgrade_self_verify_failed")
    expect(popupRequests).toHaveLength(0)
  })
})
