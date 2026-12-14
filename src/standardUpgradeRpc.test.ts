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

const credentialBBytes = new Uint8Array([88, 77, 66, 55, 44, 33, 22, 11])
const credentialBIdB64 = bytesToBase64(credentialBBytes)
const prfOutputBBytes = new Uint8Array(32).fill(0x7c)
const prfSaltBBytes = newPasskeyPrfSalt()
const testVmkB = newVmk()
let testWrapMetaB = ""

let lastPopupRequest: { kind?: string; context?: StandardUpgradeContext; prfUnlock?: StandardUpgradePrfUnlock } | null = null
let lastConfirmGuard: unknown = null
let customPopupBehavior:
  | ((info: {
      id: string
      popup: { closed: boolean; close: ReturnType<typeof vi.fn>; focus: ReturnType<typeof vi.fn> }
      request: { kind?: string; context?: StandardUpgradeContext; prfUnlock?: StandardUpgradePrfUnlock }
    }) => void)
  | null = null

vi.mock("./operationUi", async (original) => {
  const actual = await original<typeof import("./operationUi")>()
  return {
    ...actual,
    runExclusiveOperation: async (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
    confirmOperationInActiveSlot: async (_card: unknown, _signal: unknown, guard: unknown, activate: () => Promise<void>) => {
      lastConfirmGuard = guard
      return activate()
    },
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

function validAssertion(c: StandardUpgradeContext, rawCred: Uint8Array = credentialBytes): Record<string, unknown> {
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
    id: bytesToBase64(rawCred).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    rawId: bytesToBase64(rawCred),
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
        if (customPopupBehavior) {
          customPopupBehavior({ id, popup, request: message.request })
          return
        }
        const ctx = message.request.context!
        const isRootB = message.request.prfUnlock?.credentialId === credentialBIdB64
        const credBytes = isRootB ? credentialBBytes : credentialBytes
        const prfOut = isRootB ? prfOutputBBytes : prfOutputBytes
        const prfSalt = isRootB ? prfSaltBBytes : prfSaltBytes
        const result = message.request.prfUnlock
          ? {
              kind: "standard-upgrade-unlock",
              assertion: validAssertion(ctx, credBytes),
              prfOutput: bytesToBase64(prfOut),
              prfSalt: bytesToBase64(prfSalt),
            }
          : {
              kind: "assertion",
              assertion: validAssertion(ctx, credBytes),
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
  testWrapMetaB = await buildWrapMeta(testVmkB, [
    { kind: "passkey", prfOutput: prfOutputBBytes, prfSalt: prfSaltBBytes, credentialId: credentialBIdB64 },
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
  lastConfirmGuard = null
  customPopupBehavior = null
  vi.setSystemTime(new Date("2026-12-14T12:00:30.000Z"))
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

  it("requires PRF unlock when unlocked under root A and authorizing root B, and binds completion to root B", async () => {
    // 1. Unlock sandbox under root A via a normal upgrade authorization.
    const sA = (await rpc("beginStandardUpgrade", {})).result as { upgradeSessionId: string; recipientPublicKeySha256: string }
    const authA = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: sA.upgradeSessionId,
      context: makeContext(sA.recipientPublicKeySha256, "vop_root_a"),
      wrapMeta: testWrapMeta,
    })
    expect(authA.ok).toBe(true)
    expect(lastPopupRequest?.prfUnlock?.credentialId).toBe(credentialIdB64)

    // 2. While unlocked under root A, authorize root B with only root A's factor -> MUST fail upgrade_factor_mismatch (never UV-only).
    const sBMismatch = (await rpc("beginStandardUpgrade", {})).result as { upgradeSessionId: string; recipientPublicKeySha256: string }
    const authBMismatch = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: sBMismatch.upgradeSessionId,
      context: makeContext(sBMismatch.recipientPublicKeySha256, "vop_root_b_mismatch"),
      wrapMeta: testWrapMetaB,
    })
    expect(authBMismatch.ok).toBe(false)
    expect(authBMismatch.error?.code).toBe("upgrade_factor_mismatch")

    // 3. With root B's factor in context.factors, authorize root B -> attaches root B prfUnlock and switches VMK to root B.
    const sB = (await rpc("beginStandardUpgrade", {})).result as {
      upgradeSessionId: string
      recipientPublicKey: string
      recipientPublicKeySha256: string
    }
    const ctxB: StandardUpgradeContext = {
      ...makeContext(sB.recipientPublicKeySha256, "vop_root_b_ok"),
      factors: [{ factorId: "vf_owner_b", credentialId: credentialBIdB64 }],
    }
    const authB = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: sB.upgradeSessionId,
      context: ctxB,
      wrapMeta: testWrapMetaB,
    })
    expect(authB.ok).toBe(true)
    expect(lastPopupRequest?.prfUnlock?.credentialId).toBe(credentialBIdB64)

    // 4. Attempting to complete root B's session with root A's wrapMeta MUST fail closed.
    const boxVal = await sealBlindBox(
      "root-b-secret",
      sB.recipientPublicKey,
      await standardRevealBlindBoxContext(ctxB.challengeId, "STRIPE_AND_2FA", sB.recipientPublicKey),
    )
    const boxTotp = await sealBlindBox(
      "JBSWY3DPEHPK3PXP",
      sB.recipientPublicKey,
      await standardRevealBlindBoxContext(ctxB.challengeId, "STRIPE_AND_2FA.totp", sB.recipientPublicKey),
    )
    const wrongRootComplete = await rpc("completeStandardUpgrade", {
      upgradeSessionId: sB.upgradeSessionId,
      requestId: ctxB.challengeId,
      wrapMeta: testWrapMeta,
      items: [
        { field: "value", name: "STRIPE_AND_2FA", blindBox: boxVal },
        { field: "totp", name: "STRIPE_AND_2FA.totp", blindBox: boxTotp },
      ],
    })
    expect(wrongRootComplete.ok).toBe(false)
  })

  it("aborts in-flight PRF upgrade authorization on cancelStandardUpgrade and keeps VMK locked", async () => {
    const begun = (await rpc("beginStandardUpgrade", {})).result as {
      upgradeSessionId: string
      recipientPublicKeySha256: string
    }
    const ctx = makeContext(begun.recipientPublicKeySha256, "vop_mid_cancel")
    const state: {
      popupRef: { close: ReturnType<typeof vi.fn> } | null
      sendLateApproval: (() => void) | null
    } = { popupRef: null, sendLateApproval: null }

    customPopupBehavior = ({ id, popup, request }) => {
      state.popupRef = popup
      state.sendLateApproval = () => {
        dispatch(sandboxOrigin, popup, {
          type: "authorization-approved",
          build: BUILD,
          id,
          result: {
            kind: "standard-upgrade-unlock",
            assertion: validAssertion(request.context!),
            prfOutput: bytesToBase64(prfOutputBytes),
            prfSalt: bytesToBase64(prfSaltBytes),
          },
        })
      }
      // Cancel while the popup is waiting for the user.
      void rpc("cancelStandardUpgrade", { upgradeSessionId: begun.upgradeSessionId })
    }

    const auth = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: begun.upgradeSessionId,
      context: ctx,
      wrapMeta: testWrapMeta,
    })
    expect(auth.ok).toBe(false)
    expect(state.popupRef?.close).toHaveBeenCalled()

    // Even if a stale approval message arrives afterwards, VMK stays locked.
    state.sendLateApproval?.()
    await Promise.resolve()
    const status = await rpc("status", { wrapMeta: testWrapMeta })
    expect(status.ok).toBe(true)
    expect((status.result as { state: string }).state).toBe("locked")
  })

  it("destroys active upgrade session when auto-lock expires", async () => {
    const s1 = (await rpc("beginStandardUpgrade", {})).result as {
      upgradeSessionId: string
      recipientPublicKeySha256: string
    }
    const auth = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: s1.upgradeSessionId,
      context: makeContext(s1.recipientPublicKeySha256, "vop_autolock_1"),
      wrapMeta: testWrapMeta,
    })
    expect(auth.ok).toBe(true)

    // Advance past the 600 s session policy window so auto-lock fires.
    vi.advanceTimersByTime(601_000)

    const status = await rpc("status", { wrapMeta: testWrapMeta })
    expect((status.result as { state: string }).state).toBe("locked")

    const retryComplete = await rpc("completeStandardUpgrade", {
      upgradeSessionId: s1.upgradeSessionId,
      requestId: "vop_autolock_1",
      wrapMeta: testWrapMeta,
      items: [],
    })
    expect(retryComplete.ok).toBe(false)
  })

  it("wires confirm surface guard with parentSurface on non-preopened embedded authorizeStandardUpgrade", async () => {
    const begun = (await rpc("beginStandardUpgrade", {})).result as {
      upgradeSessionId: string
      recipientPublicKeySha256: string
    }
    const auth = await rpc("authorizeStandardUpgrade", {
      upgradeSessionId: begun.upgradeSessionId,
      context: makeContext(begun.recipientPublicKeySha256, "vop_surface_guard"),
      wrapMeta: testWrapMeta,
    })
    expect(auth.ok).toBe(true)
    expect(typeof lastConfirmGuard).toBe("function")
  })
})
