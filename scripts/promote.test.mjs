import { createHash } from "node:crypto"
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { afterEach, describe, expect, it } from "vitest"
import { digest, finalize, hashes, json, retain } from "./release-lib.mjs"
import {
  assertNoPendingVaultRequests,
  buildPromoteFetchArgs,
  deploymentIdFromVercelUrl,
  runProof,
  runReadback,
} from "./promote.mjs"

const dirs = []
async function temp() {
  const dir = await mkdtemp(join(tmpdir(), "vault-promote-test-"))
  dirs.push(dir)
  return dir
}
afterEach(async () => { await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true }))) })

const template = '<html><head></head><body><script type="module" src="/src/main.ts"></script></body></html>'

async function makeFixtureRepo() {
  const root = await temp()
  const retained = join(root, "retained")
  await mkdir(join(retained, "legacy", "assets"), { recursive: true })
  await writeFile(join(retained, "legacy", "index.html"), "<html>legacy</html>")
  await writeFile(join(retained, "legacy", "assets", "app.js"), "console.log('legacy')")
  const legacyRes = {
    "/index.html": digest(Buffer.from("<html>legacy</html>")),
    "/assets/app.js": digest(Buffer.from("console.log('legacy')")),
    "/assets/app.js.map": "sha256-map",
  }
  await writeFile(join(retained, "legacy", "build-manifest.json"), json({ schema: 1, resources: legacyRes }))
  await writeFile(join(retained, "legacy-source.json"), json({ resources: await hashes(join(retained, "legacy")) }))

  await mkdir(join(root, "hosting"), { recursive: true })
  await writeFile(
    join(root, "hosting", "apple-app-site-association.json"),
    json({ webcredentials: { apps: ["68B2SQ6YK3.bot.avibe.ios", "68B2SQ6YK3.bot.avibe.desktop"] } }),
  )

  async function addRelease(label) {
    const inputs = { "src/main.ts": digest(Buffer.from(label)) }
    const id = createHash("sha256").update(json(inputs)).digest("hex")
    const out = join(root, `tmp-${label}`)
    await mkdir(join(out, "assets"), { recursive: true })
    await writeFile(join(out, "assets", "main.js"), `globalThis.v=${JSON.stringify(label)}`)
    await writeFile(join(out, "assets", "style.css"), "body{color:black}")
    await finalize(out, id, template, "0.1.0")
    await writeFile(join(out, "source.json"), json({ schema: 1, buildHash: id, inputs }))
    await retain(out, join(retained, "v", id))
    await rm(out, { recursive: true, force: true })
    return id
  }

  const oldId = await addRelease("old-release")
  const newId = await addRelease("new-release")
  const oldManifestPath = join(retained, "v", oldId, "build-manifest.json")
  const oldPin = JSON.parse(await (await import("node:fs/promises")).readFile(oldManifestPath, "utf8"))
  oldPin.manifestHash = digest(await (await import("node:fs/promises")).readFile(oldManifestPath))
  const pinFile = join(root, "released-pin.json")
  await writeFile(pinFile, json(oldPin))

  return { root, oldId, newId, pinFile }
}

function makeStubFetch(map) {
  return async (url) => {
    const entry = map.get(url)
    if (!entry) return new Response("not found", { status: 404 })
    if (entry.redirect) return new Response("", { status: 302, headers: { location: entry.redirect } })
    return new Response(entry.bytes, { status: entry.status ?? 200 })
  }
}

async function populateOriginMap(map, originUrl, root, ids) {
  const { readFile } = await import("node:fs/promises")
  map.set(`${originUrl}/`, { bytes: await readFile(join(root, "retained/legacy/index.html")) })
  map.set(`${originUrl}/index.html`, { bytes: await readFile(join(root, "retained/legacy/index.html")) })
  map.set(`${originUrl}/build-manifest.json`, { bytes: await readFile(join(root, "retained/legacy/build-manifest.json")) })
  map.set(`${originUrl}/assets/app.js`, { bytes: await readFile(join(root, "retained/legacy/assets/app.js")) })
  map.set(`${originUrl}/assets/app.js.map`, { status: 403, bytes: Buffer.from("forbidden") })
  map.set(`${originUrl}/.well-known/apple-app-site-association`, { bytes: await readFile(join(root, "hosting/apple-app-site-association.json")) })
  for (const id of ids) {
    const manifestBytes = await readFile(join(root, "retained/v", id, "build-manifest.json"))
    map.set(`${originUrl}/v/${id}/build-manifest.json`, { bytes: manifestBytes })
    const manifest = JSON.parse(manifestBytes.toString("utf8"))
    for (const resPath of Object.keys(manifest.resources)) {
      const rel = resPath.replace(`/v/${id}/`, "")
      map.set(`${originUrl}${resPath}`, { bytes: await readFile(join(root, "retained/v", id, rel)) })
    }
  }
}

describe("vault-sandbox promotion proof and readback", () => {
  it("verifies staged parity, new build hashes, legacy root, AASA, and released pin, and fails closed on drift or redirects", async () => {
    const { root, oldId, newId, pinFile } = await makeFixtureRepo()
    const prod = "https://sandbox.avibe.bot"
    const staged = "https://vault-sandbox-abc123-team.vercel.app"
    const routes = new Map()
    await populateOriginMap(routes, prod, root, [oldId])
    await populateOriginMap(routes, staged, root, [oldId, newId])

    const proof = await runProof({
      root,
      prodOrigin: prod,
      stagedOrigin: staged,
      buildHash: newId,
      pinPaths: [pinFile],
      fetchImpl: makeStubFetch(routes),
    })
    expect(proof.verdict).toBe("PASS")
    expect(proof.prodServedBuilds).toEqual([oldId])
    expect(proof.stagedOnlyBuilds).toEqual([newId])
    expect(proof.candidate.buildHash).toBe(newId)
    expect(proof.pins).toHaveLength(1)

    // Redirect on candidate fails closed.
    routes.set(`${staged}/v/${newId}/index.html`, { redirect: `${staged}/other` })
    await expect(runProof({
      root,
      prodOrigin: prod,
      stagedOrigin: staged,
      buildHash: newId,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow("Unexpected redirect")

    // Tampered byte on staged old release fails closed.
    await populateOriginMap(routes, staged, root, [oldId, newId])
    routes.set(`${staged}/v/${oldId}/assets/main.js`, { bytes: Buffer.from("tampered") })
    await expect(runProof({
      root,
      prodOrigin: prod,
      stagedOrigin: staged,
      buildHash: newId,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow("failed byte/SRI check")

    // Non-vercel staged origin fails closed.
    await expect(runProof({
      root,
      prodOrigin: prod,
      stagedOrigin: "https://evil.example.com",
      buildHash: newId,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow("*.vercel.app")
  })

  it("polls production readback until candidate is live and verifies all retained builds", async () => {
    const { root, oldId, newId, pinFile } = await makeFixtureRepo()
    const prod = "https://sandbox.avibe.bot"
    const routes = new Map()
    await populateOriginMap(routes, prod, root, [oldId, newId])

    let probeCount = 0
    const baseFetch = makeStubFetch(routes)
    const delayedFetch = async (url) => {
      if (url === `${prod}/v/${newId}/build-manifest.json` && probeCount === 0) {
        probeCount += 1
        return new Response("not yet", { status: 404 })
      }
      return baseFetch(url)
    }

    const res = await runReadback({
      root,
      prodOrigin: prod,
      buildHash: newId,
      pinPaths: [pinFile],
      waitSeconds: 5,
      pollIntervalMs: 1,
      fetchImpl: delayedFetch,
      sleepImpl: async () => {},
    })
    expect(res.verdict).toBe("PASS")
    expect(res.attempts).toBe(2)
    expect(res.totalRetainedBuilds).toBe(2)
    expect(res.pins).toHaveLength(1)
  })

  it("extracts Vercel deployment IDs, blocks pending Vault requests, and builds argument-array promote commands", () => {
    expect(deploymentIdFromVercelUrl("https://vercel.com/org/vault-sandbox/HYmuuCWmjCWgfpgKZerMkbKHJQzL"))
      .toBe("dpl_HYmuuCWmjCWgfpgKZerMkbKHJQzL")
    expect(deploymentIdFromVercelUrl("https://evil.example/org/vault-sandbox/HYmuuCWmjCWgfpgKZerMkbKHJQzL")).toBeNull()

    expect(() => assertNoPendingVaultRequests({
      execImpl: () => JSON.stringify({ ok: true, rows: [{ id: "vrq_btc1", request_type: "sign", secret_name: "BTC" }] }),
    })).toThrow("vrq_btc1")
    expect(assertNoPendingVaultRequests({
      execImpl: () => JSON.stringify({ ok: true, rows: [] }),
    })).toEqual([])

    const sha = "a".repeat(40)
    const buildHash = "b".repeat(64)
    const args = buildPromoteFetchArgs({
      projectId: "prj_example1234",
      teamId: "team_example5678",
      vaultSecret: "EXAMPLE_PROMOTE_SECRET",
      deploymentId: "dpl_HYmuuCWmjCWgfpgKZerMkbKHJQzL",
      sha,
      buildHash,
      approvalWait: 600,
    })
    expect(args).toContain("https://api.vercel.com/v10/projects/prj_example1234/promote/dpl_HYmuuCWmjCWgfpgKZerMkbKHJQzL?teamId=team_example5678")
    expect(args).toContain("--reason")
    expect(args).toContain("600")
  })
})
