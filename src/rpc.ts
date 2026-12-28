// Typed postMessage RPC boundary between the Avibe main app (parent) and this
// cross-origin crypto sandbox. This boundary IS the security perimeter:
//  - only messages from an allow-listed parent origin are accepted;
//  - the first accepted parent origin is pinned for the frame session;
//  - every request has an unguessable id and exactly one terminal response;
//  - responses never carry secrets (VMK / PRF output / DEKs / private keys /
//    plaintext) or raw exception detail.
//
export const CHANNEL = "avibe.vault.crypto"
export const VERSION = 2 as const

export const BUILD = {
  sandboxVersion: __SANDBOX_VERSION__,
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: __SANDBOX_BUILD_HASH__,
} as const

export type SandboxOperation =
  | "handshake"
  | "set-appearance"
  | "status"
  | "setup"
  | "unlock"
  | "lock"
  | "seal"
  | "sealHdWallet"
  | "reveal"
  | "sign"
  | "approveRelease"
  | "deleteAuthzAssertion"
  | "authorizeSigningPolicyDowngrade"
  | "authorizeStandardReveal"
  | "beginStandardUpgrade"
  | "authorizeStandardUpgrade"
  | "completeStandardUpgrade"
  | "cancelStandardUpgrade"
  | "beginStandardUpgradeKey"
  | "authorizeStandardUpgradeKey"
  | "completeStandardUpgradeKey"
  | "cancelStandardUpgradeKey"
  | "verifyStandardUpgradeKey"
  | "authorizePasskeyRotate"
  | "createReplacementPasskey"
  | "verifyReplacementPasskey"
  | "revokePasskeyRotate"
  | "cancelPasskeyRotate"
  | "resolvePasskeyRotateExpired"

export type AppearanceLocale = "en" | "zh"
export type AppearanceTheme = "light" | "dark"
export type Appearance = {
  locale: AppearanceLocale
  theme: AppearanceTheme
}

export interface RpcRequest {
  channel: typeof CHANNEL
  version: typeof VERSION
  id: string
  op: SandboxOperation
  payload: unknown
  surface?: unknown
  authorizationWindow?: unknown
}

interface RpcSuccess {
  channel: typeof CHANNEL
  version: typeof VERSION
  id: string
  ok: true
  result: unknown
}

export type PasskeyAuthFlags = { up: boolean; uv: boolean; be: boolean; bs: boolean }
export type PasskeyErrorDiagnostics = {
  auth_flags?: PasskeyAuthFlags
  factor_match?: "matched" | "unmatched" | "unknown"
  copy_index?: number
}

// Project, never spread, data from a popup or an exception into the public RPC.
export function sanitizeAuthFlags(value: unknown): PasskeyAuthFlags | undefined {
  if (!isRecord(value)) return undefined
  const { up, uv, be, bs } = value
  if (typeof up !== "boolean" || typeof uv !== "boolean" || typeof be !== "boolean" || typeof bs !== "boolean") return undefined
  return { up, uv, be, bs }
}

export function sanitizeDiagnostics(value: unknown): PasskeyErrorDiagnostics | undefined {
  if (!isRecord(value)) return undefined
  const flags = sanitizeAuthFlags(value.auth_flags)
  const { factor_match, copy_index } = value
  const clean: PasskeyErrorDiagnostics = {}
  if (flags) clean.auth_flags = flags
  if (factor_match === "matched" || factor_match === "unmatched" || factor_match === "unknown") {
    clean.factor_match = factor_match
  }
  // A zero-based JS array index, only meaningful for a match.
  if (factor_match === "matched" && typeof copy_index === "number" && Number.isInteger(copy_index) && copy_index >= 0 && copy_index < 0xffffffff) {
    clean.copy_index = copy_index
  }
  return flags || clean.factor_match ? clean : undefined
}

export function sanitizeDriftedCopyIndices(value: unknown): number[] | undefined {
  if (!Array.isArray(value) || value.length === 0 || value.length > 16) return undefined
  const seen = new Set<number>()
  for (const item of value) {
    if (typeof item !== "number" || !Number.isInteger(item) || item < 0 || item >= 16) return undefined
    seen.add(item)
  }
  return seen.size > 0 ? Array.from(seen).sort((a, b) => a - b) : undefined
}

export function sanitizeDriftedDiagnostics(value: unknown): PasskeyErrorDiagnostics[] | undefined {
  if (!Array.isArray(value) || value.length === 0 || value.length > 16) return undefined
  const byCopy = new Map<number, PasskeyErrorDiagnostics>()
  const unindexed: PasskeyErrorDiagnostics[] = []
  for (const item of value) {
    const clean = sanitizeDiagnostics(item)
    if (!clean) return undefined
    if (clean.copy_index !== undefined) byCopy.set(clean.copy_index, clean)
    else unindexed.push(clean)
  }
  const ordered = Array.from(byCopy.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, diag]) => diag)
  const combined = [...ordered, ...unindexed]
  return combined.length > 0 ? combined : undefined
}

function passkeyFailureMessage(code: string): string | undefined {
  switch (code) {
    case "passkey_wrong_credential": return "passkey credential mismatch: the authenticator returned a different passkey than the one registered for this vault"
    case "passkey_uv_missing": return "passkey user verification missing: the authenticator did not verify the user"
    case "passkey_prf_mismatch": return "passkey PRF mismatch: the passkey returned a different key than the one that protects this vault"
    default: return undefined
  }
}

interface RpcFailure {
  channel: typeof CHANNEL
  version: typeof VERSION
  id: string
  ok: false
  error: {
    code: string
    message?: string
    retryable?: boolean
    diagnostics?: PasskeyErrorDiagnostics
    driftedCopyIndices?: number[]
    driftedDiagnostics?: PasskeyErrorDiagnostics[]
    madePasskey?: boolean
  }
}

interface RpcEvent {
  channel: typeof CHANNEL
  version: typeof VERSION
  kind: "event"
  event: "vault.state" | "ui.show" | "ui.hide"
  payload?: unknown
}

export class RpcError extends Error {
  code: string
  retryable: boolean
  diagnostics?: PasskeyErrorDiagnostics
  driftedCopyIndices?: number[]
  driftedDiagnostics?: PasskeyErrorDiagnostics[]
  madePasskey?: boolean
  constructor(
    code: string,
    message?: string,
    retryable = false,
    diagnostics?: PasskeyErrorDiagnostics,
    options?: {
      madePasskey?: boolean
      driftedCopyIndices?: number[]
      driftedDiagnostics?: PasskeyErrorDiagnostics[]
    },
  ) {
    const fixedMessage = passkeyFailureMessage(code)
    super(fixedMessage ?? message ?? code)
    this.code = code
    this.retryable = retryable
    if (fixedMessage) this.diagnostics = sanitizeDiagnostics(diagnostics)
    if (code === "passkey_prf_mismatch") {
      this.driftedCopyIndices = sanitizeDriftedCopyIndices(options?.driftedCopyIndices)
      this.driftedDiagnostics = sanitizeDriftedDiagnostics(options?.driftedDiagnostics)
    }
    if (code === "passkey_rotate_expired" && typeof options?.madePasskey === "boolean") {
      this.madePasskey = options.madePasskey
    }
  }

  toPayload() {
    const fixedMessage = passkeyFailureMessage(this.code)
    const diagnostics = fixedMessage ? sanitizeDiagnostics(this.diagnostics) : undefined
    const driftedCopyIndices =
      this.code === "passkey_prf_mismatch" ? sanitizeDriftedCopyIndices(this.driftedCopyIndices) : undefined
    const driftedDiagnostics =
      this.code === "passkey_prf_mismatch" ? sanitizeDriftedDiagnostics(this.driftedDiagnostics) : undefined
    return {
      code: this.code,
      message: fixedMessage ?? this.message,
      retryable: this.retryable,
      ...(diagnostics ? { diagnostics } : {}),
      ...(driftedCopyIndices ? { driftedCopyIndices } : {}),
      ...(driftedDiagnostics ? { driftedDiagnostics } : {}),
      ...(this.code === "passkey_rotate_expired" && typeof this.madePasskey === "boolean"
        ? { madePasskey: this.madePasskey }
        : {}),
    }
  }
}

export type RpcParentSurface = {
  value: unknown
  receivedAt: number
}

export type RpcRequestContext = {
  surface?: RpcParentSurface
  latestSurface: () => RpcParentSurface | undefined
  /**
   * One-shot claim on the sandbox authorization window the parent opened for
   * this request from its own user gesture. Later calls return undefined, so a
   * second authorization inside one request falls back to the in-slot launcher.
   */
  takeAuthorizationWindow: () => string | undefined
}
export type OperationHandler = (payload: unknown, context: RpcRequestContext) => Promise<unknown> | unknown

/** Origin allow-list for parents that may embed / drive this sandbox. */
export function isAllowedParentOrigin(origin: string): boolean {
  let url: URL
  try {
    url = new URL(origin)
  } catch {
    return false
  }
  const host = url.hostname.toLowerCase()
  // Local development hosts (any scheme/port a local Avibe install serves on).
  if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]") {
    return url.protocol === "http:" || url.protocol === "https:"
  }
  // Avibe tunnel / control-plane origins, HTTPS only.
  if (url.protocol === "https:" && (host === "avibe.bot" || host.endsWith(".avibe.bot"))) {
    return true
  }
  return false
}

function isRpcRequest(data: unknown): data is RpcRequest {
  if (typeof data !== "object" || data === null) return false
  const d = data as Record<string, unknown>
  return (
    d.channel === CHANNEL &&
    d.version === VERSION &&
    typeof d.id === "string" &&
    d.id.length > 0 &&
    typeof d.op === "string"
  )
}

const AUTHORIZATION_WINDOW_ID = /^[A-Za-z0-9_-]{16,128}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isParentSurfaceEvent(data: unknown): data is { id?: unknown; requestId?: unknown; surface?: unknown; payload?: unknown } {
  if (!isRecord(data)) return false
  return data.channel === CHANNEL && data.version === VERSION && data.kind === "event" && data.event === "confirm.surface"
}

type RequestSurfaceSlot = {
  surface?: RpcParentSurface
}

export class RpcServer {
  private handlers = new Map<SandboxOperation, OperationHandler>()
  private pinnedParentOrigin: string | null = null
  private pinnedSource: MessageEventSource | null = null
  private handshakeNonce: string | null = null
  private activeSurfaceSlots = new Map<string, RequestSurfaceSlot>()

  register(op: SandboxOperation, handler: OperationHandler): void {
    this.handlers.set(op, handler)
  }

  getPinnedParentOrigin(): string | null {
    return this.pinnedParentOrigin
  }

  emit(event: RpcEvent["event"], payload?: unknown): void {
    if (!this.pinnedSource || this.pinnedParentOrigin === null) return
    ;(this.pinnedSource as Window).postMessage(
      {
        channel: CHANNEL,
        version: VERSION,
        kind: "event",
        event,
        ...(payload !== undefined ? { payload } : {}),
      } satisfies RpcEvent,
      this.pinnedParentOrigin,
    )
  }

  /** Start listening + announce readiness to the embedder. */
  start(): void {
    window.addEventListener("message", (e) => void this.onMessage(e))
    if (window.parent !== window) this.announceReady()
  }

  private announceReady(): void {
    // Broadcast readiness. The parent validates our origin on its side; we do
    // not yet know (or trust) the parent origin until the first accepted message.
    this.postToParent(window.parent, {
      type: "ready",
      channel: CHANNEL,
      version: VERSION,
      build: BUILD,
      capabilities: {
        operations: Array.from(this.handlers.keys()),
      },
    })
  }

  private async onMessage(event: MessageEvent): Promise<void> {
    // 1. Origin and envelope gate. The first accepted message must be a valid
    //    handshake whose declared parent origin matches the actual event origin;
    //    only then do we pin origin/source for the frame session.
    // Ordinary RPC belongs only to an embedded frame's actual immediate parent.
    // An allow-listed opener/sibling must not bootstrap a top-level RPC server.
    // Setup/authorization popups use their separate same-build paired protocol.
    if (window.parent === window || event.source !== window.parent) return
    if (!isAllowedParentOrigin(event.origin)) return
    if (isParentSurfaceEvent(event.data)) {
      if (event.origin === this.pinnedParentOrigin && event.source === this.pinnedSource) {
        const value = event.data.surface ?? event.data.payload
        if (value !== undefined) this.recordParentSurfaceEvent(event.data, value)
      }
      return
    }
    if (!isRpcRequest(event.data)) return
    const req = event.data
    const initialHandshake = this.pinnedParentOrigin === null

    if (initialHandshake) {
      const nonce = this.validateInitialHandshake(req, event.origin)
      if (!nonce) return
      this.pinnedParentOrigin = event.origin
      this.pinnedSource = event.source
      this.handshakeNonce = nonce
    } else if (event.origin !== this.pinnedParentOrigin || event.source !== this.pinnedSource || this.handshakeNonce === null) {
      return
    }
    // 2. Dispatch to a registered handler; produce exactly one terminal reply.
    const handler = this.handlers.get(req.op)
    if (!handler) {
      this.reply(event.source, this.fail(req.id, "unknown_operation"))
      if (initialHandshake) this.clearPin()
      return
    }
    if (req.authorizationWindow !== undefined && (typeof req.authorizationWindow !== "string" || !AUTHORIZATION_WINDOW_ID.test(req.authorizationWindow))) {
      this.reply(event.source, this.fail(req.id, "invalid_payload", "authorizationWindow is invalid"))
      if (initialHandshake) this.clearPin()
      return
    }
    let authorizationWindow = req.authorizationWindow as string | undefined
    const surfaceSlot: RequestSurfaceSlot = {
      ...(req.surface !== undefined ? { surface: this.parentSurface(req.surface) } : {}),
    }
    this.activeSurfaceSlots.set(req.id, surfaceSlot)
    const context: RpcRequestContext = {
      ...(surfaceSlot.surface ? { surface: surfaceSlot.surface } : {}),
      latestSurface: () => surfaceSlot.surface,
      takeAuthorizationWindow: () => {
        const id = authorizationWindow
        authorizationWindow = undefined
        return id
      },
    }
    try {
      const result = await handler(req.payload, context)
      this.reply(event.source, {
        channel: CHANNEL,
        version: VERSION,
        id: req.id,
        ok: true,
        result,
      })
    } catch (err) {
      // Never leak stack traces / exception objects across the boundary.
      const error = err instanceof RpcError ? err.toPayload() : { code: "internal_error", retryable: false }
      this.reply(event.source, { channel: CHANNEL, version: VERSION, id: req.id, ok: false, error })
      if (initialHandshake) this.clearPin()
    } finally {
      this.activeSurfaceSlots.delete(req.id)
    }
  }

  private validateInitialHandshake(req: RpcRequest, eventOrigin: string): string | null {
    if (req.op !== "handshake") return null
    if (!isRecord(req.payload)) return null
    const parentOrigin = req.payload.parentOrigin
    const nonce = req.payload.nonce
    if (typeof parentOrigin !== "string" || parentOrigin !== eventOrigin || !isAllowedParentOrigin(parentOrigin)) {
      return null
    }
    if (typeof nonce !== "string" || nonce.length < 16 || nonce.length > 256) {
      return null
    }
    return nonce
  }

  private clearPin(): void {
    this.pinnedParentOrigin = null
    this.pinnedSource = null
    this.handshakeNonce = null
    this.activeSurfaceSlots.clear()
  }

  private parentSurface(value: unknown): RpcParentSurface {
    return { value, receivedAt: Date.now() }
  }

  private recordParentSurfaceEvent(data: { id?: unknown; requestId?: unknown }, value: unknown): void {
    const requestId = typeof data.id === "string" ? data.id : typeof data.requestId === "string" ? data.requestId : null
    if (requestId) {
      const slot = this.activeSurfaceSlots.get(requestId)
      if (slot) slot.surface = this.parentSurface(value)
      return
    }
    if (this.activeSurfaceSlots.size !== 1) return
    const [slot] = this.activeSurfaceSlots.values()
    if (slot) slot.surface = this.parentSurface(value)
  }

  private fail(id: string, code: string, message?: string, retryable = false): RpcFailure {
    return { channel: CHANNEL, version: VERSION, id, ok: false, error: { code, message, retryable } }
  }

  private reply(source: MessageEventSource | null, msg: RpcSuccess | RpcFailure): void {
    if (!source || this.pinnedParentOrigin === null) return
    ;(source as Window).postMessage(msg, this.pinnedParentOrigin)
  }

  private postToParent(target: Window, msg: unknown): void {
    // Ready is broadcast with "*": it carries no secrets and the parent
    // validates our (sandbox) origin. All later replies are origin-pinned.
    target.postMessage(msg, "*")
  }
}
