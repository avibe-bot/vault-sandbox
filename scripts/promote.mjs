import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { readdir, readFile } from "node:fs/promises"
import { basename, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { digest, origin as defaultProdOrigin, releaseId, sourceIdentity, validateRelease, validateRetained } from "./release-lib.mjs"
import { ASSOCIATION_PATH, associatedApps } from "./association.mjs"

const defaultRoot = fileURLToPath(new URL("../", import.meta.url))
export const DEPLOYMENT_ID_RE = /^dpl_[A-Za-z0-9]+$/
export const VERCEL_STAGED_ORIGIN_RE = /^https:\/\/[a-z0-9-]+\.vercel\.app$/
const GIT_SHA_RE = /^[a-f0-9]{40}$/
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const PROJECT_ID_RE = /^prj_[A-Za-z0-9_-]{4,128}$/
const TEAM_ID_RE = /^team_[A-Za-z0-9_-]{4,128}$/
const VAULT_SECRET_RE = /^[A-Z0-9][A-Z0-9_.-]{0,127}$/i

export function normalizeOrigin(raw, { label = "origin", allowLocal = false } = {}) {
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error(`Invalid ${label}: ${raw}`)
  }
  const isLocal = allowLocal && (url.hostname === "127.0.0.1" || url.hostname === "localhost")
  if (url.protocol !== "https:" && !isLocal) {
    throw new Error(`${label} must use https: ${raw}`)
  }
  if (url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error(`${label} must be a bare origin without path, query, or credentials: ${raw}`)
  }
  return url.origin
}

export function assertSafeResourcePath(resPath, expectedPrefix, originUrl) {
  if (typeof resPath !== "string" || !resPath.startsWith(expectedPrefix)) {
    throw new Error(`Resource path ${resPath} does not start with ${expectedPrefix}`)
  }
  if (resPath.includes("..") || resPath.includes("?") || resPath.includes("#") || resPath.includes("\\") || resPath.includes("//")) {
    throw new Error(`Unsafe resource path: ${resPath}`)
  }
  const full = new URL(resPath, originUrl)
  if (full.origin !== originUrl || full.pathname !== resPath || full.search || full.hash) {
    throw new Error(`Resource path ${resPath} resolves outside ${originUrl}`)
  }
  const rel = resPath.slice(expectedPrefix.length)
  if (!rel || rel.startsWith("/")) throw new Error(`Invalid relative resource path: ${resPath}`)
  return rel
}

export function deploymentIdFromVercelUrl(targetUrl) {
  if (typeof targetUrl !== "string" || !targetUrl.trim()) return null
  let parsed
  try {
    parsed = new URL(targetUrl)
  } catch {
    return null
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "vercel.com") return null
  const segments = parsed.pathname.split("/").filter(Boolean)
  if (segments.length < 3) return null
  const suffix = segments.at(-1)
  if (!suffix || !/^[A-Za-z0-9]{16,64}$/.test(suffix)) return null
  return `dpl_${suffix}`
}

export function validatePromoteConfig({ projectId, teamId, vaultSecret, deploymentId }) {
  if (!projectId || !PROJECT_ID_RE.test(projectId)) {
    throw new Error("Missing or invalid --project-id / SANDBOX_PROMOTE_PROJECT_ID (expected prj_...)")
  }
  if (!teamId || !TEAM_ID_RE.test(teamId)) {
    throw new Error("Missing or invalid --team-id / SANDBOX_PROMOTE_TEAM_ID (expected team_...)")
  }
  if (!vaultSecret || !VAULT_SECRET_RE.test(vaultSecret)) {
    throw new Error("Missing or invalid --vault-secret / SANDBOX_PROMOTE_VAULT_SECRET")
  }
  if (!deploymentId || !DEPLOYMENT_ID_RE.test(deploymentId)) {
    throw new Error(`Invalid Vercel deployment id: ${deploymentId ?? "(empty)"}`)
  }
}

export async function loadExpectedHeaders(root) {
  const raw = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"))
  const bySource = new Map()
  for (const rule of raw.headers ?? []) {
    const map = new Map()
    for (const h of rule.headers ?? []) {
      map.set(String(h.key).toLowerCase(), String(h.value))
    }
    bySource.set(rule.source, map)
  }
  const globalHeaders = bySource.get("/(.*)")
  if (!globalHeaders?.get("content-security-policy") || globalHeaders?.get("access-control-allow-origin") !== "*") {
    throw new Error("vercel.json is missing required global CSP or CORS headers")
  }
  return {
    global: globalHeaders,
    versionedCache: bySource.get("/v/(.*)")?.get("cache-control") ?? null,
    aasaContentType: bySource.get(`/${ASSOCIATION_PATH}`)?.get("content-type") ?? "application/json",
  }
}

export function assertSecurityHeaders(headers, url, expected, { versioned = false, isAasa = false } = {}) {
  const get = (name) => (headers?.get ? headers.get(name) : null)
  for (const key of ["access-control-allow-origin", "content-security-policy", "cross-origin-resource-policy", "x-content-type-options", "referrer-policy"]) {
    const want = expected.global.get(key)
    if (!want) continue
    const actual = get(key)
    if (actual !== want) {
      throw new Error(`Header ${key} mismatch on ${url}: expected "${want}", got "${actual ?? "(missing)"}"`)
    }
  }
  if (versioned && expected.versionedCache) {
    const cache = get("cache-control")
    if (cache !== expected.versionedCache) {
      throw new Error(`Header cache-control mismatch on ${url}: expected "${expected.versionedCache}", got "${cache ?? "(missing)"}"`)
    }
  }
  if (isAasa) {
    const ct = (get("content-type") ?? "").toLowerCase()
    if (!ct.includes(expected.aasaContentType.toLowerCase())) {
      throw new Error(`Header content-type mismatch on ${url}: expected ${expected.aasaContentType}, got "${ct || "(missing)"}"`)
    }
  }
}

export async function fetchStrict(url, fetchImpl = globalThis.fetch, headers = {}) {
  const response = await fetchImpl(url, {
    method: "GET",
    redirect: "manual",
    headers: { "User-Agent": "avibe-vault-sandbox-promote/1", "Cache-Control": "no-cache", ...headers },
  })
  if (response.status >= 300 && response.status < 400) {
    throw new Error(`Unexpected redirect (${response.status}) for ${url}`)
  }
  const bytes = Buffer.from(await response.arrayBuffer())
  return { status: response.status, bytes, headers: response.headers }
}

async function listRetainedIds(root) {
  const dir = join(root, "retained", "v")
  const entries = await readdir(dir, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isDirectory() && releaseId.test(entry.name))
    .map((entry) => entry.name)
    .sort()
}

export async function loadPin(pinSpec, root) {
  const raw = await readFile(resolve(root, pinSpec), "utf8")
  const pin = JSON.parse(raw)
  if (!pin || pin.schema !== 1 || !releaseId.test(pin.buildHash ?? "") || typeof pin.manifestHash !== "string") {
    throw new Error(`Invalid pin file: ${pinSpec}`)
  }
  if (!pin.resources || typeof pin.resources !== "object" || Array.isArray(pin.resources) || Object.keys(pin.resources).length === 0) {
    throw new Error(`Pin file must declare non-empty resources: ${pinSpec}`)
  }
  return { label: basename(pinSpec), path: pinSpec, pin }
}

export function resolveAndVerifyLocalCheckout(root, explicitSha, { execImpl = execFileSync } = {}) {
  const head = execImpl("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  if (!GIT_SHA_RE.test(head)) throw new Error(`Expected full 40-char git HEAD, got: ${head}`)
  if (explicitSha) {
    if (!GIT_SHA_RE.test(explicitSha)) throw new Error(`Expected full 40-char --sha, got: ${explicitSha}`)
    if (explicitSha !== head) {
      throw new Error(`--sha ${explicitSha} does not match local HEAD ${head}; check out the exact target commit first`)
    }
  }
  const dirty = execImpl(
    "git",
    ["status", "--porcelain", "--", "retained", "hosting/apple-app-site-association.json", "vercel.json"],
    { cwd: root, encoding: "utf8" },
  ).trim()
  if (dirty) {
    throw new Error(`Refusing to verify with uncommitted release/hosting changes:\n${dirty}`)
  }
  return head
}

export function assertCheckoutNotStaleAgainstMain({ root, sha, repo = null, execImpl = execFileSync }) {
  let remoteMainSha = null
  if (repo) {
    if (!REPO_RE.test(repo)) throw new Error(`Invalid GitHub repo: ${repo}`)
    const branch = JSON.parse(execImpl("gh", ["api", `repos/${repo}/branches/main`], { encoding: "utf8" }))
    remoteMainSha = branch?.commit?.sha ?? null
  } else {
    try {
      remoteMainSha = execImpl("git", ["rev-parse", "origin/main"], { cwd: root, encoding: "utf8" }).trim()
    } catch {
      remoteMainSha = null
    }
  }
  if (!remoteMainSha || !GIT_SHA_RE.test(remoteMainSha)) {
    throw new Error("Could not resolve current main branch SHA to verify release freshness")
  }
  if (remoteMainSha === sha) return remoteMainSha

  // Check whether sha is at or ahead of remoteMainSha (never strictly behind main).
  try {
    execImpl("git", ["merge-base", "--is-ancestor", remoteMainSha, sha], { cwd: root, stdio: "pipe" })
    return remoteMainSha
  } catch {
    throw new Error(
      `Target commit ${sha} is stale relative to main (${remoteMainSha}); promoting an older commit could drop newer retained releases`,
    )
  }
}

export function resolveStagedFromGitHub({ repo, sha, execImpl = execFileSync }) {
  if (!REPO_RE.test(repo)) throw new Error(`Invalid GitHub repo: ${repo}`)
  if (!GIT_SHA_RE.test(sha)) throw new Error(`Invalid commit SHA: ${sha}`)

  const deployments = JSON.parse(
    execImpl("gh", ["api", `repos/${repo}/deployments?sha=${sha}&environment=Production&per_page=30`], { encoding: "utf8" }),
  )
  if (!Array.isArray(deployments)) throw new Error("Unexpected GitHub deployments response")
  if (deployments.length >= 30) {
    throw new Error(`Too many Production deployments (>=30) for ${repo}@${sha}; pass explicit --staged and --deployment`)
  }

  const matchedDeployments = []
  for (const dep of deployments) {
    if (dep.sha !== sha || dep.environment !== "Production") continue
    if (dep.creator?.login !== "vercel[bot]") continue
    if (!Number.isSafeInteger(dep.id) || dep.id <= 0) {
      throw new Error(`Invalid GitHub deployment id: ${dep.id}`)
    }
    const statuses = JSON.parse(
      execImpl("gh", ["api", `repos/${repo}/deployments/${dep.id}/statuses?per_page=20`], { encoding: "utf8" }),
    )
    if (!Array.isArray(statuses) || statuses.length === 0) continue
    // Require the LATEST status of this deployment to be success (never scan past newer failures/inactive).
    const latest = statuses[0]
    if (latest.state !== "success" || typeof latest.environment_url !== "string" || !latest.environment_url) continue
    const origin = normalizeOrigin(latest.environment_url, { label: "staged origin" })
    if (!VERCEL_STAGED_ORIGIN_RE.test(origin)) {
      throw new Error(`Unexpected staged deployment origin: ${origin}`)
    }
    matchedDeployments.push({
      githubDeploymentId: dep.id,
      stagedOrigin: origin,
      createdAtMs: Date.parse(dep.created_at ?? latest.created_at ?? ""),
    })
  }

  if (matchedDeployments.length === 0) {
    throw new Error(`No latest-successful Vercel Production deployment found for ${repo}@${sha}`)
  }
  const uniqueOrigins = [...new Set(matchedDeployments.map((d) => d.stagedOrigin))]
  if (uniqueOrigins.length > 1) {
    throw new Error(`Multiple distinct Production staged deployments exist for ${repo}@${sha} (${uniqueOrigins.join(", ")}); refusing ambiguous target`)
  }
  const chosenDeployment = matchedDeployments[0]

  const commitStatuses = JSON.parse(
    execImpl("gh", ["api", `repos/${repo}/commits/${sha}/statuses?per_page=30`], { encoding: "utf8" }),
  )
  if (!Array.isArray(commitStatuses)) throw new Error("Unexpected GitHub commit statuses response")
  if (commitStatuses.length >= 30) {
    throw new Error(`Commit status list saturated (>=30) for ${repo}@${sha}; cannot safely correlate deployment ID`)
  }
  const vercelStatuses = commitStatuses.filter((s) => s.context === "Vercel" && s.creator?.login === "vercel[bot]")
  if (vercelStatuses.length === 0) {
    throw new Error(`No Vercel commit status found for ${repo}@${sha}`)
  }
  // Latest Vercel commit status must be success.
  const latestVercelStatus = vercelStatuses[0]
  if (latestVercelStatus.state !== "success") {
    throw new Error(`Latest Vercel commit status for ${repo}@${sha} is "${latestVercelStatus.state}", not "success"`)
  }
  const successfulIds = [...new Set(
    vercelStatuses
      .filter((s) => s.state === "success")
      .map((s) => deploymentIdFromVercelUrl(s.target_url))
      .filter(Boolean),
  )]
  if (successfulIds.length !== 1) {
    throw new Error(`Expected exactly 1 successful Vercel deployment ID for ${repo}@${sha}, found ${successfulIds.length} (${successfulIds.join(", ")})`)
  }
  const deploymentId = successfulIds[0]
  const statusTimeMs = Date.parse(latestVercelStatus.created_at ?? "")
  if (Number.isFinite(chosenDeployment.createdAtMs) && Number.isFinite(statusTimeMs)) {
    const skewSeconds = Math.abs(statusTimeMs - chosenDeployment.createdAtMs) / 1000
    if (skewSeconds > 600) {
      throw new Error(`Vercel Production deployment timestamp and commit status timestamp diverge by ${Math.round(skewSeconds)}s; refusing uncorrelated deploymentId ${deploymentId}`)
    }
  }

  return {
    stagedOrigin: chosenDeployment.stagedOrigin,
    deploymentId,
    githubDeploymentId: chosenDeployment.githubDeploymentId,
  }
}

async function verifyBuildOnOrigin(originUrl, id, root, fetchImpl, expectedHeaders) {
  const localDir = join(root, "retained", "v", id)
  const localManifest = await readFile(join(localDir, "build-manifest.json"))
  const manifestPath = `/v/${id}/build-manifest.json`
  const manifestUrl = `${originUrl}${manifestPath}`
  const manifestRes = await fetchStrict(manifestUrl, fetchImpl)
  if (manifestRes.status !== 200) {
    throw new Error(`${manifestUrl} returned HTTP ${manifestRes.status}`)
  }
  assertSecurityHeaders(manifestRes.headers, manifestUrl, expectedHeaders, { versioned: true })
  if (!manifestRes.bytes.equals(localManifest)) {
    throw new Error(`${manifestUrl} differs from retained/v/${id}/build-manifest.json`)
  }
  const manifest = JSON.parse(localManifest.toString("utf8"))
  const resourceHashes = {}
  const prefix = `/v/${id}/`
  for (const [resPath, expectedSri] of Object.entries(manifest.resources ?? {})) {
    const rel = assertSafeResourcePath(resPath, prefix, originUrl)
    const localBytes = await readFile(join(localDir, rel))
    const resUrl = `${originUrl}${resPath}`
    const res = await fetchStrict(resUrl, fetchImpl)
    if (res.status !== 200) throw new Error(`${resUrl} returned HTTP ${res.status}`)
    assertSecurityHeaders(res.headers, resUrl, expectedHeaders, { versioned: true })
    const actualSri = digest(res.bytes)
    if (actualSri !== expectedSri || !res.bytes.equals(localBytes)) {
      throw new Error(`${resUrl} failed byte/SRI check (expected ${expectedSri}, got ${actualSri})`)
    }
    resourceHashes[resPath] = actualSri
  }
  return {
    buildHash: id,
    manifestHash: digest(localManifest),
    resources: resourceHashes,
    fileCount: 1 + Object.keys(resourceHashes).length,
  }
}

async function verifyPinOnOrigin(originUrl, pinEntry, fetchImpl, expectedHeaders) {
  const { pin, path } = pinEntry
  const manifestPath = `/v/${pin.buildHash}/build-manifest.json`
  const manifestUrl = `${originUrl}${manifestPath}`
  const manifestRes = await fetchStrict(manifestUrl, fetchImpl)
  if (manifestRes.status !== 200) {
    throw new Error(`Pin ${path} failed: ${manifestUrl} returned HTTP ${manifestRes.status}`)
  }
  assertSecurityHeaders(manifestRes.headers, manifestUrl, expectedHeaders, { versioned: true })
  const actualManifestHash = digest(manifestRes.bytes)
  if (actualManifestHash !== pin.manifestHash) {
    throw new Error(`Pin ${path} manifestHash mismatch: expected ${pin.manifestHash}, got ${actualManifestHash}`)
  }
  const liveManifest = JSON.parse(manifestRes.bytes.toString("utf8"))
  const prefix = `/v/${pin.buildHash}/`
  const pinKeys = Object.keys(pin.resources).sort()
  const manifestKeys = Object.keys(liveManifest.resources ?? {}).sort()
  if (JSON.stringify(pinKeys) !== JSON.stringify(manifestKeys)) {
    throw new Error(`Pin ${path} resource set differs from live build-manifest.json`)
  }
  for (const [resPath, expectedSri] of Object.entries(pin.resources)) {
    assertSafeResourcePath(resPath, prefix, originUrl)
    if (liveManifest.resources[resPath] !== expectedSri) {
      throw new Error(`Pin ${path} resource hash for ${resPath} disagrees with live build-manifest.json`)
    }
    const resUrl = `${originUrl}${resPath}`
    const res = await fetchStrict(resUrl, fetchImpl)
    if (res.status !== 200) {
      throw new Error(`Pin ${path} failed: ${resUrl} returned HTTP ${res.status}`)
    }
    assertSecurityHeaders(res.headers, resUrl, expectedHeaders, { versioned: true })
    const actualSri = digest(res.bytes)
    if (actualSri !== expectedSri) {
      throw new Error(`Pin ${path} SRI mismatch for ${resPath}: expected ${expectedSri}, got ${actualSri}`)
    }
  }
  return { pin: path, buildHash: pin.buildHash, manifestHash: actualManifestHash }
}

async function verifyLegacyAndAssociationOnOrigin(originUrl, root, fetchImpl, expectedHeaders, { compareOrigin = null, allowAasaChange = false } = {}) {
  const aasaPath = `/${ASSOCIATION_PATH}`
  const localAasa = await readFile(join(root, "hosting", "apple-app-site-association.json"))
  associatedApps(localAasa.toString("utf8"))
  const targetAasaUrl = `${originUrl}${aasaPath}`
  const targetAasa = await fetchStrict(targetAasaUrl, fetchImpl)
  if (targetAasa.status !== 200 || !targetAasa.bytes.equals(localAasa)) {
    throw new Error(`${targetAasaUrl} failed AASA byte check (HTTP ${targetAasa.status})`)
  }
  assertSecurityHeaders(targetAasa.headers, targetAasaUrl, expectedHeaders, { isAasa: true })
  if (compareOrigin && !allowAasaChange) {
    const prodAasa = await fetchStrict(`${compareOrigin}${aasaPath}`, fetchImpl)
    if (prodAasa.status !== 200 || !prodAasa.bytes.equals(targetAasa.bytes)) {
      throw new Error(`AASA differs between ${compareOrigin} and ${originUrl} (pass --allow-aasa-change only for an owner-authorized AASA update)`)
    }
  }

  const localLegacyManifest = await readFile(join(root, "retained", "legacy", "build-manifest.json"))
  const targetRootManifestUrl = `${originUrl}/build-manifest.json`
  const targetRootManifest = await fetchStrict(targetRootManifestUrl, fetchImpl)
  if (targetRootManifest.status !== 200 || !targetRootManifest.bytes.equals(localLegacyManifest)) {
    throw new Error(`${targetRootManifestUrl} differs from retained/legacy/build-manifest.json`)
  }
  assertSecurityHeaders(targetRootManifest.headers, targetRootManifestUrl, expectedHeaders)

  const targetIndexUrl = `${originUrl}/`
  const targetIndex = await fetchStrict(targetIndexUrl, fetchImpl)
  const localIndex = await readFile(join(root, "retained", "legacy", "index.html"))
  if (targetIndex.status !== 200 || !targetIndex.bytes.equals(localIndex)) {
    throw new Error(`${targetIndexUrl} differs from retained/legacy/index.html`)
  }
  assertSecurityHeaders(targetIndex.headers, targetIndexUrl, expectedHeaders)

  const legacyManifest = JSON.parse(localLegacyManifest.toString("utf8"))
  for (const resPath of Object.keys(legacyManifest.resources ?? {}).sort()) {
    const rel = assertSafeResourcePath(resPath, "/", originUrl)
    const targetResUrl = `${originUrl}${resPath}`
    const targetRes = await fetchStrict(targetResUrl, fetchImpl)
    if (resPath.endsWith(".map")) {
      if (compareOrigin) {
        const prodRes = await fetchStrict(`${compareOrigin}${resPath}`, fetchImpl)
        if (prodRes.status !== targetRes.status) {
          throw new Error(`Root map status drift on ${resPath}: prod=${prodRes.status} staged=${targetRes.status}`)
        }
      }
      continue
    }
    const localBytes = await readFile(join(root, "retained", "legacy", rel))
    if (targetRes.status !== 200 || !targetRes.bytes.equals(localBytes)) {
      throw new Error(`${targetResUrl} differs from retained/legacy (HTTP ${targetRes.status})`)
    }
    assertSecurityHeaders(targetRes.headers, targetResUrl, expectedHeaders)
    if (compareOrigin) {
      const prodRes = await fetchStrict(`${compareOrigin}${resPath}`, fetchImpl)
      if (prodRes.status !== 200 || !prodRes.bytes.equals(targetRes.bytes)) {
        throw new Error(`Root asset ${resPath} differs between ${compareOrigin} and ${originUrl}`)
      }
    }
  }

  return {
    rootIndexSha256: createHash("sha256").update(localIndex).digest("hex").slice(0, 16),
    rootManifestSha256: createHash("sha256").update(localLegacyManifest).digest("hex").slice(0, 16),
    aasaSha256: createHash("sha256").update(localAasa).digest("hex").slice(0, 16),
  }
}

export async function runProof({
  root = defaultRoot,
  prodOrigin = defaultProdOrigin,
  stagedOrigin,
  buildHash = null,
  pinPaths = [],
  fetchImpl = globalThis.fetch,
  allowLocal = false,
  allowAasaChange = false,
}) {
  const prod = normalizeOrigin(prodOrigin, { label: "prod origin", allowLocal })
  const staged = normalizeOrigin(stagedOrigin, { label: "staged origin", allowLocal })
  if (!allowLocal && !VERCEL_STAGED_ORIGIN_RE.test(staged)) {
    throw new Error(`Staged origin must be a *.vercel.app URL: ${staged}`)
  }
  const expectedHeaders = await loadExpectedHeaders(root)
  await validateRetained(join(root, "retained"))
  const candidateId = buildHash ?? (await sourceIdentity(root)).id
  if (!releaseId.test(candidateId)) throw new Error(`Invalid candidate build hash: ${candidateId}`)
  await validateRelease(join(root, "retained", "v", candidateId), candidateId)

  const retainedIds = await listRetainedIds(root)
  if (!retainedIds.includes(candidateId)) {
    throw new Error(`Candidate build ${candidateId} is not present under retained/v/`)
  }

  const prodServed = []
  const stagedOnly = []
  let candidateReceipt = null
  let verifiedFiles = 0

  for (const id of retainedIds) {
    const stagedReceipt = await verifyBuildOnOrigin(staged, id, root, fetchImpl, expectedHeaders)
    verifiedFiles += stagedReceipt.fileCount
    if (id === candidateId) candidateReceipt = stagedReceipt

    const prodManifest = await fetchStrict(`${prod}/v/${id}/build-manifest.json`, fetchImpl)
    if (prodManifest.status === 200) {
      const localManifest = await readFile(join(root, "retained", "v", id, "build-manifest.json"))
      if (!prodManifest.bytes.equals(localManifest)) {
        throw new Error(`Prod manifest for ${id} differs from staged/retained`)
      }
      const prefix = `/v/${id}/`
      for (const resPath of Object.keys(stagedReceipt.resources)) {
        const rel = assertSafeResourcePath(resPath, prefix, prod)
        const prodRes = await fetchStrict(`${prod}${resPath}`, fetchImpl)
        const localBytes = await readFile(join(root, "retained", "v", id, rel))
        if (prodRes.status !== 200 || !prodRes.bytes.equals(localBytes)) {
          throw new Error(`Prod resource ${resPath} differs from staged (HTTP ${prodRes.status})`)
        }
      }
      prodServed.push(id)
    } else if (prodManifest.status === 404) {
      stagedOnly.push(id)
    } else {
      throw new Error(`Unexpected prod status HTTP ${prodManifest.status} for /v/${id}/build-manifest.json`)
    }
  }

  const rootReceipt = await verifyLegacyAndAssociationOnOrigin(staged, root, fetchImpl, expectedHeaders, {
    compareOrigin: prod,
    allowAasaChange,
  })
  const pins = []
  for (const pinPath of pinPaths) {
    const loaded = await loadPin(pinPath, root)
    pins.push(await verifyPinOnOrigin(staged, loaded, fetchImpl, expectedHeaders))
  }

  return {
    verdict: "PASS",
    prodOrigin: prod,
    stagedOrigin: staged,
    candidate: candidateReceipt,
    totalRetainedBuilds: retainedIds.length,
    verifiedFiles,
    prodServedBuilds: prodServed,
    stagedOnlyBuilds: stagedOnly,
    root: rootReceipt,
    pins,
  }
}

export async function runReadback({
  root = defaultRoot,
  prodOrigin = defaultProdOrigin,
  buildHash = null,
  pinPaths = [],
  waitSeconds = 30,
  pollIntervalMs = 3000,
  fetchImpl = globalThis.fetch,
  sleepImpl = (ms) => new Promise((resolveFn) => setTimeout(resolveFn, ms)),
  allowLocal = false,
}) {
  if (!Number.isFinite(waitSeconds) || waitSeconds < 0) {
    throw new Error(`Invalid --wait-seconds: ${waitSeconds}`)
  }
  if (!Number.isFinite(pollIntervalMs) || pollIntervalMs <= 0) {
    throw new Error(`Invalid pollIntervalMs: ${pollIntervalMs}`)
  }
  const prod = normalizeOrigin(prodOrigin, { label: "prod origin", allowLocal })
  const expectedHeaders = await loadExpectedHeaders(root)
  await validateRetained(join(root, "retained"))
  const candidateId = buildHash ?? (await sourceIdentity(root)).id
  if (!releaseId.test(candidateId)) throw new Error(`Invalid candidate build hash: ${candidateId}`)
  await validateRelease(join(root, "retained", "v", candidateId), candidateId)

  const retainedIds = await listRetainedIds(root)
  if (!retainedIds.includes(candidateId)) {
    throw new Error(`Candidate build ${candidateId} is not present under retained/v/`)
  }

  const deadline = Date.now() + waitSeconds * 1000
  let attempts = 0
  for (;;) {
    attempts += 1
    const probe = await fetchStrict(`${prod}/v/${candidateId}/build-manifest.json`, fetchImpl)
    if (probe.status === 200) break
    if (Date.now() >= deadline) {
      throw new Error(`Candidate /v/${candidateId}/build-manifest.json still returned HTTP ${probe.status} on ${prod} after ${waitSeconds}s`)
    }
    await sleepImpl(pollIntervalMs)
  }

  let candidateReceipt = null
  let verifiedFiles = 0
  for (const id of retainedIds) {
    const receipt = await verifyBuildOnOrigin(prod, id, root, fetchImpl, expectedHeaders)
    verifiedFiles += receipt.fileCount
    if (id === candidateId) candidateReceipt = receipt
  }
  const rootReceipt = await verifyLegacyAndAssociationOnOrigin(prod, root, fetchImpl, expectedHeaders)
  const pins = []
  for (const pinPath of pinPaths) {
    const loaded = await loadPin(pinPath, root)
    pins.push(await verifyPinOnOrigin(prod, loaded, fetchImpl, expectedHeaders))
  }

  return {
    verdict: "PASS",
    prodOrigin: prod,
    attempts,
    candidate: candidateReceipt,
    totalRetainedBuilds: retainedIds.length,
    verifiedFiles,
    root: rootReceipt,
    pins,
  }
}

export function assertNoPendingVaultRequests({ allowNonSignPending = false, execImpl = execFileSync } = {}) {
  const whereClause = allowNonSignPending
    ? "status='pending' AND request_type='sign'"
    : "status='pending'"
  const raw = execImpl(
    "vibe",
    ["data", "query", "--sql", `SELECT id, request_type, secret_name FROM vault_requests WHERE ${whereClause} ORDER BY created_at DESC`],
    { encoding: "utf8" },
  )
  const parsed = JSON.parse(raw)
  if (!parsed || parsed.ok !== true || !Array.isArray(parsed.rows)) {
    throw new Error("Could not verify pending Vault requests via `vibe data query`")
  }
  if (parsed.pagination?.has_more === true) {
    throw new Error("Pending Vault requests query truncated (has_more=true); refusing to proceed")
  }
  if (parsed.rows.length > 0) {
    const summary = parsed.rows.map((r) => `${r.id}(${r.request_type}:${r.secret_name})`).join(", ")
    throw new Error(`Refusing to raise promotion request while Vault request(s) are pending: ${summary}`)
  }
  return parsed.rows
}

export function buildPromoteFetchArgs({ projectId, teamId, vaultSecret, deploymentId, sha, buildHash, approvalWait = 900, reason = null }) {
  validatePromoteConfig({ projectId, teamId, vaultSecret, deploymentId })
  if (!GIT_SHA_RE.test(sha)) throw new Error(`Invalid commit SHA: ${sha}`)
  if (!releaseId.test(buildHash)) throw new Error(`Invalid build hash: ${buildHash}`)
  const wait = Number(approvalWait)
  if (!Number.isInteger(wait) || wait < 30 || wait > 3600) {
    throw new Error(`Invalid --approval-wait seconds (must be integer 30..3600): ${approvalWait}`)
  }
  const url = `https://api.vercel.com/v10/projects/${projectId}/promote/${deploymentId}?teamId=${teamId}`
  const text = reason || `Promote verified vault-sandbox ${buildHash.slice(0, 8)} (commit ${sha.slice(0, 8)}, ${deploymentId}) to sandbox.avibe.bot (one-time shortest grant)`
  return [
    "vault",
    "fetch",
    "--auth",
    vaultSecret,
    "--method",
    "POST",
    "--url",
    url,
    "--reason",
    text,
    "--approval-wait",
    String(wait),
  ]
}

function parseCliArgs(argv) {
  const command = argv[0]
  const opts = { pins: [] }
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i]
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`)
      i += 1
      return argv[i]
    }
    if (arg === "--staged") opts.staged = next()
    else if (arg === "--prod") opts.prod = next()
    else if (arg === "--sha") opts.sha = next()
    else if (arg === "--build") opts.build = next()
    else if (arg === "--pin") opts.pins.push(next())
    else if (arg === "--repo") opts.repo = next()
    else if (arg === "--deployment") opts.deployment = next()
    else if (arg === "--project-id") opts.projectId = next()
    else if (arg === "--team-id") opts.teamId = next()
    else if (arg === "--vault-secret") opts.vaultSecret = next()
    else if (arg === "--approval-wait") opts.approvalWait = Number(next())
    else if (arg === "--wait-seconds") opts.waitSeconds = Number(next())
    else if (arg === "--reason") opts.reason = next()
    else if (arg === "--dry-run") opts.dryRun = true
    else if (arg === "--allow-non-sign-pending") opts.allowNonSignPending = true
    else if (arg === "--allow-aasa-change") opts.allowAasaChange = true
    else if (arg === "--skip-main-check") opts.skipMainCheck = true
    else if (arg === "--json") opts.jsonOutput = true
    else throw new Error(`Unknown argument: ${arg}`)
  }
  return { command, opts }
}

function printProofSummary(result, { sha, deploymentId }) {
  console.log(`VERDICT: ${result.verdict} (pre-promotion proof)`)
  if (sha) console.log(`Commit: ${sha}`)
  console.log(`Prod:   ${result.prodOrigin} (${result.prodServedBuilds.length} retained builds currently live)`)
  console.log(`Staged: ${result.stagedOrigin}${deploymentId ? ` (${deploymentId})` : ""}`)
  console.log(`Candidate: ${result.candidate.buildHash}`)
  console.log(`  manifestHash: ${result.candidate.manifestHash}`)
  for (const [path, sri] of Object.entries(result.candidate.resources)) {
    console.log(`  ${path}: ${sri}`)
  }
  console.log(`Retained parity: ${result.prodServedBuilds.length}/${result.prodServedBuilds.length} prod builds byte-identical; ${result.totalRetainedBuilds}/${result.totalRetainedBuilds} retained builds (${result.verifiedFiles} files) + CSP/CORS headers verified on staged`)
  console.log(`Root & AASA: index=${result.root.rootIndexSha256} manifest=${result.root.rootManifestSha256} aasa=${result.root.aasaSha256} (byte-identical)`)
  if (result.stagedOnlyBuilds.length > 0) {
    console.log(`New on staged (${result.stagedOnlyBuilds.length}): ${result.stagedOnlyBuilds.map((h) => h.slice(0, 12)).join(", ")}`)
  }
  for (const p of result.pins) {
    console.log(`Pin OK: ${p.pin} -> ${p.buildHash.slice(0, 12)} (${p.manifestHash})`)
  }
}

function printReadbackSummary(result) {
  console.log(`VERDICT: ${result.verdict} (post-promotion read-back)`)
  console.log(`Prod: ${result.prodOrigin} (ready on attempt ${result.attempts})`)
  console.log(`Candidate: ${result.candidate.buildHash}`)
  console.log(`  manifestHash: ${result.candidate.manifestHash}`)
  for (const [path, sri] of Object.entries(result.candidate.resources)) {
    console.log(`  ${path}: ${sri}`)
  }
  console.log(`Retained parity: ${result.totalRetainedBuilds}/${result.totalRetainedBuilds} builds (${result.verifiedFiles} files) HTTP 200 + byte-identical + SRI + CSP/CORS verified`)
  console.log(`Root & AASA: index=${result.root.rootIndexSha256} manifest=${result.root.rootManifestSha256} aasa=${result.root.aasaSha256} (verified against repo)`)
  for (const p of result.pins) {
    console.log(`Pin OK: ${p.pin} -> ${p.buildHash.slice(0, 12)} (${p.manifestHash})`)
  }
}

async function main() {
  const { command, opts } = parseCliArgs(process.argv.slice(2))
  const repo = opts.repo || "avibe-bot/vault-sandbox"
  if (command === "proof") {
    const sha = resolveAndVerifyLocalCheckout(defaultRoot, opts.sha)
    if (!opts.skipMainCheck) {
      assertCheckoutNotStaleAgainstMain({ root: defaultRoot, sha, repo: opts.staged ? null : repo })
    }
    let stagedOrigin = opts.staged
    let deploymentId = opts.deployment ?? null
    if (!stagedOrigin) {
      const resolved = resolveStagedFromGitHub({ repo, sha })
      stagedOrigin = resolved.stagedOrigin
      if (deploymentId && deploymentId !== resolved.deploymentId) {
        throw new Error(`Explicit --deployment ${deploymentId} disagrees with GitHub Vercel deployment ${resolved.deploymentId} for ${sha}`)
      }
      deploymentId = resolved.deploymentId
    }
    const result = await runProof({
      root: defaultRoot,
      prodOrigin: opts.prod ?? defaultProdOrigin,
      stagedOrigin,
      buildHash: opts.build ?? null,
      pinPaths: opts.pins,
      allowAasaChange: Boolean(opts.allowAasaChange),
    })
    if (opts.jsonOutput) console.log(JSON.stringify({ ...result, sha, deploymentId }, null, 2))
    else printProofSummary(result, { sha, deploymentId })
    return
  }

  if (command === "request") {
    const sha = resolveAndVerifyLocalCheckout(defaultRoot, opts.sha)
    assertCheckoutNotStaleAgainstMain({ root: defaultRoot, sha, repo })
    // Always resolve from GitHub and cross-check any explicit --staged / --deployment
    // so the deployment ID being promoted is provably bound to the verified staged origin & SHA.
    const resolved = resolveStagedFromGitHub({ repo, sha })
    if (opts.staged) {
      const explicitStaged = normalizeOrigin(opts.staged, { label: "staged origin" })
      if (explicitStaged !== resolved.stagedOrigin) {
        throw new Error(`Explicit --staged ${explicitStaged} disagrees with verified Production deployment ${resolved.stagedOrigin} for ${sha}`)
      }
    }
    if (opts.deployment && opts.deployment !== resolved.deploymentId) {
      throw new Error(`Explicit --deployment ${opts.deployment} disagrees with verified Vercel deployment ${resolved.deploymentId} for ${sha}`)
    }
    const stagedOrigin = resolved.stagedOrigin
    const deploymentId = resolved.deploymentId

    const proof = await runProof({
      root: defaultRoot,
      prodOrigin: opts.prod ?? defaultProdOrigin,
      stagedOrigin,
      buildHash: opts.build ?? null,
      pinPaths: opts.pins,
      allowAasaChange: Boolean(opts.allowAasaChange),
    })
    printProofSummary(proof, { sha, deploymentId })
    assertNoPendingVaultRequests({ allowNonSignPending: Boolean(opts.allowNonSignPending) })
    const args = buildPromoteFetchArgs({
      projectId: opts.projectId || process.env.SANDBOX_PROMOTE_PROJECT_ID,
      teamId: opts.teamId || process.env.SANDBOX_PROMOTE_TEAM_ID,
      vaultSecret: opts.vaultSecret || process.env.SANDBOX_PROMOTE_VAULT_SECRET,
      deploymentId,
      sha,
      buildHash: proof.candidate.buildHash,
      approvalWait: opts.approvalWait ?? 900,
      reason: opts.reason ?? null,
    })
    if (opts.dryRun) {
      console.log(`VERDICT: DRY_RUN_OK (would invoke vibe vault fetch for ${deploymentId})`)
      return
    }
    execFileSync("vibe", args, { stdio: "inherit" })
    console.log(`VERDICT: PROMOTE_SUBMITTED (${deploymentId}; run readback next)`)
    return
  }

  if (command === "readback") {
    if (opts.sha) resolveAndVerifyLocalCheckout(defaultRoot, opts.sha)
    const result = await runReadback({
      root: defaultRoot,
      prodOrigin: opts.prod ?? defaultProdOrigin,
      buildHash: opts.build ?? null,
      pinPaths: opts.pins,
      waitSeconds: opts.waitSeconds ?? 30,
    })
    if (opts.jsonOutput) console.log(JSON.stringify(result, null, 2))
    else printReadbackSummary(result)
    return
  }

  throw new Error("Usage: node scripts/promote.mjs <proof | request | readback> [options]")
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`VERDICT: FAIL - ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  })
}
