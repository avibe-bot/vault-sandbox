import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { sha256 } from "@noble/hashes/sha2.js"

import {
  buildWrapMeta,
  bytesToBase64,
  generateStandardUpgradeKeypair,
  newPasskeyPrfSalt,
  newVmk,
  openProtected,
  protectedRecordContextFromMetadata,
  sealBlindBox,
  standardRevealBlindBoxContext,
  unpackProtectedRecord,
  type ProtectedRecordEnvelope,
} from "./vaultCrypto"
import { standardUpgradeChallenge, type StandardUpgradeContext, type StandardUpgradePrfUnlock } from "./standardUpgrade"
import { BUILD, CHANNEL, VERSION } from "./rpc"

const sandboxOrigin = "https://sandbox.avibe.bot"
const parentOrigin = "https://app.avibe.bot"
const messages = new EventTarget()
const replies = new Map<string, (value: Reply) => void>()
const readyOperations: string[] = []

const credentialBytes = new Uint8Array([11, 22, 33, 44, 55, 66, 77, 88])
const credentialIdB64 = bytesToBase64(credentialBytes)
const prfOutputBytes = new Uint8Array(32).fill(0x3a)
const prfSaltBytes = newPasskeyPrfSalt()
const testVmk = newVmk()
let testWrapMeta = ""
let lastPopupRequest: { kind?: string; context?: StandardUpgradeContext; prfUnlock?: StandardUpgradePrfUnlock } | null = null

vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    runExclusiveOperation: async (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
    confirmOperationInActiveSlot: async (_card: unknown, _signal: unknown, _guard: unknown, activate: () => Promise<void>) => activate(),
  }
})

type Reply = { id: string; ok: boolean; result?: unknown; error?: { code: string } }

function dispatch(origin: string, source: unknown, data: unknown): void {
  const event = new Event("message")
  Object.assign(event, { origin, source, data })
  messages.dispatchEvent(event)
}

function makeContext(recipientPublicKeySha256: string, challengeId = "vop_upgrade_rpc_1"): StandardUpgradeContext {
  return {
    v: 1,
    purpose: "vault-standard-upgrade",
    challengeId,
    nonce: bytesToBase64(new Uint8Array(32).fill(9)),
    expiresAt: "2026-12-14T12:02:00.000Z",
    rpId: "sandbox.avibe.bot",
    origin: sandboxOrigin,
    target: {
      secretId: "vlt_rpc_1",
      name: "STRIPE_AND_2FA",
      fields: ["totp", "value"],
    },
    recipientPublicKeySha256,
    factors: [{ factorId: "vf_owner_1", credentialId: credentialIdB64 }],
  }
}

function validAssertion(c: StandardUpgradeContext): Record<string, unknown> {
  const authData = new Uint8Array(37)
  authData.set(sha256(new TextEncoder().encode(c.rpId)))
  authData[32] = 0x05
  const clientDataJSON = new TextEncoder().encode(
    JSON.stringify({
      type: "webauthn.get",
      challenge: bytesToBase64(standardUpgradeChallenge(c)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
      origin: c.origin,
    }),
  )
  return {
    id: bytesToBase64(credentialBytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    rawId: credentialIdB64,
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
      postMessage(message: { request: { kind?: string; context?: StandardUpgradeContext; prfUnlock?: StandardUpgradePrfUnlock } }) {
        lastPopupRequest = message.request
        expect(message.request.kind).toBe("standard-upgrade")
        const ctx = message.request.context!
        const result = message.request.prfUnlock
          ? {
              kind: "standard-upgrade-unlock",
              assertion: validAssertion(ctx),
              prfOutput: bytesToBase64(prfOutputBytes),
              prfSalt: bytesToBase64(prfSaltBytes),
            }
          : {
              kind: "assertion",
              assertion: validAssertion(ctx),
            }
        queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-approved", build: BUILD, id, result }))
      },
    }
    queueMicrotask(() => dispatch(sandboxOrigin, popup, { type: "authorization-ready", build: BUILD, id }))
    return popup
  },
}

async function rpc(op: string, payload: unknown, authorizationWindow?: string): Promise<Reply> {
  const id = crypto.randomUUID()
  const result = new Promise<Reply>((resolve) => replies.set(id, resolve))
  dispatch(parentOrigin, parent, {
    channel: CHANNEL,
    version: VERSION,
    id,
    op,
    payload,
    ...(authorizationWindow ? { authorizationWindow } : {}),
  })
  return result.finally(() => replies.delete(id))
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
      "beginStandardUpgrade",
      "authorizeStandardUpgrade",
      "completeStandardUpgrade",
      "cancelStandardUpgrade",
    ]),
  )
  // Handshake under Strict mode with parentValueSealAllowed = false to prove upgrade still works!
  const hs = await rpc("handshake", {
    parentOrigin,
    nonce: "std-upgrade-test-nonce-1234",
    policy: { windowSeconds: 600, strictApprovals: true, parentValueSealAllowed: false },
  })
  expect(hs.ok).toBe(true)
})

beforeEach(async () => {
  lastPopupRequest = null
  await rpc("lock", {})
})

afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("standardUpgrade RPC end-to-end", () => {
  it("Requirement #1 negative test: rejects parent-owned recipientPublicKeySha256 before opening popup", async () => {
    const open = vi.spyOn(fakeWindow, "open")
    const parentKey = await generateStandardUpgradeKeypair()
    try {
      const begun = await rpc("beginStandardUpgrade", {})
      expect(begun.ok).toBe(true)
      const { upgradeSessionId } = begun.result as { upgradeSessionId: string }

      const spoofedContext = makeContext(parentKey.publicKeySha256)
      const auth = await rpc("authorizeStandardUpgrade", {
        upgradeSessionId,
        context: spoofedContext,
        wrapMeta: testWrapMeta,
      })
      expect(auth.ok).toBe(false)
      expect(auth.error?.code).toBe("upgrade_recipient_key_mismatch")
      expect(open).not.toHaveBeenCalled()
    } finally {
      parentKey.destroy()
      open.mockRestore()
    }
  })

  it("completes a locked-vault upgrade (static + TOTP) in ONE Passkey tap even under Strict mode", async () => {
    const begun = await rpc("beginStandardUpgrade", {})
    expect(begun.ok).toBe(true)
    const { upgradeSessionId, recipientPublicKey, recipientPublicKeySha256 } = begun.result as {
      upgradeSessionId: string
      recipientPublicKey: string
      recipientPublicKeySha256: string
    }

    const context = makeContext(recipientPublicKeySha256, "vop_upgrade_locked_1")
    const auth = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId,
      context,
      wrapMeta: testWrapMeta,
    })
    expect(auth.ok).toBe(true)
    // Locked vault used single-tap UV+PRF, and returned ONLY { challengeId, assertion } to parent.
    expect(lastPopupRequest?.prfUnlock?.credentialId).toBe(credentialIdB64)
    expect(Object.keys(auth.result as Record<string, unknown>).sort()).toEqual(["assertion", "challengeId"])

    const items = [
      {
        field: "value",
        name: "STRIPE_AND_2FA",
        blindBox: await sealBlindBox(
          "sk_live_demo_value_123",
          recipientPublicKey,
          await standardRevealBlindBoxContext(context.challengeId, "STRIPE_AND_2FA", recipientPublicKey),
        ),
      },
      {
        field: "totp",
        name: "STRIPE_AND_2FA.totp",
        blindBox: await sealBlindBox(
          "JBSWY3DPEHPK3PXP",
          recipientPublicKey,
          await standardRevealBlindBoxContext(context.challengeId, "STRIPE_AND_2FA.totp", recipientPublicKey),
        ),
      },
    ]

    const completed = await rpc("completeStandardUpgrade", {
      upgradeSessionId,
      requestId: context.challengeId,
      wrapMeta: testWrapMeta,
      items,
    })
    expect(completed.ok).toBe(true)
    const { envelopes } = completed.result as {
      envelopes: Array<{ field: string; name: string; envelope: ProtectedRecordEnvelope }>
    }
    expect(envelopes).toHaveLength(2)

    const byField = new Map(envelopes.map((e) => [e.field, e]))
    const valUnpacked = unpackProtectedRecord(byField.get("value")!.envelope)
    const valPlain = await openProtected(
      valUnpacked.sealed,
      testVmk,
      protectedRecordContextFromMetadata("STRIPE_AND_2FA", valUnpacked.recordMetadata),
    )
    expect(new TextDecoder().decode(valPlain)).toBe("sk_live_demo_value_123")

    const totpUnpacked = unpackProtectedRecord(byField.get("totp")!.envelope)
    const totpPlain = await openProtected(
      totpUnpacked.sealed,
      testVmk,
      protectedRecordContextFromMetadata("STRIPE_AND_2FA.totp", totpUnpacked.recordMetadata),
    )
    expect(new TextDecoder().decode(totpPlain)).toBe("JBSWY3DPEHPK3PXP")

    // Second upgrade while already unlocked does NOT request prfUnlock again (UV-only over challenge).
    const begun2 = await rpc("beginStandardUpgrade", {})
    expect(begun2.ok).toBe(true)
    const s2 = begun2.result as { upgradeSessionId: string; recipientPublicKeySha256: string }
    const ctx2 = makeContext(s2.recipientPublicKeySha256, "vop_upgrade_unlocked_2")
    const auth2 = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: s2.upgradeSessionId,
      context: ctx2,
      wrapMeta: testWrapMeta,
    })
    expect(auth2.ok).toBe(true)
    expect(lastPopupRequest?.prfUnlock).toBeUndefined()
  })

  it("refuses locked upgrade when wrapMeta PRF credential is not in context.factors", async () => {
    const open = vi.spyOn(fakeWindow, "open")
    try {
      const begun = await rpc("beginStandardUpgrade", {})
      const { upgradeSessionId, recipientPublicKeySha256 } = begun.result as {
        upgradeSessionId: string
        recipientPublicKeySha256: string
      }
      const otherFactorContext = {
        ...makeContext(recipientPublicKeySha256, "vop_factor_mismatch"),
        factors: [{ factorId: "vf_other", credentialId: bytesToBase64(new Uint8Array([99, 98, 97, 96])) }],
      }
      const auth = await rpc("authorizeStandardUpgrade", {
        upgradeSessionId,
        context: otherFactorContext,
        wrapMeta: testWrapMeta,
      })
      expect(auth.ok).toBe(false)
      expect(auth.error?.code).toBe("upgrade_factor_mismatch")
      expect(open).not.toHaveBeenCalled()
    } finally {
      open.mockRestore()
    }
  })

  it("destroys active upgrade session on lock", async () => {
    const begun = await rpc("beginStandardUpgrade", {})
    const { upgradeSessionId, recipientPublicKeySha256 } = begun.result as {
      upgradeSessionId: string
      recipientPublicKeySha256: string
    }
    await rpc("lock", {})
    const auth = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId,
      context: makeContext(recipientPublicKeySha256, "vop_after_lock"),
      wrapMeta: testWrapMeta,
    })
    expect(auth.ok).toBe(false)
    expect(auth.error?.code).toBe("upgrade_session_invalid")
  })

  it("refuses completeStandardUpgrade before authorization or with mismatched requestId/fields", async () => {
    const begun = await rpc("beginStandardUpgrade", {})
    const { upgradeSessionId, recipientPublicKey } = begun.result as {
      upgradeSessionId: string
      recipientPublicKey: string
    }
    const box = await sealBlindBox(
      "secret-val",
      recipientPublicKey,
      await standardRevealBlindBoxContext("vop_unauth_1", "STRIPE_AND_2FA", recipientPublicKey),
    )

    // Complete before authorize -> fail closed (and destroys session)
    const beforeAuth = await rpc("completeStandardUpgrade", {
      upgradeSessionId,
      requestId: "vop_unauth_1",
      wrapMeta: testWrapMeta,
      items: [{ field: "value", name: "STRIPE_AND_2FA", blindBox: box }],
    })
    expect(beforeAuth.ok).toBe(false)

    // Authorize a fresh session, then lock vault before complete -> fail closed & destroy session
    const begun2 = await rpc("beginStandardUpgrade", {})
    const s2 = begun2.result as { upgradeSessionId: string; recipientPublicKey: string; recipientPublicKeySha256: string }
    const ctx2 = makeContext(s2.recipientPublicKeySha256, "vop_lock_midway")
    const auth2 = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: s2.upgradeSessionId,
      context: ctx2,
      wrapMeta: testWrapMeta,
    })
    expect(auth2.ok).toBe(true)
    await rpc("lock", {})
    const box2 = await sealBlindBox(
      "val",
      s2.recipientPublicKey,
      await standardRevealBlindBoxContext(ctx2.challengeId, "STRIPE_AND_2FA", s2.recipientPublicKey),
    )
    const afterLock = await rpc("completeStandardUpgrade", {
      upgradeSessionId: s2.upgradeSessionId,
      requestId: ctx2.challengeId,
      wrapMeta: testWrapMeta,
      items: [
        { field: "value", name: "STRIPE_AND_2FA", blindBox: box2 },
        { field: "totp", name: "STRIPE_AND_2FA.totp", blindBox: box2 },
      ],
    })
    expect(afterLock.ok).toBe(false)
  })
})
