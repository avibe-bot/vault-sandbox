import { createHash } from "node:crypto"
import { mkdtemp, mkdir, rm, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { afterEach, describe, expect, it } from "vitest"
import { digest, finalize, hashes, json, retain } from "./release-lib.mjs"
import {
  assertCheckoutNotStaleAgainstMain,
  assertNoPendingVaultRequests,
  buildPromoteFetchArgs,
  deploymentIdFromVercelUrl,
  resolveAndVerifyLocalCheckout,
  resolveStagedFromGitHub,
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
const TEST_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; worker-src 'none'"
const TEST_VERCEL_JSON = {
  headers: [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: TEST_CSP },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
        { key: "Access-Control-Allow-Origin", value: "*" },
      ],
    },
    { source: "/.well-known/apple-app-site-association", headers: [{ key: "Content-Type", value: "application/json" }] },
    { source: "/v/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
}

const GOOD_HEADERS = {
  "content-security-policy": TEST_CSP,
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cross-origin-resource-policy": "cross-origin",
  "access-control-allow-origin": "*",
}

async function makeFixtureRepo() {
  const root = await temp()
  await writeFile(join(root, "vercel.json"), json(TEST_VERCEL_JSON))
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
  const oldPin = JSON.parse(await readFile(oldManifestPath, "utf8"))
  oldPin.manifestHash = digest(await readFile(oldManifestPath))
  const pinFile = join(root, "released-pin.json")
  await writeFile(pinFile, json(oldPin))

  return { root, oldId, newId, pinFile }
}

function makeStubFetch(map) {
  return async (url) => {
    const entry = map.get(url)
    if (!entry) return new Response("not found", { status: 404 })
    if (entry.redirect) return new Response("", { status: 302, headers: { location: entry.redirect } })
    return new Response(entry.bytes, { status: entry.status ?? 200, headers: entry.headers ?? GOOD_HEADERS })
  }
}

async function populateOriginMap(map, originUrl, root, ids) {
  const versionedHeaders = { ...GOOD_HEADERS, "cache-control": "public, max-age=31536000, immutable" }
  map.set(`${originUrl}/`, { bytes: await readFile(join(root, "retained/legacy/index.html")), headers: GOOD_HEADERS })
  map.set(`${originUrl}/index.html`, { bytes: await readFile(join(root, "retained/legacy/index.html")), headers: GOOD_HEADERS })
  map.set(`${originUrl}/build-manifest.json`, { bytes: await readFile(join(root, "retained/legacy/build-manifest.json")), headers: GOOD_HEADERS })
  map.set(`${originUrl}/assets/app.js`, { bytes: await readFile(join(root, "retained/legacy/assets/app.js")), headers: GOOD_HEADERS })
  map.set(`${originUrl}/assets/app.js.map`, { status: 403, bytes: Buffer.from("forbidden"), headers: GOOD_HEADERS })
  map.set(`${originUrl}/.well-known/apple-app-site-association`, {
    bytes: await readFile(join(root, "hosting/apple-app-site-association.json")),
    headers: { ...GOOD_HEADERS, "content-type": "application/json" },
  })
  for (const id of ids) {
    const manifestBytes = await readFile(join(root, "retained/v", id, "build-manifest.json"))
    map.set(`${originUrl}/v/${id}/build-manifest.json`, { bytes: manifestBytes, headers: versionedHeaders })
    const manifest = JSON.parse(manifestBytes.toString("utf8"))
    for (const resPath of Object.keys(manifest.resources)) {
      const rel = resPath.replace(`/v/${id}/`, "")
      map.set(`${originUrl}${resPath}`, { bytes: await readFile(join(root, "retained/v", id, rel)), headers: versionedHeaders })
    }
  }
}

describe("vault-sandbox promotion proof and readback", () => {
  it("verifies staged parity, new build hashes, CSP/CORS headers, legacy root, AASA, and released pin, failing closed on drift/headers/redirects", async () => {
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

    // Missing CORS header fails closed.
    routes.set(`${staged}/v/${newId}/build-manifest.json`, {
      bytes: await readFile(join(root, "retained/v", newId, "build-manifest.json")),
      headers: { ...GOOD_HEADERS, "access-control-allow-origin": "", "cache-control": "public, max-age=31536000, immutable" },
    })
    await expect(runProof({
      root,
      prodOrigin: prod,
      stagedOrigin: staged,
      buildHash: newId,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow("access-control-allow-origin")

    // Redirect on candidate fails closed.
    await populateOriginMap(routes, staged, root, [oldId, newId])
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
    routes.set(`${staged}/v/${oldId}/assets/main.js`, {
      bytes: Buffer.from("tampered"),
      headers: { ...GOOD_HEADERS, "cache-control": "public, max-age=31536000, immutable" },
    })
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

  it("polls production readback, verifies candidate presence up front, and rejects NaN waitSeconds", async () => {
    const { root, oldId, newId, pinFile } = await makeFixtureRepo()
    const prod = "https://sandbox.avibe.bot"
    const routes = new Map()
    await populateOriginMap(routes, prod, root, [oldId, newId])

    await expect(runReadback({
      root,
      prodOrigin: prod,
      buildHash: newId,
      waitSeconds: Number.NaN,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow("Invalid --wait-seconds")

    await expect(runReadback({
      root,
      prodOrigin: prod,
      buildHash: "f".repeat(64),
      waitSeconds: 0,
      fetchImpl: makeStubFetch(routes),
    })).rejects.toThrow()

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

  it("correlates GitHub Production deployment and Vercel commit status strictly, checks checkout freshness, and blocks pending Vault requests", () => {
    const syntheticDeployId = "dpl_ExampleDeploy1234567890ABCD"
    expect(deploymentIdFromVercelUrl("https://vercel.com/org/vault-sandbox/ExampleDeploy1234567890ABCD"))
      .toBe(syntheticDeployId)
    expect(deploymentIdFromVercelUrl("https://evil.example/org/vault-sandbox/ExampleDeploy1234567890ABCD")).toBeNull()

    const sha = "a".repeat(40)
    const fakeGh = (_cmd, args) => {
      const path = args[1]
      if (path.includes("/deployments?")) {
        return JSON.stringify([{ id: 42, sha, environment: "Production", creator: { login: "vercel[bot]" }, created_at: "2026-12-11T14:38:23Z" }])
      }
      if (path.includes("/deployments/42/statuses")) {
        return JSON.stringify([{ state: "success", environment_url: "https://vault-sandbox-abc123-team.vercel.app", created_at: "2026-12-11T14:38:24Z" }])
      }
      if (path.includes(`/commits/${sha}/statuses`)) {
        return JSON.stringify([{ context: "Vercel", state: "success", creator: { login: "vercel[bot]" }, target_url: "https://vercel.com/org/vault-sandbox/ExampleDeploy1234567890ABCD", created_at: "2026-12-11T14:38:25Z" }])
      }
      throw new Error(`Unexpected gh path: ${path}`)
    }
    expect(resolveStagedFromGitHub({ repo: "avibe-bot/vault-sandbox", sha, execImpl: fakeGh })).toEqual({
      stagedOrigin: "https://vault-sandbox-abc123-team.vercel.app",
      deploymentId: syntheticDeployId,
      githubDeploymentId: 42,
    })

    // Rejects when latest Vercel commit status is failure even if an older one succeeded.
    const failingLatestGh = (_cmd, args) => {
      const path = args[1]
      if (path.includes(`/commits/${sha}/statuses`)) {
        return JSON.stringify([
          { context: "Vercel", state: "failure", creator: { login: "vercel[bot]" }, target_url: "https://vercel.com/org/vault-sandbox/NewerFail1234567890ABCDEFG" },
          { context: "Vercel", state: "success", creator: { login: "vercel[bot]" }, target_url: "https://vercel.com/org/vault-sandbox/ExampleDeploy1234567890ABCD" },
        ])
      }
      return fakeGh(_cmd, args)
    }
    expect(() => resolveStagedFromGitHub({ repo: "avibe-bot/vault-sandbox", sha, execImpl: failingLatestGh }))
      .toThrow('not "success"')

    // Local checkout SHA mismatch fails closed.
    expect(() => resolveAndVerifyLocalCheckout("/tmp", "b".repeat(40), {
      execImpl: (_c, args) => (args[0] === "rev-parse" ? `${sha}\n` : ""),
    })).toThrow("does not match local HEAD")

    // Stale commit behind main fails closed.
    expect(() => assertCheckoutNotStaleAgainstMain({
      root: "/tmp",
      sha,
      repo: "avibe-bot/vault-sandbox",
      execImpl: (cmd) => {
        if (cmd === "gh") return JSON.stringify({ commit: { sha: "c".repeat(40) } })
        throw new Error("not ancestor")
      },
    })).toThrow("stale relative to main")

    // Pending Vault requests & pagination truncation fail closed.
    expect(() => assertNoPendingVaultRequests({
      execImpl: () => JSON.stringify({ ok: true, rows: [{ id: "vrq_btc1", request_type: "sign", secret_name: "BTC" }] }),
    })).toThrow("vrq_btc1")
    expect(() => assertNoPendingVaultRequests({
      execImpl: () => JSON.stringify({ ok: true, rows: [], pagination: { has_more: true } }),
    })).toThrow("has_more=true")
    expect(assertNoPendingVaultRequests({
      execImpl: () => JSON.stringify({ ok: true, rows: [], pagination: { has_more: false } }),
    })).toEqual([])

    const buildHash = "b".repeat(64)
    const args = buildPromoteFetchArgs({
      projectId: "prj_example1234",
      teamId: "team_example5678",
      vaultSecret: "EXAMPLE_PROMOTE_SECRET",
      deploymentId: syntheticDeployId,
      sha,
      buildHash,
      approvalWait: 600,
    })
    expect(args).toContain(`https://api.vercel.com/v10/projects/prj_example1234/promote/${syntheticDeployId}?teamId=team_example5678`)
    expect(args).toContain("--reason")
    expect(args).toContain("600")
    // Swapped team/project IDs rejected.
    expect(() => buildPromoteFetchArgs({
      projectId: "team_example5678",
      teamId: "prj_example1234",
      vaultSecret: "EXAMPLE_PROMOTE_SECRET",
      deploymentId: syntheticDeployId,
      sha,
      buildHash,
    })).toThrow("prj_")
  })
})
