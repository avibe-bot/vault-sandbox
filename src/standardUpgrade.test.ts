import { readFileSync } from "node:fs"
import { afterEach, describe, expect, it } from "vitest"
import { sha256 } from "@noble/hashes/sha2.js"

import {
  beginStandardUpgradeSession,
  cancelStandardUpgradeSession,
  clearAllStandardUpgradeSessions,
  completeStandardUpgradeSession,
  assertStandardUpgradeSessionRecipient,
  markStandardUpgradeSessionAuthorized,
  parseStandardUpgradeContext,
  sealAndVerifyUpgradedField,
  standardUpgradeChallenge,
  validateStandardUpgradeAssertion,
  type StandardUpgradeContext,
} from "./standardUpgrade"
import {
  blindBoxAadHex,
  blindBoxStandardRevealOperationHash,
  buildWrapMeta,
  bytesToBase64,
  bytesToHexString,
  generateStandardUpgradeKeypair,
  newPasskeyPrfSalt,
  newVmk,
  openProtected,
  protectedRecordContextFromMetadata,
  sealBlindBox,
  standardRevealBlindBoxContext,
  unpackProtectedRecord,
} from "./vaultCrypto"

const reboxVector = JSON.parse(
  readFileSync(new URL("./fixtures/rebox-standard-reveal.json", import.meta.url), "utf8"),
) as {
  recipient_public_key: string
  context: { request_id: string; name: string }
  operation_hash_hex: string
  aad_hex: string
  plaintext_hex: string
}

const location = { origin: "https://sandbox.avibe.bot", hostname: "sandbox.avibe.bot" }
const now = Date.parse("2026-12-14T12:00:00.000Z")
const expiresAt = "2026-12-14T12:02:00.000Z"

function makeContext(overrides: Partial<StandardUpgradeContext> & { recipientPublicKeySha256: string }): StandardUpgradeContext {
  return {
    v: 1,
    purpose: "vault-standard-upgrade",
    challengeId: "vop_upgrade_test_1",
    nonce: bytesToBase64(new Uint8Array(32).fill(7)),
    expiresAt,
    rpId: "sandbox.avibe.bot",
    origin: "https://sandbox.avibe.bot",
    target: {
      secretId: "vlt_std_1",
      name: "ACME_SERVICE",
      fields: ["password", "totp", "username"],
    },
    factors: [{ factorId: "vf_1", credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])) }],
    ...overrides,
  }
}

describe("standardUpgrade contract, recipient binding, HPKE vector, and self-verification", () => {
  afterEach(() => {
    clearAllStandardUpgradeSessions()
  })

  it("matches the cross-language avault rebox operation hash and AAD known-answer vector byte for byte", async () => {
    const opHash = await blindBoxStandardRevealOperationHash(
      reboxVector.context.request_id,
      reboxVector.context.name,
      reboxVector.recipient_public_key,
    )
    expect(bytesToHexString(opHash)).toBe(reboxVector.operation_hash_hex)

    const ctx = await standardRevealBlindBoxContext(
      reboxVector.context.request_id,
      reboxVector.context.name,
      reboxVector.recipient_public_key,
    )
    expect(blindBoxAadHex(ctx)).toBe(reboxVector.aad_hex)
  })

  it("validates canonical upgrade context and rejects wrong purpose, origin, unsorted fields, or >128 fields", () => {
    const good = makeContext({ recipientPublicKeySha256: "a".repeat(64) })
    expect(parseStandardUpgradeContext(good, location, now)).toEqual(good)

    expect(() =>
      parseStandardUpgradeContext({ ...good, purpose: "vault-standard-reveal" }, location, now),
    ).toThrow(/unsupported upgrade context version or purpose/)

    expect(() =>
      parseStandardUpgradeContext({ ...good, origin: "https://evil.example" }, location, now),
    ).toThrow(/origin or RP/)

    expect(() =>
      parseStandardUpgradeContext(
        { ...good, target: { ...good.target, fields: ["username", "password"] } },
        location,
        now,
      ),
    ).toThrow(/strictly sorted/)

    const tooMany = Array.from({ length: 129 }, (_, idx) => `f_${String(idx).padStart(3, "0")}`)
    expect(() =>
      parseStandardUpgradeContext(
        { ...good, target: { ...good.target, fields: tooMany } },
        location,
        now,
      ),
    ).toThrow(/1 to 128 fields/)
  })

  it("Requirement #1 negative test: rejects a parent-supplied recipient keypair digest before authorization", async () => {
    const session = await beginStandardUpgradeSession(now)
    const parentKeypair = await generateStandardUpgradeKeypair()
    try {
      expect(parentKeypair.publicKeySha256).not.toBe(session.recipientPublicKeySha256)
      const parentBoundContext = makeContext({ recipientPublicKeySha256: parentKeypair.publicKeySha256 })
      expect(() => assertStandardUpgradeSessionRecipient(session.upgradeSessionId, parentBoundContext, now)).toThrow(
        expect.objectContaining({ code: "upgrade_recipient_key_mismatch" }),
      )
    } finally {
      parentKeypair.destroy()
    }
  })

  it("opens avault rebox blind boxes (static + TOTP), seals under VMK, self-verifies, and wipes session", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmk = newVmk()
    const prfOutput = new Uint8Array(32).fill(0x42)
    const prfSalt = newPasskeyPrfSalt()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput, prfSalt, credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])) },
    ])
    const context = makeContext({ recipientPublicKeySha256: session.recipientPublicKeySha256 })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)

    const values: Record<string, { recordName: string; plaintext: string }> = {
      username: { recordName: "ACME_SERVICE.username", plaintext: "ops-user-01" },
      password: { recordName: "ACME_SERVICE", plaintext: "s3cr3t-pass\nwith-spaces  " },
      totp: { recordName: "ACME_SERVICE.totp", plaintext: "JBSWY3DPEHPK3PXP" },
    }
    const items = await Promise.all(
      Object.entries(values).map(async ([field, entry]) => ({
        field,
        name: entry.recordName,
        blindBox: await sealBlindBox(
          entry.plaintext,
          session.recipientPublicKey,
          await standardRevealBlindBoxContext(context.challengeId, entry.recordName, session.recipientPublicKey),
        ),
      })),
    )

    const { envelopes } = await completeStandardUpgradeSession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: context.challengeId,
      items,
      vmk,
      wrapMeta,
      now,
    })

    expect(envelopes).toHaveLength(3)
    for (const item of envelopes) {
      const unpacked = unpackProtectedRecord(item.envelope)
      const opened = await openProtected(
        unpacked.sealed,
        vmk,
        protectedRecordContextFromMetadata(item.name, unpacked.recordMetadata),
      )
      expect(new TextDecoder().decode(opened)).toBe(values[item.field].plaintext)
      opened.fill(0)
    }

    // Session is single-use and destroyed on completion.
    await expect(
      completeStandardUpgradeSession({
        upgradeSessionId: session.upgradeSessionId,
        requestId: context.challengeId,
        items,
        vmk,
        wrapMeta,
        now,
      }),
    ).rejects.toMatchObject({ code: "upgrade_session_invalid" })
  })

  it("Requirement #2 fault injection: aborts batch when sealed envelope is truncated, corrupted, or swapped", async () => {
    const vmk = newVmk()
    const prfOutput = new Uint8Array(32).fill(0x55)
    const prfSalt = newPasskeyPrfSalt()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput, prfSalt, credentialId: bytesToBase64(new Uint8Array([9, 8, 7, 6])) },
    ])

    // Direct truncation fault on sealAndVerifyUpgradedField
    await expect(
      sealAndVerifyUpgradedField({
        name: "TOTP_KEY",
        plaintext: new TextEncoder().encode("JBSWY3DPEHPK3PXP"),
        vmk,
        wrapMeta,
        transformEnvelopeForTest: (env) => ({ ...env, ciphertext: env.ciphertext.slice(0, 8) }),
      }),
    ).rejects.toMatchObject({ code: "upgrade_self_verify_failed" })

    // Swapped envelope between fields in completeStandardUpgradeSession aborts entire batch
    const session = await beginStandardUpgradeSession(now)
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_fault", name: "FAULT_SECRET", fields: ["a", "b"] },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)

    const items = [
      {
        field: "a",
        name: "FAULT_SECRET",
        blindBox: await sealBlindBox(
          "alpha",
          session.recipientPublicKey,
          await standardRevealBlindBoxContext(context.challengeId, "FAULT_SECRET", session.recipientPublicKey),
        ),
      },
      {
        field: "b",
        name: "FAULT_SECRET.b",
        blindBox: await sealBlindBox(
          "beta",
          session.recipientPublicKey,
          await standardRevealBlindBoxContext(context.challengeId, "FAULT_SECRET.b", session.recipientPublicKey),
        ),
      },
    ]

    let firstEnvelope: { ciphertext: string; nonce: string; wrap_meta: string } | undefined
    await expect(
      completeStandardUpgradeSession({
        upgradeSessionId: session.upgradeSessionId,
        requestId: context.challengeId,
        items,
        vmk,
        wrapMeta,
        now,
        transformEnvelopeForTest: (env, item) => {
          if (item.field === "a") {
            firstEnvelope = env
            return env
          }
          return firstEnvelope!
        },
      }),
    ).rejects.toMatchObject({ code: "upgrade_self_verify_failed" })

    // Session was also destroyed after failure.
    expect(() => assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)).toThrow(
      expect.objectContaining({ code: "upgrade_session_invalid" }),
    )
  })

  it("supports a full 128-field upgrade batch cleanly", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmk = newVmk()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x21), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([1, 2, 3])) },
    ])
    const fields = Array.from({ length: 128 }, (_, idx) => `f_${String(idx).padStart(3, "0")}`)
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_128", name: "BIG_ENV", fields },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)

    const items = await Promise.all(
      fields.map(async (field, idx) => {
        const recordName = idx === 0 ? "BIG_ENV" : `BIG_ENV.${field}`
        return {
          field,
          name: recordName,
          blindBox: await sealBlindBox(
            `val-${idx}`,
            session.recipientPublicKey,
            await standardRevealBlindBoxContext(context.challengeId, recordName, session.recipientPublicKey),
          ),
        }
      }),
    )

    const { envelopes } = await completeStandardUpgradeSession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: context.challengeId,
      items,
      vmk,
      wrapMeta,
      now,
    })
    expect(envelopes).toHaveLength(128)
  })

  it("validates assertion bindings and cancels cleanly", async () => {
    const session = await beginStandardUpgradeSession(now)
    const context = makeContext({ recipientPublicKeySha256: session.recipientPublicKeySha256 })
    const rawId = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])
    const authData = new Uint8Array(37)
    authData.set(sha256(new TextEncoder().encode(context.rpId)))
    authData[32] = 0x05
    const clientDataJSON = new TextEncoder().encode(
      JSON.stringify({
        type: "webauthn.get",
        challenge: bytesToBase64(standardUpgradeChallenge(context)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
        origin: context.origin,
      }),
    )
    const assertion = {
      id: bytesToBase64(rawId).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
      rawId: bytesToBase64(rawId),
      type: "public-key",
      response: {
        clientDataJSON: bytesToBase64(clientDataJSON),
        authenticatorData: bytesToBase64(authData),
        signature: "AA==",
        userHandle: null,
      },
    }
    const prevNow = Date.now
    Date.now = () => now
    try {
      expect(validateStandardUpgradeAssertion(assertion, context)).toEqual(assertion)
    } finally {
      Date.now = prevNow
    }
    cancelStandardUpgradeSession(session.upgradeSessionId)
    expect(() => assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)).toThrow(
      expect.objectContaining({ code: "upgrade_session_invalid" }),
    )
  })

  it("rejects completeStandardUpgradeSession when wrapMeta root differs from authorized root", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmkA = newVmk()
    const vmkB = newVmk()
    const wrapMetaA = await buildWrapMeta(vmkA, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x11), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4])) },
    ])
    const wrapMetaB = await buildWrapMeta(vmkB, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x22), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([5, 6, 7, 8])) },
    ])
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_root", name: "ROOT_TEST", fields: ["value"] },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMetaA, now)

    const item = {
      field: "value",
      name: "ROOT_TEST",
      blindBox: await sealBlindBox(
        "secret",
        session.recipientPublicKey,
        await standardRevealBlindBoxContext(context.challengeId, "ROOT_TEST", session.recipientPublicKey),
      ),
    }
    await expect(
      completeStandardUpgradeSession({
        upgradeSessionId: session.upgradeSessionId,
        requestId: context.challengeId,
        items: [item],
        vmk: vmkB,
        wrapMeta: wrapMetaB,
        now,
      }),
    ).rejects.toMatchObject({ code: "upgrade_root_mismatch" })
  })

  it("detaches active session synchronously on completion and preserves subsequent begin", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmk = newVmk()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x33), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4])) },
    ])
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_race", name: "RACE_TEST", fields: ["value"] },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)
    const item = {
      field: "value",
      name: "RACE_TEST",
      blindBox: await sealBlindBox(
        "secret-race",
        session.recipientPublicKey,
        await standardRevealBlindBoxContext(context.challengeId, "RACE_TEST", session.recipientPublicKey),
      ),
    }

    const first = completeStandardUpgradeSession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: context.challengeId,
      items: [item],
      vmk,
      wrapMeta,
      now,
    })
    const secondCheck = expect(
      completeStandardUpgradeSession({
        upgradeSessionId: session.upgradeSessionId,
        requestId: context.challengeId,
        items: [item],
        vmk,
        wrapMeta,
        now,
      }),
    ).rejects.toMatchObject({ code: "upgrade_session_invalid" })
    const nextSession = await beginStandardUpgradeSession(now)
    await expect(first).resolves.toMatchObject({ envelopes: [expect.objectContaining({ field: "value" })] })
    await secondCheck
    const nextContext = makeContext({ recipientPublicKeySha256: nextSession.recipientPublicKeySha256 })
    expect(() => assertStandardUpgradeSessionRecipient(nextSession.upgradeSessionId, nextContext, now)).not.toThrow()
  })

  it("aborts in-flight completion when cancelStandardUpgradeSession targets its id without cancelling a newer session", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmk = newVmk()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x44), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4])) },
    ])
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_cancel", name: "CANCEL_MID", fields: ["first", "second"] },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)
    const items = await Promise.all(
      ["first", "second"].map(async (field, idx) => {
        const recordName = idx === 0 ? "CANCEL_MID" : `CANCEL_MID.${field}`
        return {
          field,
          name: recordName,
          blindBox: await sealBlindBox(
            `val-${field}`,
            session.recipientPublicKey,
            await standardRevealBlindBoxContext(context.challengeId, recordName, session.recipientPublicKey),
          ),
        }
      }),
    )

    const seenFields: string[] = []
    const completion = completeStandardUpgradeSession({
      upgradeSessionId: session.upgradeSessionId,
      requestId: context.challengeId,
      items,
      vmk,
      wrapMeta,
      now,
      transformEnvelopeForTest: (envelope, item) => {
        seenFields.push(item.field)
        cancelStandardUpgradeSession(session.upgradeSessionId)
        return envelope
      },
    })
    const nextSession = await beginStandardUpgradeSession(now)

    await expect(completion).rejects.toMatchObject({ code: "authorization_cancelled" })
    expect(seenFields).toEqual(["first"])
    const nextContext = makeContext({ recipientPublicKeySha256: nextSession.recipientPublicKeySha256 })
    expect(() => assertStandardUpgradeSessionRecipient(nextSession.upgradeSessionId, nextContext, now)).not.toThrow()
  })

  it("aborts in-flight completion when vault clears all upgrade sessions", async () => {
    const session = await beginStandardUpgradeSession(now)
    const vmk = newVmk()
    const wrapMeta = await buildWrapMeta(vmk, [
      { kind: "passkey", prfOutput: new Uint8Array(32).fill(0x55), prfSalt: newPasskeyPrfSalt(), credentialId: bytesToBase64(new Uint8Array([1, 2, 3, 4])) },
    ])
    const context = makeContext({
      recipientPublicKeySha256: session.recipientPublicKeySha256,
      target: { secretId: "vlt_lock", name: "LOCK_MID", fields: ["first", "second"] },
    })
    assertStandardUpgradeSessionRecipient(session.upgradeSessionId, context, now)
    markStandardUpgradeSessionAuthorized(session.upgradeSessionId, context, wrapMeta, now)
    const items = await Promise.all(
      ["first", "second"].map(async (field, idx) => {
        const recordName = idx === 0 ? "LOCK_MID" : `LOCK_MID.${field}`
        return {
          field,
          name: recordName,
          blindBox: await sealBlindBox(
            `val-${field}`,
            session.recipientPublicKey,
            await standardRevealBlindBoxContext(context.challengeId, recordName, session.recipientPublicKey),
          ),
        }
      }),
    )

    const seenFields: string[] = []
    await expect(
      completeStandardUpgradeSession({
        upgradeSessionId: session.upgradeSessionId,
        requestId: context.challengeId,
        items,
        vmk,
        wrapMeta,
        now,
        transformEnvelopeForTest: (envelope, item) => {
          seenFields.push(item.field)
          clearAllStandardUpgradeSessions()
          return envelope
        },
      }),
    ).rejects.toMatchObject({ code: "authorization_cancelled" })
    expect(seenFields).toEqual(["first"])
  })
})
