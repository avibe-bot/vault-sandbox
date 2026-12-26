import { describe, expect, it } from "vitest"
import { bytesToHex } from "@noble/curves/utils.js"
import { sha256 } from "@noble/hashes/sha2.js"
import {
  AUDITED_PASSKEY_DIAGNOSTIC_CODES,
  buildPasskeyDiagnosticEvent,
  classifyUnlockErrorForDiagnostic,
  evaluatePostUnlockDrift,
  lastCopyStorageKey,
  parseDriftSuppressionHint,
  readLastCopyRecord,
  safeCopyCountFromWrapMeta,
  type StorageLike,
} from "./unlockDiagnostics"
import { rootWrapMetaSha256, wrapPasskeyCompatEntry } from "./passkeyCompatWire"
import { VaultUnlockError, buildWrapMeta, bytesToBase64, newPasskeyPrfSalt, newVmk, parseWrapMeta, unwrapVmkWithCopy } from "./vaultCrypto"
import { PasskeyPrfWeakKeyError } from "./prfWeakKey"

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial))
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

function strongPrf(seed: number): Uint8Array {
  return Uint8Array.from({ length: 32 }, (_, i) => ((i * 29 + seed * 13 + 7) ^ (i * 5)) & 0xff)
}

async function buildTwoCopyRoot(createdAt = "2026-12-26T10:05:00Z") {
  const vmk = newVmk()
  const prfSalt = newPasskeyPrfSalt()
  const prfA = strongPrf(1)
  const prfB = strongPrf(2)
  const credId = bytesToBase64(Uint8Array.from([10, 20, 30, 40, 50, 60, 70, 80]))
  const base = parseWrapMeta(await buildWrapMeta(vmk, [{ kind: "passkey", prfOutput: prfA, prfSalt, credentialId: credId }]))
  const compatB = await wrapPasskeyCompatEntry({
    vmk,
    prfOutput: prfB,
    prfSalt,
    probeOutput: strongPrf(22),
    probeSalt: newPasskeyPrfSalt(),
    credentialId: credId,
    rpId: "sandbox.avibe.bot",
    deviceClass: "ios",
    createdAt,
  })
  const wrapMeta = JSON.stringify({ ...base, passkey_compat: [compatB] })
  return { vmk, prfSalt, prfA, prfB, credId, compatB, wrapMeta, rootSha256: rootWrapMetaSha256(wrapMeta) }
}

describe("unlockDiagnostics storage key, drift detection & GPT #3 one-shot suppression", () => {
  it("computes the exact storage key avibe:last-copy:v1:<sha256(vault_host)[:16]>:<sha256(cred_id)[:16]>", () => {
    const host = "alex-app.avibe.bot"
    const credId = "AwQFBgcICQoLDA0ODxAREhMUFRY="
    const enc = new TextEncoder()
    const expected = `avibe:last-copy:v1:${bytesToHex(sha256(enc.encode(host))).slice(0, 16)}:${bytesToHex(sha256(enc.encode(credId))).slice(0, 16)}`
    expect(lastCopyStorageKey("Alex-App.Avibe.Bot", credId)).toBe(expected)
  })

  it("handles missing, blocked, throwing, or Safari-ITP-evicted storage silently as no history", async () => {
    const root = await buildTwoCopyRoot()
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError: storage blocked")
      },
      setItem: () => {
        throw new Error("QuotaExceededError")
      },
    }
    const res1 = evaluatePostUnlockDrift({
      wrapMeta: root.wrapMeta,
      matchedCopyId: root.compatB.copy_id,
      copyCount: 2,
      vaultHost: "127.0.0.1:5123",
      storage: throwingStorage,
      now: Date.parse("2026-12-26T10:06:00Z"),
    })
    expect(res1).toEqual({ copySwitched: false, clearDriftSuppressionHint: false })

    const res2 = evaluatePostUnlockDrift({
      wrapMeta: root.wrapMeta,
      matchedCopyId: root.compatB.copy_id,
      copyCount: 2,
      vaultHost: "127.0.0.1:5123",
      storage: null,
    })
    expect(res2).toEqual({ copySwitched: false, clearDriftSuppressionHint: false })
  })

  it("GPT #3: identical 10:00 prior timestamps on both devices -> initiator-only one-shot hint suppresses ONLY Device B, emits passkey_copy_switched on Device A", async () => {
    // Both Device A and Device B previously unlocked via "primary" at 10:00.
    // At 10:05 Device B pairs and adds compatB (created_at = 10:05 > 10:00!).
    // At 10:06:
    //   - Device B unlocks with compatB AND supplies its initiator-only one-shot hint -> suppressed, clears hint, updates lastCopyId.
    //   - Device A drifts PRF_A -> PRF_B and unlocks with compatB WITHOUT a hint -> MUST emit passkey_copy_switched!
    const root = await buildTwoCopyRoot("2026-12-26T10:05:00Z")
    const vaultHost = "alex-app.avibe.bot"
    const key = lastCopyStorageKey(vaultHost, root.credId)
    const priorAt10 = JSON.stringify({ copyId: "primary", updatedAt: "2026-12-26T10:00:00.000Z" })

    const storageB = memoryStorage({ [key]: priorAt10 })
    const hint = parseDriftSuppressionHint({
      expectedCopyId: root.compatB.copy_id,
      expectedRootSha256: root.rootSha256,
    })
    const resultB = evaluatePostUnlockDrift({
      wrapMeta: root.wrapMeta,
      matchedCopyId: root.compatB.copy_id,
      copyCount: 2,
      vaultHost,
      driftSuppressionHint: hint,
      storage: storageB,
      now: Date.parse("2026-12-26T10:06:00Z"),
    })
    expect(resultB).toEqual({ copySwitched: false, clearDriftSuppressionHint: true })
    expect(readLastCopyRecord(storageB, key)).toEqual({
      copyId: root.compatB.copy_id,
      updatedAt: "2026-12-26T10:06:00.000Z",
    })

    const storageA = memoryStorage({ [key]: priorAt10 })
    const resultA = evaluatePostUnlockDrift({
      wrapMeta: root.wrapMeta,
      matchedCopyId: root.compatB.copy_id,
      copyCount: 2,
      vaultHost,
      storage: storageA,
      now: Date.parse("2026-12-26T10:06:00Z"),
    })
    expect(resultA).toEqual({
      copySwitched: true,
      clearDriftSuppressionHint: false,
      diagnostic: { outcome_code: "passkey_copy_switched", copy_count: 2 },
    })
    expect(readLastCopyRecord(storageA, key)).toEqual({
      copyId: root.compatB.copy_id,
      updatedAt: "2026-12-26T10:06:00.000Z",
    })
  })

  it("tracks full drift lifecycle: Mac drifts PRF_A -> PRF_B, iPhone reverts PRF_B -> PRF_A, both drift to unseen PRF_C", async () => {
    const root = await buildTwoCopyRoot("2026-12-26T10:05:00Z")
    const vaultHost = "127.0.0.1:5123"
    const macStorage = memoryStorage()
    const iphoneStorage = memoryStorage()

    // Initial baseline unlocks
    const macInit = await unwrapVmkWithCopy(root.wrapMeta, { kind: "passkey", prfOutput: root.prfA, credentialId: root.credId, uv: true })
    expect(macInit.matchedCopyId).toBe("primary")
    expect(
      evaluatePostUnlockDrift({ wrapMeta: root.wrapMeta, matchedCopyId: macInit.matchedCopyId, copyCount: macInit.copyCount, vaultHost, storage: macStorage }),
    ).toEqual({ copySwitched: false, clearDriftSuppressionHint: false })

    const iphoneInit = await unwrapVmkWithCopy(root.wrapMeta, { kind: "passkey", prfOutput: root.prfB, credentialId: root.credId, uv: true })
    expect(iphoneInit.matchedCopyId).toBe(root.compatB.copy_id)
    expect(
      evaluatePostUnlockDrift({ wrapMeta: root.wrapMeta, matchedCopyId: iphoneInit.matchedCopyId, copyCount: iphoneInit.copyCount, vaultHost, storage: iphoneStorage }),
    ).toEqual({ copySwitched: false, clearDriftSuppressionHint: false })

    // Mac drifts PRF_A -> PRF_B: opens via compat copy, emits passkey_copy_switched, root still has copies[0]
    const macDrift = await unwrapVmkWithCopy(root.wrapMeta, { kind: "passkey", prfOutput: root.prfB, credentialId: root.credId, uv: true })
    expect(macDrift.matchedCopyId).toBe(root.compatB.copy_id)
    expect(
      evaluatePostUnlockDrift({ wrapMeta: root.wrapMeta, matchedCopyId: macDrift.matchedCopyId, copyCount: macDrift.copyCount, vaultHost, storage: macStorage }),
    ).toEqual({
      copySwitched: true,
      clearDriftSuppressionHint: false,
      diagnostic: { outcome_code: "passkey_copy_switched", copy_count: 2 },
    })

    // iPhone reverts PRF_B -> PRF_A: opens via copies[0], emits passkey_copy_switched, root still has compatB
    const iphoneRevert = await unwrapVmkWithCopy(root.wrapMeta, { kind: "passkey", prfOutput: root.prfA, credentialId: root.credId, uv: true })
    expect(iphoneRevert.matchedCopyId).toBe("primary")
    expect(
      evaluatePostUnlockDrift({ wrapMeta: root.wrapMeta, matchedCopyId: iphoneRevert.matchedCopyId, copyCount: iphoneRevert.copyCount, vaultHost, storage: iphoneStorage }),
    ).toEqual({
      copySwitched: true,
      clearDriftSuppressionHint: false,
      diagnostic: { outcome_code: "passkey_copy_switched", copy_count: 2 },
    })

    // Both drift to unseen PRF_C -> passkey_copy_auth_failed with copy_count = 2
    const prfC = strongPrf(99)
    let caught: unknown
    try {
      await unwrapVmkWithCopy(root.wrapMeta, { kind: "passkey", prfOutput: prfC, credentialId: root.credId, uv: true })
    } catch (error) {
      caught = error
    }
    expect(caught).toBeInstanceOf(VaultUnlockError)
    expect(classifyUnlockErrorForDiagnostic(caught, root.wrapMeta)).toEqual({
      outcome_code: "passkey_copy_auth_failed",
      copy_count: 2,
    })
  })

  it("does NOT emit passkey_copy_switched if prior lastCopyId no longer exists in the current root", async () => {
    const root = await buildTwoCopyRoot()
    const vaultHost = "alex-app.avibe.bot"
    const key = lastCopyStorageKey(vaultHost, root.credId)
    // Simulate a removed compat copy ID stored in history.
    const removedCopyId = "AAAAAAAAAAAAAAAAAAAAAA"
    const storage = memoryStorage({
      [key]: JSON.stringify({ copyId: removedCopyId, updatedAt: "2026-12-26T09:00:00.000Z" }),
    })
    const res = evaluatePostUnlockDrift({
      wrapMeta: root.wrapMeta,
      matchedCopyId: "primary",
      copyCount: 2,
      vaultHost,
      storage,
    })
    expect(res).toEqual({ copySwitched: false, clearDriftSuppressionHint: false })
  })

  it("enforces the closed 12-value diagnostic enum and emits NO diagnostic for local malformed/unsupported/runtime errors", async () => {
    const root = await buildTwoCopyRoot()
    expect(AUDITED_PASSKEY_DIAGNOSTIC_CODES).toHaveLength(12)
    expect(buildPasskeyDiagnosticEvent("unknown_code", 1)).toBeNull()
    expect(buildPasskeyDiagnosticEvent("passkey_copy_auth_failed", 0)).toBeNull()
    expect(buildPasskeyDiagnosticEvent("passkey_copy_auth_failed", 6)).toBeNull()
    expect(buildPasskeyDiagnosticEvent("passkey_copy_auth_failed", 1.5)).toBeNull()
    expect(buildPasskeyDiagnosticEvent("passkey_copy_auth_failed", true)).toBeNull()

    // Audited codes map cleanly with exact 2-key payload
    expect(classifyUnlockErrorForDiagnostic(new PasskeyPrfWeakKeyError("constant"), root.wrapMeta)).toEqual({
      outcome_code: "passkey_prf_weak_key",
      copy_count: 2,
    })
    expect(classifyUnlockErrorForDiagnostic(new DOMException("cancelled", "NotAllowedError"), root.wrapMeta)).toEqual({
      outcome_code: "passkey_cancelled",
      copy_count: 2,
    })

    // Local malformed, unsupported, runtime, and abort errors MUST return null (zero audit event)
    for (const localErr of [
      new Error("invalid protected wrap_meta"),
      new Error("invalid passkey_compat: expected array"),
      new Error("passkey-multiple-not-supported"),
      new Error("passkey-not-configured"),
      new Error("operation-superseded"),
      new Error("vault-operation-aborted"),
      new TypeError("unexpected runtime error"),
      new SyntaxError("Unexpected token"),
    ]) {
      expect(classifyUnlockErrorForDiagnostic(localErr, root.wrapMeta)).toBeNull()
    }

    // Malformed root copy count returns null (never coerced to copy_count = 1)
    expect(safeCopyCountFromWrapMeta("{not json")).toBeNull()
    expect(safeCopyCountFromWrapMeta(JSON.stringify({ v: 1, copies: [{}], passkey_compat: [] }))).toBeNull()
    expect(safeCopyCountFromWrapMeta(JSON.stringify({ v: 1, copies: [{}], passkey_compat: "bad" }))).toBeNull()
  })
})
