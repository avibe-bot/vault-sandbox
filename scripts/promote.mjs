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
const VERCEL_ID_RE = /^[A-Za-z0-9_-]{4,128}$/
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
  const suffix = segments.at(-1)
  if (!suffix || !/^[A-Za-z0-9]{16,64}$/.test(suffix)) return null
  return `dpl_${suffix}`
}

export function validatePromoteConfig({ projectId, teamId, vaultSecret, deploymentId }) {
  if (!projectId || !VERCEL_ID_RE.test(projectId)) {
    throw new Error("Missing or invalid --project-id / SANDBOX_PROMOTE_PROJECT_ID")
  }
  if (!teamId || !VERCEL_ID_RE.test(teamId)) {
    throw new Error("Missing or invalid --team-id / SANDBOX_PROMOTE_TEAM_ID")
  }
  if (!vaultSecret || !VAULT_SECRET_RE.test(vaultSecret)) {
    throw new Error("Missing or invalid --vault-secret / SANDBOX_PROMOTE_VAULT_SECRET")
  }
  if (!deploymentId || !DEPLOYMENT_ID_RE.test(deploymentId)) {
    throw new Error(`Invalid Vercel deployment id: ${deploymentId ?? "(empty)"}`)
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

async function loadPin(pinSpec, root) {
  const raw = await readFile(resolve(root, pinSpec), "utf8")
  const pin = JSON.parse(raw)
  if (!pin || pin.schema !== 1 || !releaseId.test(pin.buildHash ?? "") || typeof pin.manifestHash !== "string") {
    throw new Error(`Invalid pin file: ${pinSpec}`)
  }
  if (!pin.resources || typeof pin.resources !== "object" || Array.isArray(pin.resources)) {
    throw new Error(`Pin file missing resources: ${pinSpec}`)
  }
  return { label: basename(pinSpec), path: pinSpec, pin }
}

export function resolveGitSha(root, explicitSha) {
  const sha = explicitSha || execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  if (!GIT_SHA_RE.test(sha)) throw new Error(`Expected full 40-char git SHA, got: ${sha}`)
  return sha
}

export function resolveStagedFromGitHub({ repo, sha, execImpl = execFileSync }) {
  const deployments = JSON.parse(
    execImpl("gh", ["api", `repos/${repo}/deployments?sha=${sha}&environment=Production&per_page=10`], { encoding: "utf8" }),
  )
  let stagedOrigin = null
  for (const dep of deployments) {
    if (dep.sha !== sha || dep.environment !== "Production") continue
    const statuses = JSON.parse(
      execImpl("gh", ["api", `repos/${repo}/deployments/${dep.id}/statuses?per_page=10`], { encoding: "utf8" }),
    )
    const ok = statuses.find((s) => s.state === "success" && typeof s.environment_url === "string" && s.environment_url)
    if (ok) {
      stagedOrigin = normalizeOrigin(ok.environment_url, { label: "staged origin" })
      if (!VERCEL_STAGED_ORIGIN_RE.test(stagedOrigin)) {
        throw new Error(`Unexpected staged deployment origin: ${stagedOrigin}`)
      }
      break
    }
  }
  const commitStatuses = JSON.parse(
    execImpl("gh", ["api", `repos/${repo}/commits/${sha}/statuses?per_page=20`], { encoding: "utf8" }),
  )
  const vercelStatus = commitStatuses.find((s) => s.context === "Vercel" && s.state === "success" && s.target_url)
  const deploymentId = vercelStatus ? deploymentIdFromVercelUrl(vercelStatus.target_url) : null
  if (!stagedOrigin) {
    throw new Error(`No successful Production GitHub deployment found for ${repo}@${sha}`)
  }
  return { stagedOrigin, deploymentId }
}

async function verifyBuildOnOrigin(originUrl, id, root, fetchImpl) {
  const localDir = join(root, "retained", "v", id)
  const localManifest = await readFile(join(localDir, "build-manifest.json"))
  const manifestPath = `/v/${id}/build-manifest.json`
  const manifestRes = await fetchStrict(`${originUrl}${manifestPath}`, fetchImpl)
  if (manifestRes.status !== 200) {
    throw new Error(`${originUrl}${manifestPath} returned HTTP ${manifestRes.status}`)
  }
  if (!manifestRes.bytes.equals(localManifest)) {
    throw new Error(`${originUrl}${manifestPath} differs from retained/v/${id}/build-manifest.json`)
  }
  const manifest = JSON.parse(localManifest.toString("utf8"))
  const resourceHashes = {}
  for (const [resPath, expectedSri] of Object.entries(manifest.resources ?? {})) {
    const rel = resPath.replace(`/v/${id}/`, "")
    const localBytes = await readFile(join(localDir, rel))
    const res = await fetchStrict(`${originUrl}${resPath}`, fetchImpl)
    if (res.status !== 200) throw new Error(`${originUrl}${resPath} returned HTTP ${res.status}`)
    const actualSri = digest(res.bytes)
    if (actualSri !== expectedSri || !res.bytes.equals(localBytes)) {
      throw new Error(`${originUrl}${resPath} failed byte/SRI check (expected ${expectedSri}, got ${actualSri})`)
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

async function verifyPinOnOrigin(originUrl, pinEntry, fetchImpl) {
  const { pin, path } = pinEntry
  const manifestPath = `/v/${pin.buildHash}/build-manifest.json`
  const manifestRes = await fetchStrict(`${originUrl}${manifestPath}`, fetchImpl)
  if (manifestRes.status !== 200) {
    throw new Error(`Pin ${path} failed: ${originUrl}${manifestPath} returned HTTP ${manifestRes.status}`)
  }
  const actualManifestHash = digest(manifestRes.bytes)
  if (actualManifestHash !== pin.manifestHash) {
    throw new Error(`Pin ${path} manifestHash mismatch: expected ${pin.manifestHash}, got ${actualManifestHash}`)
  }
  for (const [resPath, expectedSri] of Object.entries(pin.resources)) {
    const res = await fetchStrict(`${originUrl}${resPath}`, fetchImpl)
    if (res.status !== 200) {
      throw new Error(`Pin ${path} failed: ${originUrl}${resPath} returned HTTP ${res.status}`)
    }
    const actualSri = digest(res.bytes)
    if (actualSri !== expectedSri) {
      throw new Error(`Pin ${path} SRI mismatch for ${resPath}: expected ${expectedSri}, got ${actualSri}`)
    }
  }
  return { pin: path, buildHash: pin.buildHash, manifestHash: actualManifestHash }
}

async function verifyLegacyAndAssociationOnOrigin(originUrl, root, fetchImpl, compareOrigin = null) {
  const aasaPath = `/${ASSOCIATION_PATH}`
  const localAasa = await readFile(join(root, "hosting", "apple-app-site-association.json"))
  associatedApps(localAasa.toString("utf8"))
  const targetAasa = await fetchStrict(`${originUrl}${aasaPath}`, fetchImpl)
  if (targetAasa.status !== 200 || !targetAasa.bytes.equals(localAasa)) {
    throw new Error(`${originUrl}${aasaPath} failed AASA byte check (HTTP ${targetAasa.status})`)
  }
  if (compareOrigin) {
    const prodAasa = await fetchStrict(`${compareOrigin}${aasaPath}`, fetchImpl)
    if (prodAasa.status !== 200 || !prodAasa.bytes.equals(targetAasa.bytes)) {
      throw new Error(`AASA differs between ${compareOrigin} and ${originUrl}`)
    }
  }

  const localLegacyManifest = await readFile(join(root, "retained", "legacy", "build-manifest.json"))
  const targetRootManifest = await fetchStrict(`${originUrl}/build-manifest.json`, fetchImpl)
  if (targetRootManifest.status !== 200 || !targetRootManifest.bytes.equals(localLegacyManifest)) {
    throw new Error(`${originUrl}/build-manifest.json differs from retained/legacy/build-manifest.json`)
  }
  const targetIndex = await fetchStrict(`${originUrl}/`, fetchImpl)
  const localIndex = await readFile(join(root, "retained", "legacy", "index.html"))
  if (targetIndex.status !== 200 || !targetIndex.bytes.equals(localIndex)) {
    throw new Error(`${originUrl}/ differs from retained/legacy/index.html`)
  }

  const legacyManifest = JSON.parse(localLegacyManifest.toString("utf8"))
  for (const resPath of Object.keys(legacyManifest.resources ?? {}).sort()) {
    const targetRes = await fetchStrict(`${originUrl}${resPath}`, fetchImpl)
    if (resPath.endsWith(".map")) {
      if (compareOrigin) {
        const prodRes = await fetchStrict(`${compareOrigin}${resPath}`, fetchImpl)
        if (prodRes.status !== targetRes.status) {
          throw new Error(`Root map status drift on ${resPath}: prod=${prodRes.status} staged=${targetRes.status}`)
        }
      }
      continue
    }
    const localBytes = await readFile(join(root, "retained", "legacy", resPath.replace(/^\//, "")))
    if (targetRes.status !== 200 || !targetRes.bytes.equals(localBytes)) {
      throw new Error(`${originUrl}${resPath} differs from retained/legacy (HTTP ${targetRes.status})`)
    }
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
}) {
  const prod = normalizeOrigin(prodOrigin, { label: "prod origin", allowLocal })
  const staged = normalizeOrigin(stagedOrigin, { label: "staged origin", allowLocal })
  if (!allowLocal && !VERCEL_STAGED_ORIGIN_RE.test(staged)) {
    throw new Error(`Staged origin must be a *.vercel.app URL: ${staged}`)
  }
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
    const stagedReceipt = await verifyBuildOnOrigin(staged, id, root, fetchImpl)
    verifiedFiles += stagedReceipt.fileCount
    if (id === candidateId) candidateReceipt = stagedReceipt

    const prodManifest = await fetchStrict(`${prod}/v/${id}/build-manifest.json`, fetchImpl)
    if (prodManifest.status === 200) {
      const localManifest = await readFile(join(root, "retained", "v", id, "build-manifest.json"))
      if (!prodManifest.bytes.equals(localManifest)) {
        throw new Error(`Prod manifest for ${id} differs from staged/retained`)
      }
      for (const resPath of Object.keys(stagedReceipt.resources)) {
        const prodRes = await fetchStrict(`${prod}${resPath}`, fetchImpl)
        const rel = resPath.replace(`/v/${id}/`, "")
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

  const rootReceipt = await verifyLegacyAndAssociationOnOrigin(staged, root, fetchImpl, prod)
  const pins = []
  for (const pinPath of pinPaths) {
    const loaded = await loadPin(pinPath, root)
    pins.push(await verifyPinOnOrigin(staged, loaded, fetchImpl))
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
  const prod = normalizeOrigin(prodOrigin, { label: "prod origin", allowLocal })
  await validateRetained(join(root, "retained"))
  const candidateId = buildHash ?? (await sourceIdentity(root)).id
  if (!releaseId.test(candidateId)) throw new Error(`Invalid candidate build hash: ${candidateId}`)

  const deadline = Date.now() + Math.max(0, waitSeconds) * 1000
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

  const retainedIds = await listRetainedIds(root)
  let candidateReceipt = null
  let verifiedFiles = 0
  for (const id of retainedIds) {
    const receipt = await verifyBuildOnOrigin(prod, id, root, fetchImpl)
    verifiedFiles += receipt.fileCount
    if (id === candidateId) candidateReceipt = receipt
  }
  const rootReceipt = await verifyLegacyAndAssociationOnOrigin(prod, root, fetchImpl, null)
  const pins = []
  for (const pinPath of pinPaths) {
    const loaded = await loadPin(pinPath, root)
    pins.push(await verifyPinOnOrigin(prod, loaded, fetchImpl))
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
  const raw = execImpl(
    "vibe",
    ["data", "query", "--sql", "SELECT id, request_type, secret_name FROM vault_requests WHERE status='pending' ORDER BY created_at DESC"],
    { encoding: "utf8" },
  )
  const parsed = JSON.parse(raw)
  if (!parsed || parsed.ok !== true || !Array.isArray(parsed.rows)) {
    throw new Error("Could not verify pending Vault requests via `vibe data query`")
  }
  const blocking = allowNonSignPending
    ? parsed.rows.filter((row) => row.request_type === "sign")
    : parsed.rows
  if (blocking.length > 0) {
    const summary = blocking.map((r) => `${r.id}(${r.request_type}:${r.secret_name})`).join(", ")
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
  console.log(`Retained parity: ${result.prodServedBuilds.length}/${result.prodServedBuilds.length} prod builds byte-identical; ${result.totalRetainedBuilds}/${result.totalRetainedBuilds} retained builds (${result.verifiedFiles} files) verified on staged`)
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
  console.log(`Retained parity: ${result.totalRetainedBuilds}/${result.totalRetainedBuilds} builds (${result.verifiedFiles} files) HTTP 200 + byte-identical + SRI verified`)
  console.log(`Root & AASA: index=${result.root.rootIndexSha256} manifest=${result.root.rootManifestSha256} aasa=${result.root.aasaSha256} (verified against repo)`)
  for (const p of result.pins) {
    console.log(`Pin OK: ${p.pin} -> ${p.buildHash.slice(0, 12)} (${p.manifestHash})`)
  }
}

async function main() {
  const { command, opts } = parseCliArgs(process.argv.slice(2))
  const repo = opts.repo || "avibe-bot/vault-sandbox"
  if (command === "proof") {
    const sha = resolveGitSha(defaultRoot, opts.sha)
    let stagedOrigin = opts.staged
    let deploymentId = opts.deployment ?? null
    if (!stagedOrigin) {
      const resolved = resolveStagedFromGitHub({ repo, sha })
      stagedOrigin = resolved.stagedOrigin
      deploymentId = deploymentId ?? resolved.deploymentId
    }
    const result = await runProof({
      root: defaultRoot,
      prodOrigin: opts.prod ?? defaultProdOrigin,
      stagedOrigin,
      buildHash: opts.build ?? null,
      pinPaths: opts.pins,
    })
    if (opts.jsonOutput) console.log(JSON.stringify({ ...result, sha, deploymentId }, null, 2))
    else printProofSummary(result, { sha, deploymentId })
    return
  }

  if (command === "request") {
    const sha = resolveGitSha(defaultRoot, opts.sha)
    let stagedOrigin = opts.staged ?? null
    let deploymentId = opts.deployment ?? null
    if (!stagedOrigin || !deploymentId) {
      const resolved = resolveStagedFromGitHub({ repo, sha })
      stagedOrigin = stagedOrigin ?? resolved.stagedOrigin
      deploymentId = deploymentId ?? resolved.deploymentId
    }
    const proof = await runProof({
      root: defaultRoot,
      prodOrigin: opts.prod ?? defaultProdOrigin,
      stagedOrigin,
      buildHash: opts.build ?? null,
      pinPaths: opts.pins,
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
