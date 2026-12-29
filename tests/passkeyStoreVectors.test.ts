import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import {
  assertIndependentPasskeyStore,
  classifyPasskeyProvider,
  type PasskeyProviderId,
} from "../src/passkeyProvider"
import { RpcError } from "../src/rpc"

type VectorCase = {
  name: string
  existing_provider_id: PasskeyProviderId | null
  existing_aaguid: string | null
  new_aaguid: string
  new_be: boolean
  new_transports: string[]
  confirm_legacy_not_apple: boolean
  confirm_unverified_store: boolean
  expected_provider_id: PasskeyProviderId
  expected_error: string | null
}

type VectorFile = {
  schema: string
  description: string
  cases: VectorCase[]
}

const EXPECTED_SHA256 = "e6696d4b0f5c6d0c57b5e0c4418bc7e242dc3cf22c01c7d1dc6e626fab0a5370"
const fixturePath = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "passkey-store-independence-vectors.json")
const fixtureBytes = readFileSync(fixturePath)
const vectors = JSON.parse(fixtureBytes.toString("utf8")) as VectorFile

describe("shared passkey store-independence test vectors (vault-sandbox <-> avibe)", () => {
  it("matches the locked cross-repo fixture SHA-256 and schema", () => {
    const actualSha256 = createHash("sha256").update(fixtureBytes).digest("hex")
    expect(actualSha256).toBe(EXPECTED_SHA256)
    expect(vectors.schema).toBe("avibe:passkey-store-independence-vectors:v1")
    expect(vectors.cases).toHaveLength(32)
  })

  it.each(vectors.cases)("$name", (c) => {
    const classified = classifyPasskeyProvider({
      aaguid: c.new_aaguid,
      be: c.new_be,
      transports: c.new_transports,
    })
    expect(classified.providerId).toBe(c.expected_provider_id)

    const candidate = {
      ...classified,
      authFlags: { be: c.new_be },
    }
    const opts = {
      existingAaguid: c.existing_aaguid,
      allowLegacyAppleConfirm: c.confirm_legacy_not_apple,
      allowUnverifiedStoreConfirm: c.confirm_unverified_store,
    }

    if (c.expected_error === null) {
      const accepted = assertIndependentPasskeyStore(c.existing_provider_id, candidate, opts)
      expect(accepted.providerId).toBe(c.expected_provider_id)
    } else {
      let caught: unknown
      try {
        assertIndependentPasskeyStore(c.existing_provider_id, candidate, opts)
      } catch (err) {
        caught = err
      }
      expect(caught).toBeInstanceOf(RpcError)
      expect((caught as RpcError).code).toBe(c.expected_error)
    }
  })
})
