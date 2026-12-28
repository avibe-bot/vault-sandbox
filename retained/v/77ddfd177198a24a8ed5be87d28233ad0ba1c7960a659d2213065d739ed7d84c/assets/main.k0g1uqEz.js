const Ar = "avibe.vault.crypto";
const _e = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "77ddfd177198a24a8ed5be87d28233ad0ba1c7960a659d2213065d739ed7d84c"
};
function Qy(e) {
  if (!Kc(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function rp(e) {
  if (!Kc(e)) return;
  const t = Qy(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function ip(e) {
  switch (e) {
    case "passkey_wrong_credential":
      return "passkey credential mismatch: the authenticator returned a different passkey than the one registered for this vault";
    case "passkey_uv_missing":
      return "passkey user verification missing: the authenticator did not verify the user";
    case "passkey_prf_mismatch":
      return "passkey PRF mismatch: the passkey returned a different key than the one that protects this vault";
    default:
      return;
  }
}
class g extends Error {
  code;
  retryable;
  diagnostics;
  constructor(t, n, r = !1, i) {
    const o = ip(t);
    super(o ?? n ?? t), this.code = t, this.retryable = r, o && (this.diagnostics = rp(i));
  }
  toPayload() {
    const t = ip(this.code), n = t ? rp(this.diagnostics) : void 0;
    return { code: this.code, message: t ?? this.message, retryable: this.retryable, ...n ? { diagnostics: n } : {} };
  }
}
function op(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Jv(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Ar && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Qv = /^[A-Za-z0-9_-]{16,128}$/;
function Kc(e) {
  return typeof e == "object" && e !== null;
}
function ex(e) {
  return Kc(e) ? e.channel === Ar && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class tx {
  handlers = /* @__PURE__ */ new Map();
  pinnedParentOrigin = null;
  pinnedSource = null;
  handshakeNonce = null;
  activeSurfaceSlots = /* @__PURE__ */ new Map();
  register(t, n) {
    this.handlers.set(t, n);
  }
  getPinnedParentOrigin() {
    return this.pinnedParentOrigin;
  }
  emit(t, n) {
    !this.pinnedSource || this.pinnedParentOrigin === null || this.pinnedSource.postMessage(
      {
        channel: Ar,
        version: 2,
        kind: "event",
        event: t,
        ...n !== void 0 ? { payload: n } : {}
      },
      this.pinnedParentOrigin
    );
  }
  /** Start listening + announce readiness to the embedder. */
  start() {
    window.addEventListener("message", (t) => void this.onMessage(t)), window.parent !== window && this.announceReady();
  }
  announceReady() {
    this.postToParent(window.parent, {
      type: "ready",
      channel: Ar,
      version: 2,
      build: _e,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !op(t.origin)) return;
    if (ex(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Jv(t.data)) return;
    const n = t.data, r = this.pinnedParentOrigin === null;
    if (r) {
      const c = this.validateInitialHandshake(n, t.origin);
      if (!c) return;
      this.pinnedParentOrigin = t.origin, this.pinnedSource = t.source, this.handshakeNonce = c;
    } else if (t.origin !== this.pinnedParentOrigin || t.source !== this.pinnedSource || this.handshakeNonce === null)
      return;
    const i = this.handlers.get(n.op);
    if (!i) {
      this.reply(t.source, this.fail(n.id, "unknown_operation")), r && this.clearPin();
      return;
    }
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Qv.test(n.authorizationWindow))) {
      this.reply(t.source, this.fail(n.id, "invalid_payload", "authorizationWindow is invalid")), r && this.clearPin();
      return;
    }
    let o = n.authorizationWindow;
    const s = {
      ...n.surface !== void 0 ? { surface: this.parentSurface(n.surface) } : {}
    };
    this.activeSurfaceSlots.set(n.id, s);
    const a = {
      ...s.surface ? { surface: s.surface } : {},
      latestSurface: () => s.surface,
      takeAuthorizationWindow: () => {
        const c = o;
        return o = void 0, c;
      }
    };
    try {
      const c = await i(n.payload, a);
      this.reply(t.source, {
        channel: Ar,
        version: 2,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof g ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Ar, version: 2, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Kc(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !op(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
  }
  clearPin() {
    this.pinnedParentOrigin = null, this.pinnedSource = null, this.handshakeNonce = null, this.activeSurfaceSlots.clear();
  }
  parentSurface(t) {
    return { value: t, receivedAt: Date.now() };
  }
  recordParentSurfaceEvent(t, n) {
    const r = typeof t.id == "string" ? t.id : typeof t.requestId == "string" ? t.requestId : null;
    if (r) {
      const o = this.activeSurfaceSlots.get(r);
      o && (o.surface = this.parentSurface(n));
      return;
    }
    if (this.activeSurfaceSlots.size !== 1) return;
    const [i] = this.activeSurfaceSlots.values();
    i && (i.surface = this.parentSurface(n));
  }
  fail(t, n, r, i = !1) {
    return { channel: Ar, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function ou() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function ew(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return _e.buildHash !== "dev" && (i.pathname = `/v/${_e.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Mi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === _e.buildHash && t.sandboxVersion === _e.sandboxVersion;
}
async function nx() {
  if (_e.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${_e.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${_e.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (d) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
class tn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class cn extends tn {
}
class Ua extends tn {
}
class Zs extends tn {
}
class rx extends tn {
}
class ix extends tn {
}
class ox extends tn {
}
class sx extends tn {
}
class ax extends tn {
}
class cx extends tn {
}
class dx extends tn {
}
class su extends tn {
}
const lx = {}, tw = ux(globalThis, lx);
function ux(e, t) {
  return new Proxy(e, {
    get(n, r, i) {
      return r in t ? t[r] : e[r];
    },
    set(n, r, i) {
      return r in t && delete t[r], e[r] = i, !0;
    },
    deleteProperty(n, r) {
      let i = !1;
      return r in t && (delete t[r], i = !0), r in e && (delete e[r], i = !0), i;
    },
    ownKeys(n) {
      const r = Reflect.ownKeys(e), i = Reflect.ownKeys(t), o = new Set(i);
      return [...r.filter((s) => !o.has(s)), ...i];
    },
    defineProperty(n, r, i) {
      return r in t && delete t[r], Reflect.defineProperty(e, r, i), !0;
    },
    getOwnPropertyDescriptor(n, r) {
      return r in t ? Reflect.getOwnPropertyDescriptor(t, r) : Reflect.getOwnPropertyDescriptor(e, r);
    },
    has(n, r) {
      return r in t || r in e;
    }
  });
}
async function fx() {
  if (tw !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Gv);
    return e.subtle;
  } catch (e) {
    throw new su(e);
  }
}
class au {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await fx());
  }
}
const ir = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, sp = {
  DhkemX25519HkdfSha256: 32
}, nw = {
  HkdfSha256: 1
}, cu = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Wa = 8192, px = 268435456, ap = 32, ut = /* @__PURE__ */ new Uint8Array(0), dn = 0n, _i = 1n, Ys = 2n, hx = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), cp = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Ha(e) {
  return new Uint8Array(be(e));
}
function be(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class yx extends au {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: nw.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ut
    }), Object.defineProperty(this, "algHash", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: {
        name: "HMAC",
        hash: "SHA-256",
        length: 256
      }
    });
  }
  init(t) {
    this._suiteId = t;
  }
  buildLabeledIkm(t, n) {
    this._checkInit();
    const r = new Uint8Array(7 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return r.set(cp, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(cp, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : be(t);
    if (r.byteLength !== this.hashSize)
      throw new cn("The salt length must be the same as the hashSize");
    const i = be(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = be(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = ut;
    const d = Ha(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = be(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: be(t),
      info: be(r)
    }, s, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === ut)
      throw new Error("Not initialized. Call init()");
  }
}
class rw extends yx {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: nw.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    }), Object.defineProperty(this, "algHash", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: {
        name: "HMAC",
        hash: "SHA-256",
        length: 256
      }
    });
  }
}
const $o = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Yo(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function Xs(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function dp(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function wx() {
  if (typeof tw < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Gv);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function gx(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const mx = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), bx = /* @__PURE__ */ new Uint8Array([
  115,
  104,
  97,
  114,
  101,
  100,
  95,
  115,
  101,
  99,
  114,
  101,
  116
]);
function vx(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class xx {
  constructor(t, n, r) {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "secretSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "encSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "publicKeySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "privateKeySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_prim", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_kdf", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.id = t, this._prim = n, this._kdf = r;
    const i = new Uint8Array(hx);
    i.set(Yo(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(be(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(be(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = be(t);
    if (n.byteLength > Wa)
      throw new cn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : $o(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = $o(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Xs(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = Xs(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = $o(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = vx(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new rx(o);
    }
  }
  async decap(t) {
    const n = be(t.enc), r = await this._prim.deserializePublicKey(n), i = $o(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = $o(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = Xs(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Xs(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new ix(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(mx, t), i = this._kdf.buildLabeledInfo(bx, n, this.secretSize);
    return await this._kdf.extractAndExpand(ut, r, i, this.secretSize);
  }
}
const Js = ["deriveBits"], kx = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), Sx = /* @__PURE__ */ new Uint8Array([115, 107]);
class Ii {
  constructor(t, n, r, i = []) {
    Object.defineProperty(this, "key", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "type", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "extractable", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: !0
    }), Object.defineProperty(this, "algorithm", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "usages", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.key = n, this.type = r, this.algorithm = { name: t }, this.usages = i, r === "public" && (this.usages = []);
  }
}
class Ax {
  constructor(t, n, r, i) {
    Object.defineProperty(this, "_algName", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_curve", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_hkdf", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_nPk", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_nSk", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this._algName = t, this._nPk = n, this._nSk = n, this._curve = r, this._hkdf = i;
  }
  serializePublicKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Ua(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(be(t), !0);
    } catch (n) {
      throw new Zs(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Ua(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(be(t), !1);
    } catch (n) {
      throw new Zs(n);
    }
  }
  async importKey(t, n, r) {
    try {
      if (t === "raw")
        return await this._importRawKey(n, r);
      if (n instanceof ArrayBuffer)
        throw new Error("Invalid jwk key format");
      return await this._importJWK(n, r);
    } catch (i) {
      throw new Zs(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Ii(this._algName, t, "private", Js);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new su(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = be(t), r = await this._hkdf.labeledExtract(ut.buffer, kx, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, Sx, ut, this._nSk), o = new Ii(this._algName, new Uint8Array(i), "private", Js);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new dx(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Ii(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Zs(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Ua(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Ii(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Js));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Ii(this._algName, dp(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Ii(this._algName, dp(t.d), "private", Js)));
    });
  }
}
const Ex = ["encrypt", "decrypt"];
function _x(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function as(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Fn(e, t, n = "") {
  const r = _x(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function Ga(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Ix(e, t) {
  Fn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function Tx(e) {
  if (typeof e == "bigint") {
    if (!La(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    as(e);
  return e;
}
function Za(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const Px = /* @__PURE__ */ new Uint32Array([287454020]), Ox = /* @__PURE__ */ new Uint8Array(Px.buffer);
Ox[0];
function vd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function nn(e, t) {
  return e << 32 - t | e >>> t;
}
const iw = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", Bx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), Rx = [
  0n,
  1n,
  2n,
  3n,
  4n,
  5n,
  6n,
  7n,
  8n,
  9n,
  10n,
  11n,
  12n,
  13n,
  14n,
  15n
];
function Cx(e) {
  if (Fn(e), iw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Bx[e[n]];
  return t;
}
const In = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function ul(e) {
  if (e >= In._0 && e <= In._9)
    return e - In._0;
  if (e >= In.A && e <= In.F)
    return e - (In.A - 10);
  if (e >= In.a && e <= In.f)
    return e - (In.a - 10);
}
function $x(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (iw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = ul(e.charCodeAt(o)), a = ul(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Ux(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = dn;
  for (let n = 0; n < e.length; n++) {
    const r = ul(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | Rx[r];
  }
  return t;
}
function Hx(e) {
  as(e, "numberToBigint");
  let t = e, n = dn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function lp(e) {
  return Ux(Cx(fl(Fn(e)).reverse()));
}
function Lx(e, t) {
  as(t), e = Tx(e);
  const n = $x(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function zx(e, t) {
  return Lx(e, t).reverse();
}
function fl(e) {
  return Uint8Array.from(e);
}
function La(e) {
  return typeof e == "bigint" && dn <= e;
}
function Nx(e, t, n) {
  return La(e) && La(t) && La(n) && t <= e && e < n;
}
function up(e, t, n, r) {
  if (!Nx(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Mx(e, t = {}, n = {}) {
  if (!e || typeof e != "object")
    throw new Error("expected valid options object");
  function r(o, s, a) {
    const c = e[o];
    if (a && c === void 0)
      return;
    const d = typeof c;
    if (d !== s || c === null)
      throw new Error(`param "${o}" is invalid: expected ${s}, got ${d}`);
  }
  const i = (o, s) => Object.entries(o).forEach(([a, c]) => r(a, c, s));
  i(t, !1), i(n, !0);
}
async function Dx(e = 32) {
  const t = await wx(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function Kx(e) {
  return {
    oid: Uint8Array.from([
      6,
      9,
      96,
      134,
      72,
      1,
      101,
      3,
      4,
      2,
      e
    ])
  };
}
function Fx(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  as(e.outputLen), as(e.blockLen);
}
function jx(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let ow = class {
  constructor(t, n) {
    if (Object.defineProperty(this, "oHash", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "iHash", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "blockLen", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "outputLen", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "finished", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: !1
    }), Object.defineProperty(this, "destroyed", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: !1
    }), Fx(t), Fn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Za(i);
  }
  update(t) {
    return Ga(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Ga(this), Fn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t ||= Object.create(Object.getPrototypeOf(this), {});
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: s, outputLen: a } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = s, t.outputLen = a, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
};
const sw = (e, t, n) => new ow(e, t).update(n).digest();
sw.create = (e, t) => new ow(e, t);
function Vx(e, t, n) {
  return e & t ^ ~e & n;
}
function qx(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Wx = class {
  constructor(t, n, r, i) {
    Object.defineProperty(this, "blockLen", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "outputLen", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "padOffset", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "isLE", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "buffer", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "view", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "finished", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: !1
    }), Object.defineProperty(this, "length", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "pos", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "destroyed", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: !1
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = vd(this.buffer);
  }
  update(t) {
    Ga(this), Fn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = vd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Ga(this), Ix(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Za(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, Hx(this.length * 8), o), this.process(r, 0);
    const a = vd(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      a.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t ||= new this.constructor(), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: s, pos: a } = this;
    return t.destroyed = s, t.finished = o, t.length = i, t.pos = a, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const or = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Gx = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), sr = /* @__PURE__ */ new Uint32Array(64);
let Zx = class extends Wx {
  constructor(t) {
    super(64, t, 8, !1);
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: s, G: a, H: c } = this;
    return [t, n, r, i, o, s, a, c];
  }
  set(t, n, r, i, o, s, a, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = s | 0, this.G = a | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      sr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = sr[u - 15], p = sr[u - 2], h = nn(f, 7) ^ nn(f, 18) ^ f >>> 3, w = nn(p, 17) ^ nn(p, 19) ^ p >>> 10;
      sr[u] = w + sr[u - 7] + h + sr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = nn(a, 6) ^ nn(a, 11) ^ nn(a, 25), p = l + f + Vx(a, c, d) + Gx[u] + sr[u] | 0, w = (nn(r, 2) ^ nn(r, 13) ^ nn(r, 22)) + qx(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Za(sr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Za(this.buffer);
  }
}, Yx = class extends Zx {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: or[7] | 0
    });
  }
};
const Xx = /* @__PURE__ */ jx(
  () => new Yx(),
  /* @__PURE__ */ Kx(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function aw(e, t) {
  const n = e % t;
  return n >= dn ? n : t + n;
}
function Dt(e, t, n) {
  let r = e;
  for (; t-- > dn; )
    r *= r, r %= n;
  return r;
}
function Jx(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Qx(e) {
  return Mx(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function e1(e) {
  const t = Qx(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || Dx, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? Ys ** 254n : Ys ** 447n, h = a ? 8n * Ys ** 251n - _i : 4n * Ys ** 445n - _i, w = p + h + _i, y = (x) => aw(x, n), m = b(u);
  function b(x) {
    return zx(y(x), l);
  }
  function k(x) {
    const v = fl(Fn(x, l, "uCoordinate"));
    return a && (v[31] &= 127), y(lp(v));
  }
  function S(x) {
    return lp(i(fl(Fn(x, l, "scalar"))));
  }
  function E(x, v) {
    const A = z(k(v), S(x));
    if (A === dn)
      throw new Error("invalid private or public key received");
    return b(A);
  }
  function $(x) {
    return E(x, m);
  }
  const U = $, H = E;
  function R(x, v, A) {
    const O = y(x * (v - A));
    return v = y(v - O), A = y(A + O), { x_2: v, x_3: A };
  }
  function z(x, v) {
    up("u", x, dn, n), up("scalar", v, p, w);
    const A = v, O = x;
    let _ = _i, P = dn, B = x, C = _i, L = dn;
    for (let N = d - 1n; N >= dn; N--) {
      const F = A >> N & _i;
      L ^= F, { x_2: _, x_3: B } = R(L, _, B), { x_2: P, x_3: C } = R(L, P, C), L = F;
      const j = _ + P, W = y(j * j), D = _ - P, G = y(D * D), Z = W - G, ae = B + C, se = B - C, $e = y(se * j), gt = y(ae * D), tr = $e + gt, Ei = $e - gt;
      B = y(tr * tr), C = y(O * y(Ei * Ei)), _ = y(W * G), P = y(Z * (W + y(f * Z)));
    }
    ({ x_2: _, x_3: B } = R(L, _, B)), { x_2: P, x_3: C } = R(L, P, C);
    const M = o(P);
    return y(_ * M);
  }
  const K = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, T = async (x) => (x === void 0 && (x = await c(l)), Fn(x, K.seed, "seed"), x), I = { randomSecretKey: T };
  return Object.freeze({
    keygen: Jx(T, U),
    getSharedSecret: H,
    getPublicKey: U,
    scalarMult: E,
    scalarMultBase: $,
    utils: I,
    GuBytes: m.slice(),
    lengths: K
  });
}
class t1 extends au {
  constructor(t) {
    super(), Object.defineProperty(this, "_rawKey", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_key", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this._rawKey = be(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: be(t),
      additionalData: be(r)
    };
    return await this._api.encrypt(i, this._key, be(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: be(t),
      additionalData: be(r)
    };
    return await this._api.decrypt(i, this._key, be(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, Ex);
  }
}
class n1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: cu.Aes128Gcm
    }), Object.defineProperty(this, "keySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 16
    }), Object.defineProperty(this, "nonceSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 12
    }), Object.defineProperty(this, "tagSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 16
    });
  }
  createEncryptionContext(t) {
    return new t1(t);
  }
}
class r1 extends n1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: cu.Aes256Gcm
    }), Object.defineProperty(this, "keySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    }), Object.defineProperty(this, "nonceSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 12
    }), Object.defineProperty(this, "tagSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 16
    });
  }
}
function fp() {
  return new Promise((e, t) => {
    t(new su("Not supported"));
  });
}
const i1 = new Uint8Array([115, 101, 99]);
class du {
  constructor(t, n, r) {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "exporterSecret", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_kdf", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this._api = t, this._kdf = n, this.exporterSecret = r;
  }
  async seal(t, n) {
    return await fp();
  }
  async open(t, n) {
    return await fp();
  }
  async export(t, n) {
    const r = be(t);
    if (r.byteLength > Wa)
      throw new cn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, i1, new Uint8Array(r), n);
    } catch (i) {
      throw new ox(i);
    }
  }
}
class o1 extends du {
}
class s1 extends du {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class cw extends du {
  constructor(t, n, r) {
    if (super(t, n, r.exporterSecret), Object.defineProperty(this, "_aead", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_nK", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_nN", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_nT", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_ctx", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), r.key === void 0 || r.baseNonce === void 0 || r.seq === void 0)
      throw new Error("Required parameters are missing");
    this._aead = r.aead, this._nK = this._aead.keySize, this._nN = this._aead.nonceSize, this._nT = this._aead.tagSize;
    const i = this._aead.createEncryptionContext(r.key);
    this._ctx = {
      key: i,
      baseNonce: r.baseNonce,
      seq: r.seq
    };
  }
  computeNonce(t) {
    const n = Yo(t.seq, t.baseNonce.byteLength);
    return gx(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new cx("Message limit reached");
    t.seq += 1;
  }
}
var a1 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, c1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, za;
class dw {
  constructor() {
    za.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = a1(this, za, "f");
    return c1(this, za, n, "f"), await r, t;
  }
}
za = /* @__PURE__ */ new WeakMap();
var pp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, d1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Fo;
class l1 extends cw {
  constructor() {
    super(...arguments), Fo.set(this, void 0);
  }
  async open(t, n = ut.buffer) {
    d1(this, Fo, pp(this, Fo, "f") ?? new dw(), "f");
    const r = await pp(this, Fo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), be(t), be(n));
    } catch (o) {
      throw new ax(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Fo = /* @__PURE__ */ new WeakMap();
var hp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, u1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, jo;
class f1 extends cw {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), jo.set(this, void 0), this.enc = i;
  }
  async seal(t, n = ut.buffer) {
    u1(this, jo, hp(this, jo, "f") ?? new dw(), "f");
    const r = await hp(this, jo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), be(t), be(n));
    } catch (o) {
      throw new sx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
jo = /* @__PURE__ */ new WeakMap();
const p1 = new Uint8Array([
  98,
  97,
  115,
  101,
  95,
  110,
  111,
  110,
  99,
  101
]), h1 = new Uint8Array([101, 120, 112]), y1 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), w1 = new Uint8Array([107, 101, 121]), g1 = new Uint8Array([
  112,
  115,
  107,
  95,
  105,
  100,
  95,
  104,
  97,
  115,
  104
]), m1 = new Uint8Array([115, 101, 99, 114, 101, 116]), b1 = new Uint8Array([
  72,
  80,
  75,
  69,
  0,
  0,
  0,
  0,
  0,
  0
]);
class v1 extends au {
  /**
   * @param params A set of parameters for building a cipher suite.
   *
   * If the error occurred, throws {@link InvalidParamError}.
   *
   * @throws {@link InvalidParamError}
   */
  constructor(t) {
    if (super(), Object.defineProperty(this, "_kem", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_kdf", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_aead", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), typeof t.kem == "number")
      throw new cn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new cn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new cn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(b1), this._suiteId.set(Yo(this._kem.id, 2), 4), this._suiteId.set(Yo(this._kdf.id, 2), 6), this._suiteId.set(Yo(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
  }
  /**
   * Gets the KEM context of the ciphersuite.
   */
  get kem() {
    return this._kem;
  }
  /**
   * Gets the KDF context of the ciphersuite.
   */
  get kdf() {
    return this._kdf;
  }
  /**
   * Gets the AEAD context of the ciphersuite.
   */
  get aead() {
    return this._aead;
  }
  /**
   * Creates an encryption context for a sender.
   *
   * If the error occurred, throws {@link DecapError} | {@link ValidationError}.
   *
   * @param params A set of parameters for the sender encryption context.
   * @returns A sender encryption context.
   * @throws {@link EncapError}, {@link ValidationError}
   */
  async createSenderContext(t) {
    this._validateInputLength(t), await this._setup();
    const n = await this._kem.encap(t);
    let r;
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? ir.AuthPsk : ir.Psk : r = t.senderKey !== void 0 ? ir.Auth : ir.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
  }
  /**
   * Creates an encryption context for a recipient.
   *
   * If the error occurred, throws {@link DecapError}
   * | {@link DeserializeError} | {@link ValidationError}.
   *
   * @param params A set of parameters for the recipient encryption context.
   * @returns A recipient encryption context.
   * @throws {@link DecapError}, {@link DeserializeError}, {@link ValidationError}
   */
  async createRecipientContext(t) {
    this._validateInputLength(t), await this._setup();
    const n = await this._kem.decap(t);
    let r;
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? ir.AuthPsk : ir.Psk : r = t.senderPublicKey !== void 0 ? ir.Auth : ir.Base, await this._keyScheduleR(r, n, t);
  }
  /**
   * Encrypts a message to a recipient.
   *
   * If the error occurred, throws `EncapError` | `MessageLimitReachedError` | `SealError` | `ValidationError`.
   *
   * @param params A set of parameters for building a sender encryption context.
   * @param pt A plain text as bytes to be encrypted.
   * @param aad Additional authenticated data as bytes fed by an application.
   * @returns A cipher text and an encapsulated key as bytes.
   * @throws {@link EncapError}, {@link MessageLimitReachedError}, {@link SealError}, {@link ValidationError}
   */
  async seal(t, n, r = ut.buffer) {
    const i = await this.createSenderContext(t);
    return {
      ct: await i.seal(n, r),
      enc: i.enc
    };
  }
  /**
   * Decrypts a message from a sender.
   *
   * If the error occurred, throws `DecapError` | `DeserializeError` | `OpenError` | `ValidationError`.
   *
   * @param params A set of parameters for building a recipient encryption context.
   * @param ct An encrypted text as bytes to be decrypted.
   * @param aad Additional authenticated data as bytes fed by an application.
   * @returns A decrypted plain text as bytes.
   * @throws {@link DecapError}, {@link DeserializeError}, {@link OpenError}, {@link ValidationError}
   */
  async open(t, n, r = ut.buffer) {
    return await (await this.createRecipientContext(t)).open(n, r);
  }
  // private verifyPskInputs(mode: Mode, params: KeyScheduleParams) {
  //   const gotPsk = (params.psk !== undefined);
  //   const gotPskId = (params.psk !== undefined && params.psk.id.byteLength > 0);
  //   if (gotPsk !== gotPskId) {
  //     throw new Error('Inconsistent PSK inputs');
  //   }
  //   if (gotPsk && (mode === Mode.Base || mode === Mode.Auth)) {
  //     throw new Error('PSK input provided when not needed');
  //   }
  //   if (!gotPsk && (mode === Mode.Psk || mode === Mode.AuthPsk)) {
  //     throw new Error('Missing required PSK input');
  //   }
  //   return;
  // }
  async _keySchedule(t, n, r) {
    const i = r.psk === void 0 ? ut : Ha(r.psk.id), o = await this._kdf.labeledExtract(ut, g1, i), s = r.info === void 0 ? ut : Ha(r.info), a = await this._kdf.labeledExtract(ut, y1, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? ut : Ha(r.psk.key), l = this._kdf.buildLabeledIkm(m1, d), u = this._kdf.buildLabeledInfo(h1, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === cu.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(w1, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(p1, c, this._aead.nonceSize), y = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
    return {
      aead: this._aead,
      exporterSecret: f,
      key: h,
      baseNonce: new Uint8Array(y),
      seq: 0
    };
  }
  async _keyScheduleS(t, n, r, i) {
    const o = await this._keySchedule(t, n, i);
    return o.key === void 0 ? new s1(this._api, this._kdf, o.exporterSecret, r) : new f1(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new o1(this._api, this._kdf, i.exporterSecret) : new l1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > px)
      throw new cn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < ap)
        throw new cn(`PSK must have at least ${ap} bytes`);
      if (t.psk.key.byteLength > Wa)
        throw new cn("Too long psk.key");
      if (t.psk.id.byteLength > Wa)
        throw new cn("Too long psk.id");
    }
  }
}
class x1 extends v1 {
}
let k1 = class extends rw {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const S1 = 1n, yp = 2n, A1 = 3n, E1 = 5n, lw = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function _1(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = lw, a = e * e % o * e % o, c = Dt(a, yp, o) * a % o, d = Dt(c, S1, o) * e % o, l = Dt(d, E1, o) * d % o, u = Dt(l, t, o) * l % o, f = Dt(u, n, o) * u % o, p = Dt(f, r, o) * f % o, h = Dt(p, i, o) * p % o, w = Dt(h, i, o) * p % o, y = Dt(w, t, o) * l % o;
  return { pow_p_5_8: Dt(y, yp, o) * e % o, b2: a };
}
function I1(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const T1 = /* @__PURE__ */ (() => {
  const e = lw;
  return e1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = _1(t);
      return aw(Dt(n, A1, e) * r, e);
    },
    adjustScalarBytes: I1
  });
})();
class P1 extends rw {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : be(t), i = be(n);
    if (r.byteLength !== this.hashSize)
      return sw(Xx, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class O1 extends Ax {
  constructor(t) {
    super("X25519", 32, T1, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Ua(r));
    }
  }
}
class B1 extends xx {
  constructor() {
    const t = new P1();
    super(sp.DhkemX25519HkdfSha256, new O1(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: sp.DhkemX25519HkdfSha256
    }), Object.defineProperty(this, "secretSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    }), Object.defineProperty(this, "encSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    }), Object.defineProperty(this, "publicKeySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    }), Object.defineProperty(this, "privateKeySize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 32
    });
  }
}
function uw(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function vn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function xn(e, t, n = "") {
  const r = uw(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function fw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (vn(e.outputLen), vn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function io(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function lu(e, t) {
  xn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function R1(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function kn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function xd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function rn(e, t) {
  return e << 32 - t | e >>> t;
}
function Qs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const C1 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function $1(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function U1(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = $1(e[t]);
  return e;
}
const wp = C1 ? (e) => e : U1, pw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", H1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function uu(e) {
  if (xn(e), pw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += H1[e[n]];
  return t;
}
const Tn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function gp(e) {
  if (e >= Tn._0 && e <= Tn._9)
    return e - Tn._0;
  if (e >= Tn.A && e <= Tn.F)
    return e - (Tn.A - 10);
  if (e >= Tn.a && e <= Tn.f)
    return e - (Tn.a - 10);
}
function fu(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (pw)
    try {
      return Uint8Array.fromHex(e);
    } catch (i) {
      throw i instanceof SyntaxError ? new RangeError(i.message) : i;
    }
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = gp(e.charCodeAt(o)), a = gp(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function L1(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    xn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Fc(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function pu(e = 32) {
  vn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const hw = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function z1(e, t, n) {
  return e & t ^ ~e & n;
}
function N1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let hu = class {
  blockLen;
  outputLen;
  canXOF = !1;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = !1;
  length = 0;
  pos = 0;
  destroyed = !1;
  constructor(t, n, r, i) {
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = xd(this.buffer);
  }
  update(t) {
    io(this), xn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = xd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    io(this), lu(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, kn(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = xd(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      a.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t ||= new this.constructor(), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: s, pos: a } = this;
    return t.destroyed = s, t.finished = o, t.length = i, t.pos = a, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const ar = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), tt = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]), ea = /* @__PURE__ */ BigInt(2 ** 32 - 1), mp = /* @__PURE__ */ BigInt(32);
function M1(e, t = !1) {
  return t ? { h: Number(e & ea), l: Number(e >> mp & ea) } : { h: Number(e >> mp & ea) | 0, l: Number(e & ea) | 0 };
}
function yw(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = M1(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const bp = (e, t, n) => e >>> n, vp = (e, t, n) => e << 32 - n | t >>> n, Ti = (e, t, n) => e >>> n | t << 32 - n, Pi = (e, t, n) => e << 32 - n | t >>> n, ta = (e, t, n) => e << 64 - n | t >>> n - 32, na = (e, t, n) => e >>> n - 32 | t << 64 - n, D1 = (e, t, n) => e << n | t >>> 32 - n, K1 = (e, t, n) => t << n | e >>> 32 - n, F1 = (e, t, n) => t << n - 32 | e >>> 64 - n, j1 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Pn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const V1 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), q1 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, W1 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), G1 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Z1 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Y1 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, X1 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), cr = /* @__PURE__ */ new Uint32Array(64);
class J1 extends hu {
  constructor(t) {
    super(64, t, 8, !1);
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: s, G: a, H: c } = this;
    return [t, n, r, i, o, s, a, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = s | 0, this.G = a | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      cr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = cr[u - 15], p = cr[u - 2], h = rn(f, 7) ^ rn(f, 18) ^ f >>> 3, w = rn(p, 17) ^ rn(p, 19) ^ p >>> 10;
      cr[u] = w + cr[u - 7] + h + cr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = rn(a, 6) ^ rn(a, 11) ^ rn(a, 25), p = l + f + z1(a, c, d) + X1[u] + cr[u] | 0, w = (rn(r, 2) ^ rn(r, 13) ^ rn(r, 22)) + N1(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    kn(cr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), kn(this.buffer);
  }
}
class Q1 extends J1 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = ar[0] | 0;
  B = ar[1] | 0;
  C = ar[2] | 0;
  D = ar[3] | 0;
  E = ar[4] | 0;
  F = ar[5] | 0;
  G = ar[6] | 0;
  H = ar[7] | 0;
  constructor() {
    super(32);
  }
}
const ww = yw([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((e) => BigInt(e))), e2 = ww[0], t2 = ww[1], dr = /* @__PURE__ */ new Uint32Array(80), lr = /* @__PURE__ */ new Uint32Array(80);
class n2 extends hu {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let k = 0; k < 16; k++, n += 4)
      dr[k] = t.getUint32(n), lr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = dr[k - 15] | 0, E = lr[k - 15] | 0, $ = Ti(S, E, 1) ^ Ti(S, E, 8) ^ bp(S, E, 7), U = Pi(S, E, 1) ^ Pi(S, E, 8) ^ vp(S, E, 7), H = dr[k - 2] | 0, R = lr[k - 2] | 0, z = Ti(H, R, 19) ^ ta(H, R, 61) ^ bp(H, R, 6), K = Pi(H, R, 19) ^ na(H, R, 61) ^ vp(H, R, 6), T = W1(U, K, lr[k - 7], lr[k - 16]), I = G1(T, $, z, dr[k - 7], dr[k - 16]);
      dr[k] = I | 0, lr[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: b } = this;
    for (let k = 0; k < 80; k++) {
      const S = Ti(u, f, 14) ^ Ti(u, f, 18) ^ ta(u, f, 41), E = Pi(u, f, 14) ^ Pi(u, f, 18) ^ na(u, f, 41), $ = u & p ^ ~u & w, U = f & h ^ ~f & y, H = Z1(b, E, U, t2[k], lr[k]), R = Y1(H, m, S, $, e2[k], dr[k]), z = H | 0, K = Ti(r, i, 28) ^ ta(r, i, 34) ^ ta(r, i, 39), T = Pi(r, i, 28) ^ na(r, i, 34) ^ na(r, i, 39), I = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, b = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Pn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = V1(z, T, x);
      r = q1(v, R, K, I), i = v | 0;
    }
    ({ h: r, l: i } = Pn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Pn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Pn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Pn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Pn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Pn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Pn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: b } = Pn(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, b);
  }
  roundClean() {
    kn(dr, lr);
  }
  destroy() {
    this.destroyed = !0, kn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class r2 extends n2 {
  Ah = tt[0] | 0;
  Al = tt[1] | 0;
  Bh = tt[2] | 0;
  Bl = tt[3] | 0;
  Ch = tt[4] | 0;
  Cl = tt[5] | 0;
  Dh = tt[6] | 0;
  Dl = tt[7] | 0;
  Eh = tt[8] | 0;
  El = tt[9] | 0;
  Fh = tt[10] | 0;
  Fl = tt[11] | 0;
  Gh = tt[12] | 0;
  Gl = tt[13] | 0;
  Hh = tt[14] | 0;
  Hl = tt[15] | 0;
  constructor() {
    super(64);
  }
}
const ne = /* @__PURE__ */ Fc(
  () => new Q1(),
  /* @__PURE__ */ hw(1)
), pl = /* @__PURE__ */ Fc(
  () => new r2(),
  /* @__PURE__ */ hw(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const pe = (e, t, n) => xn(e, t, n), gw = vn, q = uu, Ct = (...e) => L1(...e), Ke = (e) => fu(e), yu = uw, wu = (e) => pu(e), Ya = /* @__PURE__ */ BigInt(0), hl = /* @__PURE__ */ BigInt(1);
function Lr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function gu(e) {
  if (typeof e == "bigint") {
    if (!Na(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    gw(e);
  return e;
}
function Xa(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function ra(e) {
  const t = gu(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function mw(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Ya : BigInt("0x" + e);
}
function Os(e) {
  return mw(uu(e));
}
function oo(e) {
  return mw(uu(yl(xn(e)).reverse()));
}
function mu(e, t) {
  if (vn(t), t === 0)
    throw new RangeError("zero length");
  e = gu(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return fu(n.padStart(t * 2, "0"));
}
function bw(e, t) {
  return mu(e, t).reverse();
}
function ci(e, t) {
  if (e = pe(e), t = pe(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function yl(e) {
  return Uint8Array.from(pe(e));
}
function i2(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Na = (e) => typeof e == "bigint" && Ya <= e;
function o2(e, t, n) {
  return Na(e) && Na(t) && Na(n) && t <= e && e < n;
}
function Ja(e, t, n, r) {
  if (!o2(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function bu(e) {
  if (e < Ya)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Ya; e >>= hl, t += 1)
    ;
  return t;
}
const vu = (e) => (hl << BigInt(e)) - hl;
function s2(e, t, n) {
  if (vn(e, "hashLen"), vn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (y) => new Uint8Array(y), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...y) => n(d, Ct(c, ...y)), p = (y = i) => {
    d = f(o, y), c = f(), y.length !== 0 && (d = f(s, y), c = f());
  }, h = () => {
    if (l++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let y = 0;
    const m = [];
    for (; y < t; ) {
      c = f();
      const b = c.slice();
      m.push(b), y += c.length;
    }
    return Ct(...m);
  };
  return (y, m) => {
    u(), p(y);
    let b;
    for (; (b = m(h())) === void 0; )
      p();
    return u(), b;
  };
}
function Eo(e, t = {}, n = {}) {
  if (Object.prototype.toString.call(e) !== "[object Object]")
    throw new TypeError("expected valid options object");
  function r(o, s, a) {
    if (!a && s !== "function" && !Object.hasOwn(e, o))
      throw new TypeError(`param "${o}" is invalid: expected own property`);
    const c = e[o];
    if (a && c === void 0)
      return;
    const d = typeof c;
    if (d !== s || c === null)
      throw new TypeError(`param "${o}" is invalid: expected ${s}, got ${d}`);
  }
  const i = (o, s) => Object.entries(o).forEach(([a, c]) => r(a, c, s));
  i(t, !1), i(n, !0);
}
const xp = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const at = /* @__PURE__ */ BigInt(0), Le = /* @__PURE__ */ BigInt(1), Yr = /* @__PURE__ */ BigInt(2), vw = /* @__PURE__ */ BigInt(3), xw = /* @__PURE__ */ BigInt(4), kw = /* @__PURE__ */ BigInt(5), a2 = /* @__PURE__ */ BigInt(7), Sw = /* @__PURE__ */ BigInt(8), c2 = /* @__PURE__ */ BigInt(9), Aw = /* @__PURE__ */ BigInt(16);
function Me(e, t) {
  if (t <= at)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= at ? n : t + n;
}
function Be(e, t, n) {
  if (t < at)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > at; )
    r *= r, r %= n;
  return r;
}
function kp(e, t) {
  if (e === at)
    throw new Error("invert: expected non-zero number");
  if (t <= at)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Me(e, t), r = t, i = at, o = Le;
  for (; n !== at; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Le)
    throw new Error("invert: does not exist");
  return Me(i, t);
}
function xu(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Ew(e, t) {
  const n = e, r = (n.ORDER + Le) / xw, i = n.pow(t, r);
  return xu(n, i, t), i;
}
function d2(e, t) {
  const n = e, r = (n.ORDER - kw) / Sw, i = n.mul(t, Yr), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, Yr), o), c = n.mul(s, n.sub(a, n.ONE));
  return xu(n, c, t), c;
}
function l2(e) {
  const t = jc(e), n = _w(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + a2) / Aw;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, w);
    const y = d.eql(d.sqr(u), c), m = d.cmov(l, u, y);
    return xu(d, m, c), m;
  });
}
function _w(e) {
  if (e < vw)
    throw new Error("sqrt is not defined for small field");
  let t = e - Le, n = 0;
  for (; t % Yr === at; )
    t /= Yr, n++;
  let r = Yr;
  const i = jc(e);
  for (; Sp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Ew;
  let o = i.pow(r, t);
  const s = (t + Le) / Yr;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Sp(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, s);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, y = l.sqr(p);
      for (; !l.eql(y, l.ONE); )
        if (w++, y = l.sqr(y), w === u)
          throw new Error("Cannot find square root");
      const m = Le << BigInt(u - w - 1), b = l.pow(f, m);
      u = w, f = l.sqr(b), p = l.mul(p, f), h = l.mul(h, b);
    }
    return h;
  };
}
function u2(e) {
  return e % xw === vw ? Ew : e % Sw === kw ? d2 : e % Aw === c2 ? l2(e) : _w(e);
}
const qr = (e, t) => (Me(e, t) & Le) === Le, f2 = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function p2(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = f2.reduce((r, i) => (r[i] = "function", r), t);
  if (Eo(e, n), Xa(e.BYTES, "BYTES"), Xa(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Le)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function h2(e, t, n) {
  const r = e;
  if (n < at)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === at)
    return r.ONE;
  if (n === Le)
    return t;
  let i = r.ONE, o = t;
  for (; n > at; )
    n & Le && (i = r.mul(i, o)), o = r.sqr(o), n >>= Le;
  return i;
}
function Iw(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Sp(e, t) {
  const n = e, r = (n.ORDER - Le) / Yr, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function y2(e, t) {
  if (t !== void 0 && gw(t), e <= at)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = bu(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Ap = /* @__PURE__ */ new WeakMap();
class Tw {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = at;
  ONE = Le;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Le)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = y2(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Me(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return at <= t && t < this.ORDER;
  }
  is0(t) {
    return t === at;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Le) === Le;
  }
  neg(t) {
    return Me(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Me(t * t, this.ORDER);
  }
  add(t, n) {
    return Me(t + n, this.ORDER);
  }
  sub(t, n) {
    return Me(t - n, this.ORDER);
  }
  mul(t, n) {
    return Me(t * n, this.ORDER);
  }
  pow(t, n) {
    return h2(this, t, n);
  }
  div(t, n) {
    return Me(t * kp(n, this.ORDER), this.ORDER);
  }
  // Same as above, but doesn't normalize
  sqrN(t) {
    return t * t;
  }
  addN(t, n) {
    return t + n;
  }
  subN(t, n) {
    return t - n;
  }
  mulN(t, n) {
    return t * n;
  }
  inv(t) {
    return kp(t, this.ORDER);
  }
  sqrt(t) {
    let n = Ap.get(this);
    return n || Ap.set(this, n = u2(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? bw(t, this.BYTES) : mu(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    pe(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? oo(t) : Os(t);
    if (a && (c = Me(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Iw(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return Lr(r, "condition"), r ? n : t;
  }
}
Object.freeze(Tw.prototype);
function jc(e, t = {}) {
  return new Tw(e, t);
}
function Pw(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Le)
    throw new Error("field order must be greater than 1");
  const t = bu(e - Le);
  return Math.ceil(t / 8);
}
function Ow(e) {
  const t = Pw(e);
  return t + Math.ceil(t / 2);
}
function Bw(e, t, n = !1) {
  pe(e);
  const r = e.length, i = Pw(t), o = Math.max(Ow(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? oo(e) : Os(e), a = Me(s, t - Le) + Le;
  return n ? bw(a, i) : mu(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const so = /* @__PURE__ */ BigInt(0), Xr = /* @__PURE__ */ BigInt(1);
function Qa(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Xo(e, t) {
  const n = Iw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Rw(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function kd(e, t) {
  Rw(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = vu(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Ep(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += Xr);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Sd = /* @__PURE__ */ new WeakMap(), Cw = /* @__PURE__ */ new WeakMap();
function Ad(e) {
  return Cw.get(e) || 1;
}
function _p(e) {
  if (e !== so)
    throw new Error("invalid wNAF");
}
let $w = class {
  BASE;
  ZERO;
  Fn;
  bits;
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > so; )
      n & Xr && (r = r.add(i)), i = i.double(), n >>= Xr;
    return r;
  }
  /**
   * Creates a wNAF precomputation window. Used for caching.
   * Default window size is set by `utils.precompute()` and is equal to 8.
   * Number of precomputed points depends on the curve size:
   * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
   * - 𝑊 is the window size
   * - 𝑛 is the bitlength of the curve order.
   * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
   * @param point - Point instance
   * @param W - window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(t, n) {
    const { windows: r, windowSize: i } = kd(n, this.bits), o = [];
    let s = t, a = s;
    for (let c = 0; c < r; c++) {
      a = s, o.push(a);
      for (let d = 1; d < i; d++)
        a = a.add(s), o.push(a);
      s = a.double();
    }
    return o;
  }
  /**
   * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
   * More compact implementation:
   * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
   * @returns real and fake (for const-time) points
   */
  wNAF(t, n, r) {
    if (!this.Fn.isValid(r))
      throw new Error("invalid scalar");
    let i = this.ZERO, o = this.BASE;
    const s = kd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Ep(r, a, s);
      r = c, l ? o = o.add(Qa(f, n[p])) : i = i.add(Qa(u, n[d]));
    }
    return _p(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = kd(t, this.bits);
    for (let s = 0; s < o.windows && r !== so; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Ep(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return _p(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Sd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Sd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Ad(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Ad(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Rw(n, this.bits), Cw.set(t, n), Sd.delete(t);
  }
  hasCache(t) {
    return Ad(t) !== 1;
  }
};
function w2(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > so || r > so; )
    n & Xr && (o = o.add(i)), r & Xr && (s = s.add(i)), i = i.double(), n >>= Xr, r >>= Xr;
  return { p1: o, p2: s };
}
function Ip(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return p2(t), t;
  } else
    return jc(e, { isLE: n });
}
function Uw(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > so))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Ip(t.p, n.Fp, r), o = Ip(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function ku(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ur = /* @__PURE__ */ BigInt(0), Ye = /* @__PURE__ */ BigInt(1), Ed = /* @__PURE__ */ BigInt(2), g2 = /* @__PURE__ */ BigInt(8);
function m2(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function b2(e, t = {}) {
  const n = t, r = Uw("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Eo(n, {}, { uvRatio: "function" });
  const c = Ed << BigInt(o.BYTES * 8) - Ye, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, y) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, y)) };
    } catch {
      return { isValid: !1, value: ur };
    }
  } : n.uvRatio;
  if (!m2(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, y, m = !1) {
    const b = m ? Ye : ur;
    return Ja("coordinate " + w, y, b, c), y;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Ye, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(ur, Ye, Ye, ur);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(y, m, b, k) {
      this.X = u("x", y), this.Y = u("y", m), this.Z = u("z", b, !0), this.T = u("t", k), Object.freeze(this);
    }
    static CURVE() {
      return s;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(y) {
      if (y instanceof p)
        throw new Error("extended point not allowed");
      const { x: m, y: b } = y || {};
      return u("x", m), u("y", b), new p(m, b, Ye, d(m * b));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(y, m = !1) {
      const b = i.BYTES, { a: k, d: S } = s;
      y = yl(pe(y, b, "point")), Lr(m, "zip215");
      const E = yl(y), $ = y[b - 1];
      E[b - 1] = $ & -129;
      const U = oo(E), H = m ? c : i.ORDER;
      Ja("point.y", U, ur, H);
      const R = d(U * U), z = d(R - Ye), K = d(S * R - k);
      let { isValid: T, value: I } = l(z, K);
      if (!T)
        throw new Error("bad point: invalid y coordinate");
      const x = (I & Ye) === Ye, v = ($ & 128) !== 0;
      if (!m && I === ur && v)
        throw new Error("bad point: x=0 and x_0=1");
      return v !== x && (I = d(-I)), p.fromAffine({ x: I, y: U });
    }
    static fromHex(y, m = !1) {
      return p.fromBytes(Ke(y), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(y = 8, m = !0) {
      return h.createCache(this, y), m || this.multiply(Ed), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const y = this, { a: m, d: b } = s;
      if (y.is0())
        throw new Error("bad point: ZERO");
      const { X: k, Y: S, Z: E, T: $ } = y, U = d(k * k), H = d(S * S), R = d(E * E), z = d(R * R), K = d(U * m), T = d(R * d(K + H)), I = d(z + d(b * d(U * H)));
      if (T !== I)
        throw new Error("bad point: equation left != right (1)");
      const x = d(k * S), v = d(E * $);
      if (x !== v)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(y) {
      f(y);
      const { X: m, Y: b, Z: k } = this, { X: S, Y: E, Z: $ } = y, U = d(m * $), H = d(S * k), R = d(b * $), z = d(E * k);
      return U === H && R === z;
    }
    is0() {
      return this.equals(p.ZERO);
    }
    negate() {
      return new p(d(-this.X), this.Y, this.Z, d(-this.T));
    }
    // Fast algo for doubling Extended Point.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#doubling-dbl-2008-hwcd
    // Cost: 4M + 4S + 1*a + 6add + 1*2.
    double() {
      const { a: y } = s, { X: m, Y: b, Z: k } = this, S = d(m * m), E = d(b * b), $ = d(Ed * d(k * k)), U = d(y * S), H = m + b, R = d(d(H * H) - S - E), z = U + E, K = z - $, T = U - E, I = d(R * K), x = d(z * T), v = d(R * T), A = d(K * z);
      return new p(I, x, A, v);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(y) {
      f(y);
      const { a: m, d: b } = s, { X: k, Y: S, Z: E, T: $ } = this, { X: U, Y: H, Z: R, T: z } = y, K = d(k * U), T = d(S * H), I = d($ * b * z), x = d(E * R), v = d((k + S) * (U + H) - K - T), A = x - I, O = x + I, _ = d(T - m * K), P = d(v * A), B = d(O * _), C = d(v * _), L = d(A * O);
      return new p(P, B, L, C);
    }
    subtract(y) {
      return f(y), this.add(y.negate());
    }
    // Constant-time multiplication.
    multiply(y) {
      if (!o.isValidNot0(y))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: b } = h.cached(this, y, (k) => Xo(p, k));
      return Xo(p, [m, b])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(y) {
      if (!o.isValid(y))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return y === ur ? p.ZERO : this.is0() || y === Ye ? this : h.unsafe(this, y, (m) => Xo(p, m));
    }
    // Checks if point is of small order.
    // If you add something to small order point, you will have "dirty"
    // point with torsion component.
    // Clears cofactor and checks if the result is 0.
    isSmallOrder() {
      return this.clearCofactor().is0();
    }
    // Multiplies point by curve order and checks if the result is 0.
    // Returns `false` is the point is dirty.
    isTorsionFree() {
      return h.unsafe(this, s.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(y) {
      const m = this;
      let b = y;
      const { X: k, Y: S, Z: E } = m, $ = m.is0();
      b == null && (b = $ ? g2 : i.inv(E));
      const U = d(k * b), H = d(S * b), R = i.mul(E, b);
      if ($)
        return { x: ur, y: Ye };
      if (R !== Ye)
        throw new Error("invZ was invalid");
      return { x: U, y: H };
    }
    clearCofactor() {
      return a === Ye ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: y, y: m } = this.toAffine(), b = i.toBytes(m);
      return b[b.length - 1] |= y & Ye ? 128 : 0, b;
    }
    toHex() {
      return q(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new $w(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class v2 {
  static BASE;
  static ZERO;
  static Fp;
  static Fn;
  ep;
  /**
   * Wrap one internal Edwards representative directly.
   * This is not a canonical encoding boundary: alternate Edwards
   * representatives may still describe the same abstract wrapper element.
   */
  constructor(t) {
    this.ep = t;
  }
  // Static methods that must be implemented by subclasses
  static fromBytes(t) {
    xp();
  }
  static fromHex(t) {
    xp();
  }
  get x() {
    return this.toAffine().x;
  }
  get y() {
    return this.toAffine().y;
  }
  // Common implementations
  clearCofactor() {
    return this;
  }
  assertValidity() {
    this.ep.assertValidity();
  }
  /**
   * Return affine coordinates of the current internal Edwards representative.
   * This is a convenience helper, not a canonical Ristretto/Decaf encoding.
   * Equal abstract elements may expose different `x` / `y`; use
   * `toBytes()` / `fromBytes()` for canonical roundtrips.
   */
  toAffine(t) {
    return this.ep.toAffine(t);
  }
  toHex() {
    return q(this.toBytes());
  }
  toString() {
    return this.toHex();
  }
  isTorsionFree() {
    return !0;
  }
  isSmallOrder() {
    return !1;
  }
  add(t) {
    return this.assertSame(t), this.init(this.ep.add(t.ep));
  }
  subtract(t) {
    return this.assertSame(t), this.init(this.ep.subtract(t.ep));
  }
  multiply(t) {
    return this.init(this.ep.multiply(t));
  }
  multiplyUnsafe(t) {
    return this.init(this.ep.multiplyUnsafe(t));
  }
  double() {
    return this.init(this.ep.double());
  }
  negate() {
    return this.init(this.ep.negate());
  }
  precompute(t, n) {
    return this.ep.precompute(t, n), this;
  }
}
function x2(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  Eo(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (Xa(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? wu : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (T) => T : i.adjustScalarBytes, p = i.domain === void 0 ? (T, I, x) => {
    if (Lr(x, "phflag"), I.length || x)
      throw new Error("Contexts/pre-hash are not supported");
    return T;
  } : i.domain;
  function h(T) {
    return c.create(oo(T));
  }
  function w(T) {
    const I = U.secretKey;
    pe(T, U.secretKey, "secretKey");
    const x = pe(r(T), 2 * I, "hashedSecretKey"), v = f(x.slice(0, I)), A = x.slice(I, 2 * I), O = h(v);
    return { head: v, prefix: A, scalar: O };
  }
  function y(T) {
    const { head: I, prefix: x, scalar: v } = w(T), A = s.multiply(v), O = A.toBytes();
    return { head: I, prefix: x, scalar: v, point: A, pointBytes: O };
  }
  function m(T) {
    return y(T).pointBytes;
  }
  function b(T = Uint8Array.of(), ...I) {
    const x = Ct(...I);
    return h(r(p(x, pe(T, void 0, "context"), !!o)));
  }
  function k(T, I, x = {}) {
    T = pe(T, void 0, "message"), o && (T = o(T));
    const { prefix: v, scalar: A, pointBytes: O } = y(I), _ = b(x.context, v, T), P = s.multiply(_).toBytes(), B = b(x.context, P, O, T), C = c.create(_ + B * A);
    if (!c.isValid(C))
      throw new Error("sign failed: invalid s");
    const L = Ct(P, c.toBytes(C));
    return pe(L, U.signature, "result");
  }
  const S = {
    zip215: i.zip215
  };
  function E(T, I, x, v = S) {
    const { context: A } = v, O = v.zip215 === void 0 ? !!S.zip215 : v.zip215, _ = U.signature;
    T = pe(T, _, "signature"), I = pe(I, void 0, "message"), x = pe(x, U.publicKey, "publicKey"), O !== void 0 && Lr(O, "zip215"), o && (I = o(I));
    const P = _ / 2, B = T.subarray(0, P), C = oo(T.subarray(P, _));
    let L, M, N;
    try {
      L = e.fromBytes(x, O), M = e.fromBytes(B, O), N = s.multiplyUnsafe(C);
    } catch {
      return !1;
    }
    if (!O && L.isSmallOrder())
      return !1;
    const F = b(A, B, x, I);
    return M.add(L.multiplyUnsafe(F)).subtract(N).clearCofactor().is0();
  }
  const $ = a.BYTES, U = {
    secretKey: $,
    publicKey: $,
    signature: 2 * $,
    seed: $
  };
  function H(T) {
    return T = T === void 0 ? u(U.seed) : T, pe(T, U.seed, "seed");
  }
  function R(T) {
    return yu(T) && T.length === U.secretKey;
  }
  function z(T, I) {
    try {
      return !!e.fromBytes(T, I === void 0 ? S.zip215 : I);
    } catch {
      return !1;
    }
  }
  const K = {
    getExtendedPublicKey: y,
    randomSecretKey: H,
    isValidSecretKey: R,
    isValidPublicKey: z,
    /**
     * Converts ed public key to x public key. Uses formula:
     * - ed25519:
     *   - `(u, v) = ((1+y)/(1-y), sqrt(-486664)*u/x)`
     *   - `(x, y) = (sqrt(-486664)*u/v, (u-1)/(u+1))`
     * - ed448:
     *   - `(u, v) = ((y-1)/(y+1), sqrt(156324)*u/x)`
     *   - `(x, y) = (sqrt(156324)*u/v, (1+u)/(1-u))`
     */
    toMontgomery(T) {
      const { y: I } = e.fromBytes(T), x = U.publicKey, v = x === 32;
      if (!v && x !== 57)
        throw new Error("only defined for 25519 and 448");
      const A = v ? a.div(Ye + I, Ye - I) : a.div(I - Ye, I + Ye);
      return a.toBytes(A);
    },
    toMontgomerySecret(T) {
      const I = U.secretKey;
      pe(T, I);
      const x = r(T.subarray(0, I));
      return f(x).subarray(0, I);
    }
  };
  return Object.freeze(U), Object.freeze(K), Object.freeze({
    keygen: ku(H, m),
    getPublicKey: m,
    sign: k,
    verify: E,
    utils: K,
    Point: e,
    lengths: U
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const k2 = /* @__PURE__ */ BigInt(0), Jo = /* @__PURE__ */ BigInt(1), Tp = /* @__PURE__ */ BigInt(2), S2 = /* @__PURE__ */ BigInt(5), A2 = /* @__PURE__ */ BigInt(8), cs = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Hw = {
  p: cs,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: A2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function E2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = cs, a = e * e % o * e % o, c = Be(a, Tp, o) * a % o, d = Be(c, Jo, o) * e % o, l = Be(d, S2, o) * d % o, u = Be(l, t, o) * l % o, f = Be(u, n, o) * u % o, p = Be(f, r, o) * f % o, h = Be(p, i, o) * p % o, w = Be(h, i, o) * p % o, y = Be(w, t, o) * l % o;
  return { pow_p_5_8: Be(y, Tp, o) * e % o, b2: a };
}
function _2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const wl = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Lw(e, t) {
  const n = cs, r = Me(t * t * t, n), i = Me(r * r * t, n), o = E2(e * i).pow_p_5_8;
  let s = Me(e * r * o, n);
  const a = Me(t * s * s, n), c = s, d = Me(s * wl, n), l = a === e, u = a === Me(-e, n), f = a === Me(-e * wl, n);
  return l && (s = c), (u || f) && (s = d), qr(s, n) && (s = Me(-s, n)), { isValid: l || u, value: s };
}
const Jr = /* @__PURE__ */ b2(Hw, { uvRatio: Lw }), Wr = Jr.Fp, I2 = Jr.Fn;
function T2(e) {
  return x2(Jr, pl, Object.assign({ adjustScalarBytes: _2, zip215: !0 }, e));
}
const ht = /* @__PURE__ */ T2({}), Pp = wl, P2 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Op = (e) => Lw(Jo, e), O2 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), B2 = (e) => Wr.create(oo(e) & O2);
class At extends v2 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new At(Jr.BASE);
  // prettier-ignore
  static ZERO = new At(Jr.ZERO);
  // prettier-ignore
  static Fp = Wr;
  // prettier-ignore
  static Fn = I2;
  constructor(t) {
    super(t);
  }
  /**
   * Create one Ristretto255 point from affine Edwards coordinates.
   * This wraps the internal Edwards representative directly and is not a
   * canonical ristretto255 decoding path.
   * Use `toBytes()` / `fromBytes()` if canonical ristretto255 bytes matter.
   */
  static fromAffine(t) {
    return new At(Jr.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof At))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new At(t);
  }
  static fromBytes(t) {
    xn(t, 32);
    const { a: n, d: r } = Hw, i = cs, o = (S) => Wr.create(S), s = B2(t);
    if (!ci(Wr.toBytes(s), t) || qr(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(Jo + n * a), d = o(Jo - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Op(o(f * u)), w = o(h * d), y = o(h * w * f);
    let m = o((s + s) * w);
    qr(m, i) && (m = o(-m));
    const b = o(c * y), k = o(m * b);
    if (!p || qr(k, i) || b === k2)
      throw new Error("invalid ristretto255 encoding 2");
    return new At(new Jr(m, b, Jo, k));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return At.fromBytes(fu(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = cs, s = (y) => Wr.create(y), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = Op(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (qr(i * p, o)) {
      let y = s(n * Pp), m = s(t * Pp);
      t = y, n = m, h = s(u * P2);
    } else
      h = f;
    qr(t * p, o) && (n = s(-n));
    let w = s((r - n) * h);
    return qr(w, o) && (w = s(-w)), Wr.toBytes(w);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => Wr.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(At.ZERO);
  }
}
Object.freeze(At.BASE);
Object.freeze(At.ZERO);
Object.freeze(At.prototype);
Object.freeze(At);
class Bp {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (fw(t), xn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), kn(i);
  }
  update(t) {
    return io(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    io(this), lu(t, this), this.finished = !0;
    const n = t.subarray(0, this.outputLen);
    this.iHash.digestInto(n), this.oHash.update(n), this.oHash.digestInto(n), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t ||= Object.create(Object.getPrototypeOf(this), {});
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: s, outputLen: a } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = s, t.outputLen = a, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
}
const gl = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Bp(t, n).update(r).digest());
  return e.create = (t, n) => new Bp(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Rp = (e, t) => (e + (e >= 0 ? t : -t) / zw) / t;
function R2(e, t, n) {
  Ja("scalar", e, ln, n);
  const [[r, i], [o, s]] = t, a = Rp(s * e, n), c = Rp(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < ln, f = l < ln;
  u && (d = -d), f && (l = -l);
  const p = vu(Math.ceil(bu(n) / 2)) + Or;
  if (d < ln || d >= p || l < ln || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function ml(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function _d(e, t) {
  Eo(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Lr(n.lowS, "lowS"), Lr(n.prehash, "prehash"), n.format !== void 0 && ml(n.format), n;
}
let C2 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const Ft = {
  // asn.1 DER encoding utils
  Err: C2,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Ft;
      if (Xa(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = ra(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? ra(i.length / 2 | 128) : "";
      return ra(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Ft;
      t = pe(t, void 0, "DER data");
      let r = 0;
      if (e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (t.length < 2 || t[r++] !== e)
        throw new n("tlv.decode: wrong tlv");
      const i = t[r++], o = !!(i & 128);
      let s = 0;
      if (!o)
        s = i;
      else {
        const c = i & 127;
        if (!c)
          throw new n("tlv.decode(long): indefinite length not supported");
        if (c > 4)
          throw new n("tlv.decode(long): byte length is too big");
        const d = t.subarray(r, r + c);
        if (d.length !== c)
          throw new n("tlv.decode: length bytes not complete");
        if (d[0] === 0)
          throw new n("tlv.decode(long): zero leftmost byte");
        for (const l of d)
          s = s << 8 | l;
        if (r += c, s < 128)
          throw new n("tlv.decode(long): not minimal encoding");
      }
      const a = t.subarray(r, r + s);
      if (a.length !== s)
        throw new n("tlv.decode: wrong value length");
      return { v: a, l: t.subarray(r + s) };
    }
  },
  // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
  // since we always use positive integers here. It must always be empty:
  // - add zero byte if exists
  // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
  _int: {
    encode(e) {
      const { Err: t } = Ft;
      if (gu(e), e < ln)
        throw new t("integer: negative integers are not allowed");
      let n = ra(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Ft;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Os(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Ft, i = pe(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Ft, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(Ft._tlv);
Object.freeze(Ft._int);
Object.freeze(Ft);
const ln = /* @__PURE__ */ BigInt(0), Or = /* @__PURE__ */ BigInt(1), zw = /* @__PURE__ */ BigInt(2), ia = /* @__PURE__ */ BigInt(3), $2 = /* @__PURE__ */ BigInt(4);
function U2(e, t = {}) {
  const n = Uw("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Eo(t, {}, {
    allowInfinityPoint: "boolean",
    clearCofactor: "function",
    isTorsionFree: "function",
    fromBytes: "function",
    toBytes: "function",
    endo: "object"
  });
  const { endo: c, allowInfinityPoint: d } = t;
  if (c && (!r.is0(o.a) || typeof c.beta != "bigint" || !Array.isArray(c.basises)))
    throw new Error('invalid endo: expected "beta": bigint and "basises": array');
  const l = Mw(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(K, T, I) {
    if (d && T.is0())
      return Uint8Array.of(0);
    const { x, y: v } = T.toAffine(), A = r.toBytes(x);
    if (Lr(I, "isCompressed"), I) {
      u();
      const O = !r.isOdd(v);
      return Ct(Nw(O), A);
    } else
      return Ct(Uint8Array.of(4), A, r.toBytes(v));
  }
  function p(K) {
    pe(K, void 0, "Point");
    const { publicKey: T, publicKeyUncompressed: I } = l, x = K.length, v = K[0], A = K.subarray(1);
    if (d && x === 1 && v === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (x === T && (v === 2 || v === 3)) {
      const O = r.fromBytes(A);
      if (!r.isValid(O))
        throw new Error("bad point: is not on curve, wrong x");
      const _ = y(O);
      let P;
      try {
        P = r.sqrt(_);
      } catch (L) {
        const M = L instanceof Error ? ": " + L.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + M);
      }
      u();
      const B = r.isOdd(P);
      return (v & 1) === 1 !== B && (P = r.neg(P)), { x: O, y: P };
    } else if (x === I && v === 4) {
      const O = r.BYTES, _ = r.fromBytes(A.subarray(0, O)), P = r.fromBytes(A.subarray(O, O * 2));
      if (!m(_, P))
        throw new Error("bad point: is not on curve");
      return { x: _, y: P };
    } else
      throw new Error(`bad point: got length ${x}, expected compressed=${T} or uncompressed=${I}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function y(K) {
    const T = r.sqr(K), I = r.mul(T, K);
    return r.add(r.add(I, r.mul(K, o.a)), o.b);
  }
  function m(K, T) {
    const I = r.sqr(T), x = y(K);
    return r.eql(I, x);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const b = r.mul(r.pow(o.a, ia), $2), k = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(b, k)))
    throw new Error("bad curve params: a or b");
  function S(K, T, I = !1) {
    if (!r.isValid(T) || I && r.is0(T))
      throw new Error(`bad point coordinate ${K}`);
    return T;
  }
  function E(K) {
    if (!(K instanceof H))
      throw new Error("Weierstrass Point expected");
  }
  function $(K) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return R2(K, c.basises, i.ORDER);
  }
  function U(K, T, I, x, v) {
    return I = new H(r.mul(I.X, K), I.Y, I.Z), T = Qa(x, T), I = Qa(v, I), T.add(I);
  }
  class H {
    // base / generator point
    static BASE = new H(o.Gx, o.Gy, r.ONE);
    // zero / infinity / identity point
    static ZERO = new H(r.ZERO, r.ONE, r.ZERO);
    // 0, 1, 0
    // math field
    static Fp = r;
    // scalar field
    static Fn = i;
    X;
    Y;
    Z;
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(T, I, x) {
      this.X = S("x", T), this.Y = S("y", I, !0), this.Z = S("z", x), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(T) {
      const { x: I, y: x } = T || {};
      if (!T || !r.isValid(I) || !r.isValid(x))
        throw new Error("invalid affine point");
      if (T instanceof H)
        throw new Error("projective point not allowed");
      return r.is0(I) && r.is0(x) ? H.ZERO : new H(I, x, r.ONE);
    }
    static fromBytes(T) {
      const I = H.fromAffine(w(pe(T, void 0, "point")));
      return I.assertValidity(), I;
    }
    static fromHex(T) {
      return H.fromBytes(Ke(T));
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    /**
     *
     * @param windowSize
     * @param isLazy - true will defer table computation until the first multiplication
     * @returns
     */
    precompute(T = 8, I = !0) {
      return z.createCache(this, T), I || this.multiply(ia), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      const T = this;
      if (T.is0()) {
        if (t.allowInfinityPoint && r.is0(T.X) && r.eql(T.Y, r.ONE) && r.is0(T.Z))
          return;
        throw new Error("bad point: ZERO");
      }
      const { x: I, y: x } = T.toAffine();
      if (!r.isValid(I) || !r.isValid(x))
        throw new Error("bad point: x or y not field elements");
      if (!m(I, x))
        throw new Error("bad point: equation left != right");
      if (!T.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
    }
    hasEvenY() {
      const { y: T } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(T);
    }
    /** Compare one point to another. */
    equals(T) {
      E(T);
      const { X: I, Y: x, Z: v } = this, { X: A, Y: O, Z: _ } = T, P = r.eql(r.mul(I, _), r.mul(A, v)), B = r.eql(r.mul(x, _), r.mul(O, v));
      return P && B;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new H(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: T, b: I } = o, x = r.mul(I, ia), { X: v, Y: A, Z: O } = this;
      let _ = r.ZERO, P = r.ZERO, B = r.ZERO, C = r.mul(v, v), L = r.mul(A, A), M = r.mul(O, O), N = r.mul(v, A);
      return N = r.add(N, N), B = r.mul(v, O), B = r.add(B, B), _ = r.mul(T, B), P = r.mul(x, M), P = r.add(_, P), _ = r.sub(L, P), P = r.add(L, P), P = r.mul(_, P), _ = r.mul(N, _), B = r.mul(x, B), M = r.mul(T, M), N = r.sub(C, M), N = r.mul(T, N), N = r.add(N, B), B = r.add(C, C), C = r.add(B, C), C = r.add(C, M), C = r.mul(C, N), P = r.add(P, C), M = r.mul(A, O), M = r.add(M, M), C = r.mul(M, N), _ = r.sub(_, C), B = r.mul(M, L), B = r.add(B, B), B = r.add(B, B), new H(_, P, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(T) {
      E(T);
      const { X: I, Y: x, Z: v } = this, { X: A, Y: O, Z: _ } = T;
      let P = r.ZERO, B = r.ZERO, C = r.ZERO;
      const L = o.a, M = r.mul(o.b, ia);
      let N = r.mul(I, A), F = r.mul(x, O), j = r.mul(v, _), W = r.add(I, x), D = r.add(A, O);
      W = r.mul(W, D), D = r.add(N, F), W = r.sub(W, D), D = r.add(I, v);
      let G = r.add(A, _);
      return D = r.mul(D, G), G = r.add(N, j), D = r.sub(D, G), G = r.add(x, v), P = r.add(O, _), G = r.mul(G, P), P = r.add(F, j), G = r.sub(G, P), C = r.mul(L, D), P = r.mul(M, j), C = r.add(P, C), P = r.sub(F, C), C = r.add(F, C), B = r.mul(P, C), F = r.add(N, N), F = r.add(F, N), j = r.mul(L, j), D = r.mul(M, D), F = r.add(F, j), j = r.sub(N, j), j = r.mul(L, j), D = r.add(D, j), N = r.mul(F, D), B = r.add(B, N), N = r.mul(G, D), P = r.mul(W, P), P = r.sub(P, N), N = r.mul(W, F), C = r.mul(G, C), C = r.add(C, N), new H(P, B, C);
    }
    subtract(T) {
      return E(T), this.add(T.negate());
    }
    is0() {
      return this.equals(H.ZERO);
    }
    /**
     * Constant time multiplication.
     * Uses wNAF method. Windowed method may be 10% faster,
     * but takes 2x longer to generate and consumes 2x memory.
     * Uses precomputes when available.
     * Uses endomorphism for Koblitz curves.
     * @param scalar - by which the point would be multiplied
     * @returns New point
     */
    multiply(T) {
      const { endo: I } = t;
      if (!i.isValidNot0(T))
        throw new RangeError("invalid scalar: out of range");
      let x, v;
      const A = (O) => z.cached(this, O, (_) => Xo(H, _));
      if (I) {
        const { k1neg: O, k1: _, k2neg: P, k2: B } = $(T), { p: C, f: L } = A(_), { p: M, f: N } = A(B);
        v = L.add(N), x = U(I.beta, C, M, O, P);
      } else {
        const { p: O, f: _ } = A(T);
        x = O, v = _;
      }
      return Xo(H, [x, v])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(T) {
      const { endo: I } = t, x = this, v = T;
      if (!i.isValid(v))
        throw new RangeError("invalid scalar: out of range");
      if (v === ln || x.is0())
        return H.ZERO;
      if (v === Or)
        return x;
      if (z.hasCache(this))
        return this.multiply(v);
      if (I) {
        const { k1neg: A, k1: O, k2neg: _, k2: P } = $(v), { p1: B, p2: C } = w2(H, x, O, P);
        return U(I.beta, B, C, A, _);
      } else
        return z.unsafe(x, v);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(T) {
      const I = this;
      let x = T;
      const { X: v, Y: A, Z: O } = I;
      if (r.eql(O, r.ONE))
        return { x: v, y: A };
      const _ = I.is0();
      x == null && (x = _ ? r.ONE : r.inv(O));
      const P = r.mul(v, x), B = r.mul(A, x), C = r.mul(O, x);
      if (_)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(C, r.ONE))
        throw new Error("invZ was invalid");
      return { x: P, y: B };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: T } = t;
      return s === Or ? !0 : T ? T(H, this) : z.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: T } = t;
      return s === Or ? this : T ? T(H, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Or ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(T = !0) {
      return Lr(T, "isCompressed"), this.assertValidity(), h(H, this, T);
    }
    toHex(T = !0) {
      return q(this.toBytes(T));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, z = new $w(H, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && H.BASE.precompute(8), Object.freeze(H.prototype), Object.freeze(H), H;
}
function Nw(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Mw(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    // Raw compact `(r || s)` signature width; DER and recovered signatures use
    // different lengths outside this helper.
    signature: 2 * t.BYTES
  };
}
function H2(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? wu : t.randomBytes, i = Object.assign(Mw(e.Fp, n), {
    seed: Math.max(Ow(n.ORDER), 16)
  });
  function o(p) {
    try {
      const h = n.fromBytes(p);
      return n.isValidNot0(h);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: w, publicKeyUncompressed: y } = i;
    try {
      const m = p.length;
      return h === !0 && m !== w || h === !1 && m !== y ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p) {
    return p = p === void 0 ? r(i.seed) : p, Bw(pe(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: w, publicKeyUncompressed: y } = i, m = n._lengths;
    if (!yu(p))
      return;
    const b = pe(p, void 0, "key").length, k = b === w || b === y, S = b === h || !!m?.includes(b);
    if (!(k && S))
      return k;
  }
  function l(p, h, w = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(h) === !1)
      throw new Error("second arg must be public key");
    const y = n.fromBytes(p);
    return e.fromBytes(h).multiply(y).toBytes(w);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a
  }, f = ku(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function L2(e, t, n = {}) {
  const r = t;
  fw(r), Eo(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? wu : n.randomBytes, o = n.hmac === void 0 ? (v, A) => gl(r, v, A) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = H2(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, y = c * zw + Or < s.ORDER;
  function m(v) {
    const A = c >> Or;
    return v > A;
  }
  function b(v, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${v}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function k() {
    if (y)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function S(v, A) {
    ml(A);
    const O = h.signature, _ = A === "compact" ? O : A === "recovered" ? O + 1 : void 0;
    return pe(v, _);
  }
  class E {
    r;
    s;
    recovery;
    constructor(A, O, _) {
      if (this.r = b("r", A), this.s = b("s", O), _ != null) {
        if (k(), ![0, 1, 2, 3].includes(_))
          throw new Error("invalid recovery id");
        this.recovery = _;
      }
      Object.freeze(this);
    }
    static fromBytes(A, O = w.format) {
      S(A, O);
      let _;
      if (O === "der") {
        const { r: L, s: M } = Ft.toSig(pe(A));
        return new E(L, M);
      }
      O === "recovered" && (_ = A[0], O = "compact", A = A.subarray(1));
      const P = h.signature / 2, B = A.subarray(0, P), C = A.subarray(P, P * 2);
      return new E(a.fromBytes(B), a.fromBytes(C), _);
    }
    static fromHex(A, O) {
      return this.fromBytes(Ke(A), O);
    }
    assertRecovery() {
      const { recovery: A } = this;
      if (A == null)
        throw new Error("invalid recovery id: must be present");
      return A;
    }
    addRecoveryBit(A) {
      return new E(this.r, this.s, A);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(A) {
      const { r: O, s: _ } = this, P = this.assertRecovery(), B = P === 2 || P === 3 ? O + c : O;
      if (!s.isValid(B))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const C = s.toBytes(B), L = e.fromBytes(Ct(Nw((P & 1) === 0), C)), M = a.inv(B), N = U(pe(A, void 0, "msgHash")), F = a.create(-N * M), j = a.create(_ * M), W = e.BASE.multiplyUnsafe(F).add(L.multiplyUnsafe(j));
      if (W.is0())
        throw new Error("invalid recovery: point at infinify");
      return W.assertValidity(), W;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(A = w.format) {
      if (ml(A), A === "der")
        return Ke(Ft.hexFromSig(this));
      const { r: O, s: _ } = this, P = a.toBytes(O), B = a.toBytes(_);
      return A === "recovered" ? (k(), Ct(Uint8Array.of(this.assertRecovery()), P, B)) : Ct(P, B);
    }
    toHex(A) {
      return q(this.toBytes(A));
    }
  }
  Object.freeze(E.prototype), Object.freeze(E);
  const $ = n.bits2int === void 0 ? function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const O = Os(A), _ = A.length * 8 - d;
    return _ > 0 ? O >> BigInt(_) : O;
  } : n.bits2int, U = n.bits2int_modN === void 0 ? function(A) {
    return a.create($(A));
  } : n.bits2int_modN, H = vu(d);
  function R(v) {
    return Ja("num < 2^" + d, v, ln, H), a.toBytes(v);
  }
  function z(v, A) {
    return pe(v, void 0, "message"), A ? pe(r(v), void 0, "prehashed message") : v;
  }
  function K(v, A, O) {
    const { lowS: _, prehash: P, extraEntropy: B } = _d(O, w);
    v = z(v, P);
    const C = U(v), L = a.fromBytes(A);
    if (!a.isValidNot0(L))
      throw new Error("invalid private key");
    const M = [R(L), R(C)];
    if (B != null && B !== !1) {
      const W = B === !0 ? i(h.secretKey) : B;
      M.push(pe(W, void 0, "extraEntropy"));
    }
    const N = Ct(...M), F = C;
    function j(W) {
      const D = $(W);
      if (!a.isValidNot0(D))
        return;
      const G = a.inv(D), Z = e.BASE.multiply(D).toAffine(), ae = a.create(Z.x);
      if (ae === ln)
        return;
      const se = a.create(G * a.create(F + ae * L));
      if (se === ln)
        return;
      let $e = (Z.x === ae ? 0 : 2) | Number(Z.y & Or), gt = se;
      return _ && m(se) && (gt = a.neg(se), $e ^= 1), new E(ae, gt, y ? void 0 : $e);
    }
    return { seed: N, k2sig: j };
  }
  function T(v, A, O = {}) {
    const { seed: _, k2sig: P } = K(v, A, O);
    return s2(r.outputLen, a.BYTES, o)(_, P).toBytes(O.format);
  }
  function I(v, A, O, _ = {}) {
    const { lowS: P, prehash: B, format: C } = _d(_, w);
    if (O = pe(O, void 0, "publicKey"), A = z(A, B), !yu(v)) {
      const L = v instanceof E ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + L);
    }
    S(v, C);
    try {
      const L = E.fromBytes(v, C), M = e.fromBytes(O);
      if (P && L.hasHighS())
        return !1;
      const { r: N, s: F } = L, j = U(A), W = a.inv(F), D = a.create(j * W), G = a.create(N * W), Z = e.BASE.multiplyUnsafe(D).add(M.multiplyUnsafe(G));
      return Z.is0() ? !1 : a.create(Z.x) === N;
    } catch {
      return !1;
    }
  }
  function x(v, A, O = {}) {
    const { prehash: _ } = _d(O, w);
    return A = z(A, _), E.fromBytes(v, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: T,
    verify: I,
    recoverPublicKey: x,
    Signature: E,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Vc = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, z2 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, N2 = /* @__PURE__ */ BigInt(0), bl = /* @__PURE__ */ BigInt(2);
function M2(e) {
  const t = Vc.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Be(l, n, t) * l % t, f = Be(u, n, t) * l % t, p = Be(f, bl, t) * d % t, h = Be(p, i, t) * p % t, w = Be(h, o, t) * h % t, y = Be(w, a, t) * w % t, m = Be(y, c, t) * y % t, b = Be(m, a, t) * w % t, k = Be(b, n, t) * l % t, S = Be(k, s, t) * h % t, E = Be(S, r, t) * d % t, $ = Be(E, bl, t);
  if (!ec.eql(ec.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const ec = jc(Vc.p, { sqrt: M2 }), bi = /* @__PURE__ */ U2(Vc, {
  Fp: ec,
  endo: z2
}), he = /* @__PURE__ */ L2(bi, ne), Cp = {};
function tc(e, ...t) {
  let n = Cp[e];
  if (n === void 0) {
    const r = ne(i2(e));
    n = Ct(r, r), Cp[e] = n;
  }
  return ne(Ct(n, ...t));
}
const qc = (e) => e.toBytes(!0).slice(1), Wc = (e) => e % bl === N2;
function Dw(e) {
  const { Fn: t, BASE: n } = bi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: Wc(i.y) ? r : t.neg(r), bytes: qc(i) };
}
function Kw(e) {
  const t = ec;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  Wc(i) || (i = t.neg(i));
  const o = bi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Wi = Os;
function Fw(...e) {
  return bi.Fn.create(Wi(tc("BIP0340/challenge", ...e)));
}
function $p(e) {
  return Dw(e).bytes;
}
function D2(e, t, n = pu(32)) {
  const { Fn: r, BASE: i } = bi, o = pe(e, void 0, "message"), { bytes: s, scalar: a } = Dw(t), c = pe(n, 32, "auxRand"), d = r.toBytes(a ^ Wi(tc("BIP0340/aux", c))), l = tc("BIP0340/nonce", d, s, o), u = r.create(Wi(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = Wc(f.y) ? u : r.neg(u), h = qc(f), w = Fw(h, s, o), y = new Uint8Array(64);
  if (y.set(h, 0), y.set(r.toBytes(r.create(p + w * a)), 32), !jw(y, o, s))
    throw new Error("sign: Invalid signature produced");
  return y;
}
function jw(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = bi, s = pe(e, 64, "signature"), a = pe(t, void 0, "message"), c = pe(n, 32, "publicKey");
  try {
    const d = Kw(Wi(c)), l = Wi(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Wi(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Fw(i.toBytes(l), qc(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: w } = p.toAffine();
    return !(p.is0() || !Wc(w) || h !== l);
  } catch {
    return !1;
  }
}
const kr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? pu(48) : r, Bw(r, Vc.n));
  return Object.freeze({
    keygen: ku(n, $p),
    getPublicKey: $p,
    sign: D2,
    verify: jw,
    Point: bi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: tc,
      lift_x: Kw,
      pointToBytes: qc
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), K2 = /* @__PURE__ */ Uint8Array.from([
  7,
  4,
  13,
  1,
  10,
  6,
  15,
  3,
  12,
  0,
  9,
  5,
  2,
  14,
  11,
  8
]), Vw = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), F2 = Vw.map((e) => (9 * e + 5) % 16), qw = /* @__PURE__ */ (() => {
  const n = [[Vw], [F2]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => K2[o]));
  return n;
})(), Ww = qw[0], Gw = qw[1], Zw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), j2 = /* @__PURE__ */ Ww.map((e, t) => e.map((n) => Zw[t][n])), V2 = /* @__PURE__ */ Gw.map((e, t) => e.map((n) => Zw[t][n])), q2 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), W2 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Up(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const oa = /* @__PURE__ */ new Uint32Array(16);
class G2 extends hu {
  h0 = 1732584193;
  h1 = -271733879;
  h2 = -1732584194;
  h3 = 271733878;
  h4 = -1009589776;
  constructor() {
    super(64, 20, 8, !0);
  }
  get() {
    const { h0: t, h1: n, h2: r, h3: i, h4: o } = this;
    return [t, n, r, i, o];
  }
  set(t, n, r, i, o) {
    this.h0 = t | 0, this.h1 = n | 0, this.h2 = r | 0, this.h3 = i | 0, this.h4 = o | 0;
  }
  process(t, n) {
    for (let p = 0; p < 16; p++, n += 4)
      oa[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = q2[p], y = W2[p], m = Ww[p], b = Gw[p], k = j2[p], S = V2[p];
      for (let E = 0; E < 16; E++) {
        const $ = Qs(r + Up(p, o, a, d) + oa[m[E]] + w, k[E]) + u | 0;
        r = u, u = d, d = Qs(a, 10) | 0, a = o, o = $;
      }
      for (let E = 0; E < 16; E++) {
        const $ = Qs(i + Up(h, s, c, l) + oa[b[E]] + y, S[E]) + f | 0;
        i = f, f = l, l = Qs(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    kn(oa);
  }
  destroy() {
    this.destroyed = !0, kn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Su = /* @__PURE__ */ Fc(() => new G2()), Z2 = BigInt(0), Uo = BigInt(1), Y2 = BigInt(2), X2 = BigInt(7), J2 = BigInt(256), Q2 = BigInt(113), Yw = [], Xw = [], Jw = [];
for (let e = 0, t = Uo, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Yw.push(2 * (5 * r + n)), Xw.push((e + 1) * (e + 2) / 2 % 64);
  let i = Z2;
  for (let o = 0; o < 7; o++)
    t = (t << Uo ^ (t >> X2) * Q2) % J2, t & Y2 && (i ^= Uo << (Uo << BigInt(o)) - Uo);
  Jw.push(i);
}
const Qw = yw(Jw, !0), ek = Qw[0], tk = Qw[1], Hp = (e, t, n) => n > 32 ? F1(e, t, n) : D1(e, t, n), Lp = (e, t, n) => n > 32 ? j1(e, t, n) : K1(e, t, n);
function nk(e, t = 24) {
  if (vn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Hp(d, l, 1) ^ n[a], f = Lp(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Xw[s], c = Hp(i, o, a), d = Lp(i, o, a), l = Yw[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= ek[r], e[1] ^= tk[r];
  }
  kn(n);
}
let rk = class eg {
  state;
  pos = 0;
  posOut = 0;
  finished = !1;
  state32;
  destroyed = !1;
  blockLen;
  suffix;
  outputLen;
  canXOF;
  enableXOF = !1;
  rounds;
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, vn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = R1(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    wp(this.state32), nk(this.state32, this.rounds), wp(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    io(this), xn(t);
    const { blockLen: n, state: r } = this, i = t.length;
    for (let o = 0; o < i; ) {
      const s = Math.min(n - this.pos, i - o);
      for (let a = 0; a < s; a++)
        r[this.pos++] ^= t[o++];
      this.pos === n && this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = !0;
    const { state: t, suffix: n, pos: r, blockLen: i } = this;
    t[r] ^= n, (n & 128) !== 0 && r === i - 1 && this.keccak(), t[i - 1] ^= 128, this.keccak();
  }
  writeInto(t) {
    io(this, !1), xn(t), this.finish();
    const n = this.state, { blockLen: r } = this;
    for (let i = 0, o = t.length; i < o; ) {
      this.posOut >= r && this.keccak();
      const s = Math.min(r - this.posOut, o - i);
      t.set(n.subarray(this.posOut, this.posOut + s), i), this.posOut += s, i += s;
    }
    return t;
  }
  xofInto(t) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(t);
  }
  xof(t) {
    return vn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (lu(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, kn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new eg(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const ik = (e, t, n, r = {}) => Fc(() => new rk(t, e, n), r), nc = /* @__PURE__ */ ik(1, 136, 32), ok = 1024 * 1024, tg = Object.getPrototypeOf(Uint8Array.prototype), sk = Object.getOwnPropertyDescriptor(tg, Symbol.toStringTag).get, ak = Object.getOwnPropertyDescriptor(tg, "byteLength").get, ck = Uint8Array.prototype.set;
function ng(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > ok) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function rg(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  ng(Math.ceil((e.length - t) / 2));
}
function Au(e) {
  if (typeof e == "string")
    return rg(e), Ke(e.startsWith("0x") ? e.slice(2) : e);
  if (sk.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = ak.call(e);
  ng(t);
  const n = new Uint8Array(t);
  return ck.call(n, e), n;
}
const Oi = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Gc(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function vl(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Et(e, ...t) {
  if (!Gc(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function ig(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  vl(e.outputLen), vl(e.blockLen);
}
function rc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function dk(e, t) {
  Et(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function zr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Gi(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function on(e, t) {
  return e << 32 - t | e >>> t;
}
function sa(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const og = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", lk = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function di(e) {
  if (Et(e), og)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += lk[e[n]];
  return t;
}
const On = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function zp(e) {
  if (e >= On._0 && e <= On._9)
    return e - On._0;
  if (e >= On.A && e <= On.F)
    return e - (On.A - 10);
  if (e >= On.a && e <= On.f)
    return e - (On.a - 10);
}
function ds(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (og)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = zp(e.charCodeAt(o)), a = zp(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function sg(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Eu(e) {
  return typeof e == "string" && (e = sg(e)), Et(e), e;
}
function Bt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Et(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let ag = class {
};
function _u(e) {
  const t = (r) => e().update(Eu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function cg(e = 32) {
  if (Oi && typeof Oi.getRandomValues == "function")
    return Oi.getRandomValues(new Uint8Array(e));
  if (Oi && typeof Oi.randomBytes == "function")
    return Uint8Array.from(Oi.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Iu = /* @__PURE__ */ BigInt(0), xl = /* @__PURE__ */ BigInt(1);
function ic(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Qr(e, t, n = "") {
  const r = Gc(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function aa(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function dg(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Iu : BigInt("0x" + e);
}
function Zc(e) {
  return dg(di(e));
}
function lg(e) {
  return Et(e), dg(di(Uint8Array.from(e).reverse()));
}
function Tu(e, t) {
  return ds(e.toString(16).padStart(t * 2, "0"));
}
function ug(e, t) {
  return Tu(e, t).reverse();
}
function mt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = ds(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Gc(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Id = (e) => typeof e == "bigint" && Iu <= e;
function uk(e, t, n) {
  return Id(e) && Id(t) && Id(n) && t <= e && e < n;
}
function fk(e, t, n, r) {
  if (!uk(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function fg(e) {
  let t;
  for (t = 0; e > Iu; e >>= xl, t += 1)
    ;
  return t;
}
const Bs = (e) => (xl << BigInt(e)) - xl;
function pk(e, t, n) {
  if (typeof e != "number" || e < 2)
    throw new Error("hashLen must be a number");
  if (typeof t != "number" || t < 2)
    throw new Error("qByteLen must be a number");
  if (typeof n != "function")
    throw new Error("hmacFn must be a function");
  const r = (p) => new Uint8Array(p), i = (p) => Uint8Array.of(p);
  let o = r(e), s = r(e), a = 0;
  const c = () => {
    o.fill(1), s.fill(0), a = 0;
  }, d = (...p) => n(s, o, ...p), l = (p = r(0)) => {
    s = d(i(0), p), o = d(), p.length !== 0 && (s = d(i(1), p), o = d());
  }, u = () => {
    if (a++ >= 1e3)
      throw new Error("drbg: tried 1000 values");
    let p = 0;
    const h = [];
    for (; p < t; ) {
      o = d();
      const w = o.slice();
      h.push(w), p += o.length;
    }
    return Bt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let w;
    for (; !(w = h(u())); )
      l();
    return c(), w;
  };
}
function Pu(e, t, n = {}) {
  if (!e || typeof e != "object")
    throw new Error("expected valid options object");
  function r(i, o, s) {
    const a = e[i];
    if (s && a === void 0)
      return;
    const c = typeof a;
    if (c !== o || a === null)
      throw new Error(`param "${i}" is invalid: expected ${o}, got ${c}`);
  }
  Object.entries(t).forEach(([i, o]) => r(i, o, !1)), Object.entries(n).forEach(([i, o]) => r(i, o, !0));
}
function Np(e) {
  const t = /* @__PURE__ */ new WeakMap();
  return (n, ...r) => {
    const i = t.get(n);
    if (i !== void 0)
      return i;
    const o = e(n, ...r);
    return t.set(n, o), o;
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const vt = BigInt(0), yt = BigInt(1), ei = /* @__PURE__ */ BigInt(2), pg = /* @__PURE__ */ BigInt(3), hg = /* @__PURE__ */ BigInt(4), yg = /* @__PURE__ */ BigInt(5), hk = /* @__PURE__ */ BigInt(7), wg = /* @__PURE__ */ BigInt(8), yk = /* @__PURE__ */ BigInt(9), gg = /* @__PURE__ */ BigInt(16);
function Ot(e, t) {
  const n = e % t;
  return n >= vt ? n : t + n;
}
function It(e, t, n) {
  let r = e;
  for (; t-- > vt; )
    r *= r, r %= n;
  return r;
}
function Mp(e, t) {
  if (e === vt)
    throw new Error("invert: expected non-zero number");
  if (t <= vt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Ot(e, t), r = t, i = vt, o = yt;
  for (; n !== vt; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== yt)
    throw new Error("invert: does not exist");
  return Ot(i, t);
}
function Ou(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function mg(e, t) {
  const n = (e.ORDER + yt) / hg, r = e.pow(t, n);
  return Ou(e, r, t), r;
}
function wk(e, t) {
  const n = (e.ORDER - yg) / wg, r = e.mul(t, ei), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, ei), i), a = e.mul(o, e.sub(s, e.ONE));
  return Ou(e, a, t), a;
}
function gk(e) {
  const t = Rs(e), n = bg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + hk) / gg;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const w = a.eql(a.sqr(l), c), y = a.cmov(d, l, w);
    return Ou(a, y, c), y;
  };
}
function bg(e) {
  if (e < pg)
    throw new Error("sqrt is not defined for small field");
  let t = e - yt, n = 0;
  for (; t % ei === vt; )
    t /= ei, n++;
  let r = ei;
  const i = Rs(e);
  for (; Dp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return mg;
  let o = i.pow(r, t);
  const s = (t + yt) / ei;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Dp(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (h++, w = c.sqr(w), h === l)
          throw new Error("Cannot find square root");
      const y = yt << BigInt(l - h - 1), m = c.pow(u, y);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function mk(e) {
  return e % hg === pg ? mg : e % wg === yg ? wk : e % gg === yk ? gk(e) : bg(e);
}
const bk = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function vk(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = bk.reduce((r, i) => (r[i] = "function", r), t);
  return Pu(e, n), e;
}
function xk(e, t, n) {
  if (n < vt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === vt)
    return e.ONE;
  if (n === yt)
    return t;
  let r = e.ONE, i = t;
  for (; n > vt; )
    n & yt && (r = e.mul(r, i)), i = e.sqr(i), n >>= yt;
  return r;
}
function vg(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function Dp(e, t) {
  const n = (e.ORDER - yt) / ei, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function xg(e, t) {
  t !== void 0 && vl(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Rs(e, t, n = !1, r = {}) {
  if (e <= vt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = xg(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Bs(c),
    ZERO: vt,
    ONE: yt,
    allowedLengths: a,
    create: (f) => Ot(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return vt <= f && f < e;
    },
    is0: (f) => f === vt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & yt) === yt,
    neg: (f) => Ot(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => Ot(f * f, e),
    add: (f, p) => Ot(f + p, e),
    sub: (f, p) => Ot(f - p, e),
    mul: (f, p) => Ot(f * p, e),
    pow: (f, p) => xk(u, f, p),
    div: (f, p) => Ot(f * Mp(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => Mp(f, e),
    sqrt: o || ((f) => (l || (l = mk(e)), l(u, f))),
    toBytes: (f) => n ? ug(f, d) : Tu(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? lg(f) : Zc(f);
      if (s && (h = Ot(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => vg(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function kg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Sg(e) {
  const t = kg(e);
  return t + Math.ceil(t / 2);
}
function kk(e, t, n = !1) {
  const r = e.length, i = kg(t), o = Sg(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? lg(e) : Zc(e), a = Ot(s, t - yt) + yt;
  return n ? ug(a, i) : Tu(a, i);
}
function Sk(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function Ak(e, t, n) {
  return e & t ^ ~e & n;
}
function Ek(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Bu = class extends ag {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Gi(this.buffer);
  }
  update(t) {
    rc(this), t = Eu(t), Et(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Gi(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    rc(this), dk(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, zr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    Sk(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Gi(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      a.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: s, pos: a } = this;
    return t.destroyed = s, t.finished = o, t.length = i, t.pos = a, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const fr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), nt = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]), ca = /* @__PURE__ */ BigInt(2 ** 32 - 1), Kp = /* @__PURE__ */ BigInt(32);
function _k(e, t = !1) {
  return t ? { h: Number(e & ca), l: Number(e >> Kp & ca) } : { h: Number(e >> Kp & ca) | 0, l: Number(e & ca) | 0 };
}
function Ik(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = _k(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Fp = (e, t, n) => e >>> n, jp = (e, t, n) => e << 32 - n | t >>> n, Bi = (e, t, n) => e >>> n | t << 32 - n, Ri = (e, t, n) => e << 32 - n | t >>> n, da = (e, t, n) => e << 64 - n | t >>> n - 32, la = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Bn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const Tk = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), Pk = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, Ok = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Bk = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Rk = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Ck = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, $k = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), pr = /* @__PURE__ */ new Uint32Array(64);
let Uk = class extends Bu {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = fr[0] | 0, this.B = fr[1] | 0, this.C = fr[2] | 0, this.D = fr[3] | 0, this.E = fr[4] | 0, this.F = fr[5] | 0, this.G = fr[6] | 0, this.H = fr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: s, G: a, H: c } = this;
    return [t, n, r, i, o, s, a, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = s | 0, this.G = a | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      pr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = pr[u - 15], p = pr[u - 2], h = on(f, 7) ^ on(f, 18) ^ f >>> 3, w = on(p, 17) ^ on(p, 19) ^ p >>> 10;
      pr[u] = w + pr[u - 7] + h + pr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = on(a, 6) ^ on(a, 11) ^ on(a, 25), p = l + f + Ak(a, c, d) + $k[u] + pr[u] | 0, w = (on(r, 2) ^ on(r, 13) ^ on(r, 22)) + Ek(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    zr(pr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), zr(this.buffer);
  }
};
const Ag = Ik([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((e) => BigInt(e))), Hk = Ag[0], Lk = Ag[1], hr = /* @__PURE__ */ new Uint32Array(80), yr = /* @__PURE__ */ new Uint32Array(80);
let zk = class extends Bu {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = nt[0] | 0, this.Al = nt[1] | 0, this.Bh = nt[2] | 0, this.Bl = nt[3] | 0, this.Ch = nt[4] | 0, this.Cl = nt[5] | 0, this.Dh = nt[6] | 0, this.Dl = nt[7] | 0, this.Eh = nt[8] | 0, this.El = nt[9] | 0, this.Fh = nt[10] | 0, this.Fl = nt[11] | 0, this.Gh = nt[12] | 0, this.Gl = nt[13] | 0, this.Hh = nt[14] | 0, this.Hl = nt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let k = 0; k < 16; k++, n += 4)
      hr[k] = t.getUint32(n), yr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = hr[k - 15] | 0, E = yr[k - 15] | 0, $ = Bi(S, E, 1) ^ Bi(S, E, 8) ^ Fp(S, E, 7), U = Ri(S, E, 1) ^ Ri(S, E, 8) ^ jp(S, E, 7), H = hr[k - 2] | 0, R = yr[k - 2] | 0, z = Bi(H, R, 19) ^ da(H, R, 61) ^ Fp(H, R, 6), K = Ri(H, R, 19) ^ la(H, R, 61) ^ jp(H, R, 6), T = Ok(U, K, yr[k - 7], yr[k - 16]), I = Bk(T, $, z, hr[k - 7], hr[k - 16]);
      hr[k] = I | 0, yr[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: b } = this;
    for (let k = 0; k < 80; k++) {
      const S = Bi(u, f, 14) ^ Bi(u, f, 18) ^ da(u, f, 41), E = Ri(u, f, 14) ^ Ri(u, f, 18) ^ la(u, f, 41), $ = u & p ^ ~u & w, U = f & h ^ ~f & y, H = Rk(b, E, U, Lk[k], yr[k]), R = Ck(H, m, S, $, Hk[k], hr[k]), z = H | 0, K = Bi(r, i, 28) ^ da(r, i, 34) ^ da(r, i, 39), T = Ri(r, i, 28) ^ la(r, i, 34) ^ la(r, i, 39), I = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, b = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Bn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = Tk(z, T, x);
      r = Pk(v, R, K, I), i = v | 0;
    }
    ({ h: r, l: i } = Bn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Bn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Bn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Bn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Bn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Bn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Bn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: b } = Bn(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, b);
  }
  roundClean() {
    zr(hr, yr);
  }
  destroy() {
    zr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Ru = /* @__PURE__ */ _u(() => new Uk()), Vp = /* @__PURE__ */ _u(() => new zk());
let Eg = class extends ag {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, ig(t);
    const r = Eu(n);
    if (this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const i = this.blockLen, o = new Uint8Array(i);
    o.set(r.length > i ? t.create().update(r).digest() : r);
    for (let s = 0; s < o.length; s++)
      o[s] ^= 54;
    this.iHash.update(o), this.oHash = t.create();
    for (let s = 0; s < o.length; s++)
      o[s] ^= 106;
    this.oHash.update(o), zr(o);
  }
  update(t) {
    return rc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    rc(this), Et(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t || (t = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: s, outputLen: a } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = s, t.outputLen = a, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
};
const oc = (e, t, n) => new Eg(e, t).update(n).digest();
oc.create = (e, t) => new Eg(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ao = BigInt(0), ti = BigInt(1);
function sc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Td(e, t) {
  const n = vg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function _g(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Pd(e, t) {
  _g(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Bs(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function qp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ti);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function Nk(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function Mk(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Od = /* @__PURE__ */ new WeakMap(), Ig = /* @__PURE__ */ new WeakMap();
function Bd(e) {
  return Ig.get(e) || 1;
}
function Wp(e) {
  if (e !== ao)
    throw new Error("invalid wNAF");
}
class Dk {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > ao; )
      n & ti && (r = r.add(i)), i = i.double(), n >>= ti;
    return r;
  }
  /**
   * Creates a wNAF precomputation window. Used for caching.
   * Default window size is set by `utils.precompute()` and is equal to 8.
   * Number of precomputed points depends on the curve size:
   * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
   * - 𝑊 is the window size
   * - 𝑛 is the bitlength of the curve order.
   * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
   * @param point Point instance
   * @param W window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(t, n) {
    const { windows: r, windowSize: i } = Pd(n, this.bits), o = [];
    let s = t, a = s;
    for (let c = 0; c < r; c++) {
      a = s, o.push(a);
      for (let d = 1; d < i; d++)
        a = a.add(s), o.push(a);
      s = a.double();
    }
    return o;
  }
  /**
   * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
   * More compact implementation:
   * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
   * @returns real and fake (for const-time) points
   */
  wNAF(t, n, r) {
    if (!this.Fn.isValid(r))
      throw new Error("invalid scalar");
    let i = this.ZERO, o = this.BASE;
    const s = Pd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = qp(r, a, s);
      r = c, l ? o = o.add(sc(f, n[p])) : i = i.add(sc(u, n[d]));
    }
    return Wp(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Pd(t, this.bits);
    for (let s = 0; s < o.windows && r !== ao; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = qp(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Wp(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Od.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Od.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Bd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Bd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    _g(n, this.bits), Ig.set(t, n), Od.delete(t);
  }
  hasCache(t) {
    return Bd(t) !== 1;
  }
}
function Kk(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > ao || r > ao; )
    n & ti && (o = o.add(i)), r & ti && (s = s.add(i)), i = i.double(), n >>= ti, r >>= ti;
  return { p1: o, p2: s };
}
function Fk(e, t, n, r) {
  Nk(n, e), Mk(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = fg(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = Bs(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
  let f = s;
  for (let p = u; p >= 0; p -= c) {
    l.fill(s);
    for (let w = 0; w < o; w++) {
      const y = r[w], m = Number(y >> BigInt(p) & d);
      l[m] = l[m].add(n[w]);
    }
    let h = s;
    for (let w = l.length - 1, y = s; w > 0; w--)
      y = y.add(l[w]), h = h.add(y);
    if (f = f.add(h), p !== 0)
      for (let w = 0; w < c; w++)
        f = f.double();
  }
  return f;
}
function Gp(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return vk(t), t;
  } else
    return Rs(e, { isLE: n });
}
function jk(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > ao))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Gp(t.p, n.Fp, r), o = Gp(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Zp = (e, t) => (e + (e >= 0 ? t : -t) / Tg) / t;
function Vk(e, t, n) {
  const [[r, i], [o, s]] = t, a = Zp(s * e, n), c = Zp(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Dn, f = l < Dn;
  u && (d = -d), f && (l = -l);
  const p = Bs(Math.ceil(fg(n) / 2)) + Zi;
  if (d < Dn || d >= p || l < Dn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function kl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Rd(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return ic(n.lowS, "lowS"), ic(n.prehash, "prehash"), n.format !== void 0 && kl(n.format), n;
}
class qk extends Error {
  constructor(t = "") {
    super(t);
  }
}
const Ln = {
  // asn.1 DER encoding utils
  Err: qk,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Ln;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = aa(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? aa(i.length / 2 | 128) : "";
      return aa(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Ln;
      let r = 0;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length < 2 || t[r++] !== e)
        throw new n("tlv.decode: wrong tlv");
      const i = t[r++], o = !!(i & 128);
      let s = 0;
      if (!o)
        s = i;
      else {
        const c = i & 127;
        if (!c)
          throw new n("tlv.decode(long): indefinite length not supported");
        if (c > 4)
          throw new n("tlv.decode(long): byte length is too big");
        const d = t.subarray(r, r + c);
        if (d.length !== c)
          throw new n("tlv.decode: length bytes not complete");
        if (d[0] === 0)
          throw new n("tlv.decode(long): zero leftmost byte");
        for (const l of d)
          s = s << 8 | l;
        if (r += c, s < 128)
          throw new n("tlv.decode(long): not minimal encoding");
      }
      const a = t.subarray(r, r + s);
      if (a.length !== s)
        throw new n("tlv.decode: wrong value length");
      return { v: a, l: t.subarray(r + s) };
    }
  },
  // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
  // since we always use positive integers here. It must always be empty:
  // - add zero byte if exists
  // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
  _int: {
    encode(e) {
      const { Err: t } = Ln;
      if (e < Dn)
        throw new t("integer: negative integers are not allowed");
      let n = aa(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Ln;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Zc(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Ln, i = mt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Ln, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, Dn = BigInt(0), Zi = BigInt(1), Tg = BigInt(2), ua = BigInt(3), Wk = BigInt(4);
function Di(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = mt("private key", t);
    try {
      r = e.fromBytes(i);
    } catch {
      throw new Error(`invalid private key: expected ui8a of size ${n}, got ${typeof t}`);
    }
  }
  if (!e.isValidNot0(r))
    throw new Error("invalid private key: out of range [1..N-1]");
  return r;
}
function Gk(e, t = {}) {
  const n = jk("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Pu(t, {}, {
    allowInfinityPoint: "boolean",
    clearCofactor: "function",
    isTorsionFree: "function",
    fromBytes: "function",
    toBytes: "function",
    endo: "object",
    wrapPrivateKey: "boolean"
  });
  const { endo: c } = t;
  if (c && (!r.is0(o.a) || typeof c.beta != "bigint" || !Array.isArray(c.basises)))
    throw new Error('invalid endo: expected "beta": bigint and "basises": array');
  const d = Og(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(T, I, x) {
    const { x: v, y: A } = I.toAffine(), O = r.toBytes(v);
    if (ic(x, "isCompressed"), x) {
      l();
      const _ = !r.isOdd(A);
      return Bt(Pg(_), O);
    } else
      return Bt(Uint8Array.of(4), O, r.toBytes(A));
  }
  function f(T) {
    Qr(T, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: x } = d, v = T.length, A = T[0], O = T.subarray(1);
    if (v === I && (A === 2 || A === 3)) {
      const _ = r.fromBytes(O);
      if (!r.isValid(_))
        throw new Error("bad point: is not on curve, wrong x");
      const P = w(_);
      let B;
      try {
        B = r.sqrt(P);
      } catch (M) {
        const N = M instanceof Error ? ": " + M.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + N);
      }
      l();
      const C = r.isOdd(B);
      return (A & 1) === 1 !== C && (B = r.neg(B)), { x: _, y: B };
    } else if (v === x && A === 4) {
      const _ = r.BYTES, P = r.fromBytes(O.subarray(0, _)), B = r.fromBytes(O.subarray(_, _ * 2));
      if (!y(P, B))
        throw new Error("bad point: is not on curve");
      return { x: P, y: B };
    } else
      throw new Error(`bad point: got length ${v}, expected compressed=${I} or uncompressed=${x}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function w(T) {
    const I = r.sqr(T), x = r.mul(I, T);
    return r.add(r.add(x, r.mul(T, o.a)), o.b);
  }
  function y(T, I) {
    const x = r.sqr(I), v = w(T);
    return r.eql(x, v);
  }
  if (!y(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, ua), Wk), b = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, b)))
    throw new Error("bad curve params: a or b");
  function k(T, I, x = !1) {
    if (!r.isValid(I) || x && r.is0(I))
      throw new Error(`bad point coordinate ${T}`);
    return I;
  }
  function S(T) {
    if (!(T instanceof R))
      throw new Error("ProjectivePoint expected");
  }
  function E(T) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return Vk(T, c.basises, i.ORDER);
  }
  const $ = Np((T, I) => {
    const { X: x, Y: v, Z: A } = T;
    if (r.eql(A, r.ONE))
      return { x, y: v };
    const O = T.is0();
    I == null && (I = O ? r.ONE : r.inv(A));
    const _ = r.mul(x, I), P = r.mul(v, I), B = r.mul(A, I);
    if (O)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(B, r.ONE))
      throw new Error("invZ was invalid");
    return { x: _, y: P };
  }), U = Np((T) => {
    if (T.is0()) {
      if (t.allowInfinityPoint && !r.is0(T.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: I, y: x } = T.toAffine();
    if (!r.isValid(I) || !r.isValid(x))
      throw new Error("bad point: x or y not field elements");
    if (!y(I, x))
      throw new Error("bad point: equation left != right");
    if (!T.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function H(T, I, x, v, A) {
    return x = new R(r.mul(x.X, T), x.Y, x.Z), I = sc(v, I), x = sc(A, x), I.add(x);
  }
  class R {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(I, x, v) {
      this.X = k("x", I), this.Y = k("y", x, !0), this.Z = k("z", v), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x, y: v } = I || {};
      if (!I || !r.isValid(x) || !r.isValid(v))
        throw new Error("invalid affine point");
      if (I instanceof R)
        throw new Error("projective point not allowed");
      return r.is0(x) && r.is0(v) ? R.ZERO : new R(x, v, r.ONE);
    }
    static fromBytes(I) {
      const x = R.fromAffine(h(Qr(I, void 0, "point")));
      return x.assertValidity(), x;
    }
    static fromHex(I) {
      return R.fromBytes(mt("pointHex", I));
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    /**
     *
     * @param windowSize
     * @param isLazy true will defer table computation until the first multiplication
     * @returns
     */
    precompute(I = 8, x = !0) {
      return K.createCache(this, I), x || this.multiply(ua), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      U(this);
    }
    hasEvenY() {
      const { y: I } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(I);
    }
    /** Compare one point to another. */
    equals(I) {
      S(I);
      const { X: x, Y: v, Z: A } = this, { X: O, Y: _, Z: P } = I, B = r.eql(r.mul(x, P), r.mul(O, A)), C = r.eql(r.mul(v, P), r.mul(_, A));
      return B && C;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new R(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: I, b: x } = o, v = r.mul(x, ua), { X: A, Y: O, Z: _ } = this;
      let P = r.ZERO, B = r.ZERO, C = r.ZERO, L = r.mul(A, A), M = r.mul(O, O), N = r.mul(_, _), F = r.mul(A, O);
      return F = r.add(F, F), C = r.mul(A, _), C = r.add(C, C), P = r.mul(I, C), B = r.mul(v, N), B = r.add(P, B), P = r.sub(M, B), B = r.add(M, B), B = r.mul(P, B), P = r.mul(F, P), C = r.mul(v, C), N = r.mul(I, N), F = r.sub(L, N), F = r.mul(I, F), F = r.add(F, C), C = r.add(L, L), L = r.add(C, L), L = r.add(L, N), L = r.mul(L, F), B = r.add(B, L), N = r.mul(O, _), N = r.add(N, N), L = r.mul(N, F), P = r.sub(P, L), C = r.mul(N, M), C = r.add(C, C), C = r.add(C, C), new R(P, B, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      S(I);
      const { X: x, Y: v, Z: A } = this, { X: O, Y: _, Z: P } = I;
      let B = r.ZERO, C = r.ZERO, L = r.ZERO;
      const M = o.a, N = r.mul(o.b, ua);
      let F = r.mul(x, O), j = r.mul(v, _), W = r.mul(A, P), D = r.add(x, v), G = r.add(O, _);
      D = r.mul(D, G), G = r.add(F, j), D = r.sub(D, G), G = r.add(x, A);
      let Z = r.add(O, P);
      return G = r.mul(G, Z), Z = r.add(F, W), G = r.sub(G, Z), Z = r.add(v, A), B = r.add(_, P), Z = r.mul(Z, B), B = r.add(j, W), Z = r.sub(Z, B), L = r.mul(M, G), B = r.mul(N, W), L = r.add(B, L), B = r.sub(j, L), L = r.add(j, L), C = r.mul(B, L), j = r.add(F, F), j = r.add(j, F), W = r.mul(M, W), G = r.mul(N, G), j = r.add(j, W), W = r.sub(F, W), W = r.mul(M, W), G = r.add(G, W), F = r.mul(j, G), C = r.add(C, F), F = r.mul(Z, G), B = r.mul(D, B), B = r.sub(B, F), F = r.mul(D, j), L = r.mul(Z, L), L = r.add(L, F), new R(B, C, L);
    }
    subtract(I) {
      return this.add(I.negate());
    }
    is0() {
      return this.equals(R.ZERO);
    }
    /**
     * Constant time multiplication.
     * Uses wNAF method. Windowed method may be 10% faster,
     * but takes 2x longer to generate and consumes 2x memory.
     * Uses precomputes when available.
     * Uses endomorphism for Koblitz curves.
     * @param scalar by which the point would be multiplied
     * @returns New point
     */
    multiply(I) {
      const { endo: x } = t;
      if (!i.isValidNot0(I))
        throw new Error("invalid scalar: out of range");
      let v, A;
      const O = (_) => K.cached(this, _, (P) => Td(R, P));
      if (x) {
        const { k1neg: _, k1: P, k2neg: B, k2: C } = E(I), { p: L, f: M } = O(P), { p: N, f: F } = O(C);
        A = M.add(F), v = H(x.beta, L, N, _, B);
      } else {
        const { p: _, f: P } = O(I);
        v = _, A = P;
      }
      return Td(R, [v, A])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: x } = t, v = this;
      if (!i.isValid(I))
        throw new Error("invalid scalar: out of range");
      if (I === Dn || v.is0())
        return R.ZERO;
      if (I === Zi)
        return v;
      if (K.hasCache(this))
        return this.multiply(I);
      if (x) {
        const { k1neg: A, k1: O, k2neg: _, k2: P } = E(I), { p1: B, p2: C } = Kk(R, v, O, P);
        return H(x.beta, B, C, A, _);
      } else
        return K.unsafe(v, I);
    }
    multiplyAndAddUnsafe(I, x, v) {
      const A = this.multiplyUnsafe(x).add(I.multiplyUnsafe(v));
      return A.is0() ? void 0 : A;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      return $(this, I);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return s === Zi ? !0 : I ? I(R, this) : K.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return s === Zi ? this : I ? I(R, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(I = !0) {
      return ic(I, "isCompressed"), this.assertValidity(), p(R, this, I);
    }
    toHex(I = !0) {
      return di(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
    // TODO: remove
    get px() {
      return this.X;
    }
    get py() {
      return this.X;
    }
    get pz() {
      return this.Z;
    }
    toRawBytes(I = !0) {
      return this.toBytes(I);
    }
    _setWindowSize(I) {
      this.precompute(I);
    }
    static normalizeZ(I) {
      return Td(R, I);
    }
    static msm(I, x) {
      return Fk(R, i, I, x);
    }
    static fromPrivateKey(I) {
      return R.BASE.multiply(Di(i, I));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const z = i.BITS, K = new Dk(R, t.endo ? Math.ceil(z / 2) : z);
  return R.BASE.precompute(8), R;
}
function Pg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Og(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function Zk(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || cg, i = Object.assign(Og(e.Fp, n), { seed: Sg(n.ORDER) });
  function o(p) {
    try {
      return !!Di(n, p);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: w, publicKeyUncompressed: y } = i;
    try {
      const m = p.length;
      return h === !0 && m !== w || h === !1 && m !== y ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p = r(i.seed)) {
    return kk(Qr(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Di(n, p)).toBytes(h);
  }
  function d(p) {
    const h = a(p);
    return { secretKey: h, publicKey: c(h) };
  }
  function l(p) {
    if (typeof p == "bigint")
      return !1;
    if (p instanceof e)
      return !0;
    const { secretKey: h, publicKey: w, publicKeyUncompressed: y } = i;
    if (n.allowedLengths || h === w)
      return;
    const m = mt("key", p).length;
    return m === w || m === y;
  }
  function u(p, h, w = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const y = Di(n, p);
    return e.fromHex(h).multiply(y).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Di(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function Yk(e, t, n = {}) {
  ig(t), Pu(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || cg, i = n.hmac || ((x, ...v) => oc(t, x, Bt(...v))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = Zk(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function y(x) {
    const v = a >> Zi;
    return x > v;
  }
  function m(x, v) {
    if (!s.isValidNot0(v))
      throw new Error(`invalid signature ${x}: out of range 1..Point.Fn.ORDER`);
    return v;
  }
  function b(x, v) {
    kl(v);
    const A = p.signature, O = v === "compact" ? A : v === "recovered" ? A + 1 : void 0;
    return Qr(x, O, `${v} signature`);
  }
  class k {
    constructor(v, A, O) {
      this.r = m("r", v), this.s = m("s", A), O != null && (this.recovery = O), Object.freeze(this);
    }
    static fromBytes(v, A = w) {
      b(v, A);
      let O;
      if (A === "der") {
        const { r: C, s: L } = Ln.toSig(Qr(v));
        return new k(C, L);
      }
      A === "recovered" && (O = v[0], A = "compact", v = v.subarray(1));
      const _ = s.BYTES, P = v.subarray(0, _), B = v.subarray(_, _ * 2);
      return new k(s.fromBytes(P), s.fromBytes(B), O);
    }
    static fromHex(v, A) {
      return this.fromBytes(ds(v), A);
    }
    addRecoveryBit(v) {
      return new k(this.r, this.s, v);
    }
    recoverPublicKey(v) {
      const A = o.ORDER, { r: O, s: _, recovery: P } = this;
      if (P == null || ![0, 1, 2, 3].includes(P))
        throw new Error("recovery id invalid");
      if (a * Tg < A && P > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const C = P === 2 || P === 3 ? O + a : O;
      if (!o.isValid(C))
        throw new Error("recovery id 2 or 3 invalid");
      const L = o.toBytes(C), M = e.fromBytes(Bt(Pg((P & 1) === 0), L)), N = s.inv(C), F = E(mt("msgHash", v)), j = s.create(-F * N), W = s.create(_ * N), D = e.BASE.multiplyUnsafe(j).add(M.multiplyUnsafe(W));
      if (D.is0())
        throw new Error("point at infinify");
      return D.assertValidity(), D;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return y(this.s);
    }
    toBytes(v = w) {
      if (kl(v), v === "der")
        return ds(Ln.hexFromSig(this));
      const A = s.toBytes(this.r), O = s.toBytes(this.s);
      if (v === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Bt(Uint8Array.of(this.recovery), A, O);
      }
      return Bt(A, O);
    }
    toHex(v) {
      return di(this.toBytes(v));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(v) {
      return k.fromBytes(mt("sig", v), "compact");
    }
    static fromDER(v) {
      return k.fromBytes(mt("sig", v), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new k(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return di(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return di(this.toBytes("compact"));
    }
  }
  const S = n.bits2int || function(v) {
    if (v.length > 8192)
      throw new Error("input is too large");
    const A = Zc(v), O = v.length * 8 - c;
    return O > 0 ? A >> BigInt(O) : A;
  }, E = n.bits2int_modN || function(v) {
    return s.create(S(v));
  }, $ = Bs(c);
  function U(x) {
    return fk("num < 2^" + c, x, Dn, $), s.toBytes(x);
  }
  function H(x, v) {
    return Qr(x, void 0, "message"), v ? Qr(t(x), void 0, "prehashed message") : x;
  }
  function R(x, v, A) {
    if (["recovered", "canonical"].some((j) => j in A))
      throw new Error("sign() legacy options not supported");
    const { lowS: O, prehash: _, extraEntropy: P } = Rd(A, h);
    x = H(x, _);
    const B = E(x), C = Di(s, v), L = [U(C), U(B)];
    if (P != null && P !== !1) {
      const j = P === !0 ? r(p.secretKey) : P;
      L.push(mt("extraEntropy", j));
    }
    const M = Bt(...L), N = B;
    function F(j) {
      const W = S(j);
      if (!s.isValidNot0(W))
        return;
      const D = s.inv(W), G = e.BASE.multiply(W).toAffine(), Z = s.create(G.x);
      if (Z === Dn)
        return;
      const ae = s.create(D * s.create(N + Z * C));
      if (ae === Dn)
        return;
      let se = (G.x === Z ? 0 : 2) | Number(G.y & Zi), $e = ae;
      return O && y(ae) && ($e = s.neg(ae), se ^= 1), new k(Z, $e, se);
    }
    return { seed: M, k2sig: F };
  }
  function z(x, v, A = {}) {
    x = mt("message", x);
    const { seed: O, k2sig: _ } = R(x, v, A);
    return pk(t.outputLen, s.BYTES, i)(O, _);
  }
  function K(x) {
    let v;
    const A = typeof x == "string" || Gc(x), O = !A && x !== null && typeof x == "object" && typeof x.r == "bigint" && typeof x.s == "bigint";
    if (!A && !O)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (O)
      v = new k(x.r, x.s);
    else if (A) {
      try {
        v = k.fromBytes(mt("sig", x), "der");
      } catch (_) {
        if (!(_ instanceof Ln.Err))
          throw _;
      }
      if (!v)
        try {
          v = k.fromBytes(mt("sig", x), "compact");
        } catch {
          return !1;
        }
    }
    return v || !1;
  }
  function T(x, v, A, O = {}) {
    const { lowS: _, prehash: P, format: B } = Rd(O, h);
    if (A = mt("publicKey", A), v = H(mt("message", v), P), "strict" in O)
      throw new Error("options.strict was renamed to lowS");
    const C = B === void 0 ? K(x) : k.fromBytes(mt("sig", x), B);
    if (C === !1)
      return !1;
    try {
      const L = e.fromBytes(A);
      if (_ && C.hasHighS())
        return !1;
      const { r: M, s: N } = C, F = E(v), j = s.inv(N), W = s.create(F * j), D = s.create(M * j), G = e.BASE.multiplyUnsafe(W).add(L.multiplyUnsafe(D));
      return G.is0() ? !1 : s.create(G.x) === M;
    } catch {
      return !1;
    }
  }
  function I(x, v, A = {}) {
    const { prehash: O } = Rd(A, h);
    return v = H(v, O), k.fromBytes(x, "recovered").recoverPublicKey(v).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: z,
    verify: T,
    recoverPublicKey: I,
    Signature: k,
    hash: t
  });
}
function Xk(e) {
  const t = {
    a: e.a,
    b: e.b,
    p: e.Fp.ORDER,
    n: e.n,
    h: e.h,
    Gx: e.Gx,
    Gy: e.Gy
  }, n = e.Fp;
  let r = e.allowedPrivateKeyLengths ? Array.from(new Set(e.allowedPrivateKeyLengths.map((s) => Math.ceil(s / 2)))) : void 0;
  const i = Rs(t.n, {
    BITS: e.nBitLength,
    allowedLengths: r,
    modFromBytes: e.wrapPrivateKey
  }), o = {
    Fp: n,
    Fn: i,
    allowInfinityPoint: e.allowInfinityPoint,
    endo: e.endo,
    isTorsionFree: e.isTorsionFree,
    clearCofactor: e.clearCofactor,
    fromBytes: e.fromBytes,
    toBytes: e.toBytes
  };
  return { CURVE: t, curveOpts: o };
}
function Jk(e) {
  const { CURVE: t, curveOpts: n } = Xk(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function Qk(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, xg(n.Fn.ORDER, n.Fn.BITS))
  });
}
function eS(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = Jk(e), o = Gk(t, n), s = Yk(o, r, i);
  return Qk(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function tS(e, t) {
  const n = (r) => eS({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Cu = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, nS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Yp = /* @__PURE__ */ BigInt(2);
function rS(e) {
  const t = Cu.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = It(l, n, t) * l % t, f = It(u, n, t) * l % t, p = It(f, Yp, t) * d % t, h = It(p, i, t) * p % t, w = It(h, o, t) * h % t, y = It(w, a, t) * w % t, m = It(y, c, t) * y % t, b = It(m, a, t) * w % t, k = It(b, n, t) * l % t, S = It(k, s, t) * h % t, E = It(S, r, t) * d % t, $ = It(E, Yp, t);
  if (!Sl.eql(Sl.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const Sl = Rs(Cu.p, { sqrt: rS }), $n = tS({ ...Cu, Fp: Sl, lowS: !0, endo: nS }, Ru), iS = /* @__PURE__ */ Uint8Array.from([
  7,
  4,
  13,
  1,
  10,
  6,
  15,
  3,
  12,
  0,
  9,
  5,
  2,
  14,
  11,
  8
]), Bg = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), oS = Bg.map((e) => (9 * e + 5) % 16), Rg = /* @__PURE__ */ (() => {
  const n = [[Bg], [oS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => iS[o]));
  return n;
})(), Cg = Rg[0], $g = Rg[1], Ug = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), sS = /* @__PURE__ */ Cg.map((e, t) => e.map((n) => Ug[t][n])), aS = /* @__PURE__ */ $g.map((e, t) => e.map((n) => Ug[t][n])), cS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), dS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Xp(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const fa = /* @__PURE__ */ new Uint32Array(16);
class lS extends Bu {
  constructor() {
    super(64, 20, 8, !0), this.h0 = 1732584193, this.h1 = -271733879, this.h2 = -1732584194, this.h3 = 271733878, this.h4 = -1009589776;
  }
  get() {
    const { h0: t, h1: n, h2: r, h3: i, h4: o } = this;
    return [t, n, r, i, o];
  }
  set(t, n, r, i, o) {
    this.h0 = t | 0, this.h1 = n | 0, this.h2 = r | 0, this.h3 = i | 0, this.h4 = o | 0;
  }
  process(t, n) {
    for (let p = 0; p < 16; p++, n += 4)
      fa[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = cS[p], y = dS[p], m = Cg[p], b = $g[p], k = sS[p], S = aS[p];
      for (let E = 0; E < 16; E++) {
        const $ = sa(r + Xp(p, o, a, d) + fa[m[E]] + w, k[E]) + u | 0;
        r = u, u = d, d = sa(a, 10) | 0, a = o, o = $;
      }
      for (let E = 0; E < 16; E++) {
        const $ = sa(i + Xp(h, s, c, l) + fa[b[E]] + y, S[E]) + f | 0;
        i = f, f = l, l = sa(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    zr(fa);
  }
  destroy() {
    this.destroyed = !0, zr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const uS = /* @__PURE__ */ _u(() => new lS());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ls(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Hg(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Lg(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function co(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function _o(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function ac(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function cc(e, t) {
  if (!Hg(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function $u(e, t) {
  if (!Hg(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function Yc(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Uu(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  cc("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (ac(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (ac(i), i.map((o) => {
      co("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Hu(e = "") {
  return co("join", e), {
    encode: (t) => (cc("join.decode", t), t.join(e)),
    decode: (t) => (co("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function fS(e, t = "=") {
  return _o(e), co("padding", t), {
    encode(n) {
      for (cc("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      cc("padding.decode", n);
      let r = n.length;
      if (r * e % 8)
        throw new Error("padding: invalid, string should have whole number of bytes");
      for (; r > 0 && n[r - 1] === t; r--)
        if ((r - 1) * e % 8 === 0)
          throw new Error("padding: invalid, string has too much padding");
      return n.slice(0, r);
    }
  };
}
function Al(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (ac(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (_o(a), a < 0 || a >= t)
      throw new Error(`invalid integer: ${a}`);
    return a;
  }), s = o.length;
  for (; ; ) {
    let a = 0, c = !0;
    for (let d = r; d < s; d++) {
      const l = o[d], u = t * a, f = u + l;
      if (!Number.isSafeInteger(f) || u / t !== a || f - l !== u)
        throw new Error("convertRadix: carry overflow");
      const p = f / n;
      a = f % n;
      const h = Math.floor(p);
      if (o[d] = h, !Number.isSafeInteger(h) || h * n + a !== f)
        throw new Error("convertRadix: carry overflow");
      if (c)
        h ? c = !1 : r = d;
      else continue;
    }
    if (i.push(a), c)
      break;
  }
  for (let a = 0; a < e.length - 1 && e[a] === 0; a++)
    i.push(0);
  return i.reverse();
}
const zg = (e, t) => t === 0 ? e : zg(t, e % t), dc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - zg(e, t)), Ma = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function lc(e, t, n, r) {
  if (ac(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ dc(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ dc(t, n)}`);
  let i = 0, o = 0;
  const s = Ma[t], a = Ma[n] - 1, c = [];
  for (const d of e) {
    if (_o(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = Ma[o];
    if (l === void 0)
      throw new Error("invalid carry");
    i &= l - 1;
  }
  if (i = i << n - o & a, !r && o >= t)
    throw new Error("Excess padding");
  if (!r && i > 0)
    throw new Error(`Non-zero padding: ${i}`);
  return r && o > 0 && c.push(i >>> 0), c;
}
// @__NO_SIDE_EFFECTS__
function Ng(e) {
  _o(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!ls(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Al(Array.from(n), t, e);
    },
    decode: (n) => ($u("radix.decode", n), Uint8Array.from(Al(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function Mg(e, t = !1) {
  if (_o(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ dc(8, e) > 32 || /* @__PURE__ */ dc(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!ls(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return lc(Array.from(n), 8, e, !t);
    },
    decode: (n) => ($u("radix2.decode", n), Uint8Array.from(lc(n, e, 8, t)))
  };
}
function Jp(e) {
  return Lg(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Dg(e, t) {
  return _o(e), Lg(t), {
    encode(n) {
      if (!ls(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!ls(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const pa = {
  alphabet: Uu,
  chain: Yc,
  checksum: Dg,
  convertRadix: Al,
  convertRadix2: lc,
  radix: Ng,
  radix2: Mg,
  join: Hu,
  padding: fS
}, pS = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ Yc(/* @__PURE__ */ Ng(58), /* @__PURE__ */ Uu(e), /* @__PURE__ */ Hu("")), Kg = /* @__PURE__ */ pS("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Fg = (e) => /* @__PURE__ */ Yc(Dg(4, (t) => e(e(t))), Kg), hS = Fg, El = /* @__PURE__ */ Yc(/* @__PURE__ */ Uu("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Hu("")), Qp = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Ho(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Qp.length; r++)
    (t >> r & 1) === 1 && (n ^= Qp[r]);
  return n;
}
function eh(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Ho(i) ^ s >> 5;
  }
  i = Ho(i);
  for (let o = 0; o < r; o++)
    i = Ho(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Ho(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Ho(i);
  return i ^= n, El.encode(lc([i % Ma[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function jg(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ Mg(5), r = n.decode, i = n.encode, o = Jp(r);
  function s(u, f, p = 90) {
    co("bech32.encode prefix", u), ls(f) && (f = Array.from(f)), $u("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const w = h + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const y = u.toLowerCase(), m = eh(y, f, t);
    return `${y}1${El.encode(f)}${m}`;
  }
  function a(u, f = 90) {
    co("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const h = u.toLowerCase();
    if (u !== h && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const w = h.lastIndexOf("1");
    if (w === 0 || w === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const y = h.slice(0, w), m = h.slice(w + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const b = El.decode(m).slice(0, -6), k = eh(y, b, t);
    if (!m.endsWith(k))
      throw new Error(`Invalid checksum in ${u}: expected "${k}"`);
    return { prefix: y, words: b };
  }
  const c = Jp(a);
  function d(u) {
    const { prefix: f, words: p } = a(u, !1);
    return { prefix: f, words: p, bytes: r(p) };
  }
  function l(u, f) {
    return s(u, i(f));
  }
  return {
    encode: s,
    decode: a,
    encodeFromBytes: l,
    decodeToBytes: d,
    decodeUnsafe: c,
    fromWords: r,
    fromWordsUnsafe: o,
    toWords: i
  };
}
const th = /* @__PURE__ */ jg("bech32"), nh = /* @__PURE__ */ jg("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const ha = $n.ProjectivePoint, Cd = Fg(Ru);
function rh(e) {
  Et(e);
  const t = e.length === 0 ? "0" : di(e);
  return BigInt("0x" + t);
}
function yS(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return ds(e.toString(16).padStart(64, "0"));
}
const wS = sg("Bitcoin seed"), $d = { private: 76066276, public: 76067358 }, Ud = 2147483648, gS = (e) => uS(Ru(e)), mS = (e) => Gi(e).getUint32(0, !1), ya = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Gi(t).setUint32(0, e, !1), t;
};
class Er {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return mS(this.pubHash);
  }
  get identifier() {
    return this.pubHash;
  }
  get pubKeyHash() {
    return this.pubHash;
  }
  get privateKey() {
    return this.privKeyBytes || null;
  }
  get publicKey() {
    return this.pubKey || null;
  }
  get privateExtendedKey() {
    const t = this.privateKey;
    if (!t)
      throw new Error("No private key");
    return Cd.encode(this.serialize(this.versions.private, Bt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Cd.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = $d) {
    if (Et(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = oc(Vp, wS, t);
    return new Er({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = $d) {
    const r = Cd.decode(t), i = Gi(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Er({ ...s, privateKey: a.slice(1) }) : new Er({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Er.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || $d, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!$n.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : rh(t.privateKey), this.privKeyBytes = yS(this.privKey), this.pubKey = $n.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = ha.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = gS(this.pubKey);
  }
  derive(t) {
    if (!/^[mM]'?/.test(t))
      throw new Error('Path must start with "m" or "M"');
    if (/^[mM]'?$/.test(t))
      return this;
    const n = t.replace(/^[mM]'?\//, "").split("/");
    let r = this;
    for (const i of n) {
      const o = /^(\d+)('?)$/.exec(i), s = o && o[1];
      if (!o || o.length !== 3 || typeof s != "string")
        throw new Error("invalid child index: " + i);
      let a = +s;
      if (!Number.isSafeInteger(a) || a >= Ud)
        throw new Error("Invalid index");
      o[2] === "'" && (a += Ud), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = ya(t);
    if (t >= Ud) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = Bt(new Uint8Array([0]), a, n);
    } else
      n = Bt(this.pubKey, n);
    const r = oc(Vp, this.chainCode, n), i = rh(r.slice(0, 32)), o = r.slice(32);
    if (!$n.utils.isValidPrivateKey(i))
      throw new Error("Tweak bigger than curve order");
    const s = {
      versions: this.versions,
      chainCode: o,
      depth: this.depth + 1,
      parentFingerprint: this.fingerprint,
      index: t
    };
    try {
      if (this.privateKey) {
        const a = Ot(this.privKey + i, $n.CURVE.n);
        if (!$n.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = ha.fromHex(this.pubKey).add(ha.fromPrivateKey(i));
        if (a.equals(ha.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Er(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Et(t, 32), $n.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Et(t, 32), Et(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = $n.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return $n.verify(r, t, this.publicKey);
  }
  wipePrivateData() {
    return this.privKey = void 0, this.privKeyBytes && (this.privKeyBytes.fill(0), this.privKeyBytes = void 0), this;
  }
  toJSON() {
    return {
      xpriv: this.privateExtendedKey,
      xpub: this.publicExtendedKey
    };
  }
  serialize(t, n) {
    if (!this.chainCode)
      throw new Error("No chainCode set");
    return Et(n, 33), Bt(ya(t), new Uint8Array([this.depth]), ya(this.parentFingerprint), ya(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function bS(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Qo(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Io(e, ...t) {
  if (!bS(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Vg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Qo(e.outputLen), Qo(e.blockLen);
}
function uc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function vS(e, t) {
  Io(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function yi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Da(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function sn(e, t) {
  return e << 32 - t | e >>> t;
}
function qg(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Lu(e) {
  return typeof e == "string" && (e = qg(e)), Io(e), e;
}
function ih(e) {
  return typeof e == "string" && (e = qg(e)), Io(e), e;
}
function xS(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Wg = class {
};
function Gg(e) {
  const t = (r) => e().update(Lu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Zg extends Wg {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Vg(t);
    const r = Lu(n);
    if (this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const i = this.blockLen, o = new Uint8Array(i);
    o.set(r.length > i ? t.create().update(r).digest() : r);
    for (let s = 0; s < o.length; s++)
      o[s] ^= 54;
    this.iHash.update(o), this.oHash = t.create();
    for (let s = 0; s < o.length; s++)
      o[s] ^= 106;
    this.oHash.update(o), yi(o);
  }
  update(t) {
    return uc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    uc(this), Io(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t || (t = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash: n, iHash: r, finished: i, destroyed: o, blockLen: s, outputLen: a } = this;
    return t = t, t.finished = i, t.destroyed = o, t.blockLen = s, t.outputLen = a, t.oHash = n._cloneInto(t.oHash), t.iHash = r._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
}
const Yg = (e, t, n) => new Zg(e, t).update(n).digest();
Yg.create = (e, t) => new Zg(e, t);
function kS(e, t, n, r) {
  Vg(e);
  const i = xS({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Qo(o), Qo(s), Qo(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = ih(t), d = ih(n), l = new Uint8Array(s), u = Yg.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function SS(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), yi(i), n;
}
function AS(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = kS(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Da(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const w = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let y = 1; y < i; y++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < w.length; m++)
        w[m] ^= f[m];
    }
  }
  return SS(a, c, s, d, f);
}
function ES(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function _S(e, t, n) {
  return e & t ^ ~e & n;
}
function IS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Xg = class extends Wg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Da(this.buffer);
  }
  update(t) {
    uc(this), t = Lu(t), Io(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Da(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    uc(this), vS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, yi(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    ES(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Da(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      a.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: s, pos: a } = this;
    return t.destroyed = s, t.finished = o, t.length = i, t.pos = a, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
};
const wr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), rt = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]), wa = /* @__PURE__ */ BigInt(2 ** 32 - 1), oh = /* @__PURE__ */ BigInt(32);
function TS(e, t = !1) {
  return t ? { h: Number(e & wa), l: Number(e >> oh & wa) } : { h: Number(e >> oh & wa) | 0, l: Number(e & wa) | 0 };
}
function PS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = TS(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const sh = (e, t, n) => e >>> n, ah = (e, t, n) => e << 32 - n | t >>> n, Ci = (e, t, n) => e >>> n | t << 32 - n, $i = (e, t, n) => e << 32 - n | t >>> n, ga = (e, t, n) => e << 64 - n | t >>> n - 32, ma = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Rn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const OS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), BS = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, RS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), CS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, $S = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), US = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, HS = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), gr = /* @__PURE__ */ new Uint32Array(64);
let LS = class extends Xg {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = wr[0] | 0, this.B = wr[1] | 0, this.C = wr[2] | 0, this.D = wr[3] | 0, this.E = wr[4] | 0, this.F = wr[5] | 0, this.G = wr[6] | 0, this.H = wr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: s, G: a, H: c } = this;
    return [t, n, r, i, o, s, a, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = s | 0, this.G = a | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      gr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = gr[u - 15], p = gr[u - 2], h = sn(f, 7) ^ sn(f, 18) ^ f >>> 3, w = sn(p, 17) ^ sn(p, 19) ^ p >>> 10;
      gr[u] = w + gr[u - 7] + h + gr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = sn(a, 6) ^ sn(a, 11) ^ sn(a, 25), p = l + f + _S(a, c, d) + HS[u] + gr[u] | 0, w = (sn(r, 2) ^ sn(r, 13) ^ sn(r, 22)) + IS(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    yi(gr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), yi(this.buffer);
  }
};
const Jg = PS([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((e) => BigInt(e))), zS = Jg[0], NS = Jg[1], mr = /* @__PURE__ */ new Uint32Array(80), br = /* @__PURE__ */ new Uint32Array(80);
class MS extends Xg {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = rt[0] | 0, this.Al = rt[1] | 0, this.Bh = rt[2] | 0, this.Bl = rt[3] | 0, this.Ch = rt[4] | 0, this.Cl = rt[5] | 0, this.Dh = rt[6] | 0, this.Dl = rt[7] | 0, this.Eh = rt[8] | 0, this.El = rt[9] | 0, this.Fh = rt[10] | 0, this.Fl = rt[11] | 0, this.Gh = rt[12] | 0, this.Gl = rt[13] | 0, this.Hh = rt[14] | 0, this.Hl = rt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let k = 0; k < 16; k++, n += 4)
      mr[k] = t.getUint32(n), br[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = mr[k - 15] | 0, E = br[k - 15] | 0, $ = Ci(S, E, 1) ^ Ci(S, E, 8) ^ sh(S, E, 7), U = $i(S, E, 1) ^ $i(S, E, 8) ^ ah(S, E, 7), H = mr[k - 2] | 0, R = br[k - 2] | 0, z = Ci(H, R, 19) ^ ga(H, R, 61) ^ sh(H, R, 6), K = $i(H, R, 19) ^ ma(H, R, 61) ^ ah(H, R, 6), T = RS(U, K, br[k - 7], br[k - 16]), I = CS(T, $, z, mr[k - 7], mr[k - 16]);
      mr[k] = I | 0, br[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: b } = this;
    for (let k = 0; k < 80; k++) {
      const S = Ci(u, f, 14) ^ Ci(u, f, 18) ^ ga(u, f, 41), E = $i(u, f, 14) ^ $i(u, f, 18) ^ ma(u, f, 41), $ = u & p ^ ~u & w, U = f & h ^ ~f & y, H = $S(b, E, U, NS[k], br[k]), R = US(H, m, S, $, zS[k], mr[k]), z = H | 0, K = Ci(r, i, 28) ^ ga(r, i, 34) ^ ga(r, i, 39), T = $i(r, i, 28) ^ ma(r, i, 34) ^ ma(r, i, 39), I = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, b = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Rn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = OS(z, T, x);
      r = BS(v, R, K, I), i = v | 0;
    }
    ({ h: r, l: i } = Rn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Rn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Rn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Rn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Rn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Rn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Rn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: b } = Rn(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, b);
  }
  roundClean() {
    yi(mr, br);
  }
  destroy() {
    yi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const DS = /* @__PURE__ */ Gg(() => new LS()), KS = /* @__PURE__ */ Gg(() => new MS());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const FS = (e) => e[0] === "あいこくしん";
function Qg(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function em(e) {
  const t = Qg(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function tm(e) {
  Io(e, 16, 20, 24, 28, 32);
}
const jS = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([DS(e)[0] >> t << t]);
};
function nm(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), pa.chain(pa.checksum(1, jS), pa.radix2(11, !0), pa.alphabet(e));
}
function rm(e, t) {
  const { words: n } = em(e), r = nm(t).decode(n);
  return tm(r), r;
}
function VS(e, t) {
  return tm(e), nm(t).encode(e).join(FS(t) ? "　" : " ");
}
function qS(e, t) {
  try {
    rm(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const WS = (e) => Qg("mnemonic" + e);
function GS(e, t = "") {
  return AS(KS, em(e).nfkd, WS(t), { c: 2048, dkLen: 64 });
}
const To = `abandon
ability
able
about
above
absent
absorb
abstract
absurd
abuse
access
accident
account
accuse
achieve
acid
acoustic
acquire
across
act
action
actor
actress
actual
adapt
add
addict
address
adjust
admit
adult
advance
advice
aerobic
affair
afford
afraid
again
age
agent
agree
ahead
aim
air
airport
aisle
alarm
album
alcohol
alert
alien
all
alley
allow
almost
alone
alpha
already
also
alter
always
amateur
amazing
among
amount
amused
analyst
anchor
ancient
anger
angle
angry
animal
ankle
announce
annual
another
answer
antenna
antique
anxiety
any
apart
apology
appear
apple
approve
april
arch
arctic
area
arena
argue
arm
armed
armor
army
around
arrange
arrest
arrive
arrow
art
artefact
artist
artwork
ask
aspect
assault
asset
assist
assume
asthma
athlete
atom
attack
attend
attitude
attract
auction
audit
august
aunt
author
auto
autumn
average
avocado
avoid
awake
aware
away
awesome
awful
awkward
axis
baby
bachelor
bacon
badge
bag
balance
balcony
ball
bamboo
banana
banner
bar
barely
bargain
barrel
base
basic
basket
battle
beach
bean
beauty
because
become
beef
before
begin
behave
behind
believe
below
belt
bench
benefit
best
betray
better
between
beyond
bicycle
bid
bike
bind
biology
bird
birth
bitter
black
blade
blame
blanket
blast
bleak
bless
blind
blood
blossom
blouse
blue
blur
blush
board
boat
body
boil
bomb
bone
bonus
book
boost
border
boring
borrow
boss
bottom
bounce
box
boy
bracket
brain
brand
brass
brave
bread
breeze
brick
bridge
brief
bright
bring
brisk
broccoli
broken
bronze
broom
brother
brown
brush
bubble
buddy
budget
buffalo
build
bulb
bulk
bullet
bundle
bunker
burden
burger
burst
bus
business
busy
butter
buyer
buzz
cabbage
cabin
cable
cactus
cage
cake
call
calm
camera
camp
can
canal
cancel
candy
cannon
canoe
canvas
canyon
capable
capital
captain
car
carbon
card
cargo
carpet
carry
cart
case
cash
casino
castle
casual
cat
catalog
catch
category
cattle
caught
cause
caution
cave
ceiling
celery
cement
census
century
cereal
certain
chair
chalk
champion
change
chaos
chapter
charge
chase
chat
cheap
check
cheese
chef
cherry
chest
chicken
chief
child
chimney
choice
choose
chronic
chuckle
chunk
churn
cigar
cinnamon
circle
citizen
city
civil
claim
clap
clarify
claw
clay
clean
clerk
clever
click
client
cliff
climb
clinic
clip
clock
clog
close
cloth
cloud
clown
club
clump
cluster
clutch
coach
coast
coconut
code
coffee
coil
coin
collect
color
column
combine
come
comfort
comic
common
company
concert
conduct
confirm
congress
connect
consider
control
convince
cook
cool
copper
copy
coral
core
corn
correct
cost
cotton
couch
country
couple
course
cousin
cover
coyote
crack
cradle
craft
cram
crane
crash
crater
crawl
crazy
cream
credit
creek
crew
cricket
crime
crisp
critic
crop
cross
crouch
crowd
crucial
cruel
cruise
crumble
crunch
crush
cry
crystal
cube
culture
cup
cupboard
curious
current
curtain
curve
cushion
custom
cute
cycle
dad
damage
damp
dance
danger
daring
dash
daughter
dawn
day
deal
debate
debris
decade
december
decide
decline
decorate
decrease
deer
defense
define
defy
degree
delay
deliver
demand
demise
denial
dentist
deny
depart
depend
deposit
depth
deputy
derive
describe
desert
design
desk
despair
destroy
detail
detect
develop
device
devote
diagram
dial
diamond
diary
dice
diesel
diet
differ
digital
dignity
dilemma
dinner
dinosaur
direct
dirt
disagree
discover
disease
dish
dismiss
disorder
display
distance
divert
divide
divorce
dizzy
doctor
document
dog
doll
dolphin
domain
donate
donkey
donor
door
dose
double
dove
draft
dragon
drama
drastic
draw
dream
dress
drift
drill
drink
drip
drive
drop
drum
dry
duck
dumb
dune
during
dust
dutch
duty
dwarf
dynamic
eager
eagle
early
earn
earth
easily
east
easy
echo
ecology
economy
edge
edit
educate
effort
egg
eight
either
elbow
elder
electric
elegant
element
elephant
elevator
elite
else
embark
embody
embrace
emerge
emotion
employ
empower
empty
enable
enact
end
endless
endorse
enemy
energy
enforce
engage
engine
enhance
enjoy
enlist
enough
enrich
enroll
ensure
enter
entire
entry
envelope
episode
equal
equip
era
erase
erode
erosion
error
erupt
escape
essay
essence
estate
eternal
ethics
evidence
evil
evoke
evolve
exact
example
excess
exchange
excite
exclude
excuse
execute
exercise
exhaust
exhibit
exile
exist
exit
exotic
expand
expect
expire
explain
expose
express
extend
extra
eye
eyebrow
fabric
face
faculty
fade
faint
faith
fall
false
fame
family
famous
fan
fancy
fantasy
farm
fashion
fat
fatal
father
fatigue
fault
favorite
feature
february
federal
fee
feed
feel
female
fence
festival
fetch
fever
few
fiber
fiction
field
figure
file
film
filter
final
find
fine
finger
finish
fire
firm
first
fiscal
fish
fit
fitness
fix
flag
flame
flash
flat
flavor
flee
flight
flip
float
flock
floor
flower
fluid
flush
fly
foam
focus
fog
foil
fold
follow
food
foot
force
forest
forget
fork
fortune
forum
forward
fossil
foster
found
fox
fragile
frame
frequent
fresh
friend
fringe
frog
front
frost
frown
frozen
fruit
fuel
fun
funny
furnace
fury
future
gadget
gain
galaxy
gallery
game
gap
garage
garbage
garden
garlic
garment
gas
gasp
gate
gather
gauge
gaze
general
genius
genre
gentle
genuine
gesture
ghost
giant
gift
giggle
ginger
giraffe
girl
give
glad
glance
glare
glass
glide
glimpse
globe
gloom
glory
glove
glow
glue
goat
goddess
gold
good
goose
gorilla
gospel
gossip
govern
gown
grab
grace
grain
grant
grape
grass
gravity
great
green
grid
grief
grit
grocery
group
grow
grunt
guard
guess
guide
guilt
guitar
gun
gym
habit
hair
half
hammer
hamster
hand
happy
harbor
hard
harsh
harvest
hat
have
hawk
hazard
head
health
heart
heavy
hedgehog
height
hello
helmet
help
hen
hero
hidden
high
hill
hint
hip
hire
history
hobby
hockey
hold
hole
holiday
hollow
home
honey
hood
hope
horn
horror
horse
hospital
host
hotel
hour
hover
hub
huge
human
humble
humor
hundred
hungry
hunt
hurdle
hurry
hurt
husband
hybrid
ice
icon
idea
identify
idle
ignore
ill
illegal
illness
image
imitate
immense
immune
impact
impose
improve
impulse
inch
include
income
increase
index
indicate
indoor
industry
infant
inflict
inform
inhale
inherit
initial
inject
injury
inmate
inner
innocent
input
inquiry
insane
insect
inside
inspire
install
intact
interest
into
invest
invite
involve
iron
island
isolate
issue
item
ivory
jacket
jaguar
jar
jazz
jealous
jeans
jelly
jewel
job
join
joke
journey
joy
judge
juice
jump
jungle
junior
junk
just
kangaroo
keen
keep
ketchup
key
kick
kid
kidney
kind
kingdom
kiss
kit
kitchen
kite
kitten
kiwi
knee
knife
knock
know
lab
label
labor
ladder
lady
lake
lamp
language
laptop
large
later
latin
laugh
laundry
lava
law
lawn
lawsuit
layer
lazy
leader
leaf
learn
leave
lecture
left
leg
legal
legend
leisure
lemon
lend
length
lens
leopard
lesson
letter
level
liar
liberty
library
license
life
lift
light
like
limb
limit
link
lion
liquid
list
little
live
lizard
load
loan
lobster
local
lock
logic
lonely
long
loop
lottery
loud
lounge
love
loyal
lucky
luggage
lumber
lunar
lunch
luxury
lyrics
machine
mad
magic
magnet
maid
mail
main
major
make
mammal
man
manage
mandate
mango
mansion
manual
maple
marble
march
margin
marine
market
marriage
mask
mass
master
match
material
math
matrix
matter
maximum
maze
meadow
mean
measure
meat
mechanic
medal
media
melody
melt
member
memory
mention
menu
mercy
merge
merit
merry
mesh
message
metal
method
middle
midnight
milk
million
mimic
mind
minimum
minor
minute
miracle
mirror
misery
miss
mistake
mix
mixed
mixture
mobile
model
modify
mom
moment
monitor
monkey
monster
month
moon
moral
more
morning
mosquito
mother
motion
motor
mountain
mouse
move
movie
much
muffin
mule
multiply
muscle
museum
mushroom
music
must
mutual
myself
mystery
myth
naive
name
napkin
narrow
nasty
nation
nature
near
neck
need
negative
neglect
neither
nephew
nerve
nest
net
network
neutral
never
news
next
nice
night
noble
noise
nominee
noodle
normal
north
nose
notable
note
nothing
notice
novel
now
nuclear
number
nurse
nut
oak
obey
object
oblige
obscure
observe
obtain
obvious
occur
ocean
october
odor
off
offer
office
often
oil
okay
old
olive
olympic
omit
once
one
onion
online
only
open
opera
opinion
oppose
option
orange
orbit
orchard
order
ordinary
organ
orient
original
orphan
ostrich
other
outdoor
outer
output
outside
oval
oven
over
own
owner
oxygen
oyster
ozone
pact
paddle
page
pair
palace
palm
panda
panel
panic
panther
paper
parade
parent
park
parrot
party
pass
patch
path
patient
patrol
pattern
pause
pave
payment
peace
peanut
pear
peasant
pelican
pen
penalty
pencil
people
pepper
perfect
permit
person
pet
phone
photo
phrase
physical
piano
picnic
picture
piece
pig
pigeon
pill
pilot
pink
pioneer
pipe
pistol
pitch
pizza
place
planet
plastic
plate
play
please
pledge
pluck
plug
plunge
poem
poet
point
polar
pole
police
pond
pony
pool
popular
portion
position
possible
post
potato
pottery
poverty
powder
power
practice
praise
predict
prefer
prepare
present
pretty
prevent
price
pride
primary
print
priority
prison
private
prize
problem
process
produce
profit
program
project
promote
proof
property
prosper
protect
proud
provide
public
pudding
pull
pulp
pulse
pumpkin
punch
pupil
puppy
purchase
purity
purpose
purse
push
put
puzzle
pyramid
quality
quantum
quarter
question
quick
quit
quiz
quote
rabbit
raccoon
race
rack
radar
radio
rail
rain
raise
rally
ramp
ranch
random
range
rapid
rare
rate
rather
raven
raw
razor
ready
real
reason
rebel
rebuild
recall
receive
recipe
record
recycle
reduce
reflect
reform
refuse
region
regret
regular
reject
relax
release
relief
rely
remain
remember
remind
remove
render
renew
rent
reopen
repair
repeat
replace
report
require
rescue
resemble
resist
resource
response
result
retire
retreat
return
reunion
reveal
review
reward
rhythm
rib
ribbon
rice
rich
ride
ridge
rifle
right
rigid
ring
riot
ripple
risk
ritual
rival
river
road
roast
robot
robust
rocket
romance
roof
rookie
room
rose
rotate
rough
round
route
royal
rubber
rude
rug
rule
run
runway
rural
sad
saddle
sadness
safe
sail
salad
salmon
salon
salt
salute
same
sample
sand
satisfy
satoshi
sauce
sausage
save
say
scale
scan
scare
scatter
scene
scheme
school
science
scissors
scorpion
scout
scrap
screen
script
scrub
sea
search
season
seat
second
secret
section
security
seed
seek
segment
select
sell
seminar
senior
sense
sentence
series
service
session
settle
setup
seven
shadow
shaft
shallow
share
shed
shell
sheriff
shield
shift
shine
ship
shiver
shock
shoe
shoot
shop
short
shoulder
shove
shrimp
shrug
shuffle
shy
sibling
sick
side
siege
sight
sign
silent
silk
silly
silver
similar
simple
since
sing
siren
sister
situate
six
size
skate
sketch
ski
skill
skin
skirt
skull
slab
slam
sleep
slender
slice
slide
slight
slim
slogan
slot
slow
slush
small
smart
smile
smoke
smooth
snack
snake
snap
sniff
snow
soap
soccer
social
sock
soda
soft
solar
soldier
solid
solution
solve
someone
song
soon
sorry
sort
soul
sound
soup
source
south
space
spare
spatial
spawn
speak
special
speed
spell
spend
sphere
spice
spider
spike
spin
spirit
split
spoil
sponsor
spoon
sport
spot
spray
spread
spring
spy
square
squeeze
squirrel
stable
stadium
staff
stage
stairs
stamp
stand
start
state
stay
steak
steel
stem
step
stereo
stick
still
sting
stock
stomach
stone
stool
story
stove
strategy
street
strike
strong
struggle
student
stuff
stumble
style
subject
submit
subway
success
such
sudden
suffer
sugar
suggest
suit
summer
sun
sunny
sunset
super
supply
supreme
sure
surface
surge
surprise
surround
survey
suspect
sustain
swallow
swamp
swap
swarm
swear
sweet
swift
swim
swing
switch
sword
symbol
symptom
syrup
system
table
tackle
tag
tail
talent
talk
tank
tape
target
task
taste
tattoo
taxi
teach
team
tell
ten
tenant
tennis
tent
term
test
text
thank
that
theme
then
theory
there
they
thing
this
thought
three
thrive
throw
thumb
thunder
ticket
tide
tiger
tilt
timber
time
tiny
tip
tired
tissue
title
toast
tobacco
today
toddler
toe
together
toilet
token
tomato
tomorrow
tone
tongue
tonight
tool
tooth
top
topic
topple
torch
tornado
tortoise
toss
total
tourist
toward
tower
town
toy
track
trade
traffic
tragic
train
transfer
trap
trash
travel
tray
treat
tree
trend
trial
tribe
trick
trigger
trim
trip
trophy
trouble
truck
true
truly
trumpet
trust
truth
try
tube
tuition
tumble
tuna
tunnel
turkey
turn
turtle
twelve
twenty
twice
twin
twist
two
type
typical
ugly
umbrella
unable
unaware
uncle
uncover
under
undo
unfair
unfold
unhappy
uniform
unique
unit
universe
unknown
unlock
until
unusual
unveil
update
upgrade
uphold
upon
upper
upset
urban
urge
usage
use
used
useful
useless
usual
utility
vacant
vacuum
vague
valid
valley
valve
van
vanish
vapor
various
vast
vault
vehicle
velvet
vendor
venture
venue
verb
verify
version
very
vessel
veteran
viable
vibrant
vicious
victory
video
view
village
vintage
violin
virtual
virus
visa
visit
visual
vital
vivid
vocal
voice
void
volcano
volume
vote
voyage
wage
wagon
wait
walk
wall
walnut
want
warfare
warm
warrior
wash
wasp
waste
water
wave
way
wealth
weapon
wear
weasel
weather
web
wedding
weekend
weird
welcome
west
wet
whale
what
wheat
wheel
when
where
whip
whisper
wide
width
wife
wild
will
win
window
wine
wing
wink
winner
winter
wire
wisdom
wise
wish
witness
wolf
woman
wonder
wood
wool
word
work
world
worry
worth
wrap
wreck
wrestle
wrist
write
wrong
yard
year
yellow
you
young
youth
zebra
zero
zone
zoo`.split(`
`), lo = "bitcoin-address-types-v1", Jn = 20, im = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), ni = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), om = [16, 20, 24, 28, 32], ZS = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function Xt(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function yn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function zu(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Jn) throw new Error("invalid protected HD account");
  return e;
}
function sm(e) {
  const t = Xt(e), n = zu(t.account);
  if (t.chain === "bitcoin") {
    if (yn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (yn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function us(e, t, n = "p2tr") {
  if (zu(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function Nn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Ke(e);
  if (t ? !ht.utils.isValidPublicKey(n, !1) : !he.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function vi(e) {
  const t = Xt(e);
  if (yn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== lo || !Array.isArray(t.accounts) || t.accounts.length !== Jn) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: lo, accounts: t.accounts.map((n, r) => {
    const i = Xt(n);
    if (yn(i, ZS), zu(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: Nn(i.evm), bitcoin: Nn(i.bitcoin), solana: Nn(i.solana, !0), bitcoin_p2pkh: Nn(i.bitcoin_p2pkh), bitcoin_p2wpkh: Nn(i.bitcoin_p2wpkh) };
  }) };
}
function YS(e) {
  if (!om.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(im), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function am(e) {
  const t = e[29];
  if (!om.includes(t) || e.length !== 95 + t || im.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function XS(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(ni.length + 64);
  return t.set(ni), t.set(e, ni.length), t;
}
function cm(e) {
  if (e.length === ni.length + 64 && ni.every((n, r) => n === e[r]))
    return e.slice(ni.length, ni.length + 64);
  const t = am(e);
  return t.entropy.fill(0), t.seed;
}
function _l(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function dm(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function JS(e) {
  return VS(e, To);
}
function lm(e, t) {
  const n = dm(e), r = rm(n, To);
  try {
    return { entropy: r, seed: GS(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function um(e, t) {
  let n = gl(pl, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = gl(pl, n.subarray(32), i);
      } finally {
        i.fill(0);
      }
      n.fill(0), n = o;
    }
    return n.slice(0, 32);
  } finally {
    n.fill(0);
  }
}
function QS(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Er.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function ch(e, t, n) {
  const r = sm(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return QS(e, us(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = um(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function fs(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Er.fromMasterSeed(e);
  try {
    return Array.from({ length: Jn }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return q(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = um(e, r);
      try {
        return { account: r, evm: i(us("evm", r)), bitcoin: i(us("bitcoin", r)), solana: q(ht.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function Xc(e) {
  const t = Ke(Nn(e.evm)), n = q(nc(he.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = q(nc(new TextEncoder().encode(n))), i = (d) => Su(ne(Ke(Nn(d)))), o = Ke(Nn(e.bitcoin)).slice(1), s = BigInt(`0x${q(kr.utils.taggedHash("TapTweak", o))}`);
  if (s >= he.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = he.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(he.Point.BASE.multiply(s));
  if (c.equals(he.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: hS(ne).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: th.encode("bc", [0, ...th.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: nh.encode("bc", [1, ...nh.toWords(c.toBytes(!0).slice(1))]),
    solana: Kg.encode(Ke(Nn(e.solana, !0)))
  };
}
function Nu(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return q(ne(new TextEncoder().encode(t)));
}
function fc(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 65536 || new TextEncoder().encode(e).length > 65536) throw new Error("invalid protected HD wrap_meta size/type");
  let t;
  try {
    t = JSON.parse(e);
  } catch {
    throw new Error("invalid protected HD wrap_meta JSON");
  }
  const n = (i) => {
    for (let o = 0; o < i.length; o++) {
      const s = i.charCodeAt(o);
      if (s >= 55296 && s <= 56319) {
        const a = i.charCodeAt(++o);
        if (!(a >= 56320 && a <= 57343)) throw new Error("invalid protected HD Unicode");
      } else if (s >= 56320 && s <= 57343) throw new Error("invalid protected HD Unicode");
    }
  }, r = (i, o) => {
    if (typeof i == "string") n(i);
    else {
      if (typeof i == "number" && !Number.isFinite(i)) throw new Error("invalid protected HD JSON number");
      if (i && typeof i == "object") {
        if (o > 64) throw new Error("protected HD JSON is too deep");
        for (const [s, a] of Object.entries(i))
          n(s), r(a, o + 1);
      }
    }
  };
  return r(t, 1), Xt(t);
}
function ri(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function eA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  ri(e.nonce, [12]), ri(e.ciphertext, [112, 127, 131, 135, 139, 143]), ri(t.dek_nonce, [12]), ri(t.wrapped_dek, [48]);
}
const dh = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function tA(e) {
  if (typeof e != "string") return !1;
  let t = 0;
  const n = () => {
    for (; t < e.length && /[\x20\t\r\n]/.test(e[t]); ) t += 1;
  }, r = (a) => {
    if (e[t++] !== '"') return !1;
    let c = 0, d = a !== void 0;
    for (; t < e.length; ) {
      let l = e.charCodeAt(t++);
      if (l === 34) return d && c === a.length;
      if (l === 92) {
        if (t >= e.length) return !1;
        const u = e[t++];
        if (u === "u") {
          const f = e.slice(t, t + 4);
          if (f.length !== 4 || !/^[0-9a-fA-F]{4}$/.test(f)) return !1;
          l = Number.parseInt(f, 16), t += 4;
        } else {
          if (!Object.hasOwn(dh, u)) return !1;
          l = dh[u];
        }
      }
      (a === void 0 || c >= a.length || l !== a.charCodeAt(c)) && (d = !1), c += 1;
    }
    return !1;
  }, i = () => {
    if (n(), e[t] === '"') {
      r();
      return;
    }
    if (e[t] !== "{" && e[t] !== "[") {
      for (; t < e.length && !/[,}\]\x20\t\r\n]/.test(e[t]); ) t += 1;
      return;
    }
    let a = 0;
    for (; t < e.length; ) {
      const c = e[t];
      if (c === '"') {
        r();
        continue;
      }
      if (t += 1, (c === "{" || c === "[") && (a += 1), (c === "}" || c === "]") && (a -= 1, a === 0))
        return;
    }
  }, o = () => {
    if (n(), e[t] !== "{")
      return i(), !1;
    t += 1;
    let a = !1;
    for (; ; ) {
      if (n(), e[t] === "}")
        return t += 1, a;
      if (e[t] !== '"') return !1;
      const c = r("kind");
      if (n(), e[t++] !== ":") return !1;
      if (n(), c && e[t] === '"' ? a = r("hd-seed") : (i(), c && (a = !1)), n(), e[t] === "}")
        return t += 1, a;
      if (e[t++] !== ",") return !1;
    }
  };
  if (n(), e[t++] !== "{") return !1;
  let s = !1;
  for (; ; ) {
    if (n(), e[t] === "}") return s;
    if (e[t] !== '"') return !1;
    const a = r("record_meta");
    if (n(), e[t++] !== ":") return !1;
    if (a ? s = o() : i(), n(), e[t] === "}") return s;
    if (e[t++] !== ",") return !1;
  }
}
const uo = "hpke-x25519-hkdfsha256-aes256gcm-v1", fm = "avault:blind-box:v1", nA = "avault:blind-box:aad:v1", ps = "machine-aesgcm-v1", Jc = 1, Qc = "ecdsa-secp256k1-recoverable", hs = "ed25519", pc = "ecdsa-secp256k1-der", Mu = "schnorr-secp256k1-bip340", ys = "schnorr-secp256k1-bip341-keypath", Ae = 32, ws = 12, Cs = 32, rA = "avault:protected-vmk:kek-passkey:v1", iA = /^[A-Za-z_][A-Za-z0-9_]*$/, oA = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, sA = "avault:protected-root-meta:v1", aA = new TextEncoder(), cA = new TextDecoder();
function Du(e) {
  switch (e) {
    case hs:
    case Qc:
    case pc:
    case Mu:
    case ys:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Qn(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function Ku(e) {
  if (Du(e), e === hs) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function Te(e, t = "bytes") {
  if (e instanceof Uint8Array)
    return new Uint8Array(e);
  if (e instanceof ArrayBuffer)
    return new Uint8Array(e.slice(0));
  if (ArrayBuffer.isView(e))
    return new Uint8Array(e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength));
  if (typeof e == "object" && e !== null && typeof e.length == "number")
    return Uint8Array.from(e);
  throw new TypeError(`${t} must be bytes`);
}
function Qe(e) {
  const t = Te(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function We(e) {
  return aA.encode(e);
}
function hc(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(hc).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${hc(t[n])}`).join(",")}}`;
}
function li(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = Te(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function Q(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function $t(e) {
  return Ke(e.startsWith("0x") ? e.slice(2) : e);
}
function lh(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? $t(e) : Q(e);
}
function dA(e) {
  return q(Te(e));
}
function ed(e, t = "bytes") {
  return Te(e, t);
}
function Ee(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Gt(e) {
  e && new Uint8Array(e).fill(0);
}
async function yc(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Qe(e), o = Qe(t), s = Qe(n), a = r ? Qe(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["encrypt"]), d = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...a ? { additionalData: a } : {}
      },
      c,
      s
    );
    return new Uint8Array(d);
  } finally {
    Gt(i), Gt(o), Gt(s), Gt(a);
  }
}
async function td(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Qe(e), o = Qe(t), s = Qe(n), a = r ? Qe(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["decrypt"]), d = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...a ? { additionalData: a } : {}
      },
      c,
      s
    );
    return new Uint8Array(d);
  } finally {
    Gt(i), Gt(o), Gt(s), Gt(a);
  }
}
async function lA(e, t, n, r) {
  let i, o, s;
  try {
    i = Qe(e), o = Qe(t), s = Qe(n);
    const a = await crypto.subtle.importKey("raw", i, "HKDF", !1, ["deriveBits"]), c = await crypto.subtle.deriveBits(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: o,
        info: s
      },
      a,
      r * 8
    );
    return new Uint8Array(c);
  } finally {
    Gt(i), Gt(o), Gt(s);
  }
}
async function pm(e, t) {
  const n = Te(e, "passkey PRF output");
  try {
    const r = Te(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return Ee(r, Cs, "passkey PRF salt"), await lA(n, r, We(rA), Ae);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function uA() {
  return li(Ae);
}
function hm() {
  return li(Cs);
}
function fA(e) {
  const t = Te(e, "passkey PRF salt");
  try {
    return Ee(t, Cs, "passkey PRF salt"), { prf: { eval: { first: Qe(t) } } };
  } finally {
    t.fill(0);
  }
}
function dt(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== Jc || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function pA(e, t) {
  const n = Te(e, "VMK"), r = li(ws);
  let i, o;
  try {
    Ee(n, Ae, "VMK"), o = Te(t.prfSalt, "passkey PRF salt"), Ee(o, Cs, "passkey PRF salt"), i = await pm(t.prfOutput, o);
    const s = await yc(i, r, n);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: J(o),
      nonce: J(r),
      wrapped: J(s),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), n.fill(0);
  }
}
async function ym(e, t) {
  const n = Te(e, "VMK");
  try {
    if (Ee(n, Ae, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await pA(n, i));
    return JSON.stringify({ v: Jc, copies: r });
  } finally {
    n.fill(0);
  }
}
class wm extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function hA(e, t) {
  const n = Q(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = Q(e.nonce), i = Q(e.wrapped), o = await pm(t.prfOutput, n);
  try {
    return await td(o, r, i);
  } catch (s) {
    throw typeof s == "object" && s !== null && s.name === "OperationError" ? new wm() : s;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function yA(e) {
  try {
    return Q(e.prf_salt).length === Cs && Q(e.nonce).length === ws && Q(e.wrapped).length === Ae + 16;
  } catch {
    return !1;
  }
}
function wA(e, t) {
  if (!(!e.credential_id || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = Q(e.credential_id), r = t.credentialIdBytes !== void 0 ? Te(t.credentialIdBytes, "credentialId") : Q(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : ci(r, n);
    } catch {
      return;
    }
}
async function $s(e, t) {
  const n = dt(e);
  let r = !1, i = null, o = !1;
  for (const [s, a] of n.copies.entries())
    try {
      if (a.kind === "passkey") {
        const c = await hA(a, t);
        try {
          return Ee(c, Ae, "VMK"), c;
        } catch (d) {
          throw c.fill(0), d;
        }
      }
    } catch (c) {
      if (a.kind === "passkey" && c instanceof wm && yA(a)) {
        r = !0;
        const d = wA(a, t);
        d !== void 0 && (o = !0), d && i === null && (i = s);
      }
    }
  if (r) {
    const s = {
      ...t.authFlags ? { auth_flags: t.authFlags } : {},
      factor_match: i !== null ? "matched" : o ? "unmatched" : "unknown",
      ...i !== null ? { copy_index: i } : {}
    }, a = s.factor_match === "unmatched" ? "passkey_wrong_credential" : (t.authFlags?.uv ?? t.uv) === !1 ? "passkey_uv_missing" : "passkey_prf_mismatch";
    throw new g(a, void 0, !1, s);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
function Kn(e) {
  return dt(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: Q(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function gm(e, t) {
  const n = dt(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Fu(e) {
  const t = dt(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function ju(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return vi(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Qn(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && Zu(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function gA(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return vi(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return ju({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function jr(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: vi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function Vu(e) {
  return We(
    hc({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Br(e.name) : Zn(e.name),
      scheme: e.scheme ?? ps,
      version: e.version ?? Jc,
      record: ju(e) ?? null
    })
  );
}
async function ui(e, t, n) {
  const r = Te(t, "VMK"), i = li(Ae);
  let o;
  try {
    Ee(r, Ae, "VMK"), o = Te(e, "value");
    const s = Vu(n), a = li(ws), c = await yc(i, a, o, s), d = li(ws), l = await yc(r, d, i, s);
    return {
      ciphertext: J(c),
      nonce: J(a),
      dek_nonce: J(d),
      wrapped_dek: J(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function qu(e, t, n) {
  const r = Te(t, "VMK");
  try {
    Ee(r, Ae, "VMK");
    const i = await td(
      r,
      Q(e.dek_nonce),
      Q(e.wrapped_dek),
      Vu(n)
    );
    try {
      return Ee(i, Ae, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function wn(e, t, n) {
  const r = await qu(e, t, n);
  try {
    return await td(
      r,
      Q(e.nonce),
      Q(e.ciphertext),
      Vu(n)
    );
  } finally {
    r.fill(0);
  }
}
function fi(e, t, n) {
  const r = dt(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== ps)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? ju(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: ps,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function xt(e) {
  const t = tA(e.wrap_meta), n = dt(t ? fc(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : fc(e.wrap_meta);
    eA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = gA(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function mm(e) {
  const t = { ...dt(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, We(hc({ domain: sA, vault: t }));
}
async function bm(e, t, n) {
  const r = li(ws), i = We(JSON.stringify(t));
  try {
    const o = await yc(e, r, i, mm(n));
    return { v: 1, nonce: J(r), ciphertext: J(o) };
  } finally {
    i.fill(0);
  }
}
async function fo(e, t) {
  const n = dt(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await td(t, Q(n.nonce), Q(n.ciphertext), mm(e));
  try {
    const i = JSON.parse(cA.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function vm(e, t) {
  const n = dt(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function xm() {
  return new x1({
    kem: new B1(),
    kdf: new k1(),
    aead: new r1()
  });
}
function Wu(e) {
  return Q(typeof e == "string" ? e : e.public_key);
}
async function km(e) {
  const t = await crypto.subtle.digest("SHA-256", Qe(e));
  return q(new Uint8Array(t));
}
async function mA(e) {
  return km(Wu(e));
}
function bA(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function vA(e) {
  const t = bA(e), n = Wu(t);
  if (Ee(n, Ae, "avault public key"), await km(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function xA(e, t, n) {
  const r = xm(), i = Wu(t);
  if (Ee(i, Ae, "avault public key"), typeof t != "string" && t.fingerprint && await mA(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? We(e) : Te(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: We(fm) },
      s,
      Em(n)
    );
    return {
      scheme: uo,
      enc: J(new Uint8Array(a.enc)),
      ct: J(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function Sm() {
  const e = xm(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  Ee(r, Ae, "standard upgrade public key");
  const i = J(r), o = q(new Uint8Array(await crypto.subtle.digest("SHA-256", Qe(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== uo)
      throw new Error("unsupported blind-box scheme");
    const d = Q(a.enc), l = Q(a.ct), u = await e.open(
      {
        recipientKey: n,
        enc: Qe(d),
        info: We(fm)
      },
      Qe(l),
      Qe(Em(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const l = await PA(c, d, r);
      return s(a, l);
    },
    async openKeypairRaw(a, c, d, l, u) {
      const f = await BA(
        c,
        d,
        l,
        u,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, l) {
      const u = await CA(
        c,
        d,
        l,
        r
      );
      return s(a, u);
    },
    destroy() {
      const a = n?.key;
      a instanceof Uint8Array && a.fill(0), n = null, r.fill(0);
    }
  };
}
function Br(e) {
  if (typeof e != "string" || !iA.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Zn(e) {
  if (typeof e != "string" || !oA.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function jt(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function Gu(e) {
  const t = typeof e == "string" ? $t(e) : Te(e, "digest");
  return Ee(t, Ae, "digest"), t;
}
function kA(e) {
  const t = typeof e == "string" ? $t(e) : Te(e, "private key");
  try {
    if (Ee(t, Ae, "private key"), !he.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Rr(e, t) {
  return typeof e == "string" ? $t(e) : Te(e, t);
}
function _r(e) {
  const t = Rr(e, "operation hash");
  return Ee(t, Ae, "operation hash"), t;
}
function wc(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Am(e, t) {
  const n = wc(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function SA(e) {
  return Am(e, "approval expiry");
}
function uh(e) {
  const t = Te(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: wc(e.expiresAtUnix, "approval expiry") };
}
function Pt(e, t) {
  const n = Te(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function AA(e) {
  switch (e.purpose) {
    case "seal":
      return EA(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: Zn(e.name),
        requestId: jt(e.requestId, "request id"),
        operationHash: _r(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Br(e.name),
        requestId: jt(e.requestId, "request id"),
        curve: Qn(e.curve),
        operationHash: _r(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Br(e.name),
        requestId: jt(e.requestId, "request id"),
        operationHash: _r(e.operationHash)
      };
    case "agent-deliver": {
      const t = uh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Zn(e.name),
        grantId: jt(e.grantId, "grant id"),
        ttlSecs: wc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: _r(e.operationHash)
      };
    }
    case "agent-sign": {
      Ku(e.signScheme);
      const t = uh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Br(e.name),
        grantId: jt(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: Gu(e.digest),
        ttlSecs: wc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: _r(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function EA(e) {
  return { purpose: "seal", name: Zn(e) };
}
async function _A(e) {
  const t = _r(e.operationHash), n = await IA(e.name, e.ttlSecs);
  if (q(t) !== q(n))
    throw new Error("operation hash does not match release operation fields");
}
async function nd(e) {
  const t = [];
  for (const n of e)
    Pt(t, typeof n == "string" ? We(n) : Te(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function IA(e, t) {
  return nd(["agent-deliver", Zn(e), Am(t, "ttl seconds")]);
}
async function TA(e, t, n) {
  const r = typeof n == "string" ? Q(n) : Te(n, "recipient public key");
  return Ee(r, Ae, "recipient public key"), nd([
    "standard-reveal",
    jt(e, "request id"),
    Zn(t),
    r
  ]);
}
async function PA(e, t, n) {
  const r = Zn(t), i = jt(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await TA(
      i,
      r,
      n
    )
  };
}
async function OA(e, t, n, r, i) {
  const o = Qn(n), s = Rr(r, "expected public key");
  Ee(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? Q(i) : Te(i, "recipient public key");
  return Ee(a, Ae, "recipient public key"), nd([
    "standard-upgrade-keypair",
    jt(e, "request id"),
    Br(t),
    o,
    s,
    a
  ]);
}
async function BA(e, t, n, r, i) {
  const o = Br(t), s = jt(e, "request id"), a = Qn(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await OA(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function RA(e, t, n, r) {
  const i = Rr(n.evm, "expected account0 evm public key"), o = Rr(n.bitcoin, "expected account0 bitcoin public key"), s = Rr(n.solana, "expected account0 solana public key");
  Ee(i, 33, "expected account0 evm public key"), Ee(o, 33, "expected account0 bitcoin public key"), Ee(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? Q(r) : Te(r, "recipient public key");
  return Ee(a, Ae, "recipient public key"), nd([
    "standard-upgrade-hd-seed",
    jt(e, "request id"),
    Br(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function CA(e, t, n, r) {
  const i = Br(t), o = jt(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await RA(
      o,
      i,
      n,
      r
    )
  };
}
function Em(e) {
  const t = AA(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...We(nA)];
  return Pt(o, We(t.purpose)), Pt(o, We(t.name)), Pt(o, We(ps)), Pt(o, new Uint8Array([Jc])), Pt(o, n ? We(n.grantId) : r ? We(r.requestId) : i), Pt(o, i), Pt(
    o,
    t.purpose === "agent-sign" ? We(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? We(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? We("hd-seed") : i
  ), Pt(o, t.purpose === "agent-sign" ? Gu(t.digest) : i), Pt(o, n ? Te(n.approvalNonce, "approval nonce") : i), Pt(o, n ? SA(n.approvalExpiresAtUnix) : i), Pt(
    o,
    n ? _r(n.operationHash) : r ? _r(r.operationHash) : i
  ), new Uint8Array(o);
}
async function $A(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Zn(r.name) !== Zn(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await _A(i);
  const o = await vA(n), s = await qu(e, t, r);
  try {
    return await xA(s, o, i);
  } finally {
    s.fill(0);
  }
}
function UA(e = "secp256k1") {
  if (Qn(e) === "ed25519") {
    const n = ht.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: q(ht.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = he.utils.randomSecretKey();
  return { privateKey: t, publicKey: q(he.getPublicKey(t, !0)) };
}
function fh(e) {
  return $t(e.toString(16).padStart(Ae * 2, "0"));
}
function gs(e, t, n, r = {}) {
  if (Ku(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = kA(e);
  let o;
  try {
    const s = Gu(t);
    if (n === Qc) {
      const a = he.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: q(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === pc)
      return {
        scheme: n,
        signature: q(he.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === Mu) {
      o = r.schnorrAuxRand !== void 0 ? Rr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), Ee(o, Ae, "schnorr aux randomness");
      const a = kr.sign(s, i, o);
      if (!kr.verify(a, s, kr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: q(a), recovery_id: null };
    }
    if (n === ys) {
      const a = he.getPublicKey(i, !0), c = Yu(a.slice(1));
      let d = BigInt(`0x${q(i)}`);
      a[0] === 3 && (d = Vo - d);
      const l = BigInt(`0x${q(kr.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= Vo) throw new Error("invalid taproot tweak");
      let u = (d + l) % Vo;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = fh(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Vo - u, f.fill(0), f = fh(u)), o = r.schnorrAuxRand !== void 0 ? Rr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), Ee(o, Ae, "schnorr aux randomness");
        const p = kr.sign(s, f, o);
        if (!kr.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: q(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function HA(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (Ku(i), Qn(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await wn(e, t, n);
  try {
    if (q(he.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return gs(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function gc(e, t) {
  const n = Au(t), r = Rr(e, "Ed25519 seed");
  try {
    Ee(r, Ae, "Ed25519 seed");
    const i = ht.sign(n, r);
    if (!ht.verify(i, n, ht.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: hs, signature: q(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Zu(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = $t(e);
  if (!ht.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function LA(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Au(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Zu(n.publicKey);
  const o = await wn(e, t, n);
  try {
    if (Ee(o, Ae, "Ed25519 seed"), q(ht.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return gc(o, i);
  } finally {
    o.fill(0);
  }
}
function mc(e) {
  return Pm(Zu(e));
}
function _m(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return ht.verify(lh(e.signature), We(e.message), lh(t.publicKey));
}
function Im(e) {
  const t = $t(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && he.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && he.utils.isValidPublicKey(t))
    return he.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const zA = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", NA = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", MA = 1, DA = 734539939, Vo = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function KA(e) {
  return Su(ne(e));
}
function Tm(e) {
  const t = ne(ne(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Pm(n);
}
function Pm(e) {
  let t = BigInt(`0x${q(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = zA[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function FA(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1)
      i >>> o & 1 && (n ^= t[o]);
  }
  return n;
}
function jA(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function VA(e, t, n) {
  const r = jA(e).concat(t), i = FA(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function qA(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function Il(e, t, n) {
  const r = t === 0 ? MA : DA, i = [t].concat(qA(n, 8, 5));
  return `${e}1${i.concat(VA(e, i, r)).map((o) => NA[o]).join("")}`;
}
function Om(e) {
  const t = e.toLowerCase(), n = q(nc(We(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function Yu(e) {
  const t = BigInt(`0x${q(kr.utils.taggedHash("TapTweak", e))}`);
  if (t >= Vo) throw new Error("invalid taproot tweak");
  const n = he.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(he.Point.BASE.multiply(t));
  if (r.equals(he.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Bm(e) {
  return Yu(Im(e).slice(1)).toBytes(!0).slice(1);
}
function Cr(e) {
  const t = Im(e), n = he.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = nc(r), o = KA(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = Yu(a);
  return {
    eth: `0x${Om(q(i.slice(-20)))}`,
    btc_legacy: Tm(s),
    btc_segwit: Il("bc", 0, o),
    btc_taproot: Il("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const Xu = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Tl = { ...Xu };
function WA(e) {
  return e === 300 || e === 600 || e === 1800 ? e : Xu.windowSeconds;
}
function GA(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new g("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Ju(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new g("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new g("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: GA(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function ZA(e) {
  if (typeof e != "object" || e === null) return { ...Xu };
  const t = e;
  return {
    windowSeconds: WA(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function Qu(e) {
  return Tl = ZA(e), Tl;
}
function et() {
  return { ...Tl };
}
const YA = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let jn = null, po = null, pi = null, ms = null, Pl = null, Yn = 0;
const bc = /* @__PURE__ */ new Set(), es = /* @__PURE__ */ new Set();
let Ki = 0, Rm = null;
const Ol = /* @__PURE__ */ new Set();
function rd(e) {
  return Ol.add(e), () => {
    Ol.delete(e);
  };
}
function Cm(e) {
  for (const t of Ol)
    try {
      t(e);
    } catch {
    }
}
function XA(e) {
  Rm = e;
}
function ph() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function $m(e) {
  Rm?.({
    state: ph(),
    ...jn !== null && ph() === "unlocked" ? { expiresAt: jn } : {},
    reason: e
  });
}
function ef() {
  pi !== null && (clearTimeout(pi), pi = null);
}
function ho() {
  ms?.close(), ms = null, Pl = null;
}
function JA(e) {
  const t = { scopeId: e };
  es.add(t), id(e);
  let n = !1;
  return () => {
    n || (n = !0, es.delete(t), !V.vmk && bt.size === 0 && es.size === 0 && ho());
  };
}
function Um(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function QA(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function tf(e) {
  const t = dt(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Um(t.vault_user_handle) : `wrap-${QA(e)}`;
}
function eE(e) {
  return Um(e);
}
function id(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ho();
    return;
  }
  const t = `${YA}${e}`;
  Pl !== t && (ho(), Pl = t, ms = new BroadcastChannel(t), ms.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && St({ broadcast: !1, reason: "manual-lock" });
  });
}
function tE() {
  V.scopeId && (id(V.scopeId), ms?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function un() {
  return new Error("vault-operation-aborted");
}
function Hm(e = {}) {
  Yn += 1;
  for (const t of bc)
    t.abort(un());
  bc.clear();
  for (const [t, n] of bt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(un()), bt.delete(t));
}
function ft(e) {
  const t = { ...dt(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function pn(e, t) {
  const n = [[e, t]];
  for (; n.length; ) {
    const [r, i] = n.pop();
    if (r === i) continue;
    if (r === null || i === null || typeof r != "object" || typeof i != "object" || Array.isArray(r) !== Array.isArray(i)) return !1;
    const o = Object.keys(r);
    if (o.length !== Object.keys(i).length) return !1;
    for (const s of o) {
      if (!Object.hasOwn(i, s)) return !1;
      n.push([r[s], i[s]]);
    }
  }
  return !0;
}
function Nr(e, t) {
  return pn(ft(e), ft(t));
}
function Yi(e) {
  return bs(), !V.vmk || !V.wrapMeta ? !1 : Nr(V.wrapMeta, e);
}
const bt = /* @__PURE__ */ new Map();
function Lm(e) {
  if (bt.size === 0) return;
  const t = ft(e);
  for (const [n, r] of bt)
    pn(r.root, t) || n.abort(un());
}
function Po(e, t = {}) {
  bs();
  const n = ft(e);
  if (V.wrapMeta && !pn(ft(V.wrapMeta), n) || (Lt(e), !V.wrapMeta || !pn(ft(V.wrapMeta), n))) throw un();
  for (const d of bt.keys()) d.abort(un());
  bt.clear();
  const r = ++Ki, i = Yn, o = t.surviveAutoLock === !0, s = o ? hh() : Bl(), a = hh(), c = new AbortController();
  return bt.set(c, { root: n, surviveAutoLock: o }), id(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (bs(), c.signal.aborted || r !== Ki || !o && i !== Yn || !o && s !== Bl() || !V.wrapMeta || !pn(ft(V.wrapMeta), n)) throw un();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Ki ? !1 : zm(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Ki && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && pn(ft(V.wrapMeta), n);
      bt.delete(c), c.abort(un()), l && Nm(), !V.vmk && bt.size === 0 && es.size === 0 && ho();
    }
  };
}
function zm(e, t, n = {}) {
  return e !== Yn || !V.vmk || !V.wrapMeta || !pn(ft(V.wrapMeta), t) ? !1 : (St(n), !0);
}
function Nm() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function nE(e = {}) {
  V.vmk?.fill(0), V.vmk = null, jn = null, po = null, ef(), !e.preserveLockChannel && es.size === 0 && ho(), V.freshSetup && !e.preserveFreshSetupRoot && Nm();
}
function rE() {
  return jn !== null && Date.now() >= jn;
}
function bs() {
  return V.vmk && rE() ? (St({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function Mm(e) {
  const t = setTimeout(() => {
    pi !== t || po !== e || e.epoch !== Yn || !V.vmk || (pi = null, St({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  pi = t;
}
function Dm(e, t = et()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return jn = Date.now() + n, po = { epoch: Yn, expiresAt: jn, pendingCommits: 0 }, ef(), Mm(po), $m(e), jn;
}
function iE() {
  const e = po;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, ef();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(po !== e || e.epoch !== Yn || !V.vmk || e.pendingCommits !== 0 || pi !== null))) {
      if (e.expiresAt <= Date.now()) {
        St({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Mm(e);
    }
  };
}
function oE(e) {
  if (e instanceof g && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function sE(e) {
  if (e.signal.aborted || e.epoch !== Yn || !V.vmk)
    throw un();
}
async function xi(e, t = {}) {
  if (!bs() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : ft(t.expectedWrapMeta);
  if (r !== void 0 && !pn(ft(n), r)) throw un();
  const i = new Uint8Array(V.vmk), o = Yn, s = Ki, a = new AbortController();
  bc.add(a), r !== void 0 && bt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => sE(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Dm("renew"), c.assertCurrent(), t.beforeSuccess && (d = iE(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw oE(l) || (r !== void 0 ? !a.signal.aborted && s === Ki && zm(o, r, { broadcast: !0, reason: "manual-lock" }) : St({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), bc.delete(a), bt.delete(a), i.fill(0);
  }
}
function Bl() {
  return V.vmk !== null && V.freshSetup;
}
function hh() {
  return V.freshSetup && V.wrapMeta !== null;
}
function Km(e) {
  Hm(), Cm({ kind: "commit", wrapMeta: e.wrapMeta }), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, id(e.scopeId);
  const t = { state: "unlocked", expiresAt: Dm("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Po(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Fm(e, t) {
  e.broadcast && tE();
  const n = e.reason === "auto-lock", r = n && V.freshSetup && [...bt.values()].some((i) => i.surviveAutoLock);
  return Hm({ preserveAutoLockOperations: n }), Cm(t), nE({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && bt.size > 0
  }), $m(e.reason ?? "manual-lock"), { state: "locked" };
}
function St(e = {}) {
  return Fm(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Lt(e) {
  bs();
  const t = e ? Fu(e) : void 0;
  if (t && Lm(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: jn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && pn(ft(V.wrapMeta), ft(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = tf(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function nf(e) {
  const t = Fu(e), n = tf(t), r = V.wrapMeta !== null && pn(ft(V.wrapMeta), ft(t));
  return Lm(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && Fm({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function aE() {
  St({ broadcast: !1, reason: "unload" }), ho();
}
const ba = "Avibe Vault", yh = "avibe-vault";
function wi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function gn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function jm() {
  return gn(crypto.getRandomValues(new Uint8Array(32)));
}
function Vm(e) {
  try {
    return Q(e);
  } catch {
    return null;
  }
}
function od(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return gn(ed(e));
  if (typeof e == "string") {
    const n = Vm(e);
    return gn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return gn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Hd(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function cE(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Vm(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return gn(n);
}
function dE(e) {
  const t = od(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function vc(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = wi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: od(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function wh(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = wi(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function gh(e) {
  return {
    ...wi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function mh(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function bh(e, t) {
  const n = wi(e) ?? {}, r = wi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: gn(t) } } : r
  };
}
function Ze() {
  return window.location.hostname;
}
function rf(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Hd(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Hd(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = wi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: ba, id: e.rpId },
        user: {
          id: dE(e.vaultUserHandle),
          name: e.vaultUserHandle || yh,
          displayName: e.displayName || ba
        },
        challenge: jm(),
        pubKeyCredParams: wh(void 0),
        authenticatorSelection: gh(void 0),
        extensions: bh(void 0, e.prfSalt)
      }
    };
  const s = Hd(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : ba,
        id: e.rpId
      },
      user: {
        id: cE(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || yh,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || ba
      },
      challenge: od(n.challenge),
      pubKeyCredParams: wh(n.pubKeyCredParams),
      authenticatorSelection: gh(n.authenticatorSelection),
      extensions: bh(n.extensions, e.prfSalt),
      ...vc(n.excludeCredentials) ? { excludeCredentials: vc(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...mh(n.attestation) ? { attestation: mh(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function lE(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function qm(e, t, n) {
  const r = lE(e), i = {
    challenge: n ? gn(n) : jm(),
    rpId: t,
    userVerification: "required",
    extensions: fA(r.prfSalt)
  };
  return r.credentialId && (i.allowCredentials = [
    {
      type: "public-key",
      id: gn(Q(r.credentialId))
    }
  ]), i;
}
function uE(e, t, n) {
  const r = {
    challenge: gn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: gn(Q(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function fE(e, t = Ze()) {
  const n = wi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: od(n.challenge),
    rpId: t,
    userVerification: "required",
    ...vc(n.allowCredentials) ? { allowCredentials: vc(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function of(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Wm(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function Gm(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Wm(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function Oo(e) {
  const t = e.response;
  return {
    ...Wm(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function Zm(e) {
  const n = e?.getClientExtensionResults()?.prf?.results?.first;
  if (!n) throw new Error("passkey-prf-unavailable");
  const r = ed(n, "passkey PRF output");
  if (r.byteLength === 0) throw new Error("passkey-prf-unavailable");
  return r;
}
function Ym(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function pE(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : Ym(ed(t));
  } catch {
    return;
  }
}
function Us(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? Ym(Q(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function yo(e, t, n) {
  const r = await navigator.credentials.get(
    of(qm(e, t), n)
  );
  if (!r) throw new Error("passkey-cancelled");
  const i = Zm(r);
  try {
    const o = J(r.rawId), s = pE(r), a = e.find((c) => c.credentialId === o);
    return {
      prfOutput: i,
      prfSalt: a?.prfSalt ?? e[0].prfSalt,
      credentialId: o,
      ...s ? { authFlags: s, uv: s.uv } : {}
    };
  } catch (o) {
    throw i.fill(0), o;
  }
}
async function xc(e, t, n, r, i) {
  const o = qm(e, t, n);
  i !== void 0 && (o.timeout = i);
  const s = await navigator.credentials.get(
    of(o, r)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = Oo(s), c = e.find((d) => d.credentialId === a.rawId);
  return {
    prfOutput: Zm(s),
    prfSalt: c?.prfSalt ?? e[0].prfSalt,
    ...Us(a),
    assertion: a
  };
}
async function hE(e, t, n, r) {
  const i = of(uE(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (s) {
    throw new Error(sf(s) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function yE(e) {
  const t = await navigator.credentials.get({
    publicKey: fE(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return Oo(t);
}
const wE = /ancestor|not the same as its|cross-?origin|different origin/i;
function Xm(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function gE(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Jm(e) {
  const t = Xm(e);
  return t === "SecurityError" || t === "NotSupportedError" || wE.test(gE(e));
}
function sf(e) {
  return Xm(e) === "NotAllowedError" && !Jm(e);
}
function af(e) {
  const { options: t, challengeId: n } = rf(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), s = Gm(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
async function mE(e) {
  const { options: t, challengeId: n } = rf({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  }), r = await navigator.credentials.create({
    publicKey: t,
    ...e.abortSignal ? { signal: e.abortSignal } : {}
  });
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId), o = Gm(r), s = n ? { challenge_id: n, credential: o } : o, a = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = a?.prf?.results?.first;
  if (c) {
    const l = ed(c, "passkey PRF output");
    if (l.byteLength === 0) throw new Error("passkey-prf-unavailable");
    return { credentialId: i, authzRegistration: s, prfOutput: l, prfSalt: e.prfSalt };
  }
  if (a?.prf?.enabled === !1)
    throw new Error("passkey-prf-unavailable");
  const d = await yo([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
  return { credentialId: i, authzRegistration: s, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
}
const Rl = {
  en: {
    "common.cancel": "Cancel",
    "common.continue": "Continue",
    "common.done": "Done",
    "sandbox.intro": "Your protected vault keys are created and used here, isolated from the rest of Avibe. This runs entirely in your browser — Avibe's servers only serve this code, never your keys.",
    "authorize.waiting": "Preparing your approval…",
    "authorize.waitingLong": "Still waiting for Avibe. If nothing appears, close this window and approve again in Avibe.",
    "authorize.continuingTitle": "One moment",
    "authorize.continuing": "Checking the request. Keep this window open.",
    "authorize.continueInAvibe": "Continue in Avibe.",
    "setup.title": "Create vault passkey",
    "setup.subtitle": "Protected vault setup",
    "setup.iframeBody": "Create a passkey in this sandbox frame. Your vault key stays on this origin.",
    "setup.topLevelBody": "Confirm to create a resident passkey on this sandbox origin. Your vault key stays in this browser.",
    "setup.createPasskey": "Create passkey",
    "setup.finish": "Finish setup",
    "setup.ready": "Ready.",
    "setup.readyOnOrigin": "Ready on this origin.",
    "setup.popupBlocked": "Popup was blocked. Tap Create passkey again.",
    "setup.popupPrompt": "Create the passkey in the new window.",
    "setup.createdFinish": "Passkey created. Tap Finish setup to continue.",
    "setup.passkeyPrompt": "Follow your browser passkey prompt...",
    "setup.requestMissing": "Setup request is missing.",
    "setup.requestInvalid": "Setup request is invalid.",
    "setup.created": "Passkey created.",
    "unlock.sessionTitle": "Unlock vault",
    "unlock.sessionSubtitle": "Available in this browser for {{minutes}} min",
    "unlock.sessionBody": "Use your passkey once. While the vault stays unlocked, access requests only need confirmation; signing still verifies your passkey every time.",
    "plaintext.copyTitle": "Copy protected value",
    "plaintext.title": "View secret",
    "plaintext.valueLabel": "Value",
    "plaintext.show": "Show",
    "plaintext.hide": "Hide",
    "plaintext.copied": "Copied",
    "plaintext.copyRow": "Copy {{label}}",
    "plaintext.copiedRow": "Copied {{label}}",
    "plaintext.showRow": "Show {{label}}",
    "plaintext.hideRow": "Hide {{label}}",
    "plaintext.hiddenValue": "Hidden",
    "plaintext.copyReadyRow": "Passkey confirmed for {{label}}. Click its Copy again to write it to the clipboard.",
    "plaintext.body": "Values are shown only in this secure window.",
    "plaintext.copy": "Copy",
    "plaintext.copyReady": "Passkey confirmed. Click Copy again to write to clipboard.",
    "plaintext.copyFailed": "Couldn't copy. Try again.",
    "plaintext.totpTitle": "2FA code",
    "plaintext.totpBody": "Live code updates automatically inside this secure window.",
    "plaintext.totpCountdown": "{{seconds}}s",
    "plaintext.totpInvalid": "Invalid 2FA secret",
    "reveal.showConfirmTitle": "View secret",
    "reveal.showSecretTitle": "View secret",
    "reveal.confirmSecretBody": "Continue to show this secret's values in this window. The plaintext will not be returned to Avibe.",
    "reveal.openWindowTitle": "Approved",
    "reveal.openWindowBody": "The values open in the secure window.",
    "reveal.openWindowBodyOne": "The value opens in the secure window.",
    "reveal.openWindow": "Open window",
    "reveal.confirmBody": "Continue to show the value in this window. The plaintext will not be returned to Avibe.",
    "sign.title": "Sign protected operation",
    "hd.stepsLabel": "Steps",
    "hd.stepSetup": "Set up",
    "hd.stepBackup": "Write it down",
    "hd.stepCheck": "Check",
    "hd.generateHint": "Next you get 12 words; write them down, then tap 3 of them to check.",
    "hd.generateCta": "Generate the words",
    "hd.importHint": "Each word is checked as you paste, and account #0’s addresses show so you can compare before creating.",
    "hd.importCta": "Import wallet",
    "hd.createCta": "Create wallet",
    "hd.passphraseTitle": "Add a passphrase (optional)",
    "hd.passphraseFolded": "Most people don’t need one",
    "hd.passphraseSet": "Set",
    "hd.passphraseBody": "The passphrase and the words together decide the wallet’s addresses. Recovering it needs the words plus this exact passphrase; forget it and the wallet can’t be recovered.",
    "hd.passphraseLabel": "Passphrase",
    "hd.passphraseAgain": "Enter it again",
    "hd.passphraseMismatch": "The two entries don’t match.",
    "hd.passphraseMatch": "They match. Case and spaces count.",
    "hd.passphraseHint": "Case and spaces count and are kept as typed. Leave both empty for none.",
    "hd.passphraseConfirmPending": "Enter the passphrase again to continue.",
    "hd.passphraseBackupReminder": "This wallet also has a passphrase. Write it down separately from the words: recovering needs both, and the passphrase must be exact.",
    "hd.backupTitle": "Write these {{count}} words down, in order",
    "hd.backupBody": "Avibe won’t show them again after saving. If this computer fails or you move wallets, this backup is the only way back.",
    "hd.backupShow": "Show the {{count}} words",
    "hd.backupScreen": "Make sure no one can see your screen",
    "hd.backupCopy": "Copy",
    "hd.backupCopied": "Copied",
    "hd.backupHide": "Hide",
    "hd.backupClipboard": "Other apps can read the clipboard; paper is safer.",
    "hd.backupAgentNote": "Agents never need these words to sign; they are only for recovery. Never send them to an Agent or a chat.",
    "hd.backupDone": "I wrote them down",
    "hd.hiddenWord": "•••••",
    "hd.checkTitle": "Using your paper, pick these 3 words",
    "hd.checkBody": "Three taps to prove the backup works.",
    "hd.checkWord": "Word #{{position}}",
    "hd.checkWrong": "Word #{{position}} doesn’t match.",
    "hd.checkWrongHint": "Tap “See the words” and compare word #{{position}} on your paper; it may be miscopied.",
    "hd.checkAgain": "See the words",
    "hd.importLabel": "Paste the phrase",
    "hd.importPlaceholder": "12 or 24 English words separated by spaces. Each word is checked as you paste.",
    "hd.importLocal": "The phrase stays on this computer and never reaches a chat or a model.",
    "hd.importOk": "{{count}} words · checksum OK",
    "hd.importUnknown": "Word #{{position}}, “{{word}}”, is not a seed phrase word.",
    "hd.importDidYouMean": "Did you mean “{{word}}”?",
    "hd.importUse": "Use {{word}}",
    "hd.importChecksum": "All {{count}} words are valid, but together they fail the checksum.",
    "hd.importChecksumHint": "Usually one word was copied as another valid word, or two are swapped. Compare each word with your original.",
    "hd.importCount": "A phrase has 12, 15, 18, 21 or 24 words; this one has {{count}}.",
    "hd.importPassphrase": "Passphrase (optional)",
    "hd.importPassphraseFolded": "Most wallets don’t use one",
    "hd.importPassphraseHint": "Only if your old wallet used one. A wrong passphrase gives no error, just different addresses, so check them below.",
    "hd.importPreviewTitle": "Compare with your old wallet’s first account",
    "hd.importPreviewHint": "MetaMask’s Account 1 and Phantom’s first account show the same EVM and Solana addresses. The Taproot address shows only in wallets that support Taproot, such as Phantom.",
    "hd.btcTaprootInfo": "This is a Taproot address (starts with bc1p). Phantom and some other wallets show a SegWit address (bc1q) by default; switch them to Taproot before comparing.",
    "hd.accountIndex": "#{{account}}",
    "hd.back": "Back",
    "hd.showValue": "Show value",
    "hd.hideValue": "Hide value",
    "hd.title": "Seed phrase wallet",
    "hd.reviewEvm": "ETH",
    "hd.reviewBitcoin": "BTC · Taproot",
    "hd.reviewSolana": "Solana",
    "hd.passkeyNote": "Saving is confirmed with your passkey; the secure window then reopens the encrypted result to check it before handing the encrypted result to Avibe.",
    "hd.working": "Saving and checking…",
    "hd.unlockTitle": "Unlock protected wallet",
    "hd.unlockBody": "Unlock with your passkey. After checking the account and address, click Confirm sign to complete this signature.",
    "hd.unlockBodyStrict": "First unlock with your passkey. Then review the actual account and derivation path and use your passkey again to approve this signature.",
    "sign.unlockBody": "Unlock with your passkey. After checking this signature, click Confirm sign.",
    "review.field.walletAccount": "Wallet account",
    "review.group.hdAccount": "Protected wallet account",
    "sign.confirm": "Confirm sign",
    "review.details": "Details",
    "review.copy": "Copy",
    "review.copied": "Copied",
    "review.copySelected": "Selected; copy with the keyboard",
    "review.kind.solanaSystemTransfer": "Solana · SOL transfer",
    "review.kind.solanaTokenTransfer": "Solana · token transfer",
    "review.kind.solanaTransaction": "Solana transaction",
    "review.kind.evmTransaction": "EVM transaction",
    "review.kind.bitcoinTransfer": "Bitcoin · Taproot (P2TR) transfer",
    "review.kind.eip712": "Ethereum · typed data (EIP-712)",
    "review.kind.erc2612Permit": "Token authorization · ERC-2612 permit",
    "review.kind.permit2Allowance": "Token authorization · Permit2 allowance",
    "review.kind.permit2Transfer": "Token transfer authorization · Permit2 (one-time)",
    "review.field.typedField": "{{name}}",
    "review.field.domainName": "Domain name",
    "review.field.verifyingContract": "Verifying contract",
    "review.field.primaryType": "Primary type",
    "review.field.spender": "Spender",
    "review.field.permitAmount": "Allowance amount",
    "review.field.permitOwner": "Owner (in message)",
    "review.field.permitDeadline": "Signature deadline",
    "review.field.permitNonce": "Permit nonce",
    "review.field.permitToken": "Token {{index}}",
    "review.field.permitTokenAmount": "Token {{index}} amount",
    "review.field.permitExpiration": "Token {{index}} allowance expires",
    "review.field.moreTokens": "More tokens",
    "review.field.signatureDeadline": "Signature deadline",
    "review.field.moreFields": "More fields",
    "review.field.notInTypedHash": "Outside the typed-data hash",
    "review.field.typedTypes": "Types",
    "review.field.typedData": "Complete typed data",
    "review.note.unknownChain": "unrecognized chain ID",
    "review.note.notInTypedHash": "not in the typed-data hash",
    "review.note.messageNotHashed": "the message is not hashed",
    "review.note.fieldsOutsideHash": "{{count}} values present but not signed by the typed data; see Details",
    "review.note.rawTokenUnits": "raw token units",
    "review.note.permitDeadline": "the permit must be used by this time; not how long the allowance lasts",
    "review.note.permit2Expiration": "allowance expiry; 0 means it expires in the block it is used",
    "review.note.signatureDeadline": "the signature must be used by this time",
    "review.note.moreInRawData": "and {{count}} more in the complete typed data",
    "review.note.pathShortened": "path shortened; complete in the typed data",
    "review.warning.tokenAuthorization": "This signature lets the spender move your tokens.",
    "review.warning.unlimitedAllowance": "Unlimited amount: the allowance is the largest value the field can hold.",
    "review.warning.oneTimeTransfer": "This signature lets the spender make one transfer of your tokens.",
    "review.warning.maximumOneTimeTransfer": "The permitted amount is the largest value the field can hold, for that one transfer.",
    "review.group.typedDomain": "Domain",
    "review.group.typedMessage": "Message",
    "review.group.notInTypedHash": "Outside the typed-data hash",
    "review.field.network": "Network",
    "review.field.returnToKey": "Returning to this key",
    "review.field.returnAmount": "Return amount",
    "review.field.fee": "Fee",
    "review.field.feeRate": "Fee rate",
    "review.field.netLeaving": "Net leaving this key",
    "review.field.send": "Send",
    "review.field.recipientAddress": "Recipient address",
    "review.value.unlimited": "Unlimited",
    "review.value.maximumOneTime": "Maximum, for one transfer only",
    "review.note.exactInDetails": "exact value in Details",
    "review.kind.erc20Transfer": "Token transfer (ERC-20 format)",
    "review.kind.tokenApprove": "Token authorization · approve",
    "review.kind.tokenIncreaseAllowance": "Token authorization · increaseAllowance",
    "review.field.transferTo": "To",
    "review.field.tokenContract": "Token contract",
    "review.field.approvalValue": "Allowance or NFT token ID",
    "review.field.allowanceIncrease": "Allowance increase",
    "review.field.nativeTransfer": "Transfer",
    "review.field.maxEntries": "Entries at the maximum",
    "review.value.maximum": "Maximum",
    "review.value.maximumIncrease": "Maximum increase",
    "review.note.addedToAllowance": "added to the current allowance; the resulting total is not in this transaction",
    "review.note.moreEntriesInDetails": "{{count}} more, see Details",
    "review.note.ofEntries": "of {{count}} entries",
    "review.warning.maximumApproval": "This value is the largest uint256. If it is an ERC-20 allowance, that usually means unlimited; it may also be an NFT token ID.",
    "review.amount.baseUnitsDecimals": "({{value}} base units, decimals {{count}})",
    "review.time.raw": "({{value}})",
    "review.time.noDate": "(no calendar date for this value)",
    "review.field.internalKey": "Internal key",
    "review.field.outputKey": "Taproot output key",
    "review.field.input": "Input",
    "review.field.inputAmount": "Input amount",
    "review.field.outputIndexed": "Output {{index}}",
    "review.field.outputAmountIndexed": "Output {{index}} amount",
    "review.field.signedVsize": "Signed size",
    "review.field.sequence": "Sequence",
    "review.field.locktime": "Locktime",
    "review.field.unsignedTxid": "Unsigned transaction ID",
    "review.field.prevoutScript": "Spent output script",
    "review.note.requesterNetwork": "selected by the requester, not proven on chain",
    "review.note.networkNotChainProof": "selected by the requester; not chain proof. Verify the destination and funding independently, and do not treat testnet or Signet as safer.",
    "review.note.recipient": "recipient",
    "review.note.sameKeyReturn": "returns to this key",
    "review.note.vbytes": "vB",
    "review.note.rbfSignals": "signals RBF",
    "review.note.rbfDoesNotSignal": "does not signal RBF",
    "review.warning.highFee": "This fee is above the V1 review threshold (100 sat/vB or 2% of the input).",
    "review.kind.bitcoinLegacyTransfer": "Bitcoin · Legacy (P2PKH) transfer",
    "review.kind.bitcoinNativeTransfer": "Bitcoin · Native SegWit (P2WPKH) transfer",
    "review.field.returnToAccount": "Returning to this wallet account",
    "review.field.netLeavingAccount": "Net leaving this wallet account",
    "review.field.addressType": "Address type",
    "review.field.derivationPath": "Derivation path",
    "review.field.sighashType": "Signature hash type",
    "review.field.digestAlgorithm": "Digest algorithm",
    "review.field.scriptCode": "Script code (BIP143)",
    "review.field.vsizeRange": "Signed size",
    "review.field.feeRateRange": "Fee rate",
    "review.field.unsignedTemplateHash": "Unsigned template hash",
    "review.field.parentTransaction": "Funding transaction (complete)",
    "review.field.parentTxid": "Funding transaction ID",
    "review.field.outputScriptIndexed": "Output {{index}} script",
    "review.note.sameAccountReturn": "returns to this wallet account",
    "review.note.scriptP2pkh": "P2PKH (Legacy)",
    "review.note.scriptP2sh": "P2SH",
    "review.note.scriptP2wpkh": "P2WPKH (Native SegWit)",
    "review.note.scriptP2wsh": "P2WSH",
    "review.note.scriptP2tr": "P2TR (Taproot)",
    "review.note.legacyAmountFromParent": "matches the complete funding transaction in Details; not proof that it is confirmed or unspent",
    "review.note.legacyNoAmountField": "a Legacy signature does not commit to this amount directly; the verified funding transaction binds it indirectly",
    "review.note.nativeAmountSupplied": "supplied by the requester and committed by this signature; not independently verified on chain",
    "review.note.nativeFormOnly": "requested native form only; check the actual output and assembly before broadcasting",
    "review.field.requestedPrevoutScript": "Requested spent-output script",
    "review.note.requestedNativeScript": "this key's Native SegWit script, as requested; the signature does not prove the spent output uses it",
    "review.note.scriptFromParent": "matches the selected output of the funding transaction",
    "review.note.notFinalTxid": "not the final transaction ID: the Legacy signature changes it",
    "review.note.finalTxidUnchanged": "also the final transaction ID; the witness changes only the wtxid",
    "review.note.sizeRange": "the exact size depends on the signature; the fee limit uses the smallest size",
    "review.field.signingKey": "Signing key",
    "review.field.signingAddress": "Signing address",
    "review.field.publicKey": "Public key",
    "review.field.from": "From",
    "review.field.to": "To",
    "review.field.fromTokenAccount": "From token account",
    "review.field.toTokenAccount": "To token account",
    "review.field.mint": "Mint",
    "review.field.amount": "Amount",
    "review.field.program": "Program",
    "review.field.undecodedInstruction": "Undecoded instruction",
    "review.field.durableNonce": "Includes a durable-nonce advance instruction",
    "review.field.nonceAccount": "Nonce account",
    "review.field.nonceAuthority": "Nonce authority (as encoded)",
    "review.field.recentBlockhashesSysvar": "RecentBlockhashes sysvar",
    "review.field.instruction": "Instruction",
    "review.field.instructions": "Instructions",
    "review.field.transferSol": "{{index}} · SOL transfer",
    "review.field.transferToken": "{{index}} · Token transfer",
    "review.field.transferTokenNoMint": "{{index}} · Token transfer · mint not in instruction",
    "review.field.moreTransfers": "More transfers",
    "review.field.moreUndecoded": "More undecoded instructions",
    "review.field.authority": "Authority",
    "review.field.accountIndexes": "Account indexes",
    "review.field.data": "Data",
    "review.field.messageFormat": "Message format",
    "review.field.feePayer": "Fee payer",
    "review.field.blockhashOrNonce": "Blockhash or nonce value",
    "review.field.scheme": "Signature scheme",
    "review.field.account": "Account {{index}}",
    "review.field.message": "Complete message",
    "review.field.chainId": "Chain ID",
    "review.field.contract": "To",
    "review.field.value": "Value",
    "review.field.selector": "Selector",
    "review.field.type": "Type",
    "review.field.nonce": "Nonce",
    "review.field.gas": "Gas limit",
    "review.field.maxFeePerGas": "Max fee per gas",
    "review.field.gasPrice": "Gas price",
    "review.field.maxPriorityFeePerGas": "Max priority fee per gas",
    "review.field.call": "Call",
    "review.field.argument": "Argument {{index}} · {{name}}",
    "review.field.initCode": "Contract init code",
    "review.field.calldata": "Complete calldata",
    "review.field.unsignedTransaction": "Unsigned transaction",
    "review.field.digest": "Signing digest",
    "review.note.wei": "wei",
    "review.note.baseUnits": "base units",
    "review.note.decimals": "decimals {{count}}",
    "review.note.bytes": "{{count}} bytes",
    "review.note.dataBytes": "{{count}} bytes of data",
    "review.note.notDecoded": "not decoded",
    "review.note.transfersDecoded": "{{count}} decoded transfers",
    "review.note.instructionsNotDecoded": "{{count}} not decoded",
    "review.note.nonceAdvances": "{{count}} nonce advances",
    "review.note.moreInDetails": "and {{count}} more, see Details",
    "review.note.moreInstructionsInDetails": "and {{count}} more, see Details",
    "review.note.argumentsInDetails": "{{count}} arguments in Details",
    "review.note.contractCreation": "contract creation",
    "review.note.signer": "signer",
    "review.note.writable": "writable",
    "review.note.readOnly": "read-only",
    "review.note.systemProgram": "System Program",
    "review.note.tokenProgram": "SPL Token Program",
    "review.group.request": "Request",
    "review.group.transaction": "Transaction",
    "review.group.accounts": "Accounts in message",
    "review.group.instruction": "Instruction {{index}}",
    "review.group.call": "Decoded call",
    "review.group.exact": "Exact content to sign",
    "bitcoin.signingIdentity": `BIP341 Taproot key-path Schnorr (BIP86 empty tree)
Internal key: {{key}}`,
    "bitcoin.title": "Review Bitcoin Taproot payment",
    "bitcoin.network": "Network (requester's selection): {{network}}",
    "bitcoin.networkWarning": "This network label is not chain proof. Verify the destination and funding independently; do not treat testnet or Signet as safer.",
    "bitcoin.input": "Input: {{txid}}:{{vout}}",
    "bitcoin.inputAmount": "Input amount: {{sats}} sats ({{btc}} BTC)",
    "bitcoin.outputs": "Outputs",
    "bitcoin.output": "Output {{index}}: {{address}} · {{sats}} sats ({{btc}} BTC) · {{role}}",
    "bitcoin.sameKeyReturn": "same-key return",
    "bitcoin.recipient": "recipient",
    "bitcoin.fee": "Fee: {{sats}} sats ({{btc}} BTC) · {{rate}}",
    "bitcoin.vsize": "Signed vsize: {{vsize}} vB",
    "bitcoin.rbfSignals": "This transaction signals RBF.",
    "bitcoin.rbfDoesNotSignal": "This transaction does not signal RBF.",
    "bitcoin.netLeaving": "Net value leaving this key: {{sats}} sats ({{btc}} BTC)",
    "bitcoin.unsignedTxid": "Unsigned transaction ID: {{txid}}",
    "bitcoin.outputKey": "Taproot output key Q: {{key}}",
    "bitcoin.highFeeWarning": "Warning: this fee is above the V1 review threshold (100 sat/vB or 2% of input).",
    "sign.blindNotice": "Some content is not decoded; approving it is blind signing.",
    "evm.title": "EVM transaction on chain {{chainId}}",
    "evm.type": "type: {{type}}",
    "evm.to": "to: {{to}}",
    "evm.contractCreation": "to: (contract creation)",
    "evm.value": "value: {{value}} wei",
    "evm.nonce": "nonce: {{value}}",
    "evm.gas": "gas: {{value}}",
    "evm.gasPrice": "gasPrice: {{value}} wei",
    "evm.maxFeePerGas": "maxFeePerGas: {{value}} wei",
    "evm.maxPriorityFeePerGas": "maxPriorityFeePerGas: {{value}} wei",
    "evm.call": "call: {{call}}",
    "evm.selector": "selector: {{selector}}",
    "evm.selectorNone": "selector: none",
    "evm.calldata": "calldata ({{bytes}} bytes, complete): {{calldata}}",
    "evm.calldataNone": "calldata: none",
    "release.title": "Release protected access",
    "release.subtitle": "{{count}} protected item(s)",
    "release.confirm": "Confirm release",
    "policyDowngrade.title": 'Turn off "Ask before signing"',
    "policyDowngrade.confirm": "Turn off confirmation",
    "policyDowngrade.standardWarning": "After this, Agents can sign with it without asking you. This confirmation only guards against mistakes; to protect funds, use the protected tier.",
    "policyDowngrade.protectedNotice": "Protected keys still need your Passkey approval in the browser for every signature.",
    "policyDowngrade.setting": "Setting",
    "policyDowngrade.settingValue": "Ask before signing: On → Off",
    "policyDowngrade.key": "Key",
    "policyDowngrade.tier": "Tier",
    "policyDowngrade.standard": "Standard",
    "policyDowngrade.protected": "Protected",
    "policyDowngrade.account": "Account",
    "policyDowngrade.accountNamed": "#{{index}} {{name}}",
    "policyDowngrade.accountUnnamed": "#{{index}} (no name)",
    "policyDowngrade.appliesTo": "Applies to",
    "policyDowngrade.appliesToValue": "This account's signing on ETH, BTC and Solana",
    "policyDowngrade.onlyPolicy": "This only changes the setting. It doesn't sign anything or touch the key.",
    "policyDowngrade.details": "Request details",
    "policyDowngrade.serverFacts": "Server-asserted target facts",
    "policyDowngrade.eth": "EVM address",
    "policyDowngrade.btcLegacy": "Bitcoin legacy address",
    "policyDowngrade.btcSegwit": "Bitcoin SegWit address",
    "policyDowngrade.btcTaproot": "Bitcoin Taproot address",
    "policyDowngrade.solana": "Solana address",
    "policyDowngrade.recordId": "Record ID",
    "policyDowngrade.identity": "Identity digest",
    "policyDowngrade.revision": "Record revision",
    "policyDowngrade.expires": "Approval expires",
    "policyDowngrade.challengeId": "Challenge ID",
    "policyDowngrade.notUsed": "Not used for this signer",
    "standardReveal.title": "View or copy value",
    "standardReveal.confirm": "Verify with passkey",
    "standardUpgrade.title": "Move to Protected",
    "standardUpgrade.confirm": "Move to Protected",
    "standardUpgrade.fieldCountOne": "1 field",
    "standardUpgrade.fieldCountMany": "{{count}} fields",
    "standardUpgradeKey.kindWallet": "Wallet",
    "standardUpgradeKey.kindSigningKey": "Signing key",
    "standardUpgradeKey.accountCountOne": "1 account",
    "standardUpgradeKey.accountCountMany": "{{count}} accounts",
    "standardUpgradeKey.verifyTitle": "Move to Protected · Verify key",
    "standardUpgradeKey.verifySubtitle": "Not a transaction: tests the new key with one check signature to confirm it works.",
    "standardUpgradeKey.verifyConfirm": "Verify key",
    "passkeyRotate.vault": "Vault",
    "passkeyRotate.tap1Step": "Change Passkey · 1 of 3",
    "passkeyRotate.tap1Title": "Confirm with old Passkey",
    "passkeyRotate.tap1ProtectedItems": "Protected items",
    "passkeyRotate.tap1ProtectedCountOne": "1 item, unchanged",
    "passkeyRotate.tap1ProtectedCountMany": "{{count}} items, unchanged",
    "passkeyRotate.tap1Confirm": "Confirm with old Passkey",
    "passkeyRotate.tap2Step": "Change Passkey · 2 of 3",
    "passkeyRotate.tap2Waiting": "Preparing next step…",
    "passkeyRotate.tap2Title": "Create new Passkey",
    "passkeyRotate.tap2OldPasskey": "Old Passkey",
    "passkeyRotate.tap2OldPasskeyValue": "Still works until verification succeeds",
    "passkeyRotate.tap2Confirm": "Create new Passkey",
    "passkeyRotate.tap3Step": "Change Passkey · 3 of 3",
    "passkeyRotate.tap3Title": "Verify with new Passkey",
    "passkeyRotate.tap3AfterVerify": "After verification",
    "passkeyRotate.tap3AfterVerifyValue": "Old Passkey is deactivated",
    "passkeyRotate.tap3Confirm": "Verify with new Passkey",
    "context.session": "Session",
    "context.command": "Command",
    "context.egress": "Egress",
    "context.source": "Source",
    "context.sourceEnv": "env",
    "context.signReturns": "Returns",
    "context.sourceRequestedName": "requested as",
    "context.sourceTag": "tag",
    "context.sourceSkill": "skill",
    "context.agent": "Agent",
    "context.grant": "Grant",
    "context.agentAccess": "Agent access",
    "context.secrets": "Secrets",
    "context.kindStatic": "static",
    "context.kindKeypair": "keypair",
    "context.oneTime": "one-time",
    "context.minutes": "{{count}} min",
    "context.seconds": "{{count}} sec"
  },
  zh: {
    "common.cancel": "取消",
    "common.continue": "继续",
    "common.done": "完成",
    "sandbox.intro": "受保护的保险库密钥在这里创建和使用，与 Avibe 的其他部分隔离。一切都在你的浏览器里完成——Avibe 的服务器只提供这段代码，从不接触你的密钥。",
    "authorize.waiting": "正在准备授权…",
    "authorize.waitingLong": "仍在等待 Avibe。如果一直没有出现，请关闭这个窗口，回到 Avibe 重新批准。",
    "authorize.continuingTitle": "请稍候",
    "authorize.continuing": "正在核对请求，请保持这个窗口打开。",
    "authorize.continueInAvibe": "请回到 Avibe 继续。",
    "setup.title": "创建保险库 passkey",
    "setup.subtitle": "保护档设置",
    "setup.iframeBody": "在这个沙箱窗口里创建 passkey。保险库密钥只留在这里。",
    "setup.topLevelBody": "确认在沙箱域名上创建 passkey。保险库密钥只留在这个浏览器里。",
    "setup.createPasskey": "创建 passkey",
    "setup.finish": "完成设置",
    "setup.ready": "准备好了。",
    "setup.readyOnOrigin": "当前域名已准备好。",
    "setup.popupBlocked": "弹窗被拦截了。再点一次创建 passkey。",
    "setup.popupPrompt": "请在新窗口里创建 passkey。",
    "setup.createdFinish": "passkey 已创建。点「完成设置」继续。",
    "setup.passkeyPrompt": "请按浏览器里的 passkey 提示操作…",
    "setup.requestMissing": "缺少设置请求。",
    "setup.requestInvalid": "设置请求无效。",
    "setup.created": "passkey 已创建。",
    "unlock.sessionTitle": "解锁保险库",
    "unlock.sessionSubtitle": "本浏览器内保持 {{minutes}} 分钟",
    "unlock.sessionBody": "使用一次 Passkey 解锁。解锁期间，普通授权只需确认；签名仍会每次验证 Passkey。",
    "plaintext.copyTitle": "复制保护档值",
    "plaintext.title": "查看密钥",
    "plaintext.valueLabel": "值",
    "plaintext.show": "显示",
    "plaintext.hide": "隐藏",
    "plaintext.copied": "已复制",
    "plaintext.copyRow": "复制 {{label}}",
    "plaintext.copiedRow": "已复制 {{label}}",
    "plaintext.showRow": "显示 {{label}}",
    "plaintext.hideRow": "隐藏 {{label}}",
    "plaintext.hiddenValue": "已隐藏",
    "plaintext.copyReadyRow": "{{label}} 的 Passkey 已确认。再次点击它的「复制」写入剪贴板。",
    "plaintext.body": "值只在这个安全窗口里显示。",
    "plaintext.copy": "复制",
    "plaintext.copyReady": "passkey 已确认。再次点击「复制」写入剪贴板。",
    "plaintext.copyFailed": "没有复制成功，请再试一次。",
    "plaintext.totpTitle": "动态验证码",
    "plaintext.totpBody": "验证码在此安全窗口内自动刷新，种子永不离开安全环境。",
    "plaintext.totpCountdown": "{{seconds}} 秒",
    "plaintext.totpInvalid": "无效的 2FA 种子",
    "reveal.showConfirmTitle": "查看密钥",
    "reveal.showSecretTitle": "查看密钥",
    "reveal.confirmSecretBody": "继续后，这个密钥的值会在这个窗口里显示，不会交给 Avibe。",
    "reveal.openWindowTitle": "已批准",
    "reveal.openWindowBody": "值会在安全窗口里显示。",
    "reveal.openWindowBodyOne": "值会在安全窗口里显示。",
    "reveal.openWindow": "打开窗口",
    "reveal.confirmBody": "继续后，明文会在这个窗口里显示，不会交给 Avibe。",
    "sign.title": "签名保护档操作",
    "hd.stepsLabel": "步骤",
    "hd.stepSetup": "设置",
    "hd.stepBackup": "抄下助记词",
    "hd.stepCheck": "核对",
    "hd.generateHint": "下一步生成 12 个词，抄下来后点 3 个词核对。",
    "hd.generateCta": "生成助记词",
    "hd.importHint": "粘贴后逐词检查，并显示账户 #0 的地址，可以先核对再创建。",
    "hd.importCta": "导入钱包",
    "hd.createCta": "创建钱包",
    "hd.passphraseTitle": "添加 Passphrase（可选）",
    "hd.passphraseFolded": "大多数人不需要",
    "hd.passphraseSet": "已设置",
    "hd.passphraseBody": "Passphrase 和这些词一起决定钱包的地址。恢复时需要词，加上一字不差的 Passphrase；忘了它，钱包就找不回来。",
    "hd.passphraseLabel": "Passphrase",
    "hd.passphraseAgain": "再输入一次",
    "hd.passphraseMismatch": "两次输入不一样。",
    "hd.passphraseMatch": "两次输入一致。区分大小写和空格。",
    "hd.passphraseHint": "区分大小写和空格，原样保留。两栏都空着就是不设置。",
    "hd.passphraseConfirmPending": "请再输入一次 Passphrase，再继续。",
    "hd.passphraseBackupReminder": "这个钱包还设置了 Passphrase。把它和这些词分开记下：恢复时两样都要，Passphrase 要一字不差。",
    "hd.backupTitle": "按顺序抄下这 {{count}} 个词",
    "hd.backupBody": "保存后 Avibe 不会再显示它们。这台电脑坏了或要换到别的钱包时，只能靠这份备份。",
    "hd.backupShow": "显示 {{count}} 个词",
    "hd.backupScreen": "先确认没人能看到你的屏幕",
    "hd.backupCopy": "复制",
    "hd.backupCopied": "已复制",
    "hd.backupHide": "隐藏",
    "hd.backupClipboard": "复制后其他应用可能读到剪贴板，写在纸上更安全。",
    "hd.backupAgentNote": "Agent 签名不需要这些词，它们只用来恢复。不要发给任何 Agent 或聊天。",
    "hd.backupDone": "我已抄好",
    "hd.hiddenWord": "•••••",
    "hd.checkTitle": "看着你的纸，选出这 3 个词",
    "hd.checkBody": "只用点 3 下，确认备份能用。",
    "hd.checkWord": "第 {{position}} 个词",
    "hd.checkWrong": "第 {{position}} 个词对不上。",
    "hd.checkWrongHint": "点「再看一遍」，对照纸上的第 {{position}} 个词，可能抄错了。",
    "hd.checkAgain": "再看一遍",
    "hd.importLabel": "粘贴助记词",
    "hd.importPlaceholder": "12 或 24 个英文单词，用空格分开。粘贴后会逐个检查。",
    "hd.importLocal": "助记词只在这台电脑上处理，不会进入聊天或模型。",
    "hd.importOk": "{{count}} 个词 · 校验通过",
    "hd.importUnknown": "第 {{position}} 个词“{{word}}”不在助记词词表里。",
    "hd.importDidYouMean": "是不是“{{word}}”？",
    "hd.importUse": "改成 {{word}}",
    "hd.importChecksum": "{{count}} 个词都对得上词表，但合在一起校验不通过。",
    "hd.importChecksumHint": "通常是某个词抄成了另一个有效的词，或两个词顺序颠倒。请逐个对照原件。",
    "hd.importCount": "助记词应是 12、15、18、21 或 24 个词，现在是 {{count}} 个。",
    "hd.importPassphrase": "Passphrase（可选）",
    "hd.importPassphraseFolded": "大多数钱包没有设置",
    "hd.importPassphraseHint": "只有原钱包设置过才填。填错不会报错，只会得到另一组地址，所以请对照下面的地址。",
    "hd.importPreviewTitle": "和原钱包的第一个账户核对",
    "hd.importPreviewHint": "MetaMask 的 Account 1、Phantom 的第一个账户应显示相同的 EVM 和 Solana 地址。Taproot 地址只在 Phantom 等支持 Taproot 的钱包里看得到。",
    "hd.btcTaprootInfo": "这是 Taproot 地址（bc1p 开头）。Phantom 等钱包默认显示 SegWit 地址（bc1q 开头），核对时请先在钱包里切换到 Taproot。",
    "hd.accountIndex": "#{{account}}",
    "hd.back": "上一步",
    "hd.showValue": "显示值",
    "hd.hideValue": "隐藏值",
    "hd.title": "助记词钱包",
    "hd.reviewEvm": "ETH",
    "hd.reviewBitcoin": "BTC · Taproot",
    "hd.reviewSolana": "Solana",
    "hd.passkeyNote": "保存时用 Passkey 确认；随后在安全窗口里重新打开加密结果核对，再把加密结果交给 Avibe。",
    "hd.working": "正在保存并核对…",
    "hd.unlockTitle": "解锁保护档钱包",
    "hd.unlockBody": "先用 Passkey 解锁，核对账户和地址后，点「确认签名」完成这次签名。",
    "hd.unlockBodyStrict": "先使用 Passkey 解锁，再核对实际账户和派生路径，并再次使用 Passkey 批准本次签名。",
    "sign.unlockBody": "先用 Passkey 解锁，核对这次签名后，点「确认签名」。",
    "review.field.walletAccount": "钱包账户",
    "review.group.hdAccount": "保护档钱包账户",
    "sign.confirm": "确认签名",
    "review.details": "详情",
    "review.copy": "复制",
    "review.copied": "已复制",
    "review.copySelected": "已选中，请用键盘复制",
    "review.kind.solanaSystemTransfer": "Solana · SOL 转账",
    "review.kind.solanaTokenTransfer": "Solana · 代币转账",
    "review.kind.solanaTransaction": "Solana 交易",
    "review.kind.evmTransaction": "EVM 交易",
    "review.kind.bitcoinTransfer": "Bitcoin · Taproot（P2TR）转账",
    "review.kind.eip712": "以太坊 · 结构化签名（EIP-712）",
    "review.kind.erc2612Permit": "代币授权 · ERC-2612 Permit",
    "review.kind.permit2Allowance": "代币授权 · Permit2 额度",
    "review.kind.permit2Transfer": "代币转账授权 · Permit2（一次性）",
    "review.field.typedField": "{{name}}",
    "review.field.domainName": "域名称（domain.name）",
    "review.field.verifyingContract": "验证合约",
    "review.field.primaryType": "主类型",
    "review.field.spender": "被授权方（spender）",
    "review.field.permitAmount": "授权额度",
    "review.field.permitOwner": "所有者（消息中）",
    "review.field.permitDeadline": "签名截止时间",
    "review.field.permitNonce": "Permit nonce",
    "review.field.permitToken": "代币 {{index}}",
    "review.field.permitTokenAmount": "代币 {{index}} 数额",
    "review.field.permitExpiration": "代币 {{index}} 额度到期",
    "review.field.moreTokens": "其余代币",
    "review.field.signatureDeadline": "签名截止时间",
    "review.field.moreFields": "其余字段",
    "review.field.notInTypedHash": "未纳入结构化签名哈希",
    "review.field.typedTypes": "类型定义",
    "review.field.typedData": "完整结构化数据",
    "review.note.unknownChain": "未识别的链 ID",
    "review.note.notInTypedHash": "未纳入结构化签名哈希",
    "review.note.messageNotHashed": "消息未被哈希",
    "review.note.fieldsOutsideHash": "有 {{count}} 个值未被结构化签名覆盖，见详情",
    "review.note.rawTokenUnits": "代币最小单位",
    "review.note.permitDeadline": "须在此时间前使用该授权；不是额度的有效期",
    "review.note.permit2Expiration": "额度到期时间；0 表示在使用的区块内到期",
    "review.note.signatureDeadline": "须在此时间前使用该签名",
    "review.note.moreInRawData": "另有 {{count}} 项，见完整结构化数据",
    "review.note.pathShortened": "路径已缩略，完整路径见结构化数据",
    "review.warning.tokenAuthorization": "代币授权：此签名允许被授权方动用你的代币。",
    "review.warning.unlimitedAllowance": "无限授权：额度为该字段能表示的最大值。",
    "review.warning.oneTimeTransfer": "代币转账授权：此签名允许被授权方转走你的代币一次。",
    "review.warning.maximumOneTimeTransfer": "许可数额为该字段能表示的最大值，仅限这一次转账。",
    "review.group.typedDomain": "域（domain）",
    "review.group.typedMessage": "消息（message）",
    "review.group.notInTypedHash": "未纳入结构化签名哈希",
    "review.field.network": "网络",
    "review.field.returnToKey": "退回此密钥",
    "review.field.returnAmount": "退回金额",
    "review.field.fee": "手续费",
    "review.field.feeRate": "费率",
    "review.field.netLeaving": "实际离开此密钥",
    "review.field.send": "转出",
    "review.field.recipientAddress": "收款地址",
    "review.value.unlimited": "无限",
    "review.value.maximumOneTime": "最大值，仅限这一次转账",
    "review.note.exactInDetails": "原始数值见详情",
    "review.kind.erc20Transfer": "代币转账（ERC-20 格式）",
    "review.kind.tokenApprove": "代币授权 · approve",
    "review.kind.tokenIncreaseAllowance": "代币授权 · 增加额度（increaseAllowance）",
    "review.field.transferTo": "转给",
    "review.field.tokenContract": "代币合约",
    "review.field.approvalValue": "额度或 NFT 编号",
    "review.field.allowanceIncrease": "增加额度",
    "review.field.nativeTransfer": "转账",
    "review.field.maxEntries": "最大值条目",
    "review.value.maximum": "最大值",
    "review.value.maximumIncrease": "最大增量",
    "review.note.addedToAllowance": "在现有额度上增加；结果总额不在此交易中",
    "review.note.moreEntriesInDetails": "另外 {{count}} 项，见详情",
    "review.note.ofEntries": "共 {{count}} 项",
    "review.warning.maximumApproval": "该值为 uint256 最大值：若为 ERC-20 额度，通常表示无限授权；也可能是 NFT 编号。",
    "review.amount.baseUnitsDecimals": "（{{value}} 最小单位，小数位 {{count}}）",
    "review.time.raw": "（{{value}}）",
    "review.time.noDate": "（该数值无法换算为日期）",
    "review.field.internalKey": "内部公钥",
    "review.field.outputKey": "Taproot 输出公钥",
    "review.field.input": "输入",
    "review.field.inputAmount": "输入金额",
    "review.field.outputIndexed": "输出 {{index}}",
    "review.field.outputAmountIndexed": "输出 {{index}} 金额",
    "review.field.signedVsize": "签名后大小",
    "review.field.sequence": "Sequence",
    "review.field.locktime": "Locktime",
    "review.field.unsignedTxid": "未签名交易 ID",
    "review.field.prevoutScript": "被花费输出脚本",
    "review.note.requesterNetwork": "请求方标注，未经链上证明",
    "review.note.networkNotChainProof": "由请求方标注，不是链上证明。请独立核对收款地址和资金来源；不要因为是测试网或 Signet 就降低警惕。",
    "review.note.recipient": "收款方",
    "review.note.sameKeyReturn": "退回此密钥",
    "review.note.vbytes": "vB",
    "review.note.rbfSignals": "发出 RBF 信号",
    "review.note.rbfDoesNotSignal": "不发出 RBF 信号",
    "review.warning.highFee": "手续费高于 V1 审核阈值（100 sat/vB 或输入金额的 2%）。",
    "review.kind.bitcoinLegacyTransfer": "Bitcoin · Legacy（P2PKH）转账",
    "review.kind.bitcoinNativeTransfer": "Bitcoin · Native SegWit（P2WPKH）转账",
    "review.field.returnToAccount": "退回此钱包账户",
    "review.field.netLeavingAccount": "实际离开此钱包账户",
    "review.field.addressType": "地址类型",
    "review.field.derivationPath": "派生路径",
    "review.field.sighashType": "签名哈希类型",
    "review.field.digestAlgorithm": "摘要算法",
    "review.field.scriptCode": "Script code（BIP143）",
    "review.field.vsizeRange": "签名后大小",
    "review.field.feeRateRange": "费率",
    "review.field.unsignedTemplateHash": "未签名模板哈希",
    "review.field.parentTransaction": "资金来源交易（完整）",
    "review.field.parentTxid": "资金来源交易 ID",
    "review.field.outputScriptIndexed": "输出 {{index}} 脚本",
    "review.note.sameAccountReturn": "退回此钱包账户",
    "review.note.scriptP2pkh": "P2PKH（Legacy）",
    "review.note.scriptP2sh": "P2SH",
    "review.note.scriptP2wpkh": "P2WPKH（Native SegWit）",
    "review.note.scriptP2wsh": "P2WSH",
    "review.note.scriptP2tr": "P2TR（Taproot）",
    "review.note.legacyAmountFromParent": "与详情中的完整资金来源交易一致；不证明它已确认或未被花费",
    "review.note.legacyNoAmountField": "Legacy 签名不直接承诺此金额；由已校验的资金来源交易间接绑定",
    "review.note.nativeAmountSupplied": "由请求方提供并由本签名承诺；未经链上独立验证",
    "review.note.nativeFormOnly": "仅为请求的 Native 形式；广播前请核对实际输出和组装方式",
    "review.field.requestedPrevoutScript": "请求的被花费输出脚本",
    "review.note.requestedNativeScript": "按请求为此密钥的 Native SegWit 脚本；签名不能证明被花费的输出用的就是它",
    "review.note.scriptFromParent": "与资金交易中被选中的输出一致",
    "review.note.notFinalTxid": "不是最终交易 ID：Legacy 签名会改变它",
    "review.note.finalTxidUnchanged": "也是最终交易 ID；见证数据只改变 wtxid",
    "review.note.sizeRange": "具体大小取决于签名；手续费上限按最小大小计算",
    "review.field.signingKey": "签名密钥",
    "review.field.signingAddress": "签名地址",
    "review.field.publicKey": "公钥",
    "review.field.from": "转出账户",
    "review.field.to": "转入账户",
    "review.field.fromTokenAccount": "转出代币账户",
    "review.field.toTokenAccount": "转入代币账户",
    "review.field.mint": "代币 Mint",
    "review.field.amount": "数量",
    "review.field.program": "程序",
    "review.field.undecodedInstruction": "未解析指令",
    "review.field.durableNonce": "包含持久 nonce 推进指令",
    "review.field.nonceAccount": "Nonce 账户",
    "review.field.nonceAuthority": "Nonce 授权账户（指令所列）",
    "review.field.recentBlockhashesSysvar": "RecentBlockhashes 系统变量",
    "review.field.instruction": "指令",
    "review.field.instructions": "指令数",
    "review.field.transferSol": "{{index}} · SOL 转账",
    "review.field.transferToken": "{{index}} · 代币转账",
    "review.field.transferTokenNoMint": "{{index}} · 代币转账 · 指令未包含 mint",
    "review.field.moreTransfers": "其余转账",
    "review.field.moreUndecoded": "其余未解析指令",
    "review.field.authority": "授权账户",
    "review.field.accountIndexes": "账户索引",
    "review.field.data": "数据",
    "review.field.messageFormat": "消息格式",
    "review.field.feePayer": "手续费支付方",
    "review.field.blockhashOrNonce": "区块哈希或 nonce 值",
    "review.field.scheme": "签名方案",
    "review.field.account": "账户 {{index}}",
    "review.field.message": "完整消息",
    "review.field.chainId": "链 ID",
    "review.field.contract": "目标地址",
    "review.field.value": "转账金额",
    "review.field.selector": "函数选择器",
    "review.field.type": "类型",
    "review.field.nonce": "Nonce",
    "review.field.gas": "Gas 上限",
    "review.field.maxFeePerGas": "每单位 Gas 最高费用",
    "review.field.gasPrice": "Gas 价格",
    "review.field.maxPriorityFeePerGas": "每单位 Gas 最高优先费",
    "review.field.call": "调用",
    "review.field.argument": "参数 {{index}} · {{name}}",
    "review.field.initCode": "合约初始化代码",
    "review.field.calldata": "完整 calldata",
    "review.field.unsignedTransaction": "未签名交易",
    "review.field.digest": "签名摘要",
    "review.note.wei": "wei",
    "review.note.baseUnits": "最小单位",
    "review.note.decimals": "小数位 {{count}}",
    "review.note.bytes": "{{count}} 字节",
    "review.note.dataBytes": "数据 {{count}} 字节",
    "review.note.notDecoded": "未解析",
    "review.note.transfersDecoded": "{{count}} 笔已解析转账",
    "review.note.instructionsNotDecoded": "{{count}} 条未解析",
    "review.note.nonceAdvances": "共 {{count}} 次 nonce 推进",
    "review.note.moreInDetails": "还有 {{count}} 笔，见详情",
    "review.note.moreInstructionsInDetails": "还有 {{count}} 条，见详情",
    "review.note.argumentsInDetails": "{{count}} 个参数见详情",
    "review.note.contractCreation": "创建合约",
    "review.note.signer": "签名者",
    "review.note.writable": "可写",
    "review.note.readOnly": "只读",
    "review.note.systemProgram": "System Program",
    "review.note.tokenProgram": "SPL Token Program",
    "review.group.request": "请求来源",
    "review.group.transaction": "交易",
    "review.group.accounts": "消息内账户",
    "review.group.instruction": "指令 {{index}}",
    "review.group.call": "已解析调用",
    "review.group.exact": "待签名的完整内容",
    "bitcoin.signingIdentity": `BIP341 Taproot 密钥路径 Schnorr（BIP86 空脚本树）
内部公钥：{{key}}`,
    "bitcoin.title": "审核 Bitcoin Taproot 支付",
    "bitcoin.network": "网络（请求方选择）：{{network}}",
    "bitcoin.networkWarning": "这个网络标签不是链上证明。请独立核对收款地址和资金来源；不要因为是测试网或 Signet 就降低警惕。",
    "bitcoin.input": "输入：{{txid}}:{{vout}}",
    "bitcoin.inputAmount": "输入金额：{{sats}} sats（{{btc}} BTC）",
    "bitcoin.outputs": "输出",
    "bitcoin.output": "输出 {{index}}：{{address}} · {{sats}} sats（{{btc}} BTC）· {{role}}",
    "bitcoin.sameKeyReturn": "同一密钥找零",
    "bitcoin.recipient": "收款方",
    "bitcoin.fee": "手续费：{{sats}} sats（{{btc}} BTC）· {{rate}}",
    "bitcoin.vsize": "签名后 vsize：{{vsize}} vB",
    "bitcoin.rbfSignals": "此交易会发出 RBF 信号。",
    "bitcoin.rbfDoesNotSignal": "此交易不会发出 RBF 信号。",
    "bitcoin.netLeaving": "离开此密钥的净金额：{{sats}} sats（{{btc}} BTC）",
    "bitcoin.unsignedTxid": "未签名交易 ID：{{txid}}",
    "bitcoin.outputKey": "Taproot 输出密钥 Q：{{key}}",
    "bitcoin.highFeeWarning": "警告：手续费高于 V1 审核阈值（100 sat/vB 或输入金额的 2%）。",
    "sign.blindNotice": "部分内容未解析，批准即为盲签。",
    "evm.title": "EVM 交易，链 ID {{chainId}}",
    "evm.type": "类型：{{type}}",
    "evm.to": "目标地址：{{to}}",
    "evm.contractCreation": "目标地址：（创建合约）",
    "evm.value": "转账金额：{{value}} wei",
    "evm.nonce": "nonce：{{value}}",
    "evm.gas": "gas：{{value}}",
    "evm.gasPrice": "gasPrice：{{value}} wei",
    "evm.maxFeePerGas": "maxFeePerGas：{{value}} wei",
    "evm.maxPriorityFeePerGas": "maxPriorityFeePerGas：{{value}} wei",
    "evm.call": "调用：{{call}}",
    "evm.selector": "函数选择器：{{selector}}",
    "evm.selectorNone": "函数选择器：无",
    "evm.calldata": "calldata（{{bytes}} 字节，完整）：{{calldata}}",
    "evm.calldataNone": "calldata：无",
    "release.title": "批准保护档访问",
    "release.subtitle": "{{count}} 个保护档项目",
    "release.confirm": "确认批准",
    "policyDowngrade.title": "关闭「签名前问我」",
    "policyDowngrade.confirm": "关闭确认",
    "policyDowngrade.standardWarning": "关闭后，Agent 用它签名时不再问你。这个确认只防误操作；要保护资金，请用保护档。",
    "policyDowngrade.protectedNotice": "保护档密钥每次签名仍要在浏览器里用 Passkey 批准。",
    "policyDowngrade.setting": "设置",
    "policyDowngrade.settingValue": "签名前问我：开 → 关",
    "policyDowngrade.key": "密钥",
    "policyDowngrade.tier": "档位",
    "policyDowngrade.standard": "标准档",
    "policyDowngrade.protected": "保护档",
    "policyDowngrade.account": "账户",
    "policyDowngrade.accountNamed": "#{{index}} {{name}}",
    "policyDowngrade.accountUnnamed": "#{{index}}（未命名）",
    "policyDowngrade.appliesTo": "适用于",
    "policyDowngrade.appliesToValue": "这个账户在 ETH、BTC、Solana 上的签名",
    "policyDowngrade.onlyPolicy": "这一步只改这个设置，不会签名，也不会动密钥。",
    "policyDowngrade.details": "请求信息",
    "policyDowngrade.serverFacts": "服务器断言的目标信息",
    "policyDowngrade.eth": "EVM 地址",
    "policyDowngrade.btcLegacy": "Bitcoin Legacy 地址",
    "policyDowngrade.btcSegwit": "Bitcoin SegWit 地址",
    "policyDowngrade.btcTaproot": "Bitcoin Taproot 地址",
    "policyDowngrade.solana": "Solana 地址",
    "policyDowngrade.recordId": "记录 ID",
    "policyDowngrade.identity": "身份摘要",
    "policyDowngrade.revision": "记录修订号",
    "policyDowngrade.expires": "授权过期时间",
    "policyDowngrade.challengeId": "挑战 ID",
    "policyDowngrade.notUsed": "此签名者未使用",
    "standardReveal.title": "查看或复制值",
    "standardReveal.confirm": "使用通行密钥验证",
    "standardUpgrade.title": "改为保护档",
    "standardUpgrade.confirm": "改为保护档",
    "standardUpgrade.fieldCountOne": "1 个字段",
    "standardUpgrade.fieldCountMany": "{{count}} 个字段",
    "standardUpgradeKey.kindWallet": "钱包",
    "standardUpgradeKey.kindSigningKey": "签名密钥",
    "standardUpgradeKey.accountCountOne": "1 个账户",
    "standardUpgradeKey.accountCountMany": "{{count}} 个账户",
    "standardUpgradeKey.verifyTitle": "改为保护档 · 试签确认",
    "standardUpgradeKey.verifySubtitle": "这不是一笔交易：只用新密钥试签一次，确认它能用。",
    "standardUpgradeKey.verifyConfirm": "确认试签",
    "passkeyRotate.vault": "保险库",
    "passkeyRotate.tap1Step": "更换通行密钥 · 第 1 次，共 3 次",
    "passkeyRotate.tap1Title": "用旧通行密钥确认",
    "passkeyRotate.tap1ProtectedItems": "保护档条目",
    "passkeyRotate.tap1ProtectedCountOne": "{{count}} 个，原样不变",
    "passkeyRotate.tap1ProtectedCountMany": "{{count}} 个，原样不变",
    "passkeyRotate.tap1Confirm": "用旧通行密钥确认",
    "passkeyRotate.tap2Step": "更换通行密钥 · 第 2 次，共 3 次",
    "passkeyRotate.tap2Waiting": "正在准备下一步…",
    "passkeyRotate.tap2Title": "创建新的通行密钥",
    "passkeyRotate.tap2OldPasskey": "旧通行密钥",
    "passkeyRotate.tap2OldPasskeyValue": "试开成功前照常能用",
    "passkeyRotate.tap2Confirm": "创建新的通行密钥",
    "passkeyRotate.tap3Step": "更换通行密钥 · 第 3 次，共 3 次",
    "passkeyRotate.tap3Title": "用新通行密钥试开",
    "passkeyRotate.tap3AfterVerify": "试开成功后",
    "passkeyRotate.tap3AfterVerifyValue": "旧通行密钥停用",
    "passkeyRotate.tap3Confirm": "用新通行密钥试开",
    "context.session": "会话",
    "context.command": "命令",
    "context.egress": "外联",
    "context.source": "来源",
    "context.sourceEnv": "环境变量",
    "context.signReturns": "返回内容",
    "context.sourceRequestedName": "请求名称",
    "context.sourceTag": "标签",
    "context.sourceSkill": "技能",
    "context.agent": "Agent",
    "context.grant": "授权",
    "context.agentAccess": "Agent 授权时长",
    "context.secrets": "保护档",
    "context.kindStatic": "静态值",
    "context.kindKeypair": "签名密钥",
    "context.oneTime": "一次性",
    "context.minutes": "{{count}} 分钟",
    "context.seconds": "{{count}} 秒"
  }
};
let kc = "en";
function bE(e) {
  return e === "zh" ? "zh" : "en";
}
function vE(e) {
  const t = bE(e);
  return t === kc ? !1 : (kc = t, !0);
}
function xE() {
  return kc;
}
function kE(e) {
  return typeof e == "string" && Object.hasOwn(Rl.en, e);
}
function X(e, t = {}) {
  const n = Rl[kc], r = Rl.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function SE(e) {
  return JSON.stringify(e ?? {});
}
function vh(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function ke(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = SE(n), e.textContent = X(t, n);
}
function xe(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function AE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = X(n, vh(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = X(n, vh(t.dataset.i18nPlaceholderParams)));
  });
}
function Qm(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function fn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Tt(e, t, n = "mono") {
  const r = fn("div", "review-field"), i = fn("span", "review-label");
  ke(i, e);
  const o = fn("div", "review-value"), s = fn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? xe(s, t) : ke(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function va(e, t) {
  const n = fn("p", t);
  return ke(n, e), n;
}
function EE(e, t) {
  xe(e, "");
  const { target: n } = t, r = fn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? va("policyDowngrade.standardWarning", "review-warning") : va("policyDowngrade.protectedNotice", "review-info"));
  const i = fn("div", "review-summary");
  i.append(
    Tt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Tt("policyDowngrade.key", n.name),
    Tt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Tt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Tt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, va("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = fn("details", "review-details"), s = fn("summary", "review-details-toggle");
  ke(s, "policyDowngrade.details");
  const a = fn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(va("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(Tt(l, u)) : n.signerKind === "hd-seed" && a.append(Tt(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Tt("policyDowngrade.recordId", n.secretId),
    Tt("policyDowngrade.identity", n.identitySha256),
    Tt("policyDowngrade.revision", t.change.revision),
    Tt("policyDowngrade.expires", t.expiresAt),
    Tt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const eb = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, cf = /^(?:0|[1-9][0-9]*)$/;
function tb(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function xh(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = eb[t];
  if (!cf.test(e) || n === "base") return `${e} ${i}`;
  const s = `${tb(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const _E = 253402300799n;
function IE(e) {
  if (!cf.test(e) || e.length > 12 || BigInt(e) > _E) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Sc = 8, Ac = 6, kh = 28;
function Sh(e, t) {
  if (!t || e.length <= Sc + Ac + 2) {
    const r = fe("span", "review-mono");
    return xe(r, e), r;
  }
  const n = fe("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, xe(n, `${e.slice(0, Sc)}…${e.slice(-Ac)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), xe(n, e));
  }), n;
}
function fe(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const TE = "http://www.w3.org/2000/svg";
function xa(e, t) {
  const n = document.createElementNS(TE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Ah() {
  const e = xa("svg", {
    class: "review-notice-icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  });
  return e.append(
    xa("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    xa("path", { d: "M12 9v4.5" }),
    xa("path", { d: "M12 17h.01" })
  ), e;
}
function PE(e) {
  if (!e.notes?.length) return null;
  const t = fe("span", "review-notes");
  for (const n of e.notes) {
    const r = fe("span", "review-note");
    typeof n == "string" ? ke(r, n) : ke(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Ld(e, t = "review-label") {
  const n = fe(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return ke(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function OE(e, t) {
  const n = fe("button", "review-copy");
  return n.type = "button", ke(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), ke(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => ke(n, "review.copied"), r);
  }), n;
}
function ka(e, t = !1) {
  if (e.heading) return Ld(e, "review-subheading");
  const n = fe("div", e.raw ? "review-field review-field-raw" : "review-field"), r = PE(e);
  if (e.raw) {
    const c = fe("div", "review-raw-head"), d = fe("pre", "review-raw");
    return xe(d, e.value), c.append(Ld(e)), r && c.append(r), c.append(OE(d, e.value)), n.append(c, d), n;
  }
  const i = fe("div", "review-value"), o = e.decimals !== void 0 && cf.test(e.value) ? tb(e.value, e.decimals) : null, s = e.time ? IE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? xh(e.value, e.native, e.unit).length : o !== null || e.time ? kh + 1 : t && e.elide && e.value.length > Sc + Ac + 2 ? Sc + Ac + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= kh && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = fe("span", "review-word");
    ke(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = fe("span", "review-mono");
    xe(c, xh(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = fe("span", "review-mono");
    xe(c, o);
    const d = fe("span", "review-exact");
    ke(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = fe("span", "review-mono");
    xe(c, s ?? e.value);
    const d = fe("span", "review-exact");
    s === null ? ke(d, "review.time.noDate") : ke(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Sh(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = fe("span", "review-mono review-secondary");
    xe(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = fe("span", "review-arrow");
    xe(c, "→"), i.append(c, Sh(e.to, t));
  }
  return r && i.append(r), n.append(Ld(e), i), n;
}
function Eh(e, t, n) {
  const r = fe("section", "review-group"), i = fe("h2", "review-group-title");
  return ke(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function BE(e, t, n = {}) {
  xe(e, "");
  const r = fe("div", "review"), i = fe("div", "review-heading"), o = fe("p", "review-kind");
  if (ke(o, t.kind), i.append(o), n.session) {
    const l = fe("p", "review-session"), u = fe("span", "review-session-label");
    ke(u, "context.session");
    const f = fe("span", "review-session-value");
    xe(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = fe("p", "review-warning"), f = fe("span", "review-warning-text");
    ke(f, l), u.append(Ah(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = fe("p", "review-notice"), u = fe("span", "review-notice-text");
    ke(u, "sign.blindNotice"), l.append(Ah(), u), r.append(l);
  }
  const s = fe("div", "review-summary");
  s.append(...t.summary.map((l) => ka(l, !0)), ka(t.signer, !0)), r.append(s);
  const a = fe("details", "review-details"), c = fe("summary", "review-details-toggle");
  ke(c, "review.details");
  const d = fe("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => ka(p));
    d.append(Eh(l.title, l.index, u === 0 ? [ka(t.signer), ...f] : f));
  }), n.rows && d.append(Eh("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function je(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Ec(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && je(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || je(`${n}.${i} is not a review field`);
  return r;
}
function ii(e, t, n) {
  return (!kE(e) || !e.startsWith(`${t}.`)) && je(`${n} must be a ${t} translation key`), e;
}
function Cl(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && je(`${t} must be a non-negative integer`), e;
}
function qo(e, t) {
  return Array.isArray(e) || je(`${t} must be a list`), e;
}
const RE = 4096, CE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function zd(e, t) {
  const n = Ec(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Cl(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > RE : !CE.test(n.name))) && je(`${t}.name is not a valid field name`), typeof n.value != "string" && je(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(eb, n.native) && je(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && je(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && je(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && je(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && je(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && je(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && je(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : ii(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && je(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && je(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && je(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : qo(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return ii(s, "review.note", c);
    const d = Ec(s, ["key", "count"], c), l = Cl(d.count, `${c}.count`);
    return l === void 0 && je(`${c}.count is required`), { key: ii(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: ii(n.label, "review.field", `${t}.label`),
    ...r === void 0 ? {} : { index: r },
    ...n.name === void 0 ? {} : { name: n.name },
    value: n.value,
    ...n.native === void 0 ? {} : { native: n.native },
    ...n.unit === void 0 ? {} : { unit: n.unit },
    ...n.decimals === void 0 ? {} : { decimals: n.decimals },
    ...n.time === void 0 ? {} : { time: "unix-seconds" },
    ...n.to === void 0 ? {} : { to: n.to },
    ...n.secondary === void 0 ? {} : { secondary: n.secondary },
    ...n.elide === void 0 ? {} : { elide: n.elide },
    ...i === void 0 ? {} : { shownAs: i },
    ...o === void 0 ? {} : { notes: o },
    ...n.raw === void 0 ? {} : { raw: n.raw },
    ...n.heading === void 0 ? {} : { heading: n.heading }
  };
}
function nb(e) {
  const t = Ec(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && je("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : qo(t.warnings, "review.warnings").map((r, i) => ii(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: ii(t.kind, "review.kind", "review.kind"),
    signer: zd(t.signer, "review.signer"),
    summary: qo(t.summary, "review.summary").map((r, i) => zd(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: qo(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = Ec(r, ["title", "index", "fields"], o), a = Cl(s.index, `${o}.index`);
      return {
        title: ii(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: qo(s.fields, `${o}.fields`).map((c, d) => zd(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function rb(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function $E(e, t) {
  xe(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", xe(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const s of t.target.fields) {
      const a = document.createElement("span");
      a.className = "compact-field-chip", xe(a, s), o.append(a);
    }
    n.append(o);
  }
  e.append(n);
}
function ib(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function UE(e, t) {
  xe(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", xe(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const s = document.createElement("span");
  s.className = "compact-field-chip", ke(s, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(s), n.append(o), e.append(n);
}
function Nt(e) {
  const t = /* @__PURE__ */ new Set();
  function n(i) {
    for (let o = 0; o < i.length; o += 1) {
      const s = i.charCodeAt(o);
      if (s >= 55296 && s <= 56319) {
        const a = i.charCodeAt(++o);
        if (!(a >= 56320 && a <= 57343)) throw new Error("signing context contains an unpaired UTF-16 surrogate");
      } else if (s >= 56320 && s <= 57343)
        throw new Error("signing context contains an unpaired UTF-16 surrogate");
    }
  }
  function r(i) {
    if (!(i === null || typeof i == "boolean")) {
      if (typeof i == "string") {
        n(i);
        return;
      }
      if (typeof i == "number") {
        if (!Number.isSafeInteger(i)) throw new Error("signing context numbers must be safe integers; use strings for large quantities");
        return;
      }
      if (typeof i != "object") throw new Error("signing context must contain only JSON values");
      if (!Array.isArray(i) && Object.getPrototypeOf(i) !== Object.prototype && Object.getPrototypeOf(i) !== null)
        throw new Error("signing context must contain only plain JSON objects");
      if (t.has(i)) throw new Error("signing context must not contain cycles");
      if (t.add(i), Array.isArray(i))
        for (const o of i) r(o);
      else
        for (const [o, s] of Object.entries(i))
          n(o), r(s);
      t.delete(i);
    }
  }
  r(e);
}
const HE = 512, ob = "avibe-vault-signed-context-replay:v2", LE = "avibe-vault-signed-context-replay:v2", zE = "avibe-vault-signed-context-replay:v2", Zt = /* @__PURE__ */ new Map();
let _h = !1, Wo = null;
function Kt(e) {
  return typeof e == "object" && e !== null;
}
function Hn(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Lo(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Nd(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new g("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function NE(e, t) {
  if (e !== "static" && e !== "keypair") throw new g("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function ME(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new g("invalid_payload", "context purpose is invalid");
  return e;
}
function $l(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new g("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function DE(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new g("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function df(e, t) {
  if (!Kt(e)) throw new g(t, "agent delivery context.release must be an object");
  return {
    name: Hn(e.name, "context.release.name"),
    ttlSecs: $l(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: DE(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: $l(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: Hn(e.operationHash, "context.release.operationHash")
  };
}
function le(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(le).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${le(t[n])}`).join(",")}}`;
}
function lf(e) {
  const t = Kt(e) ? e : null;
  if (!t) throw new g("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new g("invalid_payload", "context version must be 2");
  const n = ME(t.purpose);
  Hn(t.requestId, "context.requestId"), t.grantId !== void 0 && Lo(t.grantId, "context.grantId");
  const r = Kt(t.display) ? t.display : null;
  if (!r) throw new g("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new g("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!Kt(c)) throw new g("invalid_payload", `context.display.secrets[${d}] must be an object`);
    Hn(c.name, `context.display.secrets[${d}].name`), NE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Lo(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Lo(r.command, "context.display.command"), r.egress !== void 0 && Lo(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!Kt(i)) throw new g("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Nd(i.env, "context.display.source.env"), i.tags !== void 0 && Nd(i.tags, "context.display.source.tags"), i.skills !== void 0 && Nd(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && $l(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = Kt(t.signature) ? t.signature : null;
  if (!o) throw new g("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new g("invalid_payload", "context signature alg must be ed25519");
  Hn(o.keyId, "context.signature.keyId"), Hn(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!Kt(s)) throw new g("invalid_payload", "context.agent must be an object");
    const c = Kt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new g("invalid_payload", "context.agent.publicKey must be an object");
    Hn(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Lo(c.fingerprint, "context.agent.publicKey.fingerprint"), Hn(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = df(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new g("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new g("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !Kt(a))
    throw new g("invalid_payload", "context.release must be an object");
  return Hn(t.expiresAt, "context.expiresAt"), t;
}
function sd(e) {
  const { signature: t, ...n } = e;
  return le(n);
}
function uf(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new g("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function _c(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new g("context_expired", "signed context is expired", !0);
  if (!_m({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: sd(e.context)
  })) throw new g("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && df(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new g("context_expired", "signed release approval is expired", !0);
}
function ff(e) {
  for (const [t, n] of Zt)
    n <= e && Zt.delete(t);
}
function KE() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function wo() {
  return typeof window < "u";
}
function pf() {
  return new g("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function sb(e) {
  const t = KE();
  if (!t && e && wo()) throw pf();
  return t;
}
function ab(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!Kt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function hf(e = Date.now(), t = !1) {
  ff(e);
  const n = sb(t);
  if (n)
    try {
      n.setItem(ob, JSON.stringify({ version: 2, entries: [...Zt] }));
    } catch {
      if (t && wo()) throw pf();
    }
}
function cb(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && Zt.set(r, Math.max(Zt.get(r) ?? 0, i));
  n && hf(t);
}
function yf() {
  if (!(Wo || typeof BroadcastChannel > "u"))
    try {
      Wo = new BroadcastChannel(LE), Wo.addEventListener("message", (e) => {
        const t = Kt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || cb(ab({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Wo = null;
    }
}
function FE(e = Date.now()) {
  _h || (yf(), db(e, wo()), _h = !0);
}
function db(e = Date.now(), t = !1) {
  yf();
  const n = sb(t);
  if (n)
    try {
      cb(ab(JSON.parse(n.getItem(ob) ?? "null"), e), e, !1), ff(e);
    } catch {
      if (t && wo()) throw pf();
      hf(e);
    }
}
function jE(e) {
  yf();
  try {
    Wo?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function VE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function qE(e) {
  const t = VE();
  if (t) return await t.request(zE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new g("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function lb(e, t) {
  FE(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new g("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  ff(t);
  for (const r of n.keys())
    if (Zt.has(r))
      throw new g("context_replayed", "signed context requestId was already used", !0);
  if (Zt.size + n.size > HE)
    throw new g("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function go(e, t = Date.now()) {
  lb(e, t);
}
async function vs(e, t = Date.now()) {
  const n = [...e];
  await qE(() => {
    db(t, wo());
    const r = lb(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, Zt.get(o));
    for (const [o, s] of r) Zt.set(o, s);
    try {
      hf(t, wo());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? Zt.delete(s) : Zt.set(s, a);
      throw o;
    }
    jE([...r]);
  });
}
async function WE(e, t) {
  if (e.purpose !== "agent-deliver") throw new g("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  const n = df(e.release, "invalid_context");
  if (n.name !== t) throw new g("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new g("invalid_context", "signed release TTL does not match display TTL");
  return {
    purpose: "agent-deliver",
    name: n.name,
    grantId: e.grantId,
    ttlSecs: n.ttlSecs,
    approvalNonce: new Uint8Array(n.approvalNonce),
    approvalExpiresAtUnix: n.approvalExpiresAtUnix,
    operationHash: n.operationHash
  };
}
function GE(e) {
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new g("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function ZE(e) {
  const t = e.map((n) => sd(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(le(t))));
}
function Ih(e) {
  return le(e.display);
}
function wf(e, t) {
  try {
    const n = sm(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== Nu(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: us(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new g("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function ad(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await wn(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = cm(n), ch(r, e.identity.selection, (i) => {
      const o = q(e.identity.selection.chain === "solana" ? ht.getPublicKey(i) : he.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new g("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new g("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && ch(r, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (q(he.getPublicKey(d, !0)) !== a[c]) throw new g("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function YE(e) {
  return ad(e, (t) => e.payload.kind === "message" ? gc(t, e.payload.messageHex) : gs(t, e.payload.digest, e.request.scheme));
}
const Th = "vault-standard-upgrade-key", XE = `avibe:vault:standard-upgrade-key:v1
`, Ph = "vault-standard-upgrade-key-verify", JE = "avibe:vault-standard-upgrade:key-proof:v1\0", oi = 131072, QE = 300 * 1e3, Ul = /^[A-Za-z0-9_-]{1,80}$/, xs = /^[0-9a-f]{64}$/, e_ = /^(02|03)[0-9a-f]{64}$/, t_ = /^[0-9a-f]{64}$/, n_ = /[\u0000-\u001f\u007f]/, ts = /^[A-Za-z_][A-Za-z0-9_]*$/, r_ = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Se = null;
const mo = /* @__PURE__ */ new Map();
let Mr = 0;
function Vr(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Ht(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Se === e && (Se = null), mo.get(e.id) === e && mo.delete(e.id);
  }
}
function gf(e = "upgrade key session cancelled") {
  for (const t of [...mo.values()])
    Ht(t, e);
}
rd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Se && (Se.unlockingWrapMeta === null || !Nr(Se.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Ht(Se, "vault root changed"));
    for (const r of [...mo.values()])
      (!r.authorized || !Nr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Ht(r, "vault root changed"));
    n && (Mr += 1);
    return;
  }
  Mr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Se && Ht(Se, t), gf(t);
});
function Y(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function Je(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Y(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Y(`${n} has missing or unknown fields`), r;
}
function ns(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || n_.test(e)) && Y(`${t} must be a valid nonempty label`), e;
}
function Vt(e, t) {
  return (typeof e != "string" || !Ul.test(e)) && Y(`${t} is not a valid ID`), e;
}
function qt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Y("noncanonical base64");
  const r = Q(e);
  return (r.length < t || r.length > n || J(r) !== e) && Y("base64 length or padding is invalid"), r;
}
function Hl(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function rs(e, t) {
  return (typeof e != "string" || !e_.test(e)) && Y(`${t} must be 66 lowercase hex compressed secp256k1`), he.utils.isValidPublicKey(Ke(e)) || Y(`${t} is not a valid secp256k1 point`), e;
}
function Ic(e, t) {
  return (typeof e != "string" || !t_.test(e)) && Y(`${t} must be 64 lowercase hex ed25519`), ht.utils.isValidPublicKey(Ke(e), !1) || Y(`${t} is not a valid ed25519 point`), e;
}
function ub(e) {
  const t = ns(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Y("upgrade expiry must be an exact UTC millisecond date"), t;
}
function zn(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function fb(e) {
  const t = new TextEncoder(), n = [];
  return zn(n, t.encode(e.ciphertext)), zn(n, t.encode(e.nonce)), zn(n, t.encode(e.wrap_meta)), q(ne(new Uint8Array(n)));
}
function i_(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function o_(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = Cr(rs(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: mc(Ic(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== Jn) && Y("context.expectedAccounts must have 20 accounts");
  const t = Xc(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function pb(e, t) {
  const n = xt(e);
  if (Q(e.nonce).length !== 12)
    throw new g("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = Q(e.ciphertext);
  if (i.length < 16)
    throw new g("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = jr(t.name, n.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    if (o.kind !== "keypair" || o.curve && o.curve !== "secp256k1")
      throw new g("upgrade_self_verify_failed", "staged envelope metadata is not a secp256k1 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new g("upgrade_self_verify_failed", "staged envelope secp256k1 public key mismatch");
    return n;
  }
  if (t.mode === "keypair-ed25519") {
    if (o.kind !== "keypair" || o.curve !== "ed25519")
      throw new g("upgrade_self_verify_failed", "staged envelope metadata is not an ed25519 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new g("upgrade_self_verify_failed", "staged envelope ed25519 public key mismatch");
    return n;
  }
  if (o.kind !== "hd-seed" || !t.expectedAccounts)
    throw new g("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  if (i.length !== 112)
    throw new g("upgrade_self_verify_failed", "staged seed-only HD ciphertext must be exactly 112 bytes");
  const s = vi(n.recordMetadata);
  for (let a = 0; a < Jn; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new g("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function Md(e) {
  Ul.test(e.verifyChallengeId) || Y("invalid verifyChallengeId for proof message"), Ul.test(e.secretId) || Y("invalid secretId for proof message"), ts.test(e.name) || Y("invalid secret name for proof message"), xs.test(e.proofNonceHex) || Y("invalid proofNonce for proof message"), xs.test(e.actualEnvelopeSha256Hex) || Y("invalid envelope digest for proof message"), i_(e.slot) || Y("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(JE), r = Array.from(n);
  return zn(r, t.encode(e.verifyChallengeId)), zn(r, t.encode(e.secretId)), zn(r, t.encode(e.name)), zn(r, Ke(e.proofNonceHex)), zn(r, Ke(e.actualEnvelopeSha256Hex)), zn(r, t.encode(e.slot)), new Uint8Array(r);
}
function s_(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > Jn) && Y("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function a_(e) {
  return XE + le(e);
}
function mf(e) {
  return ne(new TextEncoder().encode(a_(e)));
}
function Xe(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Y("invalid upgrade expiry"), r <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function hb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > oi) && Y("upgrade key context exceeds its size bound"), Nt(e);
    const i = Je(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Th) && Y("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Y("upgrade origin or RP does not match this sandbox");
    const o = ub(i.expiresAt);
    qt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !xs.test(i.recipientPublicKeySha256)) && Y("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && Y("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = Je(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Vt(p.secretId, "target.secretId"), w = ns(p.name, "target.name", 256);
      ts.test(w) || Y("target.name must be a valid vault secret name");
      const y = rs(p.expectedPublicKey, "target.expectedPublicKey"), m = Cr(y);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && Y("derived secp256k1 addresses are incomplete");
      const b = Je(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (b.eth !== m.eth || b.btc_legacy !== m.btc_legacy || b.btc_segwit !== m.btc_segwit || b.btc_taproot !== m.btc_taproot) && Y("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        expectedPublicKey: y,
        addresses: {
          eth: m.eth,
          btc_legacy: m.btc_legacy,
          btc_segwit: m.btc_segwit,
          btc_taproot: m.btc_taproot
        }
      };
    } else if (a === "keypair-ed25519") {
      const p = Je(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Vt(p.secretId, "target.secretId"), w = ns(p.name, "target.name", 256);
      ts.test(w) || Y("target.name must be a valid vault secret name");
      const y = Ic(p.expectedPublicKey, "target.expectedPublicKey"), m = mc(y);
      Je(p.addresses, ["solana"], "target.addresses").solana !== m && Y("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: w, mode: a, expectedPublicKey: y, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = Je(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = Vt(p.secretId, "target.secretId"), w = ns(p.name, "target.name", 256);
      ts.test(w) || Y("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > Jn) && Y("target.enabledAccountCount must be an integer 1..20");
      const y = Je(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = rs(y.evm, "target.expectedAccount0.evm"), b = rs(y.bitcoin, "target.expectedAccount0.bitcoin"), k = Ic(y.solana, "target.expectedAccount0.solana"), S = Cr(m).eth, E = Cr(b).btc_taproot;
      (!S || !E) && Y("derived account-0 addresses are incomplete");
      const $ = mc(k), U = Je(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (U.eth !== S || U.btc_taproot !== E || U.solana !== $) && Y("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: b, solana: k },
        account0Addresses: { eth: S, btc_taproot: E, solana: $ }
      };
    } else
      Y("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && Y("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = Je(p, ["factorId", "credentialId"], "factor"), w = Vt(h.factorId, "factorId");
      qt(h.credentialId, 1, 1023);
      const y = h.credentialId;
      return (w <= l || d.has(y)) && Y("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(y), { factorId: w, credentialId: y };
    }), f = {
      v: 1,
      purpose: Th,
      challengeId: Vt(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(le(f)).length > oi && Y("upgrade key context exceeds its UTF-8 size bound"), Xe(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof g) throw r;
    Y("upgrade key context is not canonical JSON");
  }
}
function c_(e, t, n = Date.now()) {
  const r = Je(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Vt(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = hb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function d_(e) {
  const t = Je(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = Vt(t.upgradeSessionId, "upgradeSessionId"), r = Vt(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const i = Je(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== uo)
    throw new g("invalid_payload", "blindBox has unsupported scheme");
  return qt(i.enc, 32, 32), qt(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: uo, enc: i.enc, ct: i.ct }
  };
}
function l_(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Vt(t.upgradeSessionId, "upgradeSessionId") };
}
function yb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > oi) && Y("verify payload exceeds size bound"), Nt(e);
    const i = Je(e, ["context", "stagedEnvelope"], "payload"), o = Je(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && Y("stagedEnvelope fields must be non-empty strings");
    const s = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, a = i.context;
    (!a || typeof a != "object" || Array.isArray(a)) && Y("context must be an object");
    const c = a.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && Y("unsupported verify key mode");
    const d = [
      "v",
      "purpose",
      "verifyChallengeId",
      "secretId",
      "name",
      "mode",
      "proofNonce",
      "stagedEnvelopeSha256",
      "expiresAt",
      "rpId",
      "origin",
      "slots"
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = Je(a, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== Ph) && Y("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Y("verify origin or RP does not match this sandbox");
    const f = Vt(u.verifyChallengeId, "context.verifyChallengeId"), p = Vt(u.secretId, "context.secretId"), h = ns(u.name, "context.name", 256);
    ts.test(h) || Y("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !xs.test(u.proofNonce)) && Y("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !xs.test(u.stagedEnvelopeSha256)) && Y("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = ub(u.expiresAt);
    if (Xe(w, n, 33e4), fb(s) !== u.stagedEnvelopeSha256)
      throw new g("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, b, k;
    c === "keypair-secp256k1" ? m = rs(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Ic(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > Jn) && Y("context.enabledAccountCount must be an integer 1..20"), k = u.enabledAccountCount, b = vi({ kind: "hd-seed", profile: lo, accounts: u.expectedAccounts }).accounts);
    const S = s_(c, k), E = u.slots;
    (!Array.isArray(E) || E.length !== S.length || !S.every((U, H) => E[H] === U)) && Y("context.slots do not match the closed verification slot allowlist for this key");
    const $ = {
      v: 1,
      purpose: Ph,
      verifyChallengeId: f,
      secretId: p,
      name: h,
      mode: c,
      proofNonce: u.proofNonce,
      stagedEnvelopeSha256: u.stagedEnvelopeSha256,
      expiresAt: w,
      rpId: u.rpId,
      origin: u.origin,
      slots: [...S],
      ...m !== void 0 ? { expectedPublicKey: m } : {},
      ...b !== void 0 ? { expectedAccounts: b } : {},
      ...k !== void 0 ? { enabledAccountCount: k } : {}
    };
    return pb(s, $), {
      context: $,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof g) throw r;
    Y("verify payload is not canonical JSON");
  }
}
function u_(e) {
  const t = Xe(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(mf(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(qt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function is(e, t) {
  try {
    const n = Je(e, ["id", "rawId", "type", "response"], "assertion"), r = qt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Hl(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Y("assertion does not identify a frozen factor");
    const i = Je(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = qt(i.clientDataJSON, 1, oi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Hl(mf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Y("assertion client data does not bind this upgrade key context");
    const a = qt(i.authenticatorData, 37, oi), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Y("assertion RP or UP/UV flags are invalid"), qt(i.signature, 1, oi), i.userHandle !== null && qt(i.userHandle, 0, oi), Xe(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function f_(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: u_(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: is(Oo(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = Xe(e.expiresAt), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = qt(n.prfSalt, 16, 128), s = await xc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    mf(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: is(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function p_() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Hl(e)}`;
}
function Hs() {
  Mr += 1, Se && Ht(Se, "vault locked"), gf("vault locked");
}
async function h_(e = Date.now()) {
  const t = ++Mr;
  Se && Ht(Se, "upgrade key session superseded");
  const n = await Sm();
  if (Mr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Se && Ht(Se, "upgrade key session superseded");
  const r = p_();
  return Se = {
    id: r,
    keypair: n,
    createdAt: e,
    controller: new AbortController(),
    unlockingWrapMeta: null,
    authorized: null
  }, {
    upgradeSessionId: r,
    recipientPublicKey: n.publicKeyB64,
    recipientPublicKeySha256: n.publicKeySha256
  };
}
function Ls(e, t = Date.now()) {
  if (!Se || Se.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Se.createdAt > QE)
    throw Mr += 1, Ht(Se, "upgrade key session expired"), new g("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Se;
}
function y_(e, t = Date.now()) {
  return Ls(e, t).controller.signal;
}
async function w_(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Sa(e, t, n = Date.now()) {
  const r = Ls(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function g_(e, t, n, r = Date.now()) {
  const i = Ls(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
  i.authorized = {
    requestId: t.challengeId,
    secretName: t.target.name,
    target: t.target,
    wrapMeta: n
  };
}
async function m_(e) {
  const t = Ls(e.upgradeSessionId, e.now);
  Se = null, mo.set(t.id, t);
  try {
    Vr(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!Nr(e.wrapMeta, n.wrapMeta))
      throw new g("upgrade_root_mismatch", "vault root does not match the authorized upgrade key session");
    if (e.requestId !== n.requestId)
      throw new g("upgrade_request_mismatch", "requestId does not match the authorized upgrade key challenge");
    const r = n.target;
    let i, o;
    try {
      if (r.mode === "keypair-secp256k1") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "secp256k1",
          r.expectedPublicKey
        ), Vr(t), i.length !== 32 || !he.utils.isValidSecretKey(i))
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = q(he.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await ui(i, e.vmk, u);
        Vr(t);
        const p = fi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), Vr(t), i.length !== 32)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = q(ht.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await ui(i, e.vmk, u);
        Vr(t);
        const p = fi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), Vr(t), i.length !== 64)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const s = fs(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = XS(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: lo, accounts: s }
      }, c = await ui(o, e.vmk, a);
      Vr(t);
      const d = fi(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Ht(t, "upgrade key session completed");
  }
}
function wb(e) {
  if (e === void 0) {
    Mr += 1, Se && Ht(Se, "upgrade key session cancelled"), gf("upgrade key session cancelled");
    return;
  }
  const t = Se && Se.id === e ? Se : null, n = mo.get(e) ?? null;
  !t && !n || (Mr += 1, t && Ht(t, "upgrade key session cancelled"), n && n !== t && Ht(n, "upgrade key session cancelled"));
}
function b_(e) {
  const t = r_.exec(e);
  t || Y(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function v_(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = fb(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new g("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = pb(n, t);
  if (!Nr(s.vmkWrapMeta, i))
    throw new g("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = jr(t.name, s.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await wn(s.sealed, r, a);
    try {
      if (p.length !== 32 || !he.utils.isValidSecretKey(p))
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (q(he.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:secp256k1:ecdsa" && y !== "local:secp256k1:taproot" && Y(`unsupported secp256k1 verification slot ${y}`);
        const m = Md({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        }), b = q(ne(m)), k = y === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[y] = gs(p, b, k);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await wn(s.sealed, r, a);
    try {
      if (p.length !== 32)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (q(ht.getPublicKey(p)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:ed25519" && Y(`unsupported ed25519 verification slot ${y}`);
        const m = Md({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        });
        w[y] = gc(p, q(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new g("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = vi(s.recordMetadata), l = await wn(s.sealed, r, a);
  let u;
  try {
    u = cm(l);
    const p = fs(u);
    for (let h = 0; h < Jn; h += 1) {
      const w = p[h], y = d.accounts[h], m = c[h];
      if (w.evm !== y.evm || w.bitcoin !== y.bitcoin || w.bitcoin_p2pkh !== y.bitcoin_p2pkh || w.bitcoin_p2wpkh !== y.bitcoin_p2wpkh || w.solana !== y.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new g("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  Nu(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: w } = b_(p), y = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, b = m === "p2pkh" ? y.bitcoin_p2pkh : m === "p2wpkh" ? y.bitcoin_p2wpkh : y[h.chain], k = {
      selection: h,
      publicKey: b,
      path: us(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: y.bitcoin_p2pkh, p2wpkh: y.bitcoin_p2wpkh, p2tr: y.bitcoin } } : {}
    }, S = Md({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await ad(
      { sealed: s.sealed, vmk: r, context: a, identity: k },
      (E) => w === "ed25519" ? gc(E, q(S)) : gs(E, q(ne(S)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function x_(e) {
  const t = e.target;
  return t.mode === "keypair-secp256k1" ? { name: t.name, mode: t.mode, addresses: { eth: t.addresses.eth, btc_taproot: t.addresses.btc_taproot } } : t.mode === "keypair-ed25519" ? { name: t.name, mode: t.mode, addresses: { solana: t.addresses.solana } } : {
    name: t.name,
    mode: t.mode,
    enabledAccountCount: t.enabledAccountCount,
    addresses: {
      eth: t.account0Addresses.eth,
      btc_taproot: t.account0Addresses.btc_taproot,
      solana: t.account0Addresses.solana
    }
  };
}
function k_(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: o_(e)
  };
}
function gb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: x_(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function mb(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: k_(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Dd(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", xe(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", xe(o, n), r.append(i, o), e.append(r);
}
function S_(e, t) {
  xe(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", xe(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", ke(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const a = document.createElement("span");
    a.className = "compact-field-chip", ke(
      a,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(a);
  }
  n.append(i);
  const s = document.createElement("div");
  s.className = "compact-address-list", t.addresses.eth && Dd(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && Dd(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && Dd(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
function bb(e, t = {}) {
  return {
    title: "passkeyRotate.tap1Title",
    subtitle: "passkeyRotate.tap1Step",
    confirmLabel: "passkeyRotate.tap1Confirm",
    passkeyRotate: {
      stage: "authorize",
      vaultHost: e.vaultHost,
      protectedCount: e.protectedCount
    },
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function vb(e, t = {}) {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    confirmLabel: "passkeyRotate.tap2Confirm",
    passkeyRotate: {
      stage: "create",
      vaultHost: e
    },
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function xb(e, t = {}) {
  return {
    title: "passkeyRotate.tap3Title",
    subtitle: "passkeyRotate.tap3Step",
    confirmLabel: "passkeyRotate.tap3Confirm",
    passkeyRotate: {
      stage: "verify",
      vaultHost: e.vaultHost
    },
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function A_() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function Aa(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", ke(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? xe(o, n.raw) : ke(o, n.key, n.params), r.append(i, o), e.append(r);
}
function E_(e, t) {
  xe(e, "");
  const n = document.createElement("dl");
  n.className = "compact-facts", Aa(n, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? Aa(n, "passkeyRotate.tap1ProtectedItems", {
    key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
    params: { count: t.protectedCount }
  }) : t.stage === "create" ? Aa(n, "passkeyRotate.tap2OldPasskey", {
    key: "passkeyRotate.tap2OldPasskeyValue"
  }) : Aa(n, "passkeyRotate.tap3AfterVerify", {
    key: "passkeyRotate.tap3AfterVerifyValue"
  }), e.append(n);
}
let bf = null, vf = 0;
function __(e) {
  bf = e;
}
function ot() {
  return Date.now() < vf;
}
function I_() {
  vf = Date.now() + 150, bf?.("ui.show");
}
function T_() {
  vf = 0, bf?.("ui.hide");
}
function P_() {
  const e = document.getElementById("page"), t = e?.querySelector(".card"), n = e?.querySelector("h1"), r = e?.querySelector(".sub"), i = e?.querySelector(".body"), o = e?.querySelector(".card-scroll"), s = e?.querySelector(".card-footer");
  if (!t || !n || !r || !i || !o || !s)
    throw new Error("sandbox UI is unavailable");
  return {
    card: t,
    title: n,
    subtitle: r,
    body: i,
    scroll: o,
    footer: s
  };
}
function kb(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Re(e) {
  return { text: e };
}
function qe(e, t) {
  return { key: e, params: t };
}
function te(e, t) {
  if (typeof t == "string") {
    ke(e, t);
    return;
  }
  if ("text" in t) {
    xe(e, t.text);
    return;
  }
  ke(e, t.key, t.params);
}
function bo(e, t, n) {
  const r = P_();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), I_(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), te(r.title, e), te(r.subtitle, t), n ? te(r.body, n) : xe(r.body, ""), kb(r.card), r;
}
function cd() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), kb(e)), T_();
}
function oe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function Oh(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function O_(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, te(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", te(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function Sb(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", te(i, n.label), r.append(i, O_(n)), t.append(r);
  }
  return t;
}
function B_(e, t, n) {
  if (xe(e, ""), e.append(Sb(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", te(r, n), e.append(r);
  }
}
function Rt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", te(t, e), t;
}
function Tc(e = Re("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", te(t, e), t;
}
let Ea = null;
const Ll = /* @__PURE__ */ new Set();
function R_(e) {
  return Ll.add(e), () => Ll.delete(e);
}
function Ab() {
  return new Error("operation-superseded");
}
function C_(e) {
  const t = e.reason;
  return t instanceof Error ? t : Ab();
}
function ct(e, t = {}) {
  for (const r of Ll) r(t);
  Ea?.abort(Ab());
  const n = new AbortController();
  return Ea = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    Ea === n && (Ea = null);
  });
}
function Ne(e, t, n, r) {
  const i = bo(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? $E(i.body, e.standardReveal) : e.standardUpgrade ? UE(i.body, e.standardUpgrade) : e.standardUpgradeKey ? S_(i.body, e.standardUpgradeKey) : e.passkeyRotate ? E_(i.body, e.passkeyRotate) : e.policyDowngrade ? EE(i.body, e.policyDowngrade) : e.review ? BE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && Sb(e.details)
  }) : e.details && B_(i.body, e.details, e.body);
  const o = Rt(e.confirmLabel), s = e.hideCancel ? null : Rt("common.cancel");
  return s && (s.classList.add("secondary"), Oh(i.card, s)), Oh(i.card, o), o.disabled = !0, new Promise((a, c) => {
    let d = !1, l;
    const u = setTimeout(() => {
      try {
        l = n?.(i.card);
      } catch (y) {
        h(() => c(y));
        return;
      }
      (l?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (y) => h(() => c(y))
      );
    }, 500), f = () => {
      h(() => c(C_(t)));
    }, p = (w) => {
      w.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), cd(), w());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), e.hideCancel && typeof window < "u" && typeof window.addEventListener == "function" && window.addEventListener("keydown", p), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, s && (s.disabled = !0);
      let w;
      try {
        l?.assertCurrent(), w = r ? r() : Promise.resolve();
      } catch (y) {
        h(() => c(y));
        return;
      }
      w.then(
        () => h(a),
        (y) => h(() => c(y))
      );
    }), s?.addEventListener(
      "click",
      () => {
        h(() => c(new Error("operation-cancelled")));
      },
      { once: !0 }
    );
  });
}
function Pc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function $_(e) {
  return new Promise((t, n) => {
    const r = () => n(Pc(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Bh(e) {
  if (e?.aborted) throw Pc(e);
}
async function Eb(e) {
  const t = nf(e.wrapMeta), n = Kn(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      yo(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Pc(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Pc(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [$_(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await zs({
      wrapMeta: t.wrapMeta,
      currentRpId: e.currentRpId,
      assertion: i,
      ...e.abortSignal ? { abortSignal: e.abortSignal } : {},
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
  } finally {
    r?.fill(0);
  }
}
async function zs(e) {
  const t = nf(e.wrapMeta);
  let n;
  try {
    Bh(e.abortSignal), n = await $s(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    }), Bh(e.abortSignal);
    const r = Km({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    return n = void 0, { state: r.state, rpId: e.currentRpId, expiresAt: r.expiresAt };
  } finally {
    e.assertion.prfOutput.fill(0), n?.fill(0);
  }
}
function U_(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function H_(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Rh(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function L_(e) {
  const t = U_(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new g("invalid_payload", "kind must be static or keypair");
  const r = Rh(t.name, "name");
  if (t.rootMetadata !== void 0) throw new g("invalid_payload", "seal cannot set vault root metadata");
  const i = H_(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new g("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new g("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: Rh(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new g("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new g("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Qn(t.curve);
  } catch {
    throw new g("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
const z_ = "1.2.3";
let Mt = class zl extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof zl ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof zl && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${z_}`
    ].join(`
`);
    super(o), Object.defineProperty(this, "details", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "docsPath", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "metaMessages", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "shortMessage", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "AbiTypeError"
    }), n.cause && (this.cause = n.cause), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.shortMessage = t;
  }
};
function er(e, t) {
  return e.exec(t)?.groups;
}
const _b = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Ib = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, Tb = /^\(.+?\).*?$/, Ch = /^tuple(?<array>(\[(\d*)\])*)$/;
function Nl(e) {
  let t = e.type;
  if (Ch.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += Nl(o), i < n - 1 && (t += ", ");
    }
    const r = er(Ch, e.type);
    return t += `)${r?.array || ""}`, Nl({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function zo(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += Nl(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function N_(e) {
  return e.type === "function" ? `function ${e.name}(${zo(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${zo(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${zo(e.inputs)})` : e.type === "error" ? `error ${e.name}(${zo(e.inputs)})` : e.type === "constructor" ? `constructor(${zo(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const Pb = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function M_(e) {
  return Pb.test(e);
}
function D_(e) {
  return er(Pb, e);
}
const Ob = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function K_(e) {
  return Ob.test(e);
}
function F_(e) {
  return er(Ob, e);
}
const Bb = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function j_(e) {
  return Bb.test(e);
}
function V_(e) {
  return er(Bb, e);
}
const Rb = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function Cb(e) {
  return Rb.test(e);
}
function q_(e) {
  return er(Rb, e);
}
const $b = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function W_(e) {
  return $b.test(e);
}
function G_(e) {
  return er($b, e);
}
const Ub = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function Z_(e) {
  return Ub.test(e);
}
function Y_(e) {
  return er(Ub, e);
}
const X_ = /^receive\(\) external payable$/;
function J_(e) {
  return X_.test(e);
}
const Q_ = /* @__PURE__ */ new Set(["indexed"]), Ml = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class eI extends Mt {
  constructor({ type: t }) {
    super("Unknown type.", {
      metaMessages: [
        `Type "${t}" is not a valid ABI type. Perhaps you forgot to include a struct signature?`
      ]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "UnknownTypeError"
    });
  }
}
class tI extends Mt {
  constructor({ type: t }) {
    super("Unknown type.", {
      metaMessages: [`Type "${t}" is not a valid ABI type.`]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "UnknownSolidityTypeError"
    });
  }
}
class nI extends Mt {
  constructor({ param: t }) {
    super("Invalid ABI parameter.", {
      details: t
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidParameterError"
    });
  }
}
class rI extends Mt {
  constructor({ param: t, name: n }) {
    super("Invalid ABI parameter.", {
      details: t,
      metaMessages: [
        `"${n}" is a protected Solidity keyword. More info: https://docs.soliditylang.org/en/latest/cheatsheet.html`
      ]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "SolidityProtectedKeywordError"
    });
  }
}
class iI extends Mt {
  constructor({ param: t, type: n, modifier: r }) {
    super("Invalid ABI parameter.", {
      details: t,
      metaMessages: [
        `Modifier "${r}" not allowed${n ? ` in "${n}" type` : ""}.`
      ]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidModifierError"
    });
  }
}
class oI extends Mt {
  constructor({ param: t, type: n, modifier: r }) {
    super("Invalid ABI parameter.", {
      details: t,
      metaMessages: [
        `Modifier "${r}" not allowed${n ? ` in "${n}" type` : ""}.`,
        `Data location can only be specified for array, struct, or mapping types, but "${r}" was given.`
      ]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidFunctionModifierError"
    });
  }
}
class sI extends Mt {
  constructor({ abiParameter: t }) {
    super("Invalid ABI parameter.", {
      details: JSON.stringify(t, null, 2),
      metaMessages: ["ABI parameter type is invalid."]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidAbiTypeParameterError"
    });
  }
}
class Bo extends Mt {
  constructor({ signature: t, type: n }) {
    super(`Invalid ${n} signature.`, {
      details: t
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidSignatureError"
    });
  }
}
class aI extends Mt {
  constructor({ signature: t }) {
    super("Unknown signature.", {
      details: t
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "UnknownSignatureError"
    });
  }
}
class cI extends Mt {
  constructor({ signature: t }) {
    super("Invalid struct signature.", {
      details: t,
      metaMessages: ["No properties exist."]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidStructSignatureError"
    });
  }
}
class dI extends Mt {
  constructor({ type: t }) {
    super("Circular reference detected.", {
      metaMessages: [`Struct "${t}" is a circular reference.`]
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "CircularReferenceError"
    });
  }
}
class lI extends Mt {
  constructor({ current: t, depth: n }) {
    super("Unbalanced parentheses.", {
      metaMessages: [
        `"${t.trim()}" has too many ${n > 0 ? "opening" : "closing"} parentheses.`
      ],
      details: `Depth "${n}"`
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "InvalidParenthesisError"
    });
  }
}
function uI(e, t, n) {
  let r = "";
  if (n)
    for (const i of Object.entries(n)) {
      if (!i)
        continue;
      let o = "";
      for (const s of i[1])
        o += `[${s.type}${s.name ? `:${s.name}` : ""}]`;
      r += `(${i[0]}{${o}})`;
    }
  return t ? `${t}:${e}${r}` : `${e}${r}`;
}
const Kd = /* @__PURE__ */ new Map([
  // Unnamed
  ["address", { type: "address" }],
  ["bool", { type: "bool" }],
  ["bytes", { type: "bytes" }],
  ["bytes32", { type: "bytes32" }],
  ["int", { type: "int256" }],
  ["int256", { type: "int256" }],
  ["string", { type: "string" }],
  ["uint", { type: "uint256" }],
  ["uint8", { type: "uint8" }],
  ["uint16", { type: "uint16" }],
  ["uint24", { type: "uint24" }],
  ["uint32", { type: "uint32" }],
  ["uint64", { type: "uint64" }],
  ["uint96", { type: "uint96" }],
  ["uint112", { type: "uint112" }],
  ["uint160", { type: "uint160" }],
  ["uint192", { type: "uint192" }],
  ["uint256", { type: "uint256" }],
  // Named
  ["address owner", { type: "address", name: "owner" }],
  ["address to", { type: "address", name: "to" }],
  ["bool approved", { type: "bool", name: "approved" }],
  ["bytes _data", { type: "bytes", name: "_data" }],
  ["bytes data", { type: "bytes", name: "data" }],
  ["bytes signature", { type: "bytes", name: "signature" }],
  ["bytes32 hash", { type: "bytes32", name: "hash" }],
  ["bytes32 r", { type: "bytes32", name: "r" }],
  ["bytes32 root", { type: "bytes32", name: "root" }],
  ["bytes32 s", { type: "bytes32", name: "s" }],
  ["string name", { type: "string", name: "name" }],
  ["string symbol", { type: "string", name: "symbol" }],
  ["string tokenURI", { type: "string", name: "tokenURI" }],
  ["uint tokenId", { type: "uint256", name: "tokenId" }],
  ["uint8 v", { type: "uint8", name: "v" }],
  ["uint256 balance", { type: "uint256", name: "balance" }],
  ["uint256 tokenId", { type: "uint256", name: "tokenId" }],
  ["uint256 value", { type: "uint256", name: "value" }],
  // Indexed
  [
    "event:address indexed from",
    { type: "address", name: "from", indexed: !0 }
  ],
  ["event:address indexed to", { type: "address", name: "to", indexed: !0 }],
  [
    "event:uint indexed tokenId",
    { type: "uint256", name: "tokenId", indexed: !0 }
  ],
  [
    "event:uint256 indexed tokenId",
    { type: "uint256", name: "tokenId", indexed: !0 }
  ]
]);
function fI(e, t = {}) {
  if (j_(e))
    return pI(e, t);
  if (K_(e))
    return hI(e, t);
  if (M_(e))
    return yI(e, t);
  if (W_(e))
    return wI(e, t);
  if (Z_(e))
    return gI(e);
  if (J_(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new aI({ signature: e });
}
function pI(e, t = {}) {
  const n = V_(e);
  if (!n)
    throw new Bo({ signature: e, type: "function" });
  const r = Wt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(gi(r[a], {
      modifiers: Ml,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = Wt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(gi(a[d], {
        modifiers: Ml,
        structs: t,
        type: "function"
      }));
  }
  return {
    name: n.name,
    type: "function",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i,
    outputs: s
  };
}
function hI(e, t = {}) {
  const n = F_(e);
  if (!n)
    throw new Bo({ signature: e, type: "event" });
  const r = Wt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], {
      modifiers: Q_,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function yI(e, t = {}) {
  const n = D_(e);
  if (!n)
    throw new Bo({ signature: e, type: "error" });
  const r = Wt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function wI(e, t = {}) {
  const n = G_(e);
  if (!n)
    throw new Bo({ signature: e, type: "constructor" });
  const r = Wt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function gI(e) {
  const t = Y_(e);
  if (!t)
    throw new Bo({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const mI = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, bI = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, vI = /^u?int$/;
function gi(e, t) {
  const n = uI(e, t?.type, t?.structs);
  if (Kd.has(n))
    return Kd.get(n);
  const r = Tb.test(e), i = er(r ? bI : mI, e);
  if (!i)
    throw new nI({ param: e });
  if (i.name && kI(i.name))
    throw new rI({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = Wt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(gi(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (vI.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !Hb(c))
    throw new tI({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new iI({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (Ml.has(i.modifier) && !SI(c, !!i.array))
      throw new oI({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
  }
  const l = {
    type: `${c}${i.array ?? ""}`,
    ...o,
    ...s,
    ...d
  };
  return Kd.set(n, l), l;
}
function Wt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? Wt(a, [...t, n.trim()]) : Wt(a, t, `${n}${s}`, r);
      case "(":
        return Wt(a, t, `${n}${s}`, r + 1);
      case ")":
        return Wt(a, t, `${n}${s}`, r - 1);
      default:
        return Wt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new lI({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function Hb(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || _b.test(e) || Ib.test(e);
}
const xI = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function kI(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || _b.test(e) || Ib.test(e) || xI.test(e);
}
function SI(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function AI(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!Cb(a))
      continue;
    const c = q_(a);
    if (!c)
      throw new Bo({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const w = gi(h, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new cI({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = Lb(c, t);
  }
  return r;
}
const EI = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function Lb(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (Tb.test(s.type))
      r.push(s);
    else {
      const c = er(EI, s.type);
      if (!c?.type)
        throw new sI({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new dI({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: Lb(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (Hb(l))
        r.push(s);
      else
        throw new eI({ type: l });
    }
  }
  return r;
}
function _I(e) {
  const t = AI(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    Cb(o) || n.push(fI(o, t));
  }
  return n;
}
function zb(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => II(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function II(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${zb(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Ns(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Fe(e) {
  return Ns(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const Nb = "2.54.6";
let Fd = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${Nb}`
};
class ie extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ie ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ie && n.cause.docsPath || n.docsPath, o = Fd.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Fd.version ? [`Version: ${Fd.version}`] : []
    ].join(`
`);
    super(s, n.cause ? { cause: n.cause } : void 0), Object.defineProperty(this, "details", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "docsPath", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "metaMessages", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "shortMessage", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "version", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "name", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: "BaseError"
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = Nb;
  }
  walk(t) {
    return Mb(this, t);
  }
}
function Mb(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? Mb(e.cause, t) : t ? null : e;
}
class TI extends ie {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${zb(n, { includeName: !0 })})`,
        `Data:   ${t} (${r} bytes)`
      ],
      name: "AbiDecodingDataSizeTooSmallError"
    }), Object.defineProperty(this, "data", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "params", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Object.defineProperty(this, "size", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.data = t, this.params = n, this.size = r;
  }
}
class PI extends ie {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class OI extends ie {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class BI extends ie {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Fe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class RI extends ie {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class CI extends ie {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class $I extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class UI extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class HI extends ie {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class Db extends ie {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class Kb extends ie {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Ro(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? $r(e, { dir: t, size: n }) : LI(e, { dir: t, size: n });
}
function $r(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new Kb({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function LI(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new Kb({
      size: e.length,
      targetSize: n,
      type: "bytes"
    });
  const r = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const o = t === "right";
    r[o ? i : n - i - 1] = e[o ? i : e.length - i - 1];
  }
  return r;
}
class xf extends ie {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class zI extends ie {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class NI extends ie {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function ks(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function _n(e, { size: t }) {
  if (Fe(e) > t)
    throw new NI({
      givenSize: Fe(e),
      maxSize: t
    });
}
function Fb(e, t = {}) {
  const { signed: n } = t;
  t.size && _n(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function kf(e, t = {}) {
  const n = Fb(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new xf({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const MI = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ss(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? re(e, t) : typeof e == "string" ? Vb(e, t) : typeof e == "boolean" ? jb(e, t) : kt(e, t);
}
function jb(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (_n(n, { size: t.size }), Ro(n, { size: t.size })) : n;
}
function kt(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += MI[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (_n(r, { size: t.size }), Ro(r, { dir: "right", size: t.size })) : r;
}
function re(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new xf({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Ro(a, { size: r }) : a;
}
const DI = /* @__PURE__ */ new TextEncoder();
function Vb(e, t = {}) {
  const n = DI.encode(e);
  return kt(n, t);
}
const KI = /* @__PURE__ */ new TextEncoder();
function Sf(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? jI(e, t) : typeof e == "boolean" ? FI(e, t) : Ns(e) ? Dr(e, t) : qb(e, t);
}
function FI(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (_n(n, { size: t.size }), Ro(n, { size: t.size })) : n;
}
const Cn = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function $h(e) {
  if (e >= Cn.zero && e <= Cn.nine)
    return e - Cn.zero;
  if (e >= Cn.A && e <= Cn.F)
    return e - (Cn.A - 10);
  if (e >= Cn.a && e <= Cn.f)
    return e - (Cn.a - 10);
}
function Dr(e, t = {}) {
  let n = e;
  t.size && (_n(n, { size: t.size }), n = Ro(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = $h(r.charCodeAt(a++)), d = $h(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ie(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function jI(e, t) {
  const n = re(e, t);
  return Dr(n);
}
function qb(e, t = {}) {
  const n = KI.encode(e);
  return typeof t.size == "number" ? (_n(n, { size: t.size }), Ro(n, { dir: "right", size: t.size })) : n;
}
const _a = /* @__PURE__ */ BigInt(2 ** 32 - 1), Uh = /* @__PURE__ */ BigInt(32);
function VI(e, t = !1) {
  return t ? { h: Number(e & _a), l: Number(e >> Uh & _a) } : { h: Number(e >> Uh & _a) | 0, l: Number(e & _a) | 0 };
}
function qI(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = VI(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const WI = (e, t, n) => e << n | t >>> 32 - n, GI = (e, t, n) => t << n | e >>> 32 - n, ZI = (e, t, n) => t << n - 32 | e >>> 64 - n, YI = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function XI(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Hh(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function As(e, ...t) {
  if (!XI(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Oc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Wb(e, t) {
  As(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function JI(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Es(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function jd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function an(e, t) {
  return e << 32 - t | e >>> t;
}
const QI = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function e5(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function t5(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = e5(e[t]);
  return e;
}
const Lh = QI ? (e) => e : t5;
function n5(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Af(e) {
  return typeof e == "string" && (e = n5(e)), As(e), e;
}
class Gb {
}
function Zb(e) {
  const t = (r) => e().update(Af(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const r5 = BigInt(0), No = BigInt(1), i5 = BigInt(2), o5 = BigInt(7), s5 = BigInt(256), a5 = BigInt(113), Yb = [], Xb = [], Jb = [];
for (let e = 0, t = No, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Yb.push(2 * (5 * r + n)), Xb.push((e + 1) * (e + 2) / 2 % 64);
  let i = r5;
  for (let o = 0; o < 7; o++)
    t = (t << No ^ (t >> o5) * a5) % s5, t & i5 && (i ^= No << (No << /* @__PURE__ */ BigInt(o)) - No);
  Jb.push(i);
}
const Qb = qI(Jb, !0), c5 = Qb[0], d5 = Qb[1], zh = (e, t, n) => n > 32 ? ZI(e, t, n) : WI(e, t, n), Nh = (e, t, n) => n > 32 ? YI(e, t, n) : GI(e, t, n);
function l5(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = zh(d, l, 1) ^ n[a], f = Nh(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Xb[s], c = zh(i, o, a), d = Nh(i, o, a), l = Yb[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= c5[r], e[1] ^= d5[r];
  }
  Es(n);
}
class Ef extends Gb {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Hh(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = JI(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Lh(this.state32), l5(this.state32, this.rounds), Lh(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Oc(this), t = Af(t), As(t);
    const { blockLen: n, state: r } = this, i = t.length;
    for (let o = 0; o < i; ) {
      const s = Math.min(n - this.pos, i - o);
      for (let a = 0; a < s; a++)
        r[this.pos++] ^= t[o++];
      this.pos === n && this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = !0;
    const { state: t, suffix: n, pos: r, blockLen: i } = this;
    t[r] ^= n, (n & 128) !== 0 && r === i - 1 && this.keccak(), t[i - 1] ^= 128, this.keccak();
  }
  writeInto(t) {
    Oc(this, !1), As(t), this.finish();
    const n = this.state, { blockLen: r } = this;
    for (let i = 0, o = t.length; i < o; ) {
      this.posOut >= r && this.keccak();
      const s = Math.min(r - this.posOut, o - i);
      t.set(n.subarray(this.posOut, this.posOut + s), i), this.posOut += s, i += s;
    }
    return t;
  }
  xofInto(t) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(t);
  }
  xof(t) {
    return Hh(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Wb(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Es(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Ef(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const u5 = (e, t, n) => Zb(() => new Ef(t, e, n)), f5 = u5(1, 136, 256 / 8);
function hn(e, t) {
  const n = t || "hex", r = f5(Ns(e, { strict: !1 }) ? Sf(e) : e);
  return n === "bytes" ? r : Ss(r);
}
const p5 = (e) => hn(Sf(e));
function h5(e) {
  return p5(e);
}
function y5(e) {
  let t = !0, n = "", r = 0, i = "", o = !1;
  for (let s = 0; s < e.length; s++) {
    const a = e[s];
    if (["(", ")", ","].includes(a) && (t = !0), a === "(" && r++, a === ")" && r--, !!t) {
      if (r === 0) {
        if (a === " " && ["event", "function", ""].includes(i))
          i = "";
        else if (i += a, a === ")") {
          o = !0;
          break;
        }
        continue;
      }
      if (a === " ") {
        e[s - 1] !== "," && n !== "," && n !== ",(" && (n = "", t = !1);
        continue;
      }
      i += a, n += a;
    }
  }
  if (!o)
    throw new ie("Unable to normalize signature.");
  return i;
}
const w5 = (e) => {
  const t = typeof e == "string" ? e : N_(e);
  return y5(t);
};
function g5(e) {
  return h5(w5(e));
}
class ki extends ie {
  constructor({ address: t }) {
    super(`Address "${t}" is invalid.`, {
      metaMessages: [
        "- Address must be a hex value of 20 bytes (40 hex characters).",
        "- Address must match its checksum counterpart."
      ],
      name: "InvalidAddressError"
    });
  }
}
class e0 extends Map {
  constructor(t) {
    super(), Object.defineProperty(this, "maxSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.maxSize = t;
  }
  get(t) {
    const n = super.get(t);
    return super.has(t) && (super.delete(t), super.set(t, n)), n;
  }
  set(t, n) {
    if (super.has(t) && super.delete(t), super.set(t, n), this.maxSize && this.size > this.maxSize) {
      const r = super.keys().next().value;
      r !== void 0 && super.delete(r);
    }
    return this;
  }
}
const Vd = /* @__PURE__ */ new e0(8192);
function t0(e, t) {
  if (Vd.has(`${e}.${t}`))
    return Vd.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = hn(qb(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return Vd.set(`${e}.${t}`, o), o;
}
const m5 = /^0x[a-fA-F0-9]{40}$/, qd = /* @__PURE__ */ new e0(8192);
function Si(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (qd.has(r))
    return qd.get(r);
  const i = m5.test(e) ? e.toLowerCase() === e ? !0 : n ? t0(e) === e : !0 : !1;
  return qd.set(r, i), i;
}
function b5(e) {
  return typeof e[0] == "string" ? Qt(e) : v5(e);
}
function v5(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function Qt(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function _f(e, t, n, { strict: r } = {}) {
  return Ns(e, { strict: !1 }) ? o0(e, t, n, {
    strict: r
  }) : i0(e, t, n, {
    strict: r
  });
}
function n0(e, t) {
  if (typeof t == "number" && t > 0 && t > Fe(e) - 1)
    throw new Db({
      offset: t,
      position: "start",
      size: Fe(e)
    });
}
function r0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Fe(e) !== n - t)
    throw new Db({
      offset: n,
      position: "end",
      size: Fe(e)
    });
}
function i0(e, t, n, { strict: r } = {}) {
  n0(e, t);
  const i = e.slice(t, n);
  return r && r0(i, t, n), i;
}
function o0(e, t, n, { strict: r } = {}) {
  n0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && r0(i, t, n), i;
}
const x5 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, s0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function If(e, t) {
  if (e.length !== t.length)
    throw new RI({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = k5({
    params: e,
    values: t
  });
  return Pf(n);
}
function k5({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Tf({ param: e[r], value: t[r] }));
  return n;
}
function Tf({ param: e, value: t }) {
  const n = dd(e.type);
  if (n) {
    const [r, i] = n;
    return A5(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return P5(t, {
      param: e
    });
  if (e.type === "address")
    return S5(t);
  if (e.type === "bool")
    return _5(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = s0.exec(e.type) ?? [];
    return I5(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return E5(t, { param: e });
  if (e.type === "string")
    return T5(t);
  throw new $I(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Pf(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += Fe(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(re(t + i, { size: 32 })), r.push(a), i += Fe(a)) : n.push(a);
  }
  return Qt([...n, ...r]);
}
function S5(e) {
  if (!Si(e))
    throw new ki({ address: e });
  return { dynamic: !1, encoded: $r(e.toLowerCase()) };
}
function A5(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new HI(e);
  if (!r && e.length !== t)
    throw new OI({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && Dl(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Tf({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = Pf(o);
    if (r) {
      const a = re(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: Qt([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: Qt(o.map(({ encoded: s }) => s))
  };
}
function E5(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Fe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = $r(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: Qt([
        $r(re(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new BI({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: $r(e, { dir: "right" }) };
}
function _5(e) {
  if (typeof e != "boolean")
    throw new ie(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: $r(jb(e)) };
}
function I5(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new xf({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: re(e, {
      size: 32,
      signed: t
    })
  };
}
function T5(e) {
  const t = Vb(e), n = Math.ceil(Fe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push($r(_f(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: Qt([
      $r(re(Fe(t), { size: 32 })),
      ...r
    ])
  };
}
function P5(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Tf({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Pf(r) : Qt(r.map(({ encoded: i }) => i))
  };
}
function dd(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function Dl(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(Dl);
  const n = dd(t);
  return n ? Dl({ ...e, type: n[1] }) : !1;
}
const O5 = (e) => _f(g5(e), 0, 4);
class Mh extends ie {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class B5 extends ie {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class R5 extends ie {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const C5 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new R5({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new B5({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Mh({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Mh({ offset: e });
    const t = this.position + e;
    this.assertPosition(t), this.position = t;
  },
  inspectByte(e) {
    const t = e ?? this.position;
    return this.assertPosition(t), this.bytes[t];
  },
  inspectBytes(e, t) {
    const n = t ?? this.position;
    return this.assertPosition(n + e - 1), this.bytes.subarray(n, n + e);
  },
  inspectUint8(e) {
    const t = e ?? this.position;
    return this.assertPosition(t), this.bytes[t];
  },
  inspectUint16(e) {
    const t = e ?? this.position;
    return this.assertPosition(t + 1), this.dataView.getUint16(t);
  },
  inspectUint24(e) {
    const t = e ?? this.position;
    return this.assertPosition(t + 2), (this.dataView.getUint16(t) << 8) + this.dataView.getUint8(t + 2);
  },
  inspectUint32(e) {
    const t = e ?? this.position;
    return this.assertPosition(t + 3), this.dataView.getUint32(t);
  },
  pushByte(e) {
    this.assertPosition(this.position), this.bytes[this.position] = e, this.position++;
  },
  pushBytes(e) {
    this.assertPosition(this.position + e.length - 1), this.bytes.set(e, this.position), this.position += e.length;
  },
  pushUint8(e) {
    this.assertPosition(this.position), this.bytes[this.position] = e, this.position++;
  },
  pushUint16(e) {
    this.assertPosition(this.position + 1), this.dataView.setUint16(this.position, e), this.position += 2;
  },
  pushUint24(e) {
    this.assertPosition(this.position + 2), this.dataView.setUint16(this.position, e >> 8), this.dataView.setUint8(this.position + 2, e & 255), this.position += 3;
  },
  pushUint32(e) {
    this.assertPosition(this.position + 3), this.dataView.setUint32(this.position, e), this.position += 4;
  },
  readByte() {
    this.assertReadLimit(), this._touch();
    const e = this.inspectByte();
    return this.position++, e;
  },
  readBytes(e, t) {
    this.assertReadLimit(), this._touch();
    const n = this.inspectBytes(e);
    return this.position += t ?? e, n;
  },
  readUint8() {
    this.assertReadLimit(), this._touch();
    const e = this.inspectUint8();
    return this.position += 1, e;
  },
  readUint16() {
    this.assertReadLimit(), this._touch();
    const e = this.inspectUint16();
    return this.position += 2, e;
  },
  readUint24() {
    this.assertReadLimit(), this._touch();
    const e = this.inspectUint24();
    return this.position += 3, e;
  },
  readUint32() {
    this.assertReadLimit(), this._touch();
    const e = this.inspectUint32();
    return this.position += 4, e;
  },
  get remaining() {
    return this.bytes.length - this.position;
  },
  setPosition(e) {
    const t = this.position;
    return this.assertPosition(e), this.position = e, () => this.position = t;
  },
  _touch() {
    if (this.recursiveReadLimit === Number.POSITIVE_INFINITY)
      return;
    const e = this.getReadCount();
    this.positionReadCount.set(this.position, e + 1), e > 0 && this.recursiveReadCount++;
  }
};
function Of(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(C5);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function $5(e, t = {}) {
  typeof t.size < "u" && _n(e, { size: t.size });
  const n = kt(e, t);
  return Fb(n, t);
}
function U5(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (_n(n, { size: t.size }), n = ks(n)), n.length > 1 || n[0] > 1)
    throw new zI(n);
  return !!n[0];
}
function Vn(e, t = {}) {
  typeof t.size < "u" && _n(e, { size: t.size });
  const n = kt(e, t);
  return kf(n, t);
}
function H5(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (_n(n, { size: t.size }), n = ks(n, { dir: "right" })), new TextDecoder().decode(n);
}
function L5(e, t) {
  const n = typeof t == "string" ? Dr(t) : t, r = Of(n);
  if (Fe(n) === 0 && e.length > 0)
    throw new PI();
  if (Fe(t) && Fe(t) < 32)
    throw new TI({
      data: typeof t == "string" ? t : kt(t),
      params: e,
      size: Fe(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = Xi(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function Xi(e, t, { staticPosition: n }) {
  const r = dd(t.type);
  if (r) {
    const [i, o] = r;
    return N5(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return F5(e, t, { staticPosition: n });
  if (t.type === "address")
    return z5(e);
  if (t.type === "bool")
    return M5(e);
  if (t.type.startsWith("bytes"))
    return D5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return K5(e, t);
  if (t.type === "string")
    return j5(e, { staticPosition: n });
  throw new UI(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Dh = 32, Kl = 32;
function z5(e) {
  const t = e.readBytes(32);
  return [t0(kt(i0(t, -20))), 32];
}
function N5(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = Vn(e.readBytes(Kl)), a = r + s, c = a + Dh;
    e.setPosition(a);
    const d = Vn(e.readBytes(Dh)), l = _s(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, w] = Xi(e, t, {
        staticPosition: c
      });
      u += w, f.push(h), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (_s(t)) {
    const s = Vn(e.readBytes(Kl)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = Xi(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = Xi(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function M5(e) {
  return [U5(e.readBytes(32), { size: 32 }), 32];
}
function D5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = Vn(e.readBytes(32));
    e.setPosition(n + s);
    const a = Vn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [kt(c), 32];
  }
  return [kt(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function K5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? $5(i, { signed: n }) : Vn(i, { signed: n }),
    32
  ];
}
function F5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (_s(t)) {
    const s = Vn(e.readBytes(Kl)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = Xi(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = Xi(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function j5(e, { staticPosition: t }) {
  const n = Vn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = Vn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = H5(ks(o));
  return e.setPosition(t + 32), [s, 32];
}
function _s(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(_s);
  const n = dd(e.type);
  return !!(n && _s({ ...e, type: n[1] }));
}
const V5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), q5 = {
  ether: -9,
  wei: 9
};
function W5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function Fl(e, t = "wei") {
  return W5(e, q5[t]);
}
function G5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class Z5 extends ie {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        G5(t),
        "}",
        "",
        "To infer the type, either provide:",
        "- a `type` to the Transaction, or",
        "- an EIP-1559 Transaction with `maxFeePerGas`, or",
        "- an EIP-2930 Transaction with `gasPrice` & `accessList`, or",
        "- an EIP-4844 Transaction with `blobs`, `blobVersionedHashes`, `sidecars`, or",
        "- an EIP-7702 Transaction with `authorizationList`, or",
        "- a Legacy Transaction with `gasPrice`"
      ],
      name: "InvalidSerializableTransactionError"
    });
  }
}
class Y5 extends ie {
  constructor({ serializedType: t }) {
    super(`Serialized transaction type "${t}" is invalid.`, {
      name: "InvalidSerializedTransactionType"
    }), Object.defineProperty(this, "serializedType", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.serializedType = t;
  }
}
class X5 extends ie {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function vo(e, t = "hex") {
  const n = a0(e), r = Of(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? kt(r.bytes) : r.bytes;
}
function a0(e) {
  return Array.isArray(e) ? J5(e.map((t) => a0(t))) : Q5(e);
}
function J5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = c0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function Q5(e) {
  const t = typeof e == "string" ? Dr(e) : e, n = c0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function c0(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ie("Length is too large.");
}
class ld extends ie {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${Fl(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(ld, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class d0 extends ie {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${Fl(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${Fl(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(d0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Bf = 2n ** 256n - 1n;
function l0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => Dr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => kt(o));
}
function u0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => Dr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => Dr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => kt(s));
}
function e6(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function t6(e, t, n) {
  return e & t ^ ~e & n;
}
function n6(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class r6 extends Gb {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = jd(this.buffer);
  }
  update(t) {
    Oc(this), t = Af(t), As(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = jd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Oc(this), Wb(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Es(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    e6(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = jd(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, l = this.get();
    if (d > l.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let u = 0; u < d; u++)
      a.setUint32(4 * u, l[u], o);
  }
  digest() {
    const { buffer: t, outputLen: n } = this;
    this.digestInto(t);
    const r = t.slice(0, n);
    return this.destroy(), r;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: n, buffer: r, length: i, finished: o, destroyed: s, pos: a } = this;
    return t.destroyed = s, t.finished = o, t.length = i, t.pos = a, i % n && t.buffer.set(r), t;
  }
  clone() {
    return this._cloneInto();
  }
}
const vr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), i6 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), xr = /* @__PURE__ */ new Uint32Array(64);
class o6 extends r6 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = vr[0] | 0, this.B = vr[1] | 0, this.C = vr[2] | 0, this.D = vr[3] | 0, this.E = vr[4] | 0, this.F = vr[5] | 0, this.G = vr[6] | 0, this.H = vr[7] | 0;
  }
  get() {
    const { A: t, B: n, C: r, D: i, E: o, F: s, G: a, H: c } = this;
    return [t, n, r, i, o, s, a, c];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c) {
    this.A = t | 0, this.B = n | 0, this.C = r | 0, this.D = i | 0, this.E = o | 0, this.F = s | 0, this.G = a | 0, this.H = c | 0;
  }
  process(t, n) {
    for (let u = 0; u < 16; u++, n += 4)
      xr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = xr[u - 15], p = xr[u - 2], h = an(f, 7) ^ an(f, 18) ^ f >>> 3, w = an(p, 17) ^ an(p, 19) ^ p >>> 10;
      xr[u] = w + xr[u - 7] + h + xr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = an(a, 6) ^ an(a, 11) ^ an(a, 25), p = l + f + t6(a, c, d) + i6[u] + xr[u] | 0, w = (an(r, 2) ^ an(r, 13) ^ an(r, 22)) + n6(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Es(xr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Es(this.buffer);
  }
}
const s6 = /* @__PURE__ */ Zb(() => new o6()), a6 = s6;
function c6(e, t) {
  return a6(Ns(e, { strict: !1 }) ? Sf(e) : e);
}
function d6(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = c6(t);
  return i.set([n], 0), r === "bytes" ? i : kt(i);
}
function l6(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(d6({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const Kh = 6, f0 = 32, Rf = 4096, p0 = f0 * Rf, Fh = p0 * Kh - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Rf * Kh, h0 = 1;
class u6 extends ie {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class y0 extends ie {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class f6 extends ie {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class p6 extends ie {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${h0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function h6(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? Dr(e.data) : e.data, r = Fe(n);
  if (!r)
    throw new y0();
  if (r > Fh)
    throw new u6({
      maxSize: Fh,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = Of(new Uint8Array(p0));
    let c = 0;
    for (; c < Rf; ) {
      const d = n.slice(s, s + (f0 - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => kt(a.bytes));
}
function y6(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? h6({ data: t, to: r }), o = e.commitments ?? l0({ blobs: i, kzg: n, to: r }), s = e.proofs ?? u0({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function w6(e) {
  if (e.type)
    return e.type;
  if (typeof e.authorizationList < "u")
    return "eip7702";
  if (typeof e.blobs < "u" || typeof e.blobVersionedHashes < "u" || typeof e.maxFeePerBlobGas < "u" || typeof e.sidecars < "u")
    return "eip4844";
  if (typeof e.maxFeePerGas < "u" || typeof e.maxPriorityFeePerGas < "u")
    return "eip1559";
  if (typeof e.gasPrice < "u")
    return typeof e.accessList < "u" ? "eip2930" : "legacy";
  throw new Z5({ transaction: e });
}
class ud extends ie {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function g6(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Si(i))
        throw new ki({ address: i });
      if (r < 0)
        throw new ud({ chainId: r });
    }
  Cf(e);
}
function m6(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new y0();
    for (const n of t) {
      const r = Fe(n), i = kf(_f(n, 0, 1));
      if (r !== 32)
        throw new f6({ hash: n, size: r });
      if (i !== h0)
        throw new p6({
          hash: n,
          version: i
        });
    }
  }
  Cf(e);
}
function Cf(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new ud({ chainId: t });
  if (i && !Si(i))
    throw new ki({ address: i });
  if (r && r > Bf)
    throw new ld({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new d0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function b6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new ud({ chainId: t });
  if (o && !Si(o))
    throw new ki({ address: o });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Bf)
    throw new ld({ maxFeePerGas: r });
}
function v6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Si(o))
    throw new ki({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new ud({ chainId: t });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Bf)
    throw new ld({ maxFeePerGas: r });
}
function fd(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new X5({ storageKey: i[o] });
    if (!Si(r, { strict: !1 }))
      throw new ki({ address: r });
    t.push([r, i]);
  }
  return t;
}
function x6(e, t) {
  const n = w6(e);
  return n === "eip1559" ? A6(e, t) : n === "eip2930" ? E6(e, t) : n === "eip4844" ? S6(e, t) : n === "eip7702" ? k6(e, t) : _6(e);
}
function k6(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  g6(e);
  const f = fd(l), p = I6(n);
  return Qt([
    "0x04",
    vo([
      re(r),
      o ? re(o) : "0x",
      d ? re(d) : "0x",
      c ? re(c) : "0x",
      i ? re(i) : "0x",
      s ?? "0x",
      a ? re(a) : "0x",
      u ?? "0x",
      f,
      p,
      ...Ms(e, t)
    ])
  ]);
}
function S6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  m6(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const k = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map(($) => kt($)), S = e.kzg, E = l0({
      blobs: k,
      kzg: S
    });
    if (typeof f > "u" && (f = l6({
      commitments: E
    })), typeof p > "u") {
      const $ = u0({ blobs: k, commitments: E, kzg: S });
      p = y6({ blobs: k, commitments: E, proofs: $ });
    }
  }
  const h = fd(l), w = [
    re(n),
    i ? re(i) : "0x",
    d ? re(d) : "0x",
    c ? re(c) : "0x",
    r ? re(r) : "0x",
    o ?? "0x",
    s ? re(s) : "0x",
    u ?? "0x",
    h,
    a ? re(a) : "0x",
    f ?? [],
    ...Ms(e, t)
  ], y = [], m = [], b = [];
  if (p)
    for (let k = 0; k < p.length; k++) {
      const { blob: S, commitment: E, proof: $ } = p[k];
      y.push(S), m.push(E), b.push($);
    }
  return Qt([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    vo(p ? [w, y, m, b] : w)
  ]);
}
function A6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Cf(e);
  const u = fd(d), f = [
    re(n),
    i ? re(i) : "0x",
    c ? re(c) : "0x",
    a ? re(a) : "0x",
    r ? re(r) : "0x",
    o ?? "0x",
    s ? re(s) : "0x",
    l ?? "0x",
    u,
    ...Ms(e, t)
  ];
  return Qt([
    "0x02",
    vo(f)
  ]);
}
function E6(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  b6(e);
  const l = fd(c), u = [
    re(n),
    o ? re(o) : "0x",
    d ? re(d) : "0x",
    r ? re(r) : "0x",
    s ?? "0x",
    a ? re(a) : "0x",
    i ?? "0x",
    l,
    ...Ms(e, t)
  ];
  return Qt([
    "0x01",
    vo(u)
  ]);
}
function _6(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  v6(e);
  let d = [
    o ? re(o) : "0x",
    c ? re(c) : "0x",
    r ? re(r) : "0x",
    s ?? "0x",
    a ? re(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    re(n),
    "0x",
    "0x"
  ]), vo(d);
}
function Ms(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = ks(n.r), s = ks(n.s);
  return [typeof i == "number" ? i ? re(1) : "0x" : r === 0n ? "0x" : r === 1n ? re(1) : r === 27n ? "0x" : re(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function I6(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? Ss(r) : "0x",
      s,
      i ? Ss(i) : "0x",
      ...Ms({}, o)
    ]);
  }
  return t;
}
class T6 extends ie {
  constructor({ domain: t }) {
    super(`Invalid domain "${V5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class P6 extends ie {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class O6 extends ie {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function B6(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(s0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, y, m] = f;
        re(u, {
          signed: y === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Si(u))
        throw new ki({ address: u });
      const p = l.match(x5);
      if (p) {
        const [w, y] = p;
        if (y && Fe(u) !== Number.parseInt(y, 10))
          throw new CI({
            expectedSize: Number.parseInt(y, 10),
            givenSize: Fe(u)
          });
      }
      const h = i[l];
      h && (R6(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new T6({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new P6({ primaryType: r, types: i });
}
function w0({ domain: e }) {
  return [
    typeof e?.name == "string" && { name: "name", type: "string" },
    e?.version && { name: "version", type: "string" },
    (typeof e?.chainId == "number" || typeof e?.chainId == "bigint") && {
      name: "chainId",
      type: "uint256"
    },
    e?.verifyingContract && {
      name: "verifyingContract",
      type: "address"
    },
    e?.salt && { name: "salt", type: "bytes32" }
  ].filter(Boolean);
}
function R6(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new O6({ type: e });
}
function C6(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: w0({ domain: t }),
    ...e.types
  };
  B6({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push($6({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(g0({
    data: n,
    primaryType: r,
    types: i
  })), hn(b5(o));
}
function $6({ domain: e, types: t }) {
  return g0({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function g0({ data: e, primaryType: t, types: n }) {
  const r = m0({
    data: e,
    primaryType: t,
    types: n
  });
  return hn(r);
}
function m0({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [U6({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = v0({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return If(r, i);
}
function U6({ primaryType: e, types: t }) {
  const n = Ss(H6({ primaryType: e, types: t }));
  return hn(n);
}
function H6({ primaryType: e, types: t }) {
  let n = "";
  const r = b0({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function b0({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    b0({ primaryType: o.type, types: t }, n);
  return n;
}
function v0({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      hn(m0({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, hn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, hn(Ss(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => v0({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      hn(If(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function L6(e) {
  const t = o0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && kf(t) >= 192)
    return "legacy";
  throw new Y5({ serializedType: t });
}
const jh = "bitcoin-taproot-keypath-v1", Vh = "bip341-sighash-default-keypath", x0 = ["bitcoin", "testnet", "signet", "regtest"], xo = 21000000n * 100000000n, k0 = 137, S0 = /^[0-9a-f]+$/, z6 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", N6 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", M6 = 734539939, D6 = 1;
function ue(e) {
  throw new g("invalid_payload", e);
}
function qh(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ue(`${t} must be an object`), e;
}
function Wh(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ue(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ue(`${n} is missing required fields: ${i.join(", ")}`);
}
function Ka(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !S0.test(e)) && ue(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function K6(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ue(`${t} must be an integer in ${n}..${r}`), e;
}
function Ie(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Ui(e, t, n, r) {
  return t + n > e.length && ue(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Ia(e, t, n) {
  t >= e.length && ue(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ue(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Wd(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function F6(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function lt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Bc(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function A0(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ue("transaction output uses an unsupported script template");
}
function E0(e) {
  (e.length === 0 || e.length % 2 || e.length > k0 * 2 || !S0.test(e)) && ue("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (U) => Number.parseInt(U, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ue("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Ia(t, n, "input count");
  n = i, r !== 1 && ue("transaction must contain exactly one input");
  const [o, s] = Ui(t, n, 32, "outpoint hash");
  n = s, o.every((U) => U === 0) && ue("outpoint hash must not be null");
  const [a, c] = Ui(t, n, 4, "outpoint index");
  n = c;
  const d = Wd(a), [l, u] = Ia(t, n, "scriptSig length");
  n = u, l !== 0 && ue("scriptSig must be empty");
  const [f, p] = Ui(t, n, 4, "sequence");
  n = p;
  const h = Wd(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && ue("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, y] = Ia(t, n, "output count");
  n = y, w !== 1 && w !== 2 && ue("transaction must contain one or two outputs");
  const m = [], b = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let U = 0; U < w; U += 1) {
    const [H, R] = Ui(t, n, 8, `output ${U} amount`);
    n = R;
    const z = F6(H);
    (z < 1n || z > xo) && ue(`output ${U} amount is outside the Bitcoin money range`);
    const [K, T] = Ia(t, n, `output ${U} script length`);
    n = T;
    const [I, x] = Ui(t, n, K, `output ${U} script`);
    n = x;
    const v = A0(I);
    K !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[v] && ue(`output ${U} script length is not canonical for ${v}`), z < b[v] && ue(`output ${U} is below the V1 ${v} dust floor`), m.push({ amountSats: z, scriptPubKey: I, kind: v });
  }
  const [k, S] = Ui(t, n, 4, "locktime");
  n = S;
  const E = Wd(k);
  E !== 0 && ue("locktime must be exactly zero"), n !== t.length && ue("transaction has trailing bytes");
  const $ = m.reduce((U, H) => U + H.amountSats, 0n);
  return ($ < 1n || $ > xo) && ue("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: E };
}
function j6(e, t) {
  const n = ne(new TextEncoder().encode(e));
  return ne(Ie(n, n, t));
}
function V6(e, t, n) {
  const r = Ie(e.prevoutHashLe, lt(e.prevoutIndex)), i = Ie(new Uint8Array([n.length]), n), o = e.outputs.map((a) => Ie(Bc(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = Ie(
    new Uint8Array([0, 0]),
    lt(2),
    lt(e.locktime),
    ne(r),
    ne(Bc(t)),
    ne(i),
    ne(lt(e.sequence)),
    ne(Ie(...o)),
    new Uint8Array([0]),
    lt(0)
  );
  return j6("TapSighash", s);
}
function q6(e) {
  return BigInt(`0x${q(e)}`);
}
function jl(e) {
  return Su(ne(e));
}
function Gh(e, t) {
  const n = Ie(new Uint8Array([e]), t), r = ne(ne(n)).slice(0, 4), i = Ie(n, r);
  let o = q6(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = z6[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function W6(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function G6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function Gd(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...W6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? D6 : M6, a = G6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => N6[d]).join("")}`;
}
function Is(e, t) {
  const n = A0(t), r = e === "bitcoin";
  return n === "p2pkh" ? Gh(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Gh(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? Gd(e, 0, t.slice(2)) : Gd(e, 1, t.slice(2));
}
function Z6(e) {
  const t = jl(e), n = Ie(new Uint8Array([0, 20]), t);
  return [
    Ie(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Ie(new Uint8Array([169, 20]), jl(n), new Uint8Array([135]))
  ];
}
function Ji(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Ta(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function _0(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function I0(e) {
  return q(ne(ne(e.raw)).slice().reverse());
}
function Y6(e, t) {
  const n = t.transaction, r = X("bitcoin.network", { network: e.network }), i = [
    X("bitcoin.title"),
    ...t.highFeeWarning ? [X("bitcoin.highFeeWarning"), ""] : [],
    r,
    X("bitcoin.networkWarning"),
    X("bitcoin.input", { txid: q(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    X("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: Ta(BigInt(e.prevout.amountSats)) }),
    X("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(X("bitcoin.output", {
      index: s + 1,
      address: Is(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Ta(o.amountSats),
      role: X(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    X("bitcoin.fee", { sats: t.feeSats.toString(), btc: Ta(t.feeSats), rate: _0(t.feeSats, t.signedVsize) }),
    X("bitcoin.vsize", { vsize: t.signedVsize }),
    X(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    X("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Ta(t.netLeavingSats) }),
    X("bitcoin.unsignedTxid", { txid: I0(n) }),
    X("bitcoin.outputKey", { key: q(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function X6(e, t) {
  const n = qh(e, "signingContext");
  Wh(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== jh && ue("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !x0.includes(n.network)) && ue("bitcoin signing_context network is invalid");
  const r = Ka(n.unsignedTransaction, "unsignedTransaction");
  r.length > k0 * 2 && ue("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = qh(n.prevout, "signingContext.prevout");
  Wh(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = K6(i.amountSats, "prevout.amountSats", 1, Number(xo)), s = Ka(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || ue("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== Vh && ue("unsupported Bitcoin digest algorithm");
  const a = Ka(n.digest, "signingContext.digest", 64);
  return a !== t && ue("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: jh,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: Vh,
    digest: a
  };
}
function T0(e, t, n) {
  const r = X6(e, t), i = E0(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = Ka(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (k) => Number.parseInt(k, 16)), a[0] !== 2 && a[0] !== 3 && ue("signing public key must be compressed secp256k1");
    const b = Bm(m);
    Ji(s, b) || ue("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      Z6(a).some((b) => Ji(b, m.scriptPubKey)) && ue("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, b) => Ji(m.scriptPubKey, o) ? [b] : []);
  c.length > 1 && ue("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, b) => m + b.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && ue("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && ue("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = q(V6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ue("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, b) => m + i.outputs[b].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, y = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: Y6(r, {
      transaction: i,
      outputKeyXOnly: s,
      feeSats: l,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: w,
      netLeavingSats: y
    }),
    facts: {
      network: r.network,
      spendingAddress: Is(r.network, o),
      inputTxid: q(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, b) => ({
        address: Is(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(b)
      })),
      feeSats: l,
      feeRate: _0(l, f),
      signedVsize: f,
      netLeavingSats: y,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: I0(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: q(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const Zh = `avault-agent-operation:v1
`;
function Hi(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Yh(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Zd(e, t) {
  const n = Yh(e), r = Yh(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Fa(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Qi(e);
}
function Qi(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Qi).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Qi(t[n])}`).join(",")}}`;
}
const J6 = _I([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), Q6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, e3 = new Map(
  J6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [O5(e), { call: t, item: e }];
  })
);
function t3(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function n3(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const r3 = /* @__PURE__ */ new Set([
  "chainId",
  "type",
  "to",
  "value",
  "nonce",
  "gas",
  "gasPrice",
  "maxFeePerGas",
  "maxPriorityFeePerGas",
  "data"
]), i3 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Yd(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function P0(e) {
  if (e.type !== void 0 && e.type !== "legacy" && e.type !== "eip1559")
    throw new Error("unsupported EVM transaction type");
  const t = e.maxFeePerGas !== void 0 || e.maxPriorityFeePerGas !== void 0;
  if (e.type === "legacy" && t)
    throw new Error("EVM legacy transaction cannot carry maxFeePerGas or maxPriorityFeePerGas");
  if (e.type === "eip1559" || t) {
    if (e.gasPrice !== void 0) throw new Error("EVM EIP-1559 transaction cannot carry gasPrice");
    return "eip1559";
  }
  return "legacy";
}
function o3(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function s3(e) {
  const t = { ...e };
  for (const n of ["chainId", "nonce", "value", "gas", "gasPrice", "maxFeePerGas", "maxPriorityFeePerGas"]) {
    const r = e[n];
    if (r === void 0) continue;
    if (!(typeof r == "number" && Number.isSafeInteger(r) && r >= 0 || typeof r == "string" && /^(?:[0-9]+|0x[0-9a-fA-F]+)$/.test(r)))
      throw new Error(`EVM transaction ${n} must be an unsigned integer or integer string`);
    const i = BigInt(r);
    if (i >= 1n << 256n) throw new Error(`EVM transaction ${n} is out of range`);
    t[n] = i;
  }
  return t;
}
function a3(e) {
  if (e.length < 10) return null;
  const t = e3.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = L5(t.item.inputs, `0x${e.slice(10)}`), If(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: t3(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Fa(n[i])
    }))
  };
}
function c3(e, t, n) {
  const r = P0(e), i = n3(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : a3(i);
  return {
    chainId: o("chainId"),
    type: r,
    to: s,
    value: o("value"),
    nonce: o("nonce"),
    gas: o("gas"),
    ...r === "legacy" ? { gasPrice: o("gasPrice") } : { maxFeePerGas: o("maxFeePerGas"), maxPriorityFeePerGas: o("maxPriorityFeePerGas") },
    selector: i === "0x" ? null : i.slice(0, 10),
    unsignedTransactionHex: n,
    calldata: i,
    calldataBytes: (i.length - 2) / 2,
    decoded: a,
    blindSigning: i !== "0x" && a === null
  };
}
function d3(e) {
  const t = [X("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(X("sign.blindNotice")), t.push(
    X("evm.type", { type: e.type }),
    e.to === null ? X("evm.contractCreation") : X("evm.to", { to: e.to }),
    X("evm.value", { value: e.value }),
    X("evm.nonce", { value: e.nonce }),
    X("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(X("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(X("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(X("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(X("evm.call", { call: `${Q6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? X("evm.selectorNone") : X("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? X("evm.calldataNone") : X("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function l3(e) {
  Nt(e);
  const t = Hi(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Yd(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Hi(e.unsignedTransaction);
      Yd(i, r3, "EVM transaction"), o3(e, i), P0(i);
      const o = s3(i), s = x6(o), a = Zd(e.digest, hn(s)), c = c3(i, o, s);
      if (L6(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: $t(a),
        display: d3(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Hi(e.typedData);
      Yd(i, i3, "EIP-712 typed data");
      const o = Hi(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = Zd(e.digest, C6(i));
      return {
        digest: s,
        challenge: $t(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Fa(o.chainId)}`,
          `domain.verifyingContract: ${Fa(o.verifyingContract)}`,
          `domain: ${Qi(o)}`,
          `types: ${Qi(Hi(i.types))}`,
          `primaryType: ${Fa(i.primaryType)}`,
          `message: ${Qi(Hi(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Zh) || e.canonicalPreimage.slice(Zh.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Zd(e.digest, dA(ne(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: $t(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = T0(e, e.digest);
      return {
        digest: i.digest,
        challenge: $t(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function ja(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      rg(t);
    } catch {
      throw new g("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function pd(e) {
  if (ja(e), Nt(e), !e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new g("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function u3(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Qn(n.curve);
  if (e === hs || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== hs || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new g("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    pd(t);
  }
}
const Ds = 1048576, f3 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function pt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new g("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new g("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Xh = 524288, p3 = 4718592, h3 = 2162688;
function Ue(e) {
  throw new g("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function me(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Rc(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function y3(e) {
  return f3.includes(me(e, "kind")) || Rc(me(e, "prevout"), "parentTransaction");
}
function O0(e, t) {
  if (!e || typeof e != "object") return;
  const n = me(e, "prevout");
  Rc(n, "parentTransaction") && (pt(me(n, "parentTransaction"), Ds, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = me(e, "unsignedTransaction");
  r !== void 0 && pt(r, 137, "unsignedTransaction");
  const i = me(e, "digest");
  i !== void 0 && pt(i, 32, "digest", 32);
  const o = me(n, "txid");
  o !== void 0 && pt(o, 32, "parent txid", 32);
  const s = me(n, "scriptPubKey");
  s !== void 0 && pt(s, 25, "prevout script");
}
function $f(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > Xh) && Ue("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Ds * 2 : Xh) && Ue("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const y = p.charCodeAt(w);
      let m;
      if (y === 34 || y === 92 || y === 8 || y === 9 || y === 10 || y === 12 || y === 13) m = 2;
      else if (y < 32) m = 6;
      else if (y < 128) m = 1;
      else if (y < 2048) m = 2;
      else if (y >= 55296 && y <= 56319) {
        const b = p.charCodeAt(++w);
        b >= 56320 && b <= 57343 || Ue("unpaired Unicode surrogate"), m = 4;
      } else
        y >= 56320 && y <= 57343 && Ue("unpaired Unicode surrogate"), m = 3;
      l(m, h);
    }
  }
  const f = [{ value: e, depth: 0 }];
  for (; f.length; ) {
    const p = f.pop();
    if ("exit" in p) {
      d.delete(p.exit);
      continue;
    }
    (++s > 4096 || p.depth > 16) && Ue("node/depth budget exceeded");
    const h = p.value;
    if (h === null) {
      l(4);
      continue;
    }
    if (typeof h == "boolean") {
      l(h ? 4 : 5);
      continue;
    }
    if (typeof h == "number") {
      Number.isSafeInteger(h) || Ue("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && Ue("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Ue("only JSON values are permitted"), d.has(h) && Ue("cyclic structure");
    const w = Array.isArray(h);
    !w && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Ue("only plain JSON objects are permitted"), w && h.length > 2048 && Ue("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const y = Reflect.ownKeys(h);
    if (w) {
      y.length !== h.length + 1 && Ue("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const b = Object.getOwnPropertyDescriptor(h, String(m));
        (!b || !("value" in b) || !b.enumerable) && Ue("array accessors/holes are not JSON"), f.push({ value: b.value, depth: p.depth + 1 });
      }
    } else {
      y.length > 128 && Ue("object field budget exceeded");
      const m = [];
      for (const b of y) {
        typeof b != "string" && Ue("symbol fields are not JSON");
        const k = Object.getOwnPropertyDescriptor(h, b);
        (!("value" in k) || !k.enumerable) && Ue("accessor/nonenumerable fields are not JSON"), m.push([b, k.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [b, k] of m) {
        u(b), l(1), b === "parentTransaction" && t.get(h) !== b && Ue("additional embedded proof copy");
        const S = t.get(h) === b;
        S && typeof k != "string" && Ue("proof must be a string"), f.push({ value: k, depth: p.depth + 1, proof: S });
      }
    }
  }
}
function B0(e) {
  const t = /* @__PURE__ */ new Map();
  O0(e, t), $f(e, t, me(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : h3);
}
function w3(e) {
  const t = me(me(e, "context"), "release"), n = me(e, "delivery"), r = me(me(n, "operation_context"), "release"), i = [me(e, "signingContext"), me(e, "signing_context"), me(t, "signingContext"), me(n, "signing_context"), me(r, "signingContext")];
  if (!i.some(y3)) return;
  Rc(e, "signingContext") && Rc(e, "signing_context") && Ue("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) O0(a, o);
  const s = me(me(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Ue("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Ue("material envelope string exceeded");
    }
  }
  $f(e, o, p3);
  for (const a of i) a !== void 0 && B0(a);
}
const g3 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], m3 = 2621440;
function R0(e) {
  const t = me(e, "review");
  if (!g3.includes(me(t, "kind"))) return;
  const n = me(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = me(me(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = me(o, String(s));
          me(a, "label") === "review.field.parentTransaction" && (pt(me(a, "value"), Ds, "parentTransaction"), r.set(a, "value"));
        }
    }
  $f(e, r, m3, 1);
}
function Kr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function we(e) {
  throw new g("invalid_payload", e);
}
function Jh(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && we(`${t} must be an object`), e;
}
function Qh(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && we(`${n} has unsupported or missing fields`);
}
function ey(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && we(`${r} is outside its integer range`), e;
}
function Fi(e) {
  return ne(ne(e));
}
function Vl(e) {
  return q(Fi(e).reverse());
}
function Uf(e) {
  pt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || we("selected public key must be compressed secp256k1");
  const t = Ke(e);
  try {
    he.Point.fromBytes(t).assertValidity();
  } catch {
    we("selected public key is not a secp256k1 point");
  }
  return t;
}
function Pa(e) {
  const t = jl(Uf(e));
  return {
    p2pkh: Ie(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Ie(new Uint8Array([0, 20]), t),
    p2tr: Ie(new Uint8Array([81, 32]), Bm(e))
  };
}
function b3(e) {
  const t = pt(e, Ds, "parentTransaction"), n = Ke(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && we("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let h = 0n;
    for (let w = 0; w < f; w++) h |= BigInt(p[w]) << BigInt(w * 8);
    return h;
  }
  function s(f, p) {
    const h = i(1)[0], w = h < 253 ? BigInt(h) : o(h === 253 ? 2 : h === 254 ? 4 : 8);
    return (h === 253 && w < 253n || h === 254 && w < 65536n || h === 255 && w < 4294967296n) && we(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && we(`funding ${p} exceeds its bound`), Number(w);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && we("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && we("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > xo || l > xo) && we("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && we("funding transaction has trailing bytes or witnesses");
  const u = Fi(n);
  return { raw: n, outputs: d, hash: u, txid: q(u.slice().reverse()) };
}
function v3(e, t) {
  B0(e);
  const n = Jh(e, "Bitcoin signingContext"), r = Jh(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && pt(r.parentTransaction, Ds, "parentTransaction"), Qh(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && we("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), x0.includes(n.network) || we("Bitcoin network is invalid"), pt(n.unsignedTransaction, 137, "unsignedTransaction"), pt(n.digest, 32, "digest", 32), n.digest !== t && we("Bitcoin context digest differs from request digest"), Qh(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), ey(r.amountSats, 1, Number(xo), "prevout amount"), pt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (pt(r.txid, 32, "parent txid", 32), ey(r.vout, 0, 4294967295, "prevout vout")), n;
}
function x3(e) {
  return Ie(...e.outputs.map((t) => Ie(Bc(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function k3(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && we("unsupported ECDSA Bitcoin type");
  const i = Ie(e.prevoutHashLe, lt(e.prevoutIndex)), o = Ie(new Uint8Array([r.length]), r), s = x3(e), a = t === "p2pkh" ? Ie(lt(2), new Uint8Array([1]), i, o, lt(e.sequence), new Uint8Array([e.outputs.length]), s, lt(e.locktime), lt(1)) : Ie(lt(2), Fi(i), Fi(lt(e.sequence)), i, o, Bc(n), lt(e.sequence), Fi(s), lt(e.locktime), lt(1));
  return q(Fi(a));
}
function S3(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function C0(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function $0(e, t, n) {
  return e <= 0n && we("transaction fee must be positive"), e > 10000n * BigInt(n) && we("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function U0(e, t, n, r) {
  const i = v3(e, t), o = E0(i.unsignedTransaction), s = Pa(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const b = i.prevout;
    c = b3(b.parentTransaction), (!Ji(o.prevoutHashLe, c.hash) || b.txid !== c.txid || b.vout !== o.prevoutIndex || b.vout >= c.outputs.length) && we("Legacy parent txid/outpoint/vout mismatch");
    const k = c.outputs[b.vout];
    (k.amountSats <= 0n || k.amountSats !== BigInt(b.amountSats) || q(k.scriptPubKey) !== b.scriptPubKey) && we("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== q(a) && we("prevout script does not match the selected key/type");
  const d = k3(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && we("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && we("selected BTC purpose point differs from selected key");
  const u = r ? [Pa(l.p2pkh).p2pkh, Pa(l.p2wpkh).p2wpkh, Pa(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((b, k) => u.some((S) => Ji(S, b.scriptPubKey)) ? [k] : []);
  f.length > 1 && we("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((b, k) => b + k.amountSats, 0n), w = S3(i.addressType, o.raw.length), y = $0(h, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Is(i.network, a),
      inputTxid: q(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: q(s.p2pkh),
      serializedScriptCode: `19${q(s.p2pkh)}`,
      outputs: o.outputs.map((b, k) => ({ index: k, address: Is(i.network, b.scriptPubKey), kind: b.kind, amountSats: b.amountSats, scriptPubKey: q(b.scriptPubKey), returned: f.includes(k) })),
      feeSats: h,
      vsize: w,
      rate: C0(h, w.min, w.max),
      highFeeWarning: y,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Vl(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function A3(e, t, n) {
  const r = pt(e, 71, "DER signature");
  r.length < 16 && we("DER signature must be 8..71 bytes"), pt(t, 32, "digest", 32);
  const i = Uf(n), o = Ke(r);
  try {
    const s = he.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !Ji(s.toBytes("der"), o) || !he.verify(o, Ke(t), i, { prehash: !1, lowS: !0, format: "der" })) && we("invalid strict low-S DER signature for selected point/digest");
  } catch {
    we("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function E3(e, t, n, r, i) {
  const o = U0(e, t, n, i), s = A3(r, o.digest, n), a = o.transaction, c = Uf(n), d = Ie(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = Ie(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = Ie(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && we("Legacy signed size closure failed");
  } else {
    const h = Ie(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = Ie(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && we("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && we("signed vsize is outside its conservative range");
  const p = $0(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: q(s),
    signedTransaction: q(l),
    weight: u,
    vsize: f,
    txid: Vl(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: Vl(l),
    feeSats: o.facts.feeSats,
    rate: C0(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Va = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function _3(e = Va) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const H0 = "11111111111111111111111111111111", L0 = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", I3 = "SysvarRecentB1ockHashes11111111111111111111", T3 = 2, P3 = 4, O3 = 3, B3 = 12;
function qn(e) {
  return { decoded: null, undecodedReason: e };
}
function z0(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function Hf(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function R3(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === T3 && t.length === 12 ? C3(e, t) : n === P3 && t.length === 4 ? $3(e) : qn("unsupported_instruction");
}
function C3(e, t) {
  if (e.length !== 2) return qn("unsupported_instruction");
  const n = Hf(e);
  if (!n) return qn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: z0(t, 4) }, undecodedReason: null };
}
function $3(e) {
  if (e.length !== 3) return qn("unsupported_instruction");
  const t = Hf(e);
  if (!t) return qn("unresolved_account");
  const [n, r, i] = t;
  return r !== I3 ? qn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function U3(e, t) {
  const n = t.length === 9 && t[0] === O3 && e.length === 3, r = t.length === 10 && t[0] === B3 && e.length === 4;
  if (!n && !r) return qn("unsupported_instruction");
  const i = Hf(e);
  if (!i) return qn("unresolved_account");
  const o = z0(t, 1);
  if (n) {
    const [l, u, f] = i;
    return { decoded: { kind: "spl-transfer", sourceTokenAccount: l, destinationTokenAccount: u, authority: f, amount: o }, undecodedReason: null };
  }
  const [s, a, c, d] = i;
  return {
    decoded: { kind: "spl-transfer-checked", sourceTokenAccount: s, mint: a, destinationTokenAccount: c, authority: d, amount: o, decimals: t[9] },
    undecodedReason: null
  };
}
function H3(e, t, n) {
  return e === H0 ? R3(t, n) : e === L0 ? U3(t, n) : qn("unsupported_program");
}
const L3 = 32, Xd = 512, Mo = 256, ty = 8, N0 = 3, M0 = /* @__PURE__ */ new Map([
  ["1", "Ethereum"],
  ["10", "OP Mainnet"],
  ["56", "BNB Smart Chain"],
  ["137", "Polygon"],
  ["8453", "Base"],
  ["42161", "Arbitrum One"],
  ["11155111", "Sepolia"],
  ["11155420", "OP Sepolia"],
  ["84532", "Base Sepolia"],
  ["421614", "Arbitrum Sepolia"]
]), D0 = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function K0(e) {
  return M0.has(e) ? [] : ["review.note.unknownChain"];
}
function F0(e) {
  const t = M0.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Cc(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function j0(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Ur(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = j0(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class ny extends Error {
}
function $c(e, t, n, r, i, o) {
  if (i > L3) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new ny(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) $c(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new ny(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => $c(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Ur(t, n) });
}
function z3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const V0 = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], q0 = [["token", "address"], ["amount", "uint256"]], N3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, M3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: V0 } }, D3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: V0 } }, K3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: q0 }
}, F3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: q0 }
};
function Do(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = z3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const ry = (1n << 256n) - 1n, j3 = (1n << 160n) - 1n;
function Jd(e, t, n, r, i) {
  const o = j0(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Ur("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function Gr(e) {
  return typeof e == "string" ? e : Ur("string", e);
}
function Qd(e, t, n) {
  return { label: e, value: Ur("uint256", t), time: "unix-seconds", notes: [n] };
}
function iy(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, N0 - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function oy(e, t, n, r) {
  return t.maxima <= N0 ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function V3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Do(e, t, N3)) {
    const s = Jd("review.field.permitAmount", n.value, ry, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        s.field,
        Qd("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Gr(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Ur("uint256", n.nonce) }
      ]
    };
  }
  const i = Do(e, t, M3);
  if (i || Do(e, t, D3)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = iy(s.map((c, d) => {
      const l = Cc(c) ? c : {}, u = Jd("review.field.permitTokenAmount", l.amount, j3, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: Gr(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: Ur("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: oy(
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        a,
        s.length,
        Qd("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Do(e, t, K3);
  if (o || Do(e, t, F3)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = iy(s.map((c, d) => {
      const l = Cc(c) ? c : {}, u = Jd("review.field.permitTokenAmount", l.amount, ry, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: Gr(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: oy(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        a,
        s.length,
        Qd("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Ur("uint256", n.nonce) }]
    };
  }
  return null;
}
function W0(e) {
  return e.length <= Xd ? { name: e } : { name: `${e.slice(0, Xd / 2)} … ${e.slice(-Xd / 4)}`, notes: ["review.note.pathShortened"] };
}
function el(e) {
  const { name: t, notes: n } = W0(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function q3(e, t) {
  const n = e, r = Cc(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: w0({ domain: r }),
    ...i
  }, s = Cr(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  $c(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((U) => U.name)), u = (U, H) => {
    if (!Object.hasOwn(r, U)) return [];
    const R = l.has(U), z = o.EIP712Domain.find((T) => T.name === U), K = R && z ? Ur(z.type, r[U]) : Gr(r[U]);
    return [{
      label: H,
      value: U === "chainId" ? F0(K) : K,
      notes: [...U === "chainId" ? K0(K) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Cc(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? $c(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const w = h.covered, y = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? V3(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const b = w.slice(0, ty).map((U) => U.type === "address" ? { ...el(U), elide: !0 } : el(U)), k = Math.max(0, w.length - ty) + y;
  k > 0 && b.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: k }] });
  const S = (U, H = 0) => {
    const R = Math.max(0, U.length - Mo) + H;
    return [
      ...U.slice(0, Mo).map(el),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, E = JSON.stringify(n, null, 2), $ = [
    { title: "review.group.typedDomain", fields: S(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: S(w, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Mo).map((U) => {
          const H = W0(U);
          return { label: "review.field.typedField", name: H.name, value: "", notes: ["review.note.notInTypedHash", ...H.notes ?? []] };
        }),
        ...d.length > Mo ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Mo }] }] : []
      ]
    }] : [],
    {
      title: "review.group.transaction",
      fields: [
        { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
        { label: "review.field.scheme", value: t.scheme },
        { label: "review.field.primaryType", value: n.primaryType },
        { label: "review.field.digest", value: `0x${t.digest}` }
      ]
    },
    {
      title: "review.group.exact",
      fields: [
        { label: "review.field.typedTypes", value: JSON.stringify(i, null, 2), raw: !0 },
        { label: "review.field.typedData", value: E, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(E).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: m?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: s, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...m ? m.summary : b,
      ...d.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: d.length }] }] : [],
      ...u("chainId", "review.field.chainId"),
      ...u("name", "review.field.domainName"),
      ...u("verifyingContract", "review.field.verifyingContract").map((U) => ({ ...U, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...m ? m.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...m ? { warnings: m.warnings } : {},
    details: $
  };
}
const sy = 3, ay = 3, W3 = 3;
function G0(e) {
  return e === H0 ? ["review.note.systemProgram"] : e === L0 ? ["review.note.tokenProgram"] : [];
}
function Ks(e) {
  return e.length / 2;
}
function Z0(e) {
  switch (e.kind) {
    case "system-transfer":
      return [
        { label: "review.field.from", value: e.source },
        { label: "review.field.to", value: e.destination },
        { label: "review.field.amount", value: e.lamports, native: "sol" }
      ];
    case "spl-transfer":
      return [
        { label: "review.field.fromTokenAccount", value: e.sourceTokenAccount },
        { label: "review.field.toTokenAccount", value: e.destinationTokenAccount },
        { label: "review.field.amount", value: e.amount, notes: ["review.note.baseUnits"] }
      ];
    case "spl-transfer-checked":
      return [
        { label: "review.field.fromTokenAccount", value: e.sourceTokenAccount },
        { label: "review.field.toTokenAccount", value: e.destinationTokenAccount },
        { label: "review.field.mint", value: e.mint },
        // The instruction encodes its decimals: the exact decimal amount, then the integer and the count.
        { label: "review.field.amount", value: e.amount, decimals: e.decimals }
      ];
  }
}
function G3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function cy(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ks(e.dataHex) }, "review.note.notDecoded"]
  };
}
function Z3(e, t) {
  const n = (r) => ({ label: r, index: t, value: "", heading: !0 });
  switch (e.kind) {
    case "system-transfer":
      return [
        n("review.field.transferSol"),
        { label: "review.field.amount", value: e.lamports, native: "sol" },
        { label: "review.field.to", value: e.destination, elide: !0 }
      ];
    case "spl-transfer":
      return [
        n("review.field.transferTokenNoMint"),
        { label: "review.field.amount", value: e.amount, notes: ["review.note.baseUnits"] },
        { label: "review.field.toTokenAccount", value: e.destinationTokenAccount, elide: !0 }
      ];
    case "spl-transfer-checked":
      return [
        n("review.field.transferToken"),
        { label: "review.field.amount", value: e.amount, decimals: e.decimals },
        { label: "review.field.toTokenAccount", value: e.destinationTokenAccount, elide: !0 },
        { label: "review.field.mint", value: e.mint, elide: !0 }
      ];
  }
}
function dy(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function Y3(e) {
  const t = Z0(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Uc = (e) => e.kind !== "system-advance-nonce";
function X3(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Uc(s.decoded) ? Y3(s.decoded) : dy(1) : [{ ...cy(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Uc(a) ? (t += 1, t <= sy ? Z3(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= ay ? [{ ...cy(s), elide: !0 }] : []);
  }), o = (s, a, c, d) => c > d ? [{ label: s, value: "", notes: [{ key: a, count: c - d }] }] : [];
  return [
    {
      label: "review.field.instructions",
      value: String(e.instructions.length),
      notes: [
        ...t > 0 ? [{ key: "review.note.transfersDecoded", count: t }] : [],
        ...r > 0 ? [{ key: "review.note.instructionsNotDecoded", count: r }] : []
      ]
    },
    ...i,
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, sy),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, ay),
    ...dy(n)
  ];
}
function J3(e) {
  return Uc(e) ? [
    { label: "review.field.instruction", value: G3(e) },
    ...Z0(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function Q3(e) {
  return e.map((t) => t.index).join(", ");
}
function eT(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ks(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: G0(e.programId) },
      ...t ? J3(t) : [],
      { label: "review.field.accountIndexes", value: Q3(e.accounts) },
      n
    ]
  };
}
function tT(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Uc(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: X3(e),
    // Any undecoded instruction, and any account loaded through an address table.
    undecoded: e.hasUndecodedContent,
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.messageFormat", value: e.version },
          { label: "review.field.scheme", value: "ed25519" },
          { label: "review.field.feePayer", value: e.feePayer },
          { label: "review.field.blockhashOrNonce", value: e.recentBlockhash }
        ]
      },
      {
        title: "review.group.accounts",
        fields: e.staticAccountKeys.map((n) => ({
          label: "review.field.account",
          index: n.index,
          value: n.address,
          notes: [
            ...n.signer ? ["review.note.signer"] : [],
            n.writable ? "review.note.writable" : "review.note.readOnly",
            ...G0(n.address)
          ]
        }))
      },
      ...e.instructions.map(eT),
      {
        title: "review.group.exact",
        fields: [{
          label: "review.field.message",
          value: e.messageHex,
          notes: [{ key: "review.note.bytes", count: e.messageLength }],
          raw: !0
        }]
      }
    ]
  };
}
function ql(e) {
  return D0.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Y0(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function X0(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function nT(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = X0(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= W3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const ly = ((1n << 256n) - 1n).toString();
function rT(e) {
  const t = e.decoded;
  if (!t || e.to === null) return null;
  const [n, r] = t.arguments;
  if (t.call === "transfer")
    return {
      kind: "review.kind.erc20Transfer",
      lead: [
        { label: "review.field.transferTo", value: n.value, elide: !0 },
        { label: "review.field.amount", value: r.value, notes: ["review.note.rawTokenUnits"] }
      ]
    };
  if (t.call === "approve") {
    const i = r.value === ly;
    return {
      kind: "review.kind.tokenApprove",
      warnings: i ? ["review.warning.tokenAuthorization", "review.warning.maximumApproval"] : ["review.warning.tokenAuthorization"],
      lead: [
        { label: "review.field.spender", value: n.value, elide: !0 },
        i ? { label: "review.field.approvalValue", value: r.value, shownAs: "review.value.maximum", notes: ["review.note.exactInDetails"] } : { label: "review.field.approvalValue", value: r.value }
      ]
    };
  }
  if (t.call === "increaseAllowance") {
    const i = r.value === ly;
    return {
      kind: "review.kind.tokenIncreaseAllowance",
      warnings: ["review.warning.tokenAuthorization"],
      lead: [
        { label: "review.field.spender", value: n.value, elide: !0 },
        i ? { label: "review.field.allowanceIncrease", value: r.value, shownAs: "review.value.maximumIncrease", notes: ["review.note.exactInDetails", "review.note.addedToAllowance"] } : { label: "review.field.allowanceIncrease", value: r.value, notes: ["review.note.rawTokenUnits", "review.note.addedToAllowance"] }
      ]
    };
  }
  return null;
}
function iT(e) {
  const t = { label: "review.field.chainId", value: F0(e.chainId), notes: K0(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [D0.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = rT(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, ql(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Y0(e), elide: !0 }, ql(e), ...nT(e), t] };
}
function oT(e, t) {
  const n = Cr(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = iT(e);
  return {
    kind: i,
    signer: { label: "review.field.signingAddress", value: n, elide: !0 },
    summary: o,
    undecoded: e.blindSigning,
    ...s ? { warnings: s } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
          { label: "review.field.scheme", value: t.scheme },
          { label: "review.field.type", value: e.type },
          { label: "review.field.chainId", value: e.chainId },
          Y0(e),
          ql(e),
          { label: "review.field.nonce", value: e.nonce },
          { label: "review.field.gas", value: e.gas },
          ...r("review.field.gasPrice", e.gasPrice),
          ...r("review.field.maxFeePerGas", e.maxFeePerGas),
          ...r("review.field.maxPriorityFeePerGas", e.maxPriorityFeePerGas)
        ]
      },
      ...e.decoded ? [{
        title: "review.group.call",
        fields: [
          { label: "review.field.call", value: e.decoded.signature },
          ...e.selector === null ? [] : [{ label: "review.field.selector", value: e.selector }],
          ...X0(e)
        ]
      }] : [],
      {
        title: "review.group.exact",
        fields: [
          {
            label: "review.field.calldata",
            value: e.calldata,
            notes: [{ key: "review.note.bytes", count: e.calldataBytes }, ...e.blindSigning ? ["review.note.notDecoded"] : []],
            raw: e.calldata !== "0x"
          },
          {
            label: "review.field.unsignedTransaction",
            value: e.unsignedTransactionHex,
            notes: [{ key: "review.note.bytes", count: Ks(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function J0(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function sT(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = J0(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
  return {
    kind: "review.kind.bitcoinTransfer",
    signer: { label: "review.field.signingAddress", value: e.spendingAddress, elide: !0 },
    summary: [
      ...i,
      { label: "review.field.fee", value: n(e.feeSats), native: "btc", unit: "base", secondary: e.feeRate },
      { label: "review.field.netLeaving", value: n(e.netLeavingSats), native: "btc", unit: "symbol" },
      ...o,
      r
    ],
    // Every byte is parsed by the bounded verifier; nothing here is blind.
    undecoded: !1,
    ...e.highFeeWarning ? { warnings: ["review.warning.highFee"] } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.scheme", value: t.scheme },
          ...e.internalKeyXOnly ? [{ label: "review.field.internalKey", value: e.internalKeyXOnly }] : [],
          { label: "review.field.outputKey", value: e.outputKeyXOnly },
          { label: "review.field.network", value: e.network, notes: ["review.note.networkNotChainProof"] },
          { label: "review.field.input", value: `${e.inputTxid}:${e.inputVout}` },
          { label: "review.field.inputAmount", value: n(e.inputAmountSats), native: "btc" },
          ...e.outputs.flatMap((s, a) => [
            { label: "review.field.outputIndexed", index: a + 1, value: s.address, notes: [s.sameKey ? "review.note.sameKeyReturn" : "review.note.recipient"] },
            { label: "review.field.outputAmountIndexed", index: a + 1, value: n(s.amountSats), native: "btc" }
          ]),
          { label: "review.field.fee", value: n(e.feeSats), native: "btc" },
          { label: "review.field.feeRate", value: e.feeRate },
          { label: "review.field.signedVsize", value: String(e.signedVsize), notes: ["review.note.vbytes"] },
          { label: "review.field.netLeaving", value: n(e.netLeavingSats), native: "btc" },
          {
            label: "review.field.sequence",
            value: `0x${e.sequence.toString(16).padStart(8, "0")}`,
            notes: [e.signalsRbf ? "review.note.rbfSignals" : "review.note.rbfDoesNotSignal"]
          },
          { label: "review.field.locktime", value: String(e.locktime) },
          { label: "review.field.unsignedTxid", value: e.unsignedTxid },
          { label: "review.field.digest", value: t.digest }
        ]
      },
      {
        title: "review.group.exact",
        fields: [
          {
            label: "review.field.unsignedTransaction",
            value: e.unsignedTransaction,
            notes: [{ key: "review.note.bytes", count: Ks(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const uy = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function aT(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = J0(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
  return {
    kind: i ? "review.kind.bitcoinLegacyTransfer" : "review.kind.bitcoinNativeTransfer",
    signer: { label: "review.field.signingAddress", value: e.spendingAddress, elide: !0 },
    summary: [
      ...d,
      { label: "review.field.fee", value: n(e.feeSats), native: "btc", unit: "base", secondary: o },
      { label: a, value: n(e.netLeavingSats), native: "btc", unit: "symbol" },
      // Which shared receiving index "this wallet account" is, on the first screen,
      // in the same "#i · path" form as the other protected seed-wallet reviews.
      ...t.boundary.kind === "account" ? [{ label: "review.field.walletAccount", value: `#${t.boundary.index} · ${t.boundary.path}` }] : [],
      ...l,
      { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }
    ],
    // Every byte, including the Legacy funding transaction, is parsed by the bounded verifier.
    undecoded: !1,
    ...e.highFeeWarning ? { warnings: ["review.warning.highFee"] } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.addressType", value: e.addressType, notes: [uy[e.addressType]] },
          { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
          ...t.boundary.kind === "account" ? [
            { label: "review.field.walletAccount", value: `#${t.boundary.index}` },
            { label: "review.field.derivationPath", value: t.boundary.path }
          ] : [],
          { label: "review.field.scheme", value: t.scheme },
          { label: "review.field.network", value: e.network, notes: ["review.note.networkNotChainProof"] },
          { label: "review.field.input", value: `${e.inputTxid}:${e.inputVout}` },
          { label: "review.field.inputAmount", value: n(e.inputAmountSats), native: "btc", notes: u },
          ...e.outputs.flatMap((f) => [
            {
              label: "review.field.outputIndexed",
              index: f.index + 1,
              value: f.address,
              notes: [uy[f.kind], f.returned ? c : "review.note.recipient"]
            },
            { label: "review.field.outputAmountIndexed", index: f.index + 1, value: n(f.amountSats), native: "btc" }
          ]),
          { label: "review.field.fee", value: n(e.feeSats), native: "btc" },
          { label: "review.field.feeRateRange", value: o },
          { label: "review.field.vsizeRange", value: `${e.vsize.min} – ${e.vsize.max}`, notes: ["review.note.vbytes", "review.note.sizeRange"] },
          { label: "review.field.returnAmount", value: n(e.returnedSats), native: "btc" },
          { label: a, value: n(e.netLeavingSats), native: "btc" },
          {
            label: "review.field.sequence",
            value: `0x${e.sequence.toString(16).padStart(8, "0")}`,
            notes: [e.signalsRbf ? "review.note.rbfSignals" : "review.note.rbfDoesNotSignal"]
          },
          { label: "review.field.locktime", value: String(e.locktime) },
          { label: "review.field.sighashType", value: "SIGHASH_ALL (0x01)" },
          { label: "review.field.digestAlgorithm", value: i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all" },
          { label: "review.field.digest", value: t.digest },
          {
            label: "review.field.unsignedTemplateHash",
            value: e.unsignedTemplateHash,
            notes: [i ? "review.note.notFinalTxid" : "review.note.finalTxidUnchanged"]
          },
          ...e.parent ? [{ label: "review.field.parentTxid", value: e.parent.txid }] : []
        ]
      },
      {
        title: "review.group.exact",
        fields: [
          {
            label: "review.field.unsignedTransaction",
            value: e.unsignedTransaction,
            notes: [{ key: "review.note.bytes", count: Ks(e.unsignedTransaction) }],
            raw: !0
          },
          // Legacy's script is checked against the funding transaction; Native's is only the requested form.
          i ? { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey, notes: ["review.note.scriptFromParent"] } : { label: "review.field.requestedPrevoutScript", value: e.prevoutScriptPubKey, notes: ["review.note.requestedNativeScript"] },
          ...i ? [] : [{ label: "review.field.scriptCode", value: e.serializedScriptCode }],
          ...e.outputs.map((f) => ({ label: "review.field.outputScriptIndexed", index: f.index + 1, value: f.scriptPubKey })),
          ...e.parent ? [{
            label: "review.field.parentTransaction",
            value: e.parent.transaction,
            notes: [{ key: "review.note.bytes", count: e.parent.byteLength }],
            raw: !0
          }] : []
        ]
      }
    ]
  };
}
const cT = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Go(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = cT[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Q0 extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Oa = 1232, fy = 64, Ko = 32, dT = 32, py = 128, hy = 256;
function Ve(e, t) {
  throw new Q0(e, t);
}
function yy(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function lT(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function uT(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Ve("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Ve("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Ve("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Ve("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class fT {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && Ve("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && Ve("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = uT(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function ev(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) ev(t);
    Object.freeze(e);
  }
  return e;
}
function pT(e, t) {
  e instanceof Uint8Array || Ve("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ko) && Ve("invalid_input", "expected public key must be 32 bytes"), e.length > Oa - 1 - fy && Ve("packet_too_large", `message of ${e.length} bytes cannot fit a ${Oa}-byte transaction`);
  const n = new Uint8Array(e), r = Go(new Uint8Array(t)), i = new fT(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & py) !== 0) {
    const R = o & ~py;
    R !== 0 && Ve("unsupported_version", `Solana message version ${R} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ko, "account keys"), f = Array.from({ length: l }, (R, z) => Go(u.subarray(z * Ko, (z + 1) * Ko))), p = Go(i.take(dT, "recent blockhash")), h = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const z = i.u8("instruction program id index"), K = i.take(i.compactU16("instruction account count"), "instruction account indexes"), T = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: z, accountIndexes: K, data: T });
  }
  const w = [];
  if (s === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const z = i.take(Ko, "address table key"), K = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), T = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: z, writableIndexes: K, readonlyIndexes: T });
    }
  i.remaining !== 0 && Ve("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && Ve("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Ve("invalid_header", "header leaves no writable signer to pay the fee");
  let y = 0, m = 0;
  for (const R of w)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && Ve("invalid_address_table_lookup", "an address table lookup loads no account"), y += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const b = l + y + m;
  b > hy && Ve("invalid_address_table_lookup", `message addresses ${b} accounts; the limit is ${hy}`);
  for (const R of h) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && Ve("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const z of R.accountIndexes)
      z >= b && Ve("invalid_account_index", `instruction account index ${z} is outside the message's ${b} accounts`);
  }
  const k = lT(a) + a * fy + n.length;
  k > Oa && Ve("packet_too_large", `signed transaction would be ${k} bytes; the limit is ${Oa}`);
  const S = f.indexOf(r);
  (S === -1 || S >= a) && Ve("signer_not_required", "the expected key is not a required signer of this message");
  const E = f.map((R, z) => ({
    index: z,
    address: R,
    signer: z < a,
    writable: z < a ? z < a - c : z < l - d
  })), $ = w.map((R) => ({
    accountKey: Go(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), U = (R) => {
    if (R < l) return { source: "static", ...E[R] };
    const z = R - l < y;
    let K = R - l - (z ? 0 : y);
    for (const [T, I] of $.entries()) {
      const x = z ? I.writableIndexes : I.readonlyIndexes;
      if (K < x.length)
        return { source: "lookup", index: R, lookupIndex: T, accountKey: I.accountKey, tableIndex: x[K], writable: z };
      K -= x.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, H = h.map((R, z) => {
    const K = f[R.programIdIndex], T = Array.from(R.accountIndexes, U);
    return {
      index: z,
      programIdIndex: R.programIdIndex,
      programId: K,
      accounts: T,
      dataHex: yy(R.data),
      ...H3(K, T, R.data)
    };
  });
  return ev({
    version: s,
    messageHex: yy(n),
    messageLength: n.length,
    transactionLength: k,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: S, address: r, isFeePayer: S === 0 },
    staticAccountKeys: E,
    recentBlockhash: p,
    instructions: H,
    addressTableLookups: $,
    hasUndecodedContent: $.length > 0 || H.some((R) => R.decoded === null)
  });
}
function Sr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function Ba(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function si(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new g("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function Lf(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) Lf(t);
    Object.freeze(e);
  }
  return e;
}
function zf(e, t) {
  if (ja(e), t && typeof t == "object") {
    const n = t.release;
    ja(n), n && typeof n == "object" && ja(n.signingContext);
  }
}
function tv(e) {
  const t = Sr(e, "sign request");
  w3(t), zf(t.signingContext, t.context), Nt(t);
  const n = Sr(structuredClone(t), "sign request");
  si(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Sr(n.material, "material");
  si(r, ["name", "envelope"], "material");
  const i = Sr(r.envelope, "envelope");
  si(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = lf(n.context);
  si(Sr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = Du(n.scheme);
  } catch {
    throw new g("invalid_payload", "unsupported signing scheme");
  }
  const a = Sr(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && pd(a), Lf({
    material: {
      name: Ba(r.name, "material.name"),
      envelope: {
        ciphertext: Ba(i.ciphertext, "envelope.ciphertext"),
        nonce: Ba(i.nonce, "envelope.nonce"),
        wrap_meta: Ba(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function it() {
  throw new g("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function Wl(e, t, n) {
  zf(e.signingContext, e.context), uf({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && it();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && it();
  const o = xt(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? wf(e, o) : void 0;
  s && s.publicKey !== n && it();
  const a = Kr(e.signingContext);
  if (si(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Kr(e.signingContext)) {
    const c = s ? Va.hdInputTypes : Va.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Va.ecdsaReturnTypes.includes(f)) || it();
    const d = Sr(r.signingKey, "sign context.release.signingKey");
    si(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Sr(r.sandboxCohort, "sign context.release.sandboxCohort");
    si(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== Nu(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== _e.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && it();
    const u = l.manifestHash.slice(7);
    J(Q(u)) !== u && it(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && it();
  }
  if (i) {
    const c = pd(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && it();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && it();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || le(r.signingContext) !== le(e.signingContext)) && it();
}
function hT(e) {
  return zf(e.signingContext, e.context), ne(new TextEncoder().encode(sd(e.context)));
}
function wy(e, t) {
  if (Du(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === Mu ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === ys ? X("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Qc ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function yT(e, t) {
  const n = pd(e.signingContext);
  Wl(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = pT(Au(n.messageHex), $t(t));
  } catch (i) {
    throw i instanceof Q0 ? new g("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && it(), { payload: { kind: "message", messageHex: r.messageHex }, review: tT(r) };
}
function wT(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && it(), Kr(r)) {
    if (e.scheme !== pc) throw new g("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = U0(r, r.digest, t, n?.bitcoinReturnKeys);
    return Wl(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: wy(e.scheme, t),
      review: aT(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = l3(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== ys)
      throw new g("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === ys)
      throw new g("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Qc && e.scheme !== pc)
      throw new g("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = T0(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return Wl(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${wy(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: oT(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: sT(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...gT(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function gT(e, t) {
  if (e === void 0) return {};
  try {
    const n = q3(e, t);
    return nb(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function nv(e) {
  const t = xt(e.material.envelope), n = jr(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? wf(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  u3(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? yT(e, o) : wT(e, o, r);
  if (r && !Kr(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Cr(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && it(), s.display = `${X("review.field.walletAccount")}: ${a}
${X("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function mT(e) {
  const t = tv(e), { unpacked: n, recordContext: r, content: i } = nv(t), o = hT(t);
  return Lf({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: wf(t, n.recordMetadata) } : {} });
}
async function rv(e, t, n, r = !0) {
  const i = tv(e.request), o = nv(i);
  (!e.verified || le(e.verified.payload) !== le(o.content.payload)) && it();
  const s = await fo(n, t);
  return _c({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), go([i.context]), r && (o.hd ? await ad({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Kr(i.signingContext) && await iv(o, t, () => {
  })), { request: i, ...o };
}
async function gy(e, t, n) {
  return (await rv(e, t, n)).content;
}
async function iv(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && it();
  const i = await wn(e.unpacked.sealed, t, r);
  try {
    return q(he.getPublicKey(i, !0)) !== r.publicKey && it(), n(i);
  } finally {
    i.fill(0);
  }
}
async function my(e, t, n, r) {
  const i = await rv(e, t, n, !Kr(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (Kr(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new g("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), go([o.context]);
      const h = gs(p, u, o.scheme);
      return E3(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? ad({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : iv(i, t, f);
  }
  return d ? YE({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? LA(a.sealed, t, c, s.payload.messageHex) : HA(a.sealed, t, c, s.payload.digest, o.scheme);
}
function ov(e, t = e.label) {
  return {
    title: e.title,
    subtitle: e.subtitle,
    ...e.body !== void 0 ? { body: e.body } : {},
    ...e.details ? { details: e.details } : {},
    ...e.review ? { review: e.review } : {},
    ...e.reviewSession !== void 0 ? { reviewSession: e.reviewSession } : {},
    confirmLabel: t
  };
}
function bT(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function Gl(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function ai(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Re(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new g("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new g("invalid_payload", `${t} must be a text spec`);
}
function vT(e) {
  const t = Gl(e, "details");
  if (!Array.isArray(t.rows)) throw new g("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = Gl(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new g("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = ai(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new g("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new g("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => ai(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: ai(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function xT(e) {
  try {
    return nb(e);
  } catch (t) {
    throw new g("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function kT(e) {
  const t = Gl(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new g("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new g("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : Q(t.challenge);
  return {
    title: ai(t.title, "prompt.title"),
    subtitle: ai(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: ai(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: vT(t.details) } : {},
    ...t.review !== void 0 ? { review: xT(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: ai(t.label, "prompt.label")
  };
}
const by = 320, vy = 220, ST = 6e4, AT = 1e3;
function ET(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < by || e.frameHeight < vy)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > ST && n.push("parent frame visibility is stale"), (r.frameWidth < by || r.frameHeight < vy) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function xy(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Zr(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Li(e) {
  const t = Zr(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function tl(e) {
  return typeof e == "boolean" ? e : void 0;
}
function _T(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function IT(e) {
  if (!e) return;
  const t = xy(e.value);
  if (!t) return;
  const n = xy(t.frame) ?? t, r = Zr(n.frameWidth) ?? Zr(n.width), i = Zr(n.frameHeight) ?? Zr(n.height), o = Zr(n.intersectionRatio), s = tl(n.visibleByIntersectionObserver) ?? tl(n.isVisible) ?? tl(n.visible), a = Zr(n.opacity), c = _T(n.pointerEvents), d = Li(t.sampledAt) ?? Li(t.measuredAt) ?? Li(t.timestamp) ?? Li(n.sampledAt) ?? Li(n.measuredAt) ?? Li(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + AT))
    return {
      frameWidth: r,
      frameHeight: i,
      intersectionRatio: o,
      visibleByIntersectionObserver: s,
      opacity: a,
      pointerEvents: c,
      ageMs: Math.max(0, l - d)
    };
}
function st(e) {
  const t = e.visibilityTarget ?? document.body ?? document.documentElement;
  let n = { ratio: 0, visible: !1 }, r = !1, i = !1, o, s;
  const a = () => ({
    documentVisible: document.visibilityState === "visible",
    documentFocused: typeof document.hasFocus == "function" ? document.hasFocus() : !1,
    frameWidth: window.innerWidth,
    frameHeight: window.innerHeight,
    intersectionRatio: n.ratio,
    visibleByIntersectionObserver: n.visible,
    uiShowPending: e.uiShowPending(),
    embedded: window.parent !== window,
    parent: IT(e.parentSurface?.())
  }), c = (h) => {
    const w = a(), y = ET(w, { requireFocus: h });
    if (!y.ok) throw new g(y.code, y.detail, !0);
    if (e.requireParentSurface && w.embedded && (y.warnings?.length ?? 0) > 0)
      throw new g("sandbox_not_visible", y.warnings[0], !0);
    for (const m of y.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
  }, d = () => c(!0), l = new Promise((h, w) => {
    o = h, s = w;
  }), u = () => {
    if (!(i || r)) {
      i = !0;
      try {
        c(!1), o();
      } catch (h) {
        s(h);
      }
    }
  }, f = typeof IntersectionObserver > "u" ? null : new IntersectionObserver(
    (h) => {
      const w = h[0], y = w?.isVisible;
      n = w ? {
        ratio: w.intersectionRatio,
        visible: y === void 0 ? w.intersectionRatio >= 0.99 : y === !0
      } : { ratio: 0, visible: !1 }, u();
    },
    {
      threshold: [0, 0.99, 1],
      trackVisibility: !0,
      delay: 100
    }
  );
  f?.observe(t);
  const p = setTimeout(u, 250);
  return {
    ready: l,
    assertCurrent: d,
    dispose: () => {
      r || (r = !0, clearTimeout(p), f?.disconnect());
    }
  };
}
function sv(e) {
  const t = e.tier === "R2" && e.policy.strictApprovals ? "R3" : e.tier, n = e.vaultState !== "unlocked";
  return t === "R1" ? {
    tier: e.tier,
    effectiveTier: t,
    confirm: !1,
    passkey: n ? "unlock" : "none",
    renewOnSuccess: !0
  } : n ? {
    tier: e.tier,
    effectiveTier: t,
    confirm: !0,
    passkey: "unlock",
    renewOnSuccess: t !== "R3"
  } : {
    tier: e.tier,
    effectiveTier: t,
    confirm: !0,
    passkey: t === "R3" ? "uv" : "none",
    renewOnSuccess: t !== "R3"
  };
}
async function TT(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await ui(t, e.vmk, n);
    return { envelope: fi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function PT(e) {
  const t = Qn(e.curve), n = UA(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await ui(r, e.vmk, i);
    return {
      envelope: fi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: mc(n.publicKey) } : Cr(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function Nf(e) {
  return (e?.kind ?? "static") === "static";
}
function OT(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: lf(n.context)
  };
}
function av(e) {
  const t = e[0]?.context.display;
  if (!t) throw new g("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Ih(e[0].context), r = ky(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Ih(s.context) !== n)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (ky(s.context) !== r)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = xt(s.material.envelope), c = a?.kind ?? "static";
    if (!i.has(`${s.material.name}:${c}`))
      throw new g("invalid_context", "signed display block does not cover every release item");
  }
  const o = e[0].context;
  return {
    display: t,
    recipient: {
      agentFingerprint: o.agent?.fingerprint,
      grantId: o.grantId
    }
  };
}
function ky(e) {
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  return le({ agent: e.agent, grantId: e.grantId });
}
async function BT(e) {
  if (e.items.length === 0) throw new g("invalid_payload", "approveRelease requires at least one item");
  const t = av(e.items), n = await fo(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    _c({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  go(r, e.now);
  const i = await ZE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    _c({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), go(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = xt(a.material.envelope);
    if (!Nf(d)) throw new g("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await $A(
        c,
        e.vmk,
        GE(a.context),
        jr(a.material.name, d),
        await WE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await vs(r, o), { blindBoxes: s };
}
const Sy = "vault-signing-policy-downgrade", RT = `avibe:vault:signing-policy-downgrade:v1
`, ji = 65536, CT = /^[A-Za-z0-9_-]{1,80}$/, Ay = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function ce(e) {
  throw new g("policy_context_invalid", e);
}
function Ir(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ce(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ce(`${n} has missing or unknown fields`), r;
}
function Zl(e, t) {
  return (typeof e != "string" || e.length === 0) && ce(`${t} must be a nonempty string`), e;
}
function nl(e, t) {
  return (typeof e != "string" || !CT.test(e)) && ce(`${t} is not a valid ID`), e;
}
function Tr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ce("noncanonical policy base64");
  const r = Q(e);
  return (r.length < t || r.length > n || J(r) !== e) && ce("policy base64 length or padding is invalid"), r;
}
const $T = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function UT(e) {
  let t = 0n;
  for (const i of e) {
    const o = $T.indexOf(i);
    o < 0 && ce("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Ey = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function _y(e, t, n) {
  (!e.startsWith(`bc1${Ey[t]}`) || e.length !== (n === 20 ? 42 : 62)) && ce("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Ey.indexOf(c);
    return d < 0 && ce("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && ce("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return Il("bc", t, a) !== e && ce("invalid witness address checksum"), a;
}
function HT(e, t) {
  if (e === null) return null;
  const n = Zl(e, `addresses.${t}`);
  if (n.length > 128 && ce("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Om(n.slice(2))}` !== n) && ce("noncanonical EIP-55 address");
  else if (t === "btc_segwit") _y(n, 0, 20);
  else if (t === "btc_taproot") _y(n, 1, 32);
  else {
    const r = UT(n);
    t === "solana" ? (r.length !== 32 || Go(r) !== n) && ce("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Tm(r.slice(0, 21)) !== n) && ce("invalid mainnet P2PKH address");
  }
  return n;
}
function LT(e) {
  return RT + le(e);
}
function cv(e) {
  return ne(new TextEncoder().encode(LT(e)));
}
function Hr(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || ce("invalid policy expiry"), n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new g("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function dv(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > ji) && ce("policy context exceeds its size bound"), Nt(e);
    const o = Ir(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Sy) && ce("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && ce("policy origin or RP does not match this sandbox");
    const s = Zl(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && ce("policy expiry must be an exact UTC millisecond date"), Tr(o.nonce, 32, 32);
    const c = Ir(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && ce("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && ce("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && ce("invalid identity digest");
    const d = Ir(c.addresses, Ay, "addresses"), l = Object.fromEntries(Ay.map((y) => [y, HT(d[y], y)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && ce("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && ce("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && ce("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && ce("ordinary keys cannot carry an HD account");
      const y = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !y && !m && ce("invalid ordinary key address set"), y && c.protection === "protected" && !_3(r) && ce("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Ir(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && ce("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && ce("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((y) => {
      const m = Ir(y, ["factorId", "credentialId"], "factor"), b = nl(m.factorId, "factorId");
      Tr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (b <= p || f.has(k)) && ce("policy factors must have unique credentials and sorted unique IDs"), p = b, f.add(k), { factorId: b, credentialId: k };
    }), w = {
      v: 1,
      purpose: Sy,
      challengeId: nl(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: nl(c.secretId, "secretId"),
        name: Zl(c.name, "name"),
        protection: c.protection,
        signerKind: c.signerKind,
        account: c.account,
        accountName: c.accountName,
        addresses: l,
        identitySha256: c.identitySha256
      },
      change: { field: "always_ask", from: !0, to: !1, revision: u.revision },
      factors: h
    };
    return new TextEncoder().encode(le(w)).length > ji && ce("policy context exceeds its UTF-8 size bound"), Hr(w, n), w;
  } catch (i) {
    if (i instanceof g) throw i;
    ce("policy context is not canonical JSON");
  }
}
function zT(e, t) {
  return dv(Ir(e, ["context"], "payload").context, t);
}
function NT(e) {
  const t = Hr(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(cv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array(Tr(r.credentialId, 1, 1023)).buffer }))
  };
}
function Iy(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Yl(e, t) {
  try {
    const n = Ir(e, ["id", "rawId", "type", "response"], "assertion"), r = Tr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Iy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && ce("assertion does not identify a frozen factor");
    const i = Ir(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Tr(i.clientDataJSON, 1, ji), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Iy(cv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && ce("assertion client data does not bind this policy context");
    const a = Tr(i.authenticatorData, 37, ji), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && ce("assertion RP or UP/UV flags are invalid"), Tr(i.signature, 1, ji), i.userHandle !== null && Tr(i.userHandle, 0, ji), Hr(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "policy_context_invalid" ? n : new g("authorization_result_invalid", "invalid policy assertion");
  }
}
async function MT(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: NT(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Yl(Oo(n), e);
}
const Ty = "vault-standard-reveal", DT = `avibe:vault:standard-reveal:v1
`, Vi = 65536, KT = 128, FT = /^[A-Za-z0-9_-]{1,80}$/, jT = /^[0-9a-f]{64}$/, VT = /[\u0000-\u001f\u007f]/;
function He(e) {
  throw new g("standard_reveal_context_invalid", e);
}
function eo(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && He(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && He(`${n} has missing or unknown fields`), r;
}
function rl(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || VT.test(e)) && He(`${t} must be a valid nonempty label`), e;
}
function il(e, t) {
  return (typeof e != "string" || !FT.test(e)) && He(`${t} is not a valid ID`), e;
}
function Pr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && He("noncanonical base64");
  const r = Q(e);
  return (r.length < t || r.length > n || J(r) !== e) && He("base64 length or padding is invalid"), r;
}
function qT(e) {
  return DT + le(e);
}
function lv(e) {
  return ne(new TextEncoder().encode(qT(e)));
}
function mn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || He("invalid reveal expiry"), n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new g("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function uv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Vi) && He("reveal context exceeds its size bound"), Nt(e);
    const i = eo(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Ty) && He("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && He("reveal origin or RP does not match this sandbox");
    const o = rl(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && He("reveal expiry must be an exact UTC millisecond date"), Pr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !jT.test(i.recipientPublicKeySha256)) && He("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = eo(i.target, ["secretId", "name", "fields"], "target"), c = il(a.secretId, "target.secretId"), d = rl(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > KT) && He("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const b = rl(y, `target.fields[${m}]`, 128);
      return b <= l && He("target.fields must be strictly sorted and unique"), l = b, b;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && He("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = eo(y, ["factorId", "credentialId"], "factor"), b = il(m.factorId, "factorId");
      Pr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (b <= p || f.has(k)) && He("reveal factors must have unique credentials and sorted unique IDs"), p = b, f.add(k), { factorId: b, credentialId: k };
    }), w = {
      v: 1,
      purpose: Ty,
      challengeId: il(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(le(w)).length > Vi && He("reveal context exceeds its UTF-8 size bound"), mn(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    He("reveal context is not canonical JSON");
  }
}
function WT(e, t) {
  return uv(eo(e, ["context"], "payload").context, t);
}
function GT(e) {
  const t = mn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(lv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Pr(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Py(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Xl(e, t) {
  try {
    const n = eo(e, ["id", "rawId", "type", "response"], "assertion"), r = Pr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Py(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && He("assertion does not identify a frozen factor");
    const i = eo(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Pr(i.clientDataJSON, 1, Vi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Py(lv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && He("assertion client data does not bind this reveal context");
    const a = Pr(i.authenticatorData, 37, Vi), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && He("assertion RP or UP/UV flags are invalid"), Pr(i.signature, 1, Vi), i.userHandle !== null && Pr(i.userHandle, 0, Vi), mn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_reveal_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function ZT(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: GT(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Xl(Oo(n), e);
}
const Oy = "vault-standard-upgrade", YT = `avibe:vault:standard-upgrade:v1
`, qi = 65536, fv = 128, XT = 300 * 1e3, JT = /^[A-Za-z0-9_-]{1,80}$/, QT = /^[0-9a-f]{64}$/, e8 = /[\u0000-\u001f\u007f]/, t8 = /^[A-Za-z_][A-Za-z0-9_]*$/, pv = /^[a-z][a-z0-9_]{0,63}$/;
let De = null;
const ko = /* @__PURE__ */ new Map();
let Fr = 0;
function zi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade session cancelled", !0);
}
function Wn(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    De === e && (De = null), ko.get(e.id) === e && ko.delete(e.id);
  }
}
function Mf(e = "upgrade session cancelled") {
  for (const t of [...ko.values()])
    Wn(t, e);
}
rd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    De && (De.unlockingWrapMeta === null || !Nr(De.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Wn(De, "vault root changed"));
    for (const r of [...ko.values()])
      (!r.authorized || !Nr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Wn(r, "vault root changed"));
    n && (Fr += 1);
    return;
  }
  Fr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  De && Wn(De, t), Mf(t);
});
function Oe(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function bn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Oe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Oe(`${n} has missing or unknown fields`), r;
}
function os(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || e8.test(e)) && Oe(`${t} must be a valid nonempty label`), e;
}
function hi(e, t) {
  return (typeof e != "string" || !JT.test(e)) && Oe(`${t} is not a valid ID`), e;
}
function _t(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Oe("noncanonical base64");
  const r = Q(e);
  return (r.length < t || r.length > n || J(r) !== e) && Oe("base64 length or padding is invalid"), r;
}
function n8(e) {
  return YT + le(e);
}
function Df(e) {
  return ne(new TextEncoder().encode(n8(e)));
}
function Jt(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Oe("invalid upgrade expiry"), n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function hv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > qi) && Oe("upgrade context exceeds its size bound"), Nt(e);
    const i = bn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Oy) && Oe("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Oe("upgrade origin or RP does not match this sandbox");
    const o = os(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Oe("upgrade expiry must be an exact UTC millisecond date"), _t(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !QT.test(i.recipientPublicKeySha256)) && Oe("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = bn(i.target, ["secretId", "name", "fields"], "target"), c = hi(a.secretId, "target.secretId"), d = os(a.name, "target.name", 256);
    t8.test(d) || Oe("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > fv) && Oe("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const b = os(y, `target.fields[${m}]`, 64);
      return pv.test(b) || Oe(`target.fields[${m}] is not a valid field name`), b <= l && Oe("target.fields must be strictly sorted and unique"), l = b, b;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Oe("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = bn(y, ["factorId", "credentialId"], "factor"), b = hi(m.factorId, "factorId");
      _t(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (b <= p || f.has(k)) && Oe("upgrade factors must have unique credentials and sorted unique IDs"), p = b, f.add(k), { factorId: b, credentialId: k };
    }), w = {
      v: 1,
      purpose: Oy,
      challengeId: hi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(le(w)).length > qi && Oe("upgrade context exceeds its UTF-8 size bound"), Jt(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Oe("upgrade context is not canonical JSON");
  }
}
function r8(e, t, n = Date.now()) {
  const r = bn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = hi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = hv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function i8(e) {
  const t = bn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = hi(t.upgradeSessionId, "upgradeSessionId"), r = hi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > fv)
    throw new g("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = bn(o, ["field", "name", "blindBox"], `items[${s}]`), c = os(a.field, `items[${s}].field`, 64);
    pv.test(c) || Oe(`items[${s}].field is invalid`);
    const d = os(a.name, `items[${s}].name`, 320), l = bn(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== uo)
      throw new g("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return _t(l.enc, 32, 32), _t(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: uo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function o8(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: hi(t.upgradeSessionId, "upgradeSessionId") };
}
function By(e) {
  const t = bn(e, ["credentialId", "prfSalt"], "prfUnlock");
  return _t(t.credentialId, 1, 1023), _t(t.prfSalt, 16, 128), {
    credentialId: t.credentialId,
    prfSalt: t.prfSalt
  };
}
function Jl(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function s8(e) {
  const t = Jt(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Df(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(_t(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function ss(e, t) {
  try {
    const n = bn(e, ["id", "rawId", "type", "response"], "assertion"), r = _t(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Jl(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Oe("assertion does not identify a frozen factor");
    const i = bn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = _t(i.clientDataJSON, 1, qi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Jl(Df(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Oe("assertion client data does not bind this upgrade context");
    const a = _t(i.authenticatorData, 37, qi), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Oe("assertion RP or UP/UV flags are invalid"), _t(i.signature, 1, qi), i.userHandle !== null && _t(i.userHandle, 0, qi), Jt(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function a8(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: s8(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: ss(Oo(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = Jt(e), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = _t(n.prfSalt, 16, 128), s = await xc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    Df(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: ss(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function c8(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function d8(e) {
  const t = { name: e.name, kind: "static" }, n = await ui(e.plaintext, e.vmk, t), r = fi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = xt(i);
    if (o = await wn(
      s.sealed,
      e.vmk,
      jr(e.name, s.recordMetadata)
    ), !c8(o, e.plaintext))
      throw new g("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof g && s.code === "upgrade_self_verify_failed" ? s : new g("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function l8() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${Jl(e)}`;
}
function Hc(e = "upgrade session cancelled") {
  De && Wn(De, e);
}
function Fs() {
  Fr += 1, Hc("vault locked"), Mf("vault locked");
}
async function u8(e = Date.now()) {
  const t = ++Fr;
  Hc("upgrade session superseded");
  const n = await Sm();
  if (Fr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Hc("upgrade session superseded");
  const r = l8();
  return De = {
    id: r,
    keypair: n,
    createdAt: e,
    controller: new AbortController(),
    unlockingWrapMeta: null,
    authorized: null
  }, {
    upgradeSessionId: r,
    recipientPublicKey: n.publicKeyB64,
    recipientPublicKeySha256: n.publicKeySha256
  };
}
function js(e, t = Date.now()) {
  if (!De || De.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - De.createdAt > XT)
    throw Fr += 1, Wn(De, "upgrade session expired"), new g("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return De;
}
function f8(e, t = Date.now()) {
  return js(e, t).controller.signal;
}
async function p8(e, t, n, r = Date.now()) {
  const i = js(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ra(e, t, n = Date.now()) {
  const r = js(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function h8(e, t, n, r = Date.now()) {
  const i = js(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
  i.authorized = {
    requestId: t.challengeId,
    secretName: t.target.name,
    fields: [...t.target.fields],
    wrapMeta: n
  };
}
async function y8(e) {
  const t = js(e.upgradeSessionId, e.now);
  De = null, ko.set(t.id, t);
  try {
    zi(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!Nr(e.wrapMeta, n.wrapMeta))
      throw new g("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new g("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new g("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let s = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new g("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, l = c.name === `${n.secretName}.${c.field}`;
      if (!d && !l)
        throw new g("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (s)
          throw new g("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        s = !0;
      }
      if (o.has(c.name))
        throw new g("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const a = [];
    for (const c of e.items) {
      zi(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw zi(t), u;
        }
        zi(t);
        const l = await d8({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        zi(t), a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return zi(t), { envelopes: a };
  } finally {
    Wn(t, "upgrade session completed");
  }
}
function yv(e) {
  if (e === void 0) {
    Fr += 1, Hc("upgrade session cancelled"), Mf("upgrade session cancelled");
    return;
  }
  const t = De && De.id === e ? De : null, n = ko.get(e) ?? null;
  !t && !n || (Fr += 1, t && Wn(t, "upgrade session cancelled"), n && n !== t && Wn(n, "upgrade session cancelled"));
}
const Lc = "vault-passkey-rotate-authorize", w8 = `avibe:vault:passkey-rotate:v1
`, g8 = "vault-passkey-rotate-verify", m8 = `avibe:vault:passkey-rotate-verify:v1
`, b8 = `avibe:vault:passkey-rotate-context:v1
`, v8 = "avibe:vault:passkey-rotate-proof:v1", x8 = "avibe:vault:passkey-rotate-proof-key:v1", wv = 300 * 1e3, gv = 30 * 1e3, Xn = new TextEncoder(), Yt = 65536, Ry = /^[0-9a-f]{64}$/, to = /^[A-Za-z0-9_-]{16,128}$/, Cy = /^[A-Za-z0-9_-]{1,128}$/, Ql = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function de(e) {
  throw new g("invalid_payload", e);
}
function Ai(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof g) throw t;
    de("invalid passkey rotation payload");
  }
}
function ge(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || Ql.test(e) || n && !n.test(e)) && de("invalid passkey rotation field"), e;
}
function So(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && de("expected a plain object"), e;
}
function wt(e, t, n = []) {
  const r = So(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && de("missing or unexpected rotation fields"), r;
}
function Vs(e, t = Yt) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && de("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || Ql.test(o)) && de("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && de("invalid rotation array") : So(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (Ql.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && de("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), Nt(e);
  const i = JSON.stringify(e);
  return Xn.encode(i).length > t && de("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function qs(e) {
  (e.length > Yt || Xn.encode(e).length > Yt) && de("rotation JSON exceeds byte limit");
  const t = So(Vs(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && de("duplicate rotation field"), t;
}
function Ge(e, t, n = t) {
  const r = ge(e, Math.ceil(n / 3) * 4), i = Q(r);
  return (i.length < t || i.length > n || J(i) !== r) && de("invalid base64 field"), i;
}
function $y(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Kf(e) {
  const t = ge(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && de("mixed user handle alphabets");
  const n = Q(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && de("invalid user handle"), n;
}
function k8(e) {
  const t = wt(Vs(e), ["daemon"]), { verificationKeys: n } = wt(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && de("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = wt(i, ["alg", "keyId", "publicKey"]), s = ge(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(s)) && de("invalid daemon key"), r.add(s);
    const a = ge(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(a) ? Ke(a.replace(/^0x/, "")) : Ge(a, 32), d = ht.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && de("invalid daemon key point");
  }
  return t;
}
function zc(e, t) {
  const n = dt(qs(e));
  wt(n, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), n.scheme !== void 0 && n.scheme !== ps && de("unexpected wrap scheme"), n.copies.length !== 1 && de("rotation requires exactly one VMK copy");
  const r = wt(n.copies[0], ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  if ((r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256") && de("unexpected VMK copy"), Ge(r.credential_id, 1, 1023), Ge(r.nonce, 12), Ge(r.wrapped, 48), Ge(r.prf_salt, 32), n.rp_id !== void 0 && ge(n.rp_id, 253), n.vault_user_handle !== void 0 && (t ? Kf(n.vault_user_handle) : ge(n.vault_user_handle, 256)), n.root_meta !== void 0) {
    const i = wt(n.root_meta, ["v", "nonce", "ciphertext"]);
    i.v !== 1 && de("invalid root metadata box"), Ge(i.nonce, 12), Ge(i.ciphertext, 16, Yt);
  }
  return n;
}
function eu(e) {
  return Ai(() => {
    const t = dt(qs(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return q(ne(Xn.encode(le(t))));
  });
}
function Ff(e) {
  const { daemonSignature: t, ...n } = e;
  return le(n);
}
function mv(e) {
  return ne(Xn.encode(w8 + Ff(e)));
}
function bv(e) {
  return ne(Xn.encode(m8 + Ff(e)));
}
async function vv(e, { rotationId: t, serverNonce: n, newWrapMeta: r }) {
  e.length !== 32 && de("invalid VMK length");
  const i = Ai(() => (qs(r), zc(Fu(r), !0))), o = le({ domain: v8, rotationId: t, serverNonce: n, newWrapMeta: i }), s = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), a = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: Xn.encode(x8) },
    s,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return q(new Uint8Array(await crypto.subtle.sign("HMAC", a, Xn.encode(o))));
}
function jf(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new g("context_expired", "passkey rotation expired", !0);
}
function Ut(e, t = Date.now(), n = wv) {
  const r = Date.parse(e);
  return jf(r, t), Math.min(n, r - t);
}
function xv(e, t, n, r) {
  const i = wt(Vs(e), [
    "v",
    "purpose",
    "rotationId",
    "challengeId",
    "nonce",
    "expiresAt",
    "rpId",
    "origin",
    "vaultHost",
    "protectedCount",
    "oldRootSha256",
    ...n === Lc ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], ["daemonSignature"]);
  (i.v !== 1 || i.purpose !== n || ge(i.rpId, 253) !== t.hostname || ge(i.origin, 512) !== t.origin) && de("rotation purpose, version, origin or RP mismatch"), ge(i.vaultHost, 256), ge(i.rotationId, 128, to), ge(i.challengeId, 128, Cy), to.test(ge(i.nonce, 128)) || Ge(i.nonce, 32);
  const o = Date.parse(ge(i.expiresAt, 32));
  if ((!Number.isFinite(o) || new Date(o).toISOString() !== i.expiresAt) && de("invalid rotation expiry"), jf(o, r), (typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < 1) && de("rotation requires a protected record"), ge(i.oldRootSha256, 64, Ry), i.daemonSignature !== void 0) {
    const a = wt(i.daemonSignature, ["alg", "keyId", "value"]);
    a.alg !== "ed25519" && de("invalid daemon signature algorithm"), ge(a.keyId, 256), ge(a.value, 130);
  }
  function s(a) {
    const c = wt(a, ["factorId", "credentialId"]);
    return ge(c.factorId, 128, Cy), Ge(c.credentialId, 1, 1023), c.credentialId;
  }
  return n === Lc ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && de("invalid factor set"), (new Set(i.factors.map(s)).size !== i.factors.length || new Set(i.factors.map((a) => a.factorId)).size !== i.factors.length) && de("duplicate rotation factor")) : (s(i.factor), ge(i.serverNonce, 128, to), ge(i.newRootSha256, 64, Ry) === i.oldRootSha256 && de("rotation requires a different root")), i;
}
function Vf(e, t, n = Date.now()) {
  return Ai(() => {
    const r = wt(e, ["context", "wrapMeta"]), i = xv(r.context, t, Lc, n), o = ge(r.wrapMeta, Yt), s = zc(o, !1);
    return (s.rp_id !== void 0 && s.rp_id !== t.hostname || eu(o) !== i.oldRootSha256 || !i.factors.some((a) => a.credentialId === s.copies[0].credential_id)) && de("old rotation root mismatch"), { context: i, wrapMeta: o };
  });
}
function kv(e) {
  return Ai(() => {
    const t = wt(Vs(e), ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"]);
    return ge(t.rotationId, 128, to), ge(t.serverNonce, 128, to), Kf(t.vaultUserHandle), So(t.authzRegistrationOptions), t;
  });
}
function qf(e, t, n = Date.now()) {
  return Ai(() => {
    const r = wt(e, ["context", "stagedNewWrapMeta", "sampleRecord"]), i = xv(r.context, t, g8, n), o = ge(r.stagedNewWrapMeta, Yt), s = zc(o, !0);
    (s.rp_id !== t.hostname || eu(o) !== i.newRootSha256 || s.copies[0].credential_id !== i.factor.credentialId) && de("staged rotation root mismatch");
    const a = wt(r.sampleRecord, ["name", "ciphertext", "nonce", "wrap_meta"]), c = {
      name: ge(a.name, 321, /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/),
      ciphertext: ge(a.ciphertext, 15e5),
      nonce: ge(a.nonce, 16),
      wrap_meta: ge(a.wrap_meta, Yt)
    };
    Ge(c.nonce, 12), Ge(c.ciphertext, 16, 1024 * 1024 + 16);
    const d = qs(c.wrap_meta), l = xt(c);
    Ge(l.sealed.dek_nonce, 12), Ge(l.sealed.wrapped_dek, 48);
    const u = zc(l.vmkWrapMeta, !1);
    return (eu(l.vmkWrapMeta) !== i.oldRootSha256 || u.rp_id && u.rp_id !== t.hostname || u.root_meta && !s.root_meta || u.copies[0].credential_id === i.factor.credentialId || le(d.record_meta) !== le(l.recordMetadata)) && de("invalid rotation sample or root transition"), { context: i, stagedNewWrapMeta: o, sampleRecord: c };
  });
}
function Sv(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function Av(e, t, n) {
  try {
    const r = Vs(e, Yt * 4);
    wt(r, ["type", "id", "rawId", "response"]);
    const i = wt(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = qs(new TextDecoder("utf-8", { fatal: !0 }).decode(Ge(i.clientDataJSON, 1, Yt))), s = t.purpose === Lc ? mv(t) : bv(t), a = Ge(i.authenticatorData, 37, Yt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== $y(Ge(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== $y(s) || (a[32] & 5) !== 5 || !ci(a.subarray(0, 32), ne(Xn.encode(t.rpId)))) && de("rotation assertion binding mismatch"), Ge(i.signature, 1, Yt), i.userHandle !== null && Ge(i.userHandle, 1, 64), r;
  } catch {
    throw new g("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function Ev(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await fo(t, n);
    if (!i && !r) return null;
    if (i && r && _m({
      rootMetadata: k8(i),
      keyId: r.keyId,
      signature: r.value,
      message: b8 + Ff(e)
    })) return i;
  } catch {
  }
  throw new g("context_signature_invalid", "rotation daemon signature is invalid");
}
let en = null, Ao = 0;
function S8() {
  return Ao;
}
function no(e, t) {
  en === e && (en = null), clearTimeout(e.timer), e.oldVmk?.fill(0), e.oldVmk = null, e.controller.abort(new g("authorization_cancelled", t, !0));
}
function Wf(e = "passkey rotation cancelled") {
  ++Ao, en && no(en, e);
}
rd(() => Wf("vault lifecycle reset"));
function _v() {
  return en !== null;
}
function Mn(e, t = Date.now()) {
  if (en !== e || e.controller.signal.aborted)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw no(e, "passkey rotation expired"), new g("context_expired", "passkey rotation expired", !0);
}
function Ws(e, t) {
  const n = en;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new g("rotation_session_invalid", "no matching authorized rotation", !0);
  return Mn(n, t), n;
}
function Gf(e) {
  return Ws(e).controller.signal;
}
function A8(e, t) {
  return Ws(e, t).vaultHost;
}
function E8(e, t = Date.now()) {
  const n = Ws(e, t);
  return Math.max(1, n.expiresAtMs - t);
}
function tu(e, t) {
  const n = Ai(() => Kf(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = Q(r);
    } catch {
    }
  if (r && (r === t || ci(Xn.encode(r), n)) || i && ci(i, n) || e.oldUserId && ci(Q(e.oldUserId), n))
    throw new g("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function ol(e, t) {
  const n = Ws(e.rotationId, t);
  tu(n, e.vaultUserHandle);
  const r = e.authzRegistrationOptions, i = Object.hasOwn(r, "webauthn") ? So(r.webauthn) : r;
  tu(n, ge(So(i.user).id, 88));
}
async function _8(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== Ao)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r } = Vf(
    { context: e.context, wrapMeta: e.wrapMeta },
    Sv(e.context),
    t
  ), i = dt(r), o = i.copies[0].credential_id, s = Av(e.assertion, n, o), a = {
    rotationId: n.rotationId,
    rpId: n.rpId,
    vaultHost: n.vaultHost,
    oldCredentialId: o,
    oldVaultUserHandle: i.vault_user_handle,
    oldUserId: s.response.userHandle,
    oldVmk: null,
    existingRootMeta: null,
    phase: "authorizing",
    controller: new AbortController(),
    expiresAtMs: Math.min(t + wv, Date.parse(n.expiresAt))
  }, c = new Uint8Array(e.prfOutput), d = en;
  ++Ao, en = a, d && no(d, "rotation superseded");
  try {
    Mn(a, e.now), a.timer = setTimeout(() => no(a, "passkey rotation expired"), a.expiresAtMs - (e.now ?? Date.now()));
    const l = await $s(r, { kind: "passkey", prfOutput: c, prfSalt: e.prfSalt, ...Us(s) });
    return a.oldVmk = l, Mn(a, e.now), a.existingRootMeta = await Ev(n, r, l), Mn(a, e.now), a.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: s };
  } catch (l) {
    throw no(a, "rotation authorization failed"), l;
  } finally {
    c.fill(0);
  }
}
async function I8(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = en?.phase === "authorized" ? en : null;
  let d;
  try {
    const l = Ws(t, a);
    l.phase = "creating";
    const u = l.oldVmk;
    tu(l, r), ge(n, 128, to);
    const f = e.createdCredential.credentialId;
    Ai(() => Ge(f, 1, 1023)), (i !== l.rpId || f === l.oldCredentialId) && de("replacement credential or RP mismatch");
    const p = l.existingRootMeta, h = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: f }, w = await ym(u, [h]);
    Mn(l, a);
    let y = gm(w, { rpId: i, vaultUserHandle: r });
    if (p) {
      const b = await bm(u, p, y);
      Mn(l, a), y = vm(y, b);
      const k = await fo(y, u);
      Mn(l, a), le(k) !== le(p) && de("replacement metadata did not authenticate");
    }
    d = await $s(y, h), Mn(l, a), ci(d, u) || de("replacement VMK did not authenticate"), d.fill(0);
    const m = await vv(u, { rotationId: t, serverNonce: n, newWrapMeta: y });
    return Mn(l, a), { rotationId: t, newWrapMeta: y, tag1: m };
  } finally {
    c && no(c, "rotation creation finished"), d?.fill(0), o.fill(0);
  }
}
async function T8(e) {
  if (_v())
    throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Ao, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = qf({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, Sv(e.context), e.now), o = Av(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== Ao) throw new g("authorization_cancelled", "rotation verification cancelled", !0);
    jf(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c;
  try {
    c = await $s(r, { kind: "passkey", prfOutput: a, prfSalt: e.prfSalt, ...Us(o) }), s(), await Ev(n, r, c), s();
    const d = xt(i), l = jr(i.name, d.recordMetadata), u = await qu(d.sealed, c, l);
    try {
      s();
    } finally {
      u.fill(0);
    }
    const { rotationId: f, challengeId: p, serverNonce: h } = n, w = await vv(c, { rotationId: f, serverNonce: h, newWrapMeta: r });
    return s(), { rotationId: f, challengeId: p, assertion: o, tag2: w };
  } finally {
    c?.fill(0), a.fill(0);
  }
}
function qa(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "reveal material must be an object");
  return e;
}
function Ca(e) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Nc(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Nc), Object.freeze(e)), e;
}
function P8(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return Nt(t), q(ne(new TextEncoder().encode(le(t))));
}
function Iv(e) {
  uf({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== P8(e.material.envelope))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const O8 = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), B8 = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), R8 = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function sl(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new g("invalid_payload", `${n} has unknown fields`);
}
function C8(e) {
  Nt(e);
  const t = qa(structuredClone(e));
  sl(t, O8, "reveal request");
  const n = qa(t.material);
  if (sl(n, B8, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new g("invalid_payload", "reveal material kind must be static");
  const r = qa(n.envelope);
  sl(r, R8, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new g("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Nc({
    material: { name: Ca(n.name), envelope: {
      ciphertext: Ca(r.ciphertext),
      nonce: Ca(r.nonce),
      wrap_meta: Ca(r.wrap_meta)
    } },
    context: lf(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return Iv(o), o;
}
const nu = 128, $8 = /^[A-Za-z_][A-Za-z0-9_]*$/, Tv = /^[a-z][a-z0-9_]{0,63}$/;
function U8(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!$8.test(n) || r !== null && !Tv.test(r))
    throw new g("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function H8(e) {
  Nt(e);
  const t = qa(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new g("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > nu)
    throw new g("invalid_payload", `reveal items must hold 1 to ${nu} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !Tv.test(i)))
    throw new g("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = C8(c), l = U8(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new g("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new g("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), Nc({ ...d, field: l.field });
  });
  return Nc({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const Uy = 30, Hy = 6, Ly = 300, L8 = 512, z8 = 4096;
function N8(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function M8(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function zy(e) {
  const t = [];
  let n = !1;
  try {
    for (let d = 0; d < e.length; d += 1) {
      const l = e.charCodeAt(d);
      if (l === 32 || l === 45 || l === 9 || l === 13 || l === 10) continue;
      if (l === 61) {
        n = !0;
        continue;
      }
      if (n) throw new Error("invalid Base32 padding");
      const u = M8(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > L8) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function D8(e) {
  if (e.length > z8) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? N8(d) : "SHA-1", u = a.get("digits");
    let f = Hy;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = a.get("period");
    let h = Uy;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > Ly)
        throw new Error(`TOTP period must be between 1 and ${Ly} seconds`);
      h = w;
    }
    return {
      secret: zy(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: zy(t),
    algorithm: "SHA-1",
    digits: Hy,
    period: Uy
  };
}
function K8(e) {
  e?.secret.fill(0);
}
function F8(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function al(e, t) {
  if (!Number.isFinite(t) || t < 0)
    throw new Error("TOTP timestamp must be a non-negative finite number");
  const n = Math.floor(t), r = BigInt(Math.floor(n / e.period)), i = new ArrayBuffer(8);
  new DataView(i).setBigUint64(0, r, !1);
  const o = new Uint8Array(e.secret.byteLength);
  o.set(e.secret);
  let s;
  try {
    const a = await crypto.subtle.importKey(
      "raw",
      o,
      { name: "HMAC", hash: { name: e.algorithm } },
      !1,
      ["sign"]
    ), c = await crypto.subtle.sign("HMAC", a, i);
    s = new Uint8Array(c);
    const d = s[s.length - 1] & 15, l = (s[d] & 127) << 24 | (s[d + 1] & 255) << 16 | (s[d + 2] & 255) << 8 | s[d + 3] & 255, u = 10 ** e.digits, f = String((l >>> 0) % u).padStart(e.digits, "0"), p = e.period - n % e.period;
    return {
      code: f,
      period: e.period,
      remainingSeconds: p,
      expiresAtUnix: n + p
    };
  } finally {
    o.fill(0), s?.fill(0);
  }
}
const j8 = "••••••••";
function $a(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function V8(e) {
  return ct(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw $a(t);
      if (e.abortSignal?.aborted) throw $a(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((b) => b.fieldType === "totp"), a = bo(
        s ? "plaintext.totpTitle" : "plaintext.title",
        Re(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Tc();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (b) => {
        if (b === null) {
          d.textContent = "";
          return;
        }
        te(d, b);
      }, u = e.clipboard ?? ((b) => navigator.clipboard.writeText(b)), f = [];
      let p = !1, h = !1;
      const w = /* @__PURE__ */ new Set(), y = (b) => new TextDecoder().decode(b.value);
      for (const b of e.rows) {
        const k = document.createElement("div");
        k.className = "secret-row";
        const S = b.label ?? X("plaintext.valueLabel"), E = document.createElement("span");
        E.className = "secret-row-label", E.textContent = S;
        const $ = document.createElement("div");
        if ($.className = "secret-row-actions", b.fieldType === "totp") {
          const T = document.createElement("div");
          T.className = "secret-row-totp";
          let I = null;
          try {
            I = D8(y(b)), n.push(I);
          } catch {
            I = null;
          } finally {
            b.value.fill(0);
          }
          const x = Rt("plaintext.copy");
          if (x.classList.add("secondary", "secret-row-button"), x.setAttribute("aria-label", X("plaintext.copyRow", { label: S })), I) {
            const v = I, A = document.createElement("span");
            A.className = "secret-row-totp-code";
            const O = document.createElement("span");
            O.className = "secret-row-totp-timer", T.append(A, O);
            let _ = null, P = null, B = null, C = null, L = "", M = -1;
            i.push(() => {
              _ = null, P = null, B = null, C = null;
            });
            const N = (D) => {
              const G = Math.floor(D / v.period);
              return _ && _.counter === G && D < _.expiresAtUnix ? _ : P && P.counter === G && D < P.expiresAtUnix ? (_ = P, P = null, _) : null;
            }, F = (D, G) => {
              if (p) return;
              D.code !== L && (L = D.code, A.textContent = F8(D.code));
              const Z = Math.max(1, D.expiresAtUnix - G);
              Z !== M && (M = Z, O.textContent = X("plaintext.totpCountdown", { seconds: Z }), Z <= 5 ? O.classList.add("secret-row-totp-timer-urgent") : O.classList.remove("secret-row-totp-timer-urgent"));
              const ae = D.counter + 1;
              !P && C !== ae && (C = ae, al(v, D.expiresAtUnix).then(
                (se) => {
                  p || (P = { counter: ae, code: se.code, expiresAtUnix: se.expiresAtUnix });
                },
                () => {
                  C === ae && (C = null);
                }
              ));
            }, j = () => {
              if (p) return;
              const D = Math.floor(Date.now() / 1e3), G = N(D);
              if (G) {
                F(G, D);
                return;
              }
              const Z = Math.floor(D / v.period);
              B !== Z && (B = Z, al(v, D).then((ae) => {
                p || (_ = { counter: Z, code: ae.code, expiresAtUnix: ae.expiresAtUnix }, P = null, C = null, F(_, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (B === Z && (B = null), A.textContent = "", O.textContent = X("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let W = !b.prepareCopy;
            f.push({ node: x, reset: () => {
              te(x, "plaintext.copy"), x.setAttribute("aria-label", X("plaintext.copyRow", { label: S }));
            } }), x.addEventListener("click", () => {
              if (p || h) return;
              h = !0, x.disabled = !0;
              const D = new AbortController();
              w.add(D);
              const G = () => {
                if (!(D.signal.aborted || p)) {
                  b.prepareCopy && (W = !1);
                  for (const ae of f) ae.reset();
                  te(x, "plaintext.copied"), x.setAttribute("aria-label", X("plaintext.copiedRow", { label: S })), l(null);
                }
              };
              let Z;
              if (b.prepareCopy && !W)
                Z = b.prepareCopy(D.signal).then(() => {
                  D.signal.aborted || p || (W = !0, l(o ? "plaintext.copyReady" : qe("plaintext.copyReadyRow", { label: S })));
                });
              else {
                const ae = N(Math.floor(Date.now() / 1e3));
                ae ? Z = u(ae.code).then(G) : Z = al(v, Math.floor(Date.now() / 1e3)).then((se) => {
                  if (!(D.signal.aborted || p))
                    return u(se.code);
                }).then(G);
              }
              Z.then(
                () => {
                },
                () => {
                  !D.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                w.delete(D), h = !1, p || (x.disabled = !1);
              });
            });
          } else {
            const v = document.createElement("span");
            v.className = "secret-row-totp-invalid", v.textContent = X("plaintext.totpInvalid"), T.append(v), x.disabled = !0;
          }
          $.append(x), k.append(E, T, $), c.append(k);
          continue;
        }
        const U = document.createElement("pre");
        U.className = "secret-row-value plaintext";
        let H = o;
        const R = () => {
          if (U.textContent = "", H) {
            U.textContent = y(b), U.classList.remove("secret-row-hidden");
            return;
          }
          const T = document.createElement("span");
          T.setAttribute("aria-hidden", "true"), T.textContent = j8;
          const I = document.createElement("span");
          I.className = "secret-row-spoken", I.textContent = X("plaintext.hiddenValue"), U.append(T, I), U.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const T = Rt("plaintext.show");
          T.classList.add("secondary", "secret-row-button"), T.setAttribute("aria-label", X("plaintext.showRow", { label: S })), T.addEventListener("click", () => {
            p || (H = !H, R(), te(T, H ? "plaintext.hide" : "plaintext.show"), T.setAttribute("aria-label", X(H ? "plaintext.hideRow" : "plaintext.showRow", { label: S })));
          }), $.append(T);
        }
        const z = Rt("plaintext.copy");
        z.classList.add("secondary", "secret-row-button"), z.setAttribute("aria-label", X("plaintext.copyRow", { label: S }));
        let K = !b.prepareCopy;
        f.push({ node: z, reset: () => {
          te(z, "plaintext.copy"), z.setAttribute("aria-label", X("plaintext.copyRow", { label: S }));
        } }), z.addEventListener("click", () => {
          if (p || h) return;
          h = !0, z.disabled = !0;
          const T = new AbortController();
          w.add(T), (b.prepareCopy && !K ? b.prepareCopy(T.signal).then(() => {
            T.signal.aborted || p || (K = !0, l(o ? "plaintext.copyReady" : qe("plaintext.copyReadyRow", { label: S })));
          }) : u(y(b)).then(() => {
            if (!(T.signal.aborted || p)) {
              b.prepareCopy && (K = !1);
              for (const x of f) x.reset();
              te(z, "plaintext.copied"), z.setAttribute("aria-label", X("plaintext.copiedRow", { label: S })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !T.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(T), h = !1, p || (z.disabled = !1);
          });
        }), $.append(z), k.append(E, U, $), c.append(k);
      }
      const m = Rt("common.done");
      oe(a.card, c), oe(a.card, d), oe(a.card, m), await new Promise((b, k) => {
        const S = (U) => {
          if (!p) {
            p = !0;
            for (const H of w) H.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", E), e.abortSignal?.removeEventListener("abort", $), U();
          }
        }, E = () => S(() => k($a(t))), $ = () => S(() => k($a(e.abortSignal)));
        t.addEventListener("abort", E, { once: !0 }), e.abortSignal?.addEventListener("abort", $, { once: !0 }), m.addEventListener("click", () => S(b), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) K8(o);
      for (const o of e.rows) o.value.fill(0);
      cd();
    }
  });
}
function Pv(e) {
  const t = fc(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = Xt(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    ri(r.prf_salt, [32]), ri(r.nonce, [12]), ri(r.wrapped, [48]);
  }
  return e;
}
function Ny(e) {
  const t = fc(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return le(t);
}
function Ov(e, t, n) {
  const r = Xt(e);
  yn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = Xt(r.envelope);
  if (yn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = xt(o);
  if (s.recordMetadata?.kind !== "hd-seed" || Ny(o.wrap_meta) !== Ny(n)) throw new Error("protected HD result root mismatch");
  const a = vi({ kind: "hd-seed", profile: lo, accounts: r.accounts });
  if (le(a) !== le(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = Xt(r.expectedAccount0);
  yn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = Xc(a.accounts[0]);
  if (le(c) !== le(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function q8(e) {
  e.assertCurrent(), Pv(e.wrapMeta);
  const t = lm(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = fs(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: lo, accounts: o }, a = jr(e.name, s);
    n = YS(t);
    const c = await ui(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: fi(c, e.wrapMeta, a), accounts: o, expectedAccount0: Xc(o[0]) };
    r = await wn(c, e.vmk, a), e.assertCurrent(), i = am(r);
    const u = (p, h) => p.length === h.length && p.every((w, y) => w === h[y]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || le(fs(i.seed)) !== le(o)) throw new Error("protected HD creation reopen mismatch");
    const f = Ov(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), _l(i), _l(t);
  }
}
const Bv = 21e5;
function Rv(e) {
  try {
    const t = Xt(e);
    if (yn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: Pv(t.wrapMeta) };
  } catch {
    throw new g("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function mi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > Bv) throw new g("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function W8(e) {
  const t = Xt(e);
  if (yn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new g("invalid_payload", "invalid protected HD window request");
  const r = { ...Rv({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return mi(r), Object.freeze(r);
}
function Mc(e, t) {
  try {
    const n = Xt(e);
    if (yn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return mi(t), { kind: "sealed-hd-wallet", ...Ov({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof g ? n : new g("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function G8(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new g("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    mi(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new g("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = Kn(e.wrapMeta);
      const w = await yo(h, Ze(), r.signal);
      u = w.prfOutput, f = w.prfSalt, s(), p = await $s(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), s();
      const y = await q8({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), le(y.accounts) !== le(l.reviewedAccounts)) throw new g("authorization_result_invalid", "protected HD reviewed account table changed");
      a = Mc({ kind: "sealed-hd-wallet", ...y }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new g("authorization_result_invalid", "protected HD wallet was not sealed");
    return Mc(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const Z8 = [12, 15, 18, 21, 24];
function ru(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const Y8 = new Set(To);
function X8(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = To.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function My(e) {
  const t = ru(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !Y8.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: X8(t[n]) } : Z8.includes(t.length) ? qS(t.join(" "), To) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function J8(e, t = Math.random) {
  const n = /* @__PURE__ */ new Set();
  for (; n.size < 3; ) n.add(1 + Math.floor(t() * e.length));
  const r = [...n].sort((c, d) => c - d), i = new Set(r.map((c) => e[c - 1])), o = new Set(i), s = (c) => {
    const d = c.filter((u) => !o.has(u));
    if (d.length === 0) return null;
    const l = d[Math.floor(t() * d.length)];
    return o.add(l), l;
  }, a = [...new Set(e)];
  return r.map((c) => {
    const d = e[c - 1], l = [];
    for (; l.length < 2; ) l.push(s(a) ?? s(To));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const Dy = (e, t) => e.every((n) => t[n.position] === n.answer);
async function Q8(e, t) {
  if (!t()) return !1;
  try {
    if (navigator.clipboard?.writeText)
      return await navigator.clipboard.writeText(e), !0;
  } catch {
  }
  if (!t()) return !1;
  const n = document.createElement("textarea");
  n.value = e, n.setAttribute("readonly", ""), n.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  const r = document.activeElement instanceof HTMLElement ? document.activeElement : null, i = document.getSelection?.(), o = i && i.rangeCount > 0 ? i.getRangeAt(0) : null;
  try {
    return document.body.append(n), n.focus(), n.select(), n.setSelectionRange(0, n.value.length), document.execCommand("copy") === !0;
  } catch {
    return !1;
  } finally {
    if (n.value = "", n.remove(), t())
      try {
        i?.removeAllRanges(), o && i?.addRange(o), r?.focus();
      } catch {
      }
  }
}
function eP() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function tP(e, t = eP) {
  return J8(e, t);
}
function ee(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && te(r, n), r;
}
function Cv(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Dc = "http://www.w3.org/2000/svg", nP = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], rP = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function iP(e) {
  const t = document.createElementNS(Dc, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? rP : nP) {
    const i = document.createElementNS(Dc, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function oP(e) {
  const t = document.createElementNS(Dc, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Dc, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let sP = 0;
function cl(e) {
  const t = ee("div", "hd-field"), n = `hd-passphrase-${++sP}`, r = ee("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ee("div", "hd-secret-row"), o = Cv("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = ee("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), te(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(iP(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function aP(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Ni(e, ...t) {
  const n = ee("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ee("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function dl(e) {
  const t = ee("ol", "hd-stepper");
  return $v(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", te(a, n), o.append(s, a), t.append(o);
  }), t;
}
function $v(e, t) {
  const n = document.createElement("span");
  te(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Ky(e, t, n) {
  const r = ee("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ee("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = ee("span", "hd-fold-title", e), a = ee("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = ee("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(oP(n)), c.hidden = !n, a.hidden = n, te(a, n ? Re("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Fy(e, t = {}) {
  const n = ee("ol", "hd-words");
  return $v(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? te(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function cP(e) {
  const t = Xc(e), n = ee("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const s = document.createElement("div");
    s.className = "hd-address";
    const a = document.createElement("span");
    a.className = "hd-address-label", te(a, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, s.append(a, c), n.append(s);
  }
  return n;
}
function jy(e, t) {
  const n = lm(e, t);
  try {
    return fs(n.seed);
  } finally {
    _l(n);
  }
}
const dP = 250, lP = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, w = 0;
  const y = () => {
    for (const _ of o.splice(0)) _();
  }, m = (_, P) => (y(), w += 1, bo(_, P)), b = (_) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", k), y(), s = [], a = "", c = "", d = "";
      for (const P of l)
        P.answer = "", P.options.fill("");
      l = [], u = {}, f = [], cd(), _();
    }
  }, k = () => b(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    k();
    return;
  }
  t.addEventListener("abort", k, { once: !0 });
  const S = "hd.title", E = Re(e.name), $ = (_, P, B = !1, C = !1) => {
    const L = w;
    _.addEventListener("click", () => {
      if (!(p || L !== w || h && !C))
        try {
          P();
        } catch (M) {
          b(() => i(M));
        }
    }, { once: B });
  }, U = (_, P, B = "input") => {
    const C = w;
    _.addEventListener(B, (L) => {
      if (!(p || C !== w || h))
        try {
          P(L);
        } catch (M) {
          b(() => i(M));
        }
    });
  }, H = (_) => {
    const P = Rt(_);
    return P.classList.add("secondary"), P;
  }, R = () => {
    const _ = H("common.cancel");
    return $(_, () => b(() => i(new Error("operation-cancelled"))), !0, !0), _;
  }, z = (_) => {
    o.push(() => {
      _.value = "";
    });
  }, K = (_) => {
    o.push(() => {
      _.textContent = "";
    });
  }, T = (_, P, B, C) => {
    if (h) return;
    h = !0;
    for (const M of ["input", "textarea", "button"])
      _.querySelectorAll(M).forEach((N) => {
        N !== P && (N.disabled = !0);
      });
    te(B, "hd.working"), n(C).then(() => b(r), (M) => b(() => i(M)));
  }, I = () => {
    const _ = () => !!(a || c);
    let P = !1;
    const B = () => aP(a, c, P), C = () => {
      const D = B();
      return D === "mismatch" ? "hd.passphraseMismatch" : D === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, L = Ky("hd.passphraseTitle", () => a !== c ? C() : _() ? "hd.passphraseSet" : "hd.passphraseFolded", _()), M = cl("hd.passphraseLabel"), N = cl("hd.passphraseAgain");
    M.input.value = a, N.input.value = c;
    for (const D of [M, N])
      z(D.input), o.push(D.hide);
    const F = ee("p", "hd-hint"), j = () => {
      c === "" && (P = !1);
      const D = B() === "mismatch";
      F.className = `hd-hint dynamic${D ? " hd-error" : B() === "match" ? " hd-ok" : ""}`, F.setAttribute("role", D ? "alert" : "status"), N.input.setAttribute("aria-invalid", String(D)), te(F, C());
    }, W = () => {
      P = !0, j();
    };
    return U(N.input, W, "blur"), U(N.input, (D) => {
      D.key === "Enter" && W();
    }, "keydown"), $(N.toggle, W), U(N.input, () => {
      P = !1, j();
    }, "focus"), L.body.append(ee("p", "hd-hint", "hd.passphraseBody"), M.wrap, N.wrap, F), { wrap: L.wrap, fields: [M, N], refresh: j };
  }, x = () => {
    const _ = m(S, E);
    oe(_.card, dl(1)), oe(_.card, ee("p", "hd-hint", "hd.generateHint"));
    const P = I(), B = Rt("hd.generateCta"), C = () => {
      a = P.fields[0].input.value, c = P.fields[1].input.value, P.refresh(), B.disabled = a !== c;
    };
    P.fields.forEach((L) => U(L.input, C)), P.refresh(), B.disabled = a !== c, $(B, () => {
      if (a === c) {
        if (s.length === 0) {
          const L = new Uint8Array(16);
          try {
            crypto.getRandomValues(L), s = JS(L).split(" ");
          } finally {
            L.fill(0);
          }
        }
        l.length === 0 && (l = tP(s)), v();
      }
    }), oe(_.card, P.wrap), oe(_.card, B), oe(_.card, R());
  }, v = () => {
    const _ = m(S, E);
    oe(_.card, dl(2)), oe(_.card, ee("p", "hd-step-title", qe("hd.backupTitle", { count: s.length }))), oe(_.card, ee("p", "hd-hint", "hd.backupBody"));
    const P = ee("div", "hd-backup");
    K(P);
    let B = !1;
    const C = (N) => {
      P.textContent = "";
      const F = ee("div", "hd-words-frame");
      if (F.append(Fy(s, { hidden: N })), N) {
        const Z = ee("div", "hd-reveal-overlay"), ae = H(qe("hd.backupShow", { count: s.length }));
        ae.classList.add("hd-inline"), $(ae, () => C(!1)), Z.append(ae, ee("span", "hd-reveal-note", "hd.backupScreen")), F.append(Z), P.append(F);
        return;
      }
      const j = ee("div", "hd-word-tools"), W = H(B ? "hd.backupCopied" : "hd.backupCopy");
      W.classList.add("hd-inline");
      const D = w;
      $(W, () => {
        Q8(s.join(" "), () => !p && D === w).then((Z) => {
          !Z || p || D !== w || (B = !0, te(W, "hd.backupCopied"));
        }, () => {
        });
      });
      const G = H("hd.backupHide");
      G.classList.add("hd-inline"), $(G, () => C(!0)), j.append(W, G, ee("span", "hd-hint", "hd.backupClipboard")), P.append(F, j);
    };
    C(!0), oe(_.card, P), a && oe(_.card, Ni("warning", "hd.passphraseBackupReminder")), oe(_.card, Ni("note", "hd.backupAgentNote"));
    const L = H("hd.back");
    $(L, () => {
      u = {}, x();
    }, !0);
    const M = Rt("hd.backupDone");
    $(M, () => A(), !0), oe(_.card, M), oe(_.card, L), oe(_.card, R());
  }, A = () => {
    const _ = m(S, E);
    f = jy(s.join(" "), a), oe(_.card, dl(3)), oe(_.card, ee("p", "hd-step-title", "hd.checkTitle")), oe(_.card, ee("p", "hd-hint", "hd.checkBody"));
    const P = ee("div", "hd-problem"), B = Rt("hd.createCta");
    B.classList.add("hd-gated");
    const C = () => {
      const F = l.find((j) => u[j.position] && u[j.position] !== j.answer);
      P.textContent = "", F && P.append(Ni("error", qe("hd.checkWrong", { position: F.position }), qe("hd.checkWrongHint", { position: F.position }))), B.disabled = h || !Dy(l, u);
    };
    for (const F of l) {
      const j = ee("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const W = ee("span", "hd-field-label", qe("hd.checkWord", { position: F.position }));
      W.id = `hd-quiz-${F.position}`, j.setAttribute("aria-labelledby", W.id), j.append(W);
      const D = F.options.map((G) => {
        const Z = document.createElement("button");
        return Z.type = "button", Z.className = "hd-option", Z.setAttribute("role", "radio"), Z.setAttribute("aria-checked", "false"), Z.textContent = G, $(Z, () => {
          u = { ...u, [F.position]: G }, D.forEach((ae) => {
            const se = ae === Z;
            ae.setAttribute("aria-checked", String(se)), ae.classList.remove("selected", "wrong"), se && ae.classList.add(G === F.answer ? "selected" : "wrong");
          }), C();
        }), Z;
      });
      j.append(...D), K(j), oe(_.card, j);
    }
    C();
    const L = Tc(), M = H("hd.checkAgain"), N = R();
    $(M, () => {
      u = {}, f = [], v();
    }, !0), $(B, () => {
      B.disabled || !Dy(l, u) || T(_.card, N, L, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), oe(_.card, P), oe(_.card, ee("p", "hd-hint", "hd.passkeyNote")), oe(_.card, L), oe(_.card, B), oe(_.card, M), oe(_.card, N);
  }, O = () => {
    const _ = m(S, E);
    oe(_.card, ee("p", "hd-hint", "hd.importHint"));
    const P = ee("label", "hd-field"), B = ee("span", "hd-field-label", "hd.importLabel"), C = Cv("textarea");
    C.rows = 3;
    const L = document.createElement("span");
    te(L, "hd.importPlaceholder"), C.placeholder = L.textContent ?? "", C.value = d, z(C), P.append(B, C);
    const M = ee("div", "hd-import-words"), N = ee("div", "hd-import-verdict"), F = ee("div", "hd-import-passphrase"), j = ee("div", "hd-preview");
    for (const ze of [M, N, j]) K(ze);
    const W = Ky("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), D = cl("hd.passphraseLabel");
    D.input.value = a, z(D.input), o.push(D.hide), W.body.append(D.wrap, ee("p", "hd-hint", "hd.importPassphraseHint")), F.append(W.wrap);
    const G = Tc(), Z = Rt("hd.importCta"), ae = R();
    Z.classList.add("hd-gated");
    let se = My(d), $e = null, gt, tr = 0;
    o.push(() => {
      gt !== void 0 && clearTimeout(gt), gt = void 0, tr += 1, $e = null;
    });
    const Ei = () => se.ok ? { words: dm(se.words.join(" ")), passphrase: a } : null, Zv = () => {
      N.textContent = "";
      const ze = ru(d);
      if (M.textContent = "", ze.length > 0 ? M.append(Fy(ze, { bad: !se.ok && se.reason === "unknown-word" ? se.position - 1 : void 0 })) : M.append(ee("p", "hd-hint", "hd.importLocal")), se.ok)
        N.append(ee("p", "hd-hint hd-ok", qe("hd.importOk", { count: se.words.length })));
      else if (se.reason === "unknown-word") {
        const nr = Ni(
          "error",
          qe("hd.importUnknown", { position: se.position, word: se.word }),
          ...se.suggestions[0] ? [qe("hd.importDidYouMean", { word: se.suggestions[0] })] : []
        );
        if (se.suggestions.length > 0) {
          const rr = ee("div", "hd-suggestions"), Co = se.position;
          for (const np of se.suggestions) {
            const bd = H(qe("hd.importUse", { word: np }));
            bd.classList.add("hd-inline"), $(bd, () => {
              d = ru(d).map((Yv, Xv) => Xv === Co - 1 ? np : Yv).join(" "), C.value = d, md();
            }), rr.append(bd);
          }
          nr.append(rr);
        }
        N.append(nr);
      } else se.reason === "checksum" ? N.append(Ni("error", qe("hd.importChecksum", { count: ze.length }), "hd.importChecksumHint")) : se.reason === "count" && N.append(Ni("error", qe("hd.importCount", { count: se.count })));
      F.hidden = !se.ok;
    }, ep = () => {
      j.textContent = "";
      const ze = Ei();
      if (Z.disabled = h || !$e || !ze || $e.words !== ze.words || $e.passphrase !== ze.passphrase, !$e || Z.disabled) return;
      const nr = ee("div", "hd-preview-box"), rr = ee("p", "hd-preview-title");
      rr.append(ee("span", "hd-account-index", qe("hd.accountIndex", { account: 0 })), ee("span", "", "hd.importPreviewTitle")), nr.append(rr, cP($e.accounts[0]), ee("p", "hd-hint", "hd.btcTaprootInfo"), ee("p", "hd-hint", "hd.importPreviewHint")), j.append(nr);
    }, tp = () => {
      gt !== void 0 && clearTimeout(gt), gt = void 0, $e = null, tr += 1, ep();
      const ze = Ei();
      if (!ze) return;
      const nr = tr, rr = w;
      gt = setTimeout(() => {
        if (gt = void 0, !(p || rr !== w || nr !== tr))
          try {
            const Co = jy(ze.words, ze.passphrase);
            if (p || rr !== w || nr !== tr) return;
            $e = { ...ze, accounts: Co }, ep();
          } catch (Co) {
            b(() => i(Co));
          }
      }, dP);
    }, md = () => {
      se = My(d), Zv(), tp();
    };
    U(C, () => {
      d = C.value, md();
    }), U(D.input, () => {
      a = D.input.value, tp();
    }), $(Z, () => {
      const ze = Ei();
      Z.disabled || !ze || !$e || $e.words !== ze.words || $e.passphrase !== ze.passphrase || T(_.card, ae, G, { words: ze.words, passphrase: ze.passphrase, reviewedAccounts: $e.accounts });
    }), md(), oe(_.card, P), oe(_.card, M), oe(_.card, N), oe(_.card, F), oe(_.card, j), oe(_.card, ee("p", "hd-hint", "hd.passkeyNote")), oe(_.card, G), oe(_.card, Z), oe(_.card, ae);
  };
  try {
    e.mode === "create" ? x() : O();
  } catch (_) {
    b(() => i(_));
  }
}), Uv = `avibe-vault-setup:v1:${_e.buildHash}:`, uP = `avibe-vault-setup-result:${_e.buildHash}:`, fP = `avibe-vault-setup-error:${_e.buildHash}:`, pP = 300 * 1e3, Un = 300 * 1e3, Vy = 30 * 1e3, hP = 8 * 1e3, yP = 5 * 1e3, wP = 1500, ye = new tx();
let qy = !1;
function gP(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Hv(e) {
  if (!gP(e))
    throw new g("invalid_payload", "appearance must include locale and theme");
  return e;
}
function mP(e) {
  return e == null ? null : Hv(e);
}
function hd(e) {
  const t = vE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && AE();
}
function Lv() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: xE(), theme: e };
}
function Sn(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function zv(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ve(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Zf(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function bP(e) {
  const t = Zf(e, "envelope");
  return {
    ciphertext: ve(t.ciphertext, "envelope.ciphertext"),
    nonce: ve(t.nonce, "envelope.nonce"),
    wrap_meta: ve(t.wrap_meta, "envelope.wrap_meta")
  };
}
function vP(e) {
  const t = Zf(e, "material");
  return { name: ve(t.name, "material.name"), envelope: bP(t.envelope) };
}
function xP(e) {
  const t = e == null ? {} : Sn(e);
  return { wrapMeta: zv(t.wrapMeta, "wrapMeta") };
}
function Nv(e) {
  const t = Sn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new g("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new g("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: ve(t.vaultUserHandle, "vaultUserHandle"),
    displayName: ve(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Ju(t.policy) } : {}
  };
}
function kP(e) {
  const t = Sn(e);
  return {
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Ju(t.policy) } : {}
  };
}
function SP(e) {
  const t = Sn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new g("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => OT(n, vP)) };
}
function AP(e) {
  const t = Sn(e);
  if (t.operation !== "delete_secret") throw new g("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: ve(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: ve(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Mv() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Wy(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function EP(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(Ce(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function _P(e) {
  for (const t of e)
    if (t.aborted) return Ce(t);
  return new Error("operation-superseded");
}
function An(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(Ce(i));
  };
  for (const i of e) {
    if (i.aborted) {
      r(i);
      continue;
    }
    const o = () => r(i);
    i.addEventListener("abort", o, { once: !0 }), n.push(() => i.removeEventListener("abort", o));
  }
  return { signal: t.signal, cleanup: () => n.forEach((i) => i()) };
}
async function Gy(e) {
  const t = An(e.abortSignals);
  try {
    await Promise.race([
      hE(Kn(e.wrapMeta), Ze(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? _P(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => EP(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function yd(e) {
  await ct(async (t) => {
    const n = async (o, s) => {
      const a = An([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await zt(
          {
            prompt: Zy(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await zs({
            wrapMeta: e.wrapMeta,
            currentRpId: Ze(),
            assertion: {
              prfOutput: Q(c.prfOutput),
              prfSalt: Q(c.prfSalt),
              ...c.credentialId ? { credentialId: c.credentialId } : {},
              ...c.uv !== void 0 ? { uv: c.uv } : {},
              ...c.authFlags ? { authFlags: c.authFlags } : {}
            },
            abortSignal: a.signal,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          });
        } else if (c.kind !== "confirmed")
          throw new Error("authorization result is invalid");
      } finally {
        a.cleanup();
      }
    }, r = e.keptWindow;
    if (r?.isOpen())
      try {
        await n(r.id, r.target);
        return;
      } catch (o) {
        if (!Yf(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Ne(ov(Zy(e), "common.continue"), t, void 0, n);
  });
}
function Zy(e) {
  return {
    title: e.title,
    subtitle: e.subtitle,
    ...e.body ? { body: e.body } : {},
    ...e.details ? { details: e.details } : {},
    ...e.review ? { review: e.review } : {},
    ...e.reviewSession !== void 0 ? { reviewSession: e.reviewSession } : {},
    ...e.challenge ? { challenge: e.challenge } : {},
    label: e.label
  };
}
function IP(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = bT(e.prompt);
  return R0(t), { ...e, prompt: t };
}
function TP(e) {
  const t = Sn(e);
  if (!t) throw new g("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return W8(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new g("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > nu)
      throw new g("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new g("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: ve(t.name, "name"),
      wrapMeta: ve(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = Zf(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new g("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new g("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new g("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: ve(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: Q(ve(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new g("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: dv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-reveal") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new g("invalid_payload", "standard reveal authorization request has unknown fields");
    return {
      kind: "standard-reveal",
      context: uv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: hv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: By(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: hb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: By(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new g("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = yb(
      { context: t.context, stagedEnvelope: t.stagedEnvelope },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "standard-upgrade-key-verify",
      context: r.context,
      stagedEnvelope: r.stagedEnvelope
    };
  }
  if (t.kind === "passkey-rotate-authorize") {
    const r = Object.hasOwn(t, "keepOpen") ? ["kind", "context", "wrapMeta", "keepOpen"] : ["kind", "context", "wrapMeta"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new g("invalid_payload", "passkey rotate keepOpen is invalid");
    const i = Vf(
      { context: t.context, wrapMeta: t.wrapMeta },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "passkey-rotate-authorize",
      context: i.context,
      wrapMeta: i.wrapMeta,
      ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-create") {
    const r = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"];
    if (Object.keys(t).length !== r.length || !r.every((s) => Object.hasOwn(t, s)))
      throw new g("invalid_payload", "passkey rotate create request has unknown fields");
    const i = ve(t.vaultHost, "vaultHost");
    if (i.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(i))
      throw new g("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new g("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new g("context_expired", "passkey rotation expired", !0);
    const o = kv({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions
    });
    try {
      rf({
        rpId: Ze(),
        vaultUserHandle: o.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: o.authzRegistrationOptions
      });
    } catch {
      throw new g("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: o.rotationId,
      vaultHost: i,
      vaultUserHandle: o.vaultUserHandle,
      authzRegistrationOptions: o.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const r = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "passkey rotate verify request has unknown fields");
    const i = qf(
      { context: t.context, stagedNewWrapMeta: t.stagedNewWrapMeta, sampleRecord: t.sampleRecord },
      { origin: window.location.origin, hostname: window.location.hostname }
    );
    return {
      kind: "passkey-rotate-verify",
      context: i.context,
      stagedNewWrapMeta: i.stagedNewWrapMeta,
      sampleRecord: i.sampleRecord
    };
  }
  if (t.kind !== void 0) throw new g("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new g("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new g("invalid_payload", "authorization keepOpen is invalid");
  return R0(t.prompt), {
    prompt: kT(t.prompt),
    wrapMeta: ve(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function PP(e) {
  return ew("authorize", e, Lv());
}
function Yy(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((n) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags"].includes(n)))
    throw new g("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new g("authorization_result_invalid", "authorization result uv is invalid");
  const t = Qy(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: ve(e.prfOutput, "result.prfOutput"),
    prfSalt: ve(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: ve(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...t ? { authFlags: t } : {}
  };
}
function OP(e, t) {
  const n = Sn(e);
  if (!n) throw new g("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Mc(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new g("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade" || t.kind === "standard-upgrade-key") {
      if (t.prfUnlock) {
        if (n.kind !== "standard-upgrade-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
          throw new g("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "standard-upgrade-unlock",
          assertion: n.assertion,
          prfOutput: ve(n.prfOutput, "result.prfOutput"),
          prfSalt: ve(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return Yy(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: ve(n.prfOutput, "result.prfOutput"),
        prfSalt: ve(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-created",
        credentialId: ve(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: ve(n.prfOutput, "result.prfOutput"),
        prfSalt: ve(n.prfSalt, "result.prfSalt")
      };
    }
    throw new g("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : Yy(n);
}
function zt(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  Zo(t);
  const a = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, u = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, p = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, h = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (c && mi(c), d && mn(d.context), l && Jt(l.context), u && Xe(u.context.expiresAt), f && Xe(f.context.expiresAt, Date.now(), 33e4), p && Ut(p.context.expiresAt), h && (!Number.isFinite(h.expiresAtMs) || h.expiresAtMs <= Date.now()))
    throw new g("context_expired", "passkey rotation expired", !0);
  w && Ut(w.context.expiresAt);
  const y = n ?? Mv(), m = `avibe-vault-authorization-${y}`;
  return new Promise((b, k) => {
    let S = null, E = !1, $ = null, U = null, H = null, R = null;
    const z = () => v(() => k(Ce(t))), K = () => v(() => k(new g("authorization_cancelled", "requesting sandbox was unloaded", !0))), T = () => new g("authorization_window_closed", "authorization window was closed", !0), I = (A) => {
      S = A, U = setInterval(() => {
        !A.closed || H || (H = setTimeout(() => v(() => k(T())), 2500));
      }, 500);
    }, x = (A) => {
      if (A.origin !== window.location.origin) return;
      const O = A.data;
      if (!(!O || O.id !== y || !Mi(O.build)) && (!S && n && O.type === "authorization-ready" && A.source && (R && clearTimeout(R), R = null, I(A.source)), A.source === S))
        if (O.type === "authorization-ready") {
          R && clearTimeout(R), R = null;
          try {
            const _ = a && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            S?.postMessage(
              {
                type: "authorization-request",
                build: _e,
                id: y,
                request: IP(_)
              },
              window.location.origin
            ), s?.();
          } catch (_) {
            v(() => k(_));
          }
        } else if (O.type === "authorization-approved")
          try {
            const _ = OP(O.result, e);
            if (a && i) {
              const P = S, B = {
                id: y,
                target: P,
                isOpen: () => !P.closed,
                dismiss: () => {
                  try {
                    P.closed || P.postMessage({ type: "authorization-dismiss", build: _e, id: y }, window.location.origin);
                  } catch {
                  }
                }
              };
              v(() => {
                i(B), b(_);
              }, !0);
            } else v(() => b(_));
          } catch (_) {
            v(() => k(_));
          }
        else O.type === "authorization-error" && v(() => k(new g(O.code, O.message, !!O.retryable, O.diagnostics)));
    }, v = (A, O = !1) => {
      if (!E) {
        E = !0, $ && clearTimeout($), U && clearInterval(U), H && clearTimeout(H), R && clearTimeout(R), window.removeEventListener("message", x), window.removeEventListener("pagehide", K), t?.removeEventListener("abort", z);
        try {
          !O && S && !S.closed && S.close();
        } catch {
        }
        A();
      }
    };
    if (window.addEventListener("message", x), window.addEventListener("pagehide", K, { once: !0 }), n && o) {
      if (o.closed) {
        v(() => k(T()));
        return;
      }
      I(o), R = setTimeout(() => v(() => k(T())), Vy);
    } else if (n)
      R = setTimeout(() => v(() => k(T())), Vy);
    else {
      const A = window.open(PP(y), m, "popup,width=520,height=760");
      if (!A) {
        v(() => k(new g("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      A.focus(), I(A);
    }
    if ($ = setTimeout(
      () => v(() => k(new g("authorization_window_timeout", "authorization window timed out", !0))),
      c ? mi(c) : d ? Math.min(Un, mn(d.context)) : l ? Math.min(Un, Jt(l.context)) : u ? Math.min(Un, Xe(u.context.expiresAt)) : f ? Math.min(Un, Xe(f.context.expiresAt, Date.now(), 33e4)) : p ? Math.min(Un, Ut(p.context.expiresAt)) : h ? Math.min(Un, Math.max(1, h.expiresAtMs - Date.now())) : w ? Math.min(Un, Ut(w.context.expiresAt)) : Un
    ), t) {
      if (t.aborted) {
        z();
        return;
      }
      t.addEventListener("abort", z, { once: !0 });
    }
  });
}
function BP(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? qe("context.minutes", { count: e / 60 }) : qe("context.seconds", { count: e });
}
function Ts(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Re(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Re(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Re(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Re(`${X(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Re(`${X("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Re(`${X("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Re(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Re(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: BP(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Re(`${o.name} · ${X(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function Yf(e) {
  return e instanceof g && e.code === "authorization_window_closed";
}
async function RP(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof g && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await ct(async (c) => {
    const d = An([c, n]);
    try {
      return await zt(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !Yf(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await ct(async (a) => {
        const c = An([a, n]);
        try {
          await Ne(
            { title: "reveal.openWindowTitle", subtitle: Re(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await zt(e, c.signal, void 0, { onPosted: o });
              } catch (d) {
                if (!s(d)) throw d;
              }
            }
          );
        } finally {
          c.cleanup();
        }
      });
    } catch (a) {
      if (!s(a)) throw a;
    }
}
function CP(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function $P(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Dv(e, t) {
  return CP(e) ? !0 : $P(e) && Lt(t).state === "locked";
}
async function UP(e, t = et(), n) {
  await Eb({ wrapMeta: e, currentRpId: Ze(), policy: t, abortSignal: n });
}
async function HP(e, t = et()) {
  await ct((n) => UP(e, t, n));
}
async function Xf(e) {
  let t;
  try {
    await yd({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : Lt(e.wrapMeta).state === "unlocked" && St({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function LP(e, t) {
  if (Lt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await HP(e);
  }
  return await xi(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Kv(e) {
  const t = Lt(e.bindRoot ? void 0 : e.wrapMeta).state, n = et(), r = sv({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Po(e.wrapMeta) : void 0;
    try {
      await Xf({
        ...e.lockedPrompt,
        wrapMeta: e.wrapMeta,
        policy: n,
        ...c ? { abortSignal: c.signal, onUnlocked: (d) => {
          o = d;
        } } : {},
        ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
        parentSurface: e.parentSurface,
        authorizationWindow: e.authorizationWindow
      }), i = !0;
    } finally {
      c?.release();
    }
  }, a = async (c, d = !1) => {
    let l = !1;
    try {
      o?.assertCurrent();
      const u = await xi(
        async (f, p, h) => {
          const w = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await yd({
            ...w,
            wrapMeta: p,
            passkey: c,
            abortSignal: h.signal,
            ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
            parentSurface: e.parentSurface,
            authorizationWindow: e.authorizationWindow
          }), h.assertCurrent()), e.operation(f, p, h);
        },
        {
          renewOnSuccess: r.renewOnSuccess,
          beforeSuccess: e.beforeSuccess,
          ...e.bindRoot ? { expectedWrapMeta: e.wrapMeta } : {}
        }
      );
      return l = !0, u;
    } catch (u) {
      throw !e.bindRoot && i && !l && Lt().state === "unlocked" && St({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && Dv(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Pe(e, t) {
  if (e instanceof g) return e;
  if (sf(e)) return new g("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new g("passkey_cancelled", n, !0);
    case "passkey-prf-unavailable":
      return new g("passkey_prf_unavailable", n);
    case "passkey-not-configured":
      return new g("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new g("passkey_multiple_not_supported", n);
    case "vault-operation-aborted":
      return new g("vault_operation_aborted", n, !0);
    default:
      return new g(t, n);
  }
}
function zP(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function NP(e) {
  return Nv(JSON.parse(new TextDecoder().decode(Q(e))));
}
function MP(e, t) {
  return ew("setup", e, Lv(), { req: zP(t) });
}
function ll(e) {
  const t = Sn(e);
  return {
    credentialId: ve(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function wd(e) {
  return `${uP}${e}`;
}
function gd(e) {
  return `${fP}${e}`;
}
function Xy(e) {
  try {
    localStorage.removeItem(wd(e)), localStorage.removeItem(gd(e));
  } catch {
  }
}
function DP(e, t) {
  try {
    localStorage.setItem(wd(e), JSON.stringify({ build: _e, result: t })), localStorage.removeItem(gd(e));
  } catch {
  }
}
function KP(e, t) {
  try {
    localStorage.setItem(
      gd(e),
      JSON.stringify({ build: _e, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(wd(e));
  } catch {
  }
}
function Fv(e) {
  if (window.self === window.top)
    return af({
      rpId: Ze(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Mv(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Uv}${t}`);
  let r = null;
  return Xy(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new g("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), Xy(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, y = null;
      try {
        w = localStorage.getItem(wd(t)), y = localStorage.getItem(gd(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = Sn(JSON.parse(w));
          if (!Mi(m.build)) throw new g("sandbox_build_mismatch");
          const b = ll(m.result);
          u(() => i(b));
        } catch (m) {
          const b = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new g("setup_storage_invalid", b)));
        }
        return !0;
      }
      if (y) {
        try {
          const m = Sn(JSON.parse(y));
          if (!Mi(m.build)) throw new g("sandbox_build_mismatch");
          u(
            () => o(new g(ve(m.code, "code"), zv(m.message, "message"), !!m.retryable))
          );
        } catch (m) {
          const b = m instanceof Error ? m.message : "stored setup error is invalid";
          u(() => o(new g("setup_storage_invalid", b)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (w) => {
      if (w.origin !== window.location.origin || w.source !== r) return;
      const y = w.data;
      !y || y.id !== t || !Mi(y.build) || (y.type === "setup-created" ? u(() => i(ll(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new g("setup_window_timeout", "setup window timed out", !0)));
    }, pP), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new g("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const y = w.data;
      !y || y.id !== t || !Mi(y.build) || (y.type === "setup-created" ? u(() => i(ll(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(MP(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new g("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function Ce(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Zo(e) {
  if (e?.aborted) throw Ce(e);
}
function jv() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Jy(e) {
  return jv() && Jm(e);
}
async function Vv(e, t, n, r, i = et()) {
  const o = hm();
  let s, a;
  try {
    Zo(r), s = (await yo([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Zo(r), a = uA();
    const d = await ym(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    Zo(r);
    let l = gm(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = vm(l, await bm(a, e.rootMetadata, l)), Zo(r));
    const u = Km({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: eE(e.vaultUserHandle),
      policy: i
    });
    return a = void 0, {
      wrapMeta: l,
      rpId: t,
      credentialId: n.credentialId,
      state: u.state,
      expiresAt: u.expiresAt,
      ...n.authzRegistration ? { authzRegistration: n.authzRegistration } : {}
    };
  } finally {
    s?.fill(0), o.fill(0), a?.fill(0);
  }
}
function FP(e, t, n) {
  return ct((r) => {
    const i = bo(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = Rt("setup.createPasskey"), s = Tc("setup.ready");
    return oe(i.card, o), oe(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (E) => {
        d || (d = !0, r.removeEventListener("abort", y), cd(), E());
      }, h = (E) => {
        p(() => c(E));
      }, w = (E) => {
        d || (l = "create", u = null, te(o, "setup.createPasskey"), o.disabled = !1, te(s, E));
      }, y = () => {
        h(Ce(r));
      }, m = (E) => {
        if (E instanceof g && E.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        h(E);
      }, b = () => {
        f = !0, o.disabled = !0, te(s, "setup.popupPrompt");
        let E;
        try {
          E = Fv(e);
        } catch ($) {
          m($);
          return;
        }
        E.then(
          ($) => {
            d || (u = $, l = "finish", te(o, "setup.finish"), o.disabled = !1, te(s, "setup.createdFinish"));
          },
          ($) => {
            m($);
          }
        );
      }, k = (E) => {
        o.disabled = !0, te(s, "setup.passkeyPrompt"), Vv(e, t, E, r, n).then(
          ($) => p(() => a($)),
          ($) => h($)
        );
      }, S = () => {
        o.disabled = !0, te(s, "setup.passkeyPrompt");
        let E;
        try {
          E = af({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch ($) {
          if (Jy($)) {
            b();
            return;
          }
          h($);
          return;
        }
        E.then(
          ($) => k($),
          ($) => {
            if (Jy($)) {
              b();
              return;
            }
            h($);
          }
        );
      };
      if (r.aborted) {
        y();
        return;
      }
      r.addEventListener("abort", y, { once: !0 }), o.addEventListener("click", () => {
        if (!(d || o.disabled)) {
          if (l === "finish" && u) {
            k(u);
            return;
          }
          if (f) {
            b();
            return;
          }
          S();
        }
      });
    });
  });
}
async function jP(e) {
  const t = Nv(e);
  try {
    const n = Ze(), r = t.policy ?? et(), i = window.self !== window.top ? await FP(t, n, r) : await Vv(t, n, await Fv(t), void 0, r), o = t.policy ? Qu(r) : et();
    return { ...i, policy: o };
  } catch (n) {
    throw Pe(n, "setup_failed");
  }
}
async function VP(e) {
  const t = kP(e);
  try {
    const n = Ze(), r = t.policy ?? et(), i = await ct(async (s) => {
      let a;
      if (await Ne(
        {
          title: "unlock.sessionTitle",
          subtitle: qe("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await Eb({ wrapMeta: t.wrapMeta, currentRpId: n, abortSignal: s, policy: r });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? Qu(r) : et();
    return { ...i, policy: o };
  } catch (n) {
    throw Pe(n, "unlock_failed");
  }
}
async function qP(e) {
  const t = L_(e);
  t.wrapMeta && nf(t.wrapMeta);
  try {
    if (t.kind === "static" && !et().parentValueSealAllowed)
      throw new g("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await LP(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await TT({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await PT({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Bl() }));
  } catch (n) {
    throw Pe(n, "seal_failed");
  }
}
async function WP(e, t) {
  try {
    const n = Rv(e), r = t.takeAuthorizationWindow();
    if (!r) throw new g("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Po(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + Bv };
    try {
      const a = await ct(async (c) => {
        const d = An([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await zt(s, d.signal, r);
          i.assertCurrent();
          const u = Mc(l, s);
          return i.assertCurrent(), { envelope: u.envelope, accounts: u.accounts, expectedAccount0: u.expectedAccount0, establishingVmk: i.freshSetup };
        } finally {
          d.cleanup();
        }
      });
      return o = !0, a;
    } finally {
      i.release({ completed: o });
    }
  } catch (n) {
    throw Pe(n, "seal_hd_failed");
  }
}
async function GP(e, t) {
  const n = H8(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = xt(u.material.envelope);
      if (!Nf(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return uf({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== s)) throw new g("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return le(p);
    };
    if (a.some((u) => c(u) !== c(a[0])))
      throw new g("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        _c({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), Iv(f);
    };
    return await Kv({
      tier: "R2",
      wrapMeta: s,
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (u) => {
        r?.dismiss(), r = u;
      },
      lockedPrompt: {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ts(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await fo(f, u)), go(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Ts(d),
        challenge: await Wy(a.map((p) => sd(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await fo(f, u);
        p.assertCurrent(), l(h), go(a);
        const w = [];
        try {
          for (const S of o)
            w.push(await wn(S.sealed, u, jr(S.item.material.name, S.recordMetadata))), p.assertCurrent();
          l(h), await vs(a), p.assertCurrent(), l(h);
          const y = r;
          r = void 0;
          const m = et().strictApprovals, b = [];
          for (const [S, E] of o.entries()) {
            const $ = E.item.field ?? n.defaultFieldLabel;
            b.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(w[S]),
              ...E.item.fieldType !== void 0 ? { fieldType: E.item.fieldType } : {},
              ...m ? { copyChallenge: await Wy(`reveal-copy:${E.item.context.requestId}:${E.item.material.name}`) } : {}
            });
          }
          const k = Lt().expiresAt;
          await RP({ kind: "protected-display", name: n.secret, rows: b, wrapMeta: f, ...k !== void 0 ? { notAfter: k } : {} }, y, p.signal, () => {
            i = !0;
          });
        } finally {
          for (const y of w) y.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (o) {
    if (i && o instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(o.message)) return { completed: !0 };
    throw Pe(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function ZP(e, t) {
  try {
    const n = mT(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new g("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Re(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: Re(s.display ?? "") },
        details: Ts(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Kr(r.signingContext)) {
      const s = !et().strictApprovals;
      let a, c;
      try {
        if (Lt().state !== "unlocked") {
          const d = Po(i);
          try {
            await Xf({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Re(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: et(),
              abortSignal: d.signal,
              onUnlocked: (l) => {
                a = l;
              },
              ...s ? { keepOpen: (l) => {
                c = l;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
          } finally {
            d.release();
          }
        }
        return a?.assertCurrent(), await xi(async (d, l, u) => {
          const f = await gy(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await yd({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), my(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => vs([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await Kv({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await gy(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => my(n, s, a),
      beforeSuccess: () => vs([r.context])
    });
  } catch (n) {
    throw Pe(n, "sign_failed");
  }
}
async function YP(e, t) {
  const n = SP(e);
  try {
    const i = xt(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = xt(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new g("invalid_payload", "approveRelease items must share one VMK context");
      if (!Nf(p.recordMetadata)) throw new g("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = av(n.items), s = Lt(i).state, a = et(), c = sv({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await Xf({
        title: "release.title",
        subtitle: qe("release.subtitle", { count: n.items.length }),
        details: Ts(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, w;
      try {
        const y = await xi(
          async (m, b, k) => {
            const S = await BT({
              items: n.items,
              vmk: m,
              wrapMeta: b,
              consumeReplayIds: !1,
              onApprovalAccepted: (E) => {
                w = E;
              },
              confirm: (E) => !c.confirm || p ? Promise.resolve() : yd({
                title: "release.title",
                subtitle: qe("release.subtitle", { count: n.items.length }),
                details: Ts(E.display, E.recipient),
                challenge: E.challenge,
                label: "release.confirm",
                wrapMeta: b,
                passkey: f,
                abortSignal: k.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return k.assertCurrent(), S;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => vs(n.items.map((m) => m.context), w)
          }
        );
        return h = !0, y;
      } catch (y) {
        throw d && !h && Lt().state === "unlocked" && St({ broadcast: !0, reason: "manual-lock" }), y;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && Dv(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Pe(r, "approve_release_failed");
  }
}
async function XP(e, t) {
  let n;
  if (await ct(async (r) => {
    Hr(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      Hr(e);
      const d = await zt(i, r, c);
      if (d.kind !== "assertion") throw new g("authorization_result_invalid", "policy assertion is missing");
      n = Yl(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    Hr(e);
    const a = Qm(e);
    await Ne(
      a,
      r,
      (c) => st({
        uiShowPending: ot,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new g("authorization_result_invalid", "policy assertion is missing");
  return Yl(n, e);
}
async function JP(e, t) {
  try {
    const n = zT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await XP(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Pe(n, "policy_authorization_failed");
  }
}
async function QP(e, t) {
  let n;
  if (await ct(async (r) => {
    mn(e);
    const i = { kind: "standard-reveal", context: e }, o = async (c) => {
      mn(e);
      const d = await zt(i, r, c);
      if (d.kind !== "assertion") throw new g("authorization_result_invalid", "standard reveal assertion is missing");
      n = Xl(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    mn(e);
    const a = rb(e);
    await Ne(
      a,
      r,
      (c) => st({
        uiShowPending: ot,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new g("authorization_result_invalid", "standard reveal assertion is missing");
  return Xl(n, e);
}
async function e4(e, t) {
  try {
    const n = WT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await QP(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Pe(n, "standard_reveal_authorization_failed");
  }
}
async function t4() {
  try {
    return await u8();
  } catch (e) {
    throw Pe(e, "standard_upgrade_begin_failed");
  }
}
async function n4(e, t, n, r) {
  Ra(e, t);
  const i = f8(e), o = Yi(n);
  let s;
  if (!o) {
    const l = Kn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 1) throw new Error("passkey-multiple-not-supported");
    const u = l[0];
    if (!u.credentialId || !t.factors.some((f) => f.credentialId === u.credentialId))
      throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: u.credentialId,
      prfSalt: J(u.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Po(n);
  let d;
  try {
    if (await ct(async (u) => {
      const f = An([u, i, ...c ? [c.signal] : []]);
      try {
        Jt(t), Ra(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          Jt(t), Ra(e, t), c?.assertCurrent();
          const b = await zt(p, f.signal, m);
          if (f.signal.aborted) throw Ce(f.signal);
          if (Ra(e, t), c?.assertCurrent(), s) {
            if (b.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const k = ss(b.assertion, t);
            if (await p8(e, n, async () => {
              await zs({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: Q(b.prfOutput),
                  prfSalt: Q(b.prfSalt),
                  ...Us(k)
                },
                abortSignal: f.signal,
                onCommitted: (S) => {
                  d = S;
                }
              });
            }), f.signal.aborted) throw Ce(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (b.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!Yi(n)) throw new Error("vault-locked");
          a = ss(b.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        Jt(t);
        const y = ib(t);
        await Ne(
          y,
          f.signal,
          (m) => st({
            uiShowPending: ot,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !a) throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = ss(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Yi(n)) throw new Error("vault-locked");
    return h8(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function r4(e, t) {
  try {
    const n = r8(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await n4(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Pe(n, "standard_upgrade_authorization_failed");
  }
}
async function i4(e) {
  const t = i8(e);
  try {
    return await xi(
      async (n, r) => y8({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw yv(t.upgradeSessionId), Pe(n, "standard_upgrade_complete_failed");
  }
}
function o4(e) {
  const t = o8(e);
  return yv(t.upgradeSessionId), { cancelled: !0 };
}
async function s4() {
  try {
    return await h_();
  } catch (e) {
    throw Pe(e, "standard_upgrade_begin_failed");
  }
}
async function a4(e, t, n, r) {
  Sa(e, t);
  const i = y_(e), o = Yi(n);
  let s;
  if (!o) {
    const l = Kn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 1) throw new Error("passkey-multiple-not-supported");
    const u = l[0];
    if (!u.credentialId || !t.factors.some((f) => f.credentialId === u.credentialId))
      throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: u.credentialId,
      prfSalt: J(u.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Po(n);
  let d;
  try {
    if (await ct(async (u) => {
      const f = An([u, i, ...c ? [c.signal] : []]);
      try {
        Xe(t.expiresAt), Sa(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          Xe(t.expiresAt), Sa(e, t), c?.assertCurrent();
          const b = await zt(p, f.signal, m);
          if (f.signal.aborted) throw Ce(f.signal);
          if (Sa(e, t), c?.assertCurrent(), s) {
            if (b.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const k = is(b.assertion, t);
            if (await w_(e, n, async () => {
              await zs({
                wrapMeta: n,
                currentRpId: Ze(),
                assertion: {
                  prfOutput: Q(b.prfOutput),
                  prfSalt: Q(b.prfSalt),
                  ...Us(k)
                },
                abortSignal: f.signal,
                onCommitted: (S) => {
                  d = S;
                }
              });
            }), f.signal.aborted) throw Ce(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (b.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!Yi(n)) throw new Error("vault-locked");
          a = is(b.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        Xe(t.expiresAt);
        const y = gb(t);
        await Ne(
          y,
          f.signal,
          (m) => st({
            uiShowPending: ot,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !a) throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
    const l = is(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Yi(n)) throw new Error("vault-locked");
    return g_(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function c4(e, t) {
  try {
    const n = c_(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await a4(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Pe(n, "standard_upgrade_authorization_failed");
  }
}
async function d4(e) {
  const t = d_(e);
  try {
    return await xi(
      async (n, r) => m_({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw wb(t.upgradeSessionId), Pe(n, "standard_upgrade_complete_failed");
  }
}
function l4(e) {
  const t = l_(e);
  return wb(t.upgradeSessionId), { cancelled: !0 };
}
async function u4(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = yb(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), s = xt(i).vmkWrapMeta;
    return Fs(), Hs(), St({ broadcast: !1, reason: "manual-lock" }), await ct(async (a) => {
      Xe(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        Xe(r.expiresAt, Date.now(), 33e4);
        const p = await zt(c, a, f);
        if (a.aborted) throw Ce(a);
        if (p.kind !== "unlock")
          throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await zs({
          wrapMeta: s,
          currentRpId: Ze(),
          assertion: {
            prfOutput: Q(p.prfOutput),
            prfSalt: Q(p.prfSalt),
            ...p.credentialId ? { credentialId: p.credentialId } : {},
            ...p.uv !== void 0 ? { uv: p.uv } : {},
            ...p.authFlags ? { authFlags: p.authFlags } : {}
          },
          abortSignal: a,
          onCommitted: (h) => {
            n = h;
          }
        });
      }, l = t.takeAuthorizationWindow();
      if (l) {
        await d(l);
        return;
      }
      const u = mb(r);
      await Ne(
        u,
        a,
        (f) => st({
          uiShowPending: ot,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await xi(
      async (a, c) => v_({
        context: r,
        stagedEnvelope: i,
        vmk: a,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: s, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Pe(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Ps = null, Gn = null, iu = null;
function Gs() {
  const e = iu;
  iu = null, e?.();
}
function f4(e) {
  Gs(), iu = JA(e);
}
function Jf() {
  Gn && Gn.abort(new g("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return Gn = e, e;
}
function Qf(e) {
  Gn === e && (Gn = null);
}
function p4(e) {
  const t = Gn;
  Gn = null, t?.abort(new g("authorization_cancelled", e, !0));
}
function ro(e = !0) {
  const t = Ps;
  if (Ps = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function En(e = "passkey rotation cancelled") {
  p4(e), ro(!0), Gs(), Wf(e);
}
function h4(e, t) {
  if (ro(!0), !t.isOpen()) return;
  const n = Gf(e), r = () => ro(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    ro(!0), Gs(), Wf("passkey rotation handoff timed out");
  }, gv);
  Ps = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function y4(e) {
  const t = Ps;
  if (t) {
    if (t.rotationId !== e) {
      ro(!0);
      return;
    }
    return Ps = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function qv(e) {
  const t = ye.getPinnedParentOrigin();
  if (!t)
    throw new g("invalid_payload", "legacy root requires a pinned parent origin");
  let n;
  try {
    n = new URL(t).hostname.toLowerCase();
  } catch {
    throw new g("invalid_payload", "pinned parent origin is invalid");
  }
  if (e.toLowerCase() !== n)
    throw new g("invalid_payload", "legacy root vaultHost does not match parent origin");
}
async function w4(e, t) {
  let n, r;
  try {
    const i = Vf(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    dt(i.wrapMeta).root_meta === void 0 && qv(i.context.vaultHost), En("passkey rotation superseded"), Fs(), Hs(), St({ broadcast: !0, reason: "manual-lock" });
    const o = S8();
    r = Jf(), f4(tf(i.wrapMeta));
    const s = !jv();
    let a;
    if (await ct(
      async (f) => {
        const p = An([f, r.signal]);
        try {
          Ut(i.context.expiresAt);
          const h = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta
          }, w = async (b) => {
            Ut(i.context.expiresAt);
            const k = await zt(
              h,
              p.signal,
              b,
              s ? {
                onKeepOpen: (S) => {
                  n?.dismiss(), n = S;
                }
              } : {}
            );
            if (p.signal.aborted) throw Ce(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
            a = k;
          }, y = t.takeAuthorizationWindow();
          if (y) {
            await w(y);
            return;
          }
          const m = bb(i.context);
          await Ne(
            m,
            p.signal,
            (b) => st({
              uiShowPending: ot,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: b,
              requireParentSurface: !0
            }),
            () => w()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), r.signal.aborted) throw Ce(r.signal);
    if (!a)
      throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = Q(a.prfOutput), d = Q(a.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw Ce(r.signal);
      l = await _8({
        context: i.context,
        wrapMeta: i.wrapMeta,
        assertion: a.assertion,
        prfOutput: c,
        prfSalt: d,
        expectedGeneration: o
      });
    } finally {
      c.fill(0), d.fill(0);
    }
    if (r.signal.aborted) throw Ce(r.signal);
    if (Gf(i.context.rotationId).addEventListener("abort", () => Gs(), { once: !0 }), n) {
      const f = n;
      n = void 0, h4(i.context.rotationId, f);
    }
    return l;
  } catch (i) {
    if (n) {
      n.dismiss();
      try {
        n.target.closed || n.target.close();
      } catch {
      }
      n = void 0;
    }
    throw r && Gn === r && En("passkey rotation authorize failed"), Pe(i, "passkey_rotate_authorize_failed");
  } finally {
    r && Qf(r);
  }
}
async function g4(e, t) {
  let n, r, i, o, s, a = !1;
  try {
    n = kv(e), ol(n), r = A8(n.rotationId), i = Gf(n.rotationId), o = Date.now() + E8(n.rotationId), s = y4(n.rotationId);
  } catch (l) {
    throw En("passkey rotation create validation failed"), Pe(l, "passkey_rotate_create_failed");
  }
  const c = Jf();
  let d;
  try {
    if (await ct(
      async (f) => {
        const p = An([f, i, c.signal]);
        try {
          ol(n);
          const h = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            vaultHost: r,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: o
          }, w = async (b, k) => {
            ol(n);
            let S = !1;
            try {
              const E = await zt(h, p.signal, b, {
                knownTarget: k,
                onPosted: () => {
                  S = !0;
                }
              });
              if (p.signal.aborted) throw Ce(p.signal);
              if (E.kind !== "passkey-rotate-created")
                throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
              d = E;
            } catch (E) {
              throw k && !S && Yf(E) ? new Error("waiting-window-gone") : E;
            }
          };
          if (s?.isOpen())
            try {
              await w(s.id, s.target);
              return;
            } catch (b) {
              if (!(b instanceof Error && b.message === "waiting-window-gone")) throw b;
            }
          const y = t.takeAuthorizationWindow();
          if (y) {
            await w(y);
            return;
          }
          const m = vb(r);
          await Ne(
            m,
            p.signal,
            (b) => st({
              uiShowPending: ot,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: b,
              requireParentSurface: !0
            }),
            () => w()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), c.signal.aborted) throw Ce(c.signal);
    if (!d)
      throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
    const l = Q(d.prfOutput), u = Q(d.prfSalt);
    try {
      if (c.signal.aborted) throw Ce(c.signal);
      const f = await I8({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Ze(),
        createdCredential: { credentialId: d.credentialId },
        prfOutput: l,
        prfSalt: u
      });
      return a = !0, {
        rotationId: f.rotationId,
        newWrapMeta: f.newWrapMeta,
        registration: d.registration,
        tag1: f.tag1
      };
    } finally {
      l.fill(0), u.fill(0);
    }
  } catch (l) {
    throw !a && Gn === c && En("passkey rotation create failed"), Pe(l, "passkey_rotate_create_failed");
  } finally {
    if (Qf(c), s) {
      s.dismiss();
      try {
        s.target.closed || s.target.close();
      } catch {
      }
    }
    a && (Gs(), ro(!0));
  }
}
async function m4(e, t) {
  let n;
  try {
    if (_v())
      throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = qf(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    dt(r.stagedNewWrapMeta).root_meta === void 0 && qv(r.context.vaultHost), Fs(), Hs(), St({ broadcast: !0, reason: "manual-lock" }), n = Jf();
    let i;
    if (await ct(
      async (a) => {
        const c = An([a, n.signal]);
        try {
          Ut(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord
          }, l = async (p) => {
            Ut(r.context.expiresAt);
            const h = await zt(d, c.signal, p);
            if (c.signal.aborted) throw Ce(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = xb(r.context);
          await Ne(
            f,
            c.signal,
            (p) => st({
              uiShowPending: ot,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: p,
              requireParentSurface: !0
            }),
            () => l()
          );
        } finally {
          c.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), n.signal.aborted) throw Ce(n.signal);
    if (!i)
      throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = Q(i.prfOutput), s = Q(i.prfSalt);
    try {
      if (n.signal.aborted) throw Ce(n.signal);
      return await T8({
        context: r.context,
        stagedNewWrapMeta: r.stagedNewWrapMeta,
        sampleRecord: r.sampleRecord,
        assertion: i.assertion,
        prfOutput: o,
        prfSalt: s
      });
    } finally {
      o.fill(0), s.fill(0);
    }
  } catch (r) {
    throw Pe(r, "passkey_rotate_verify_failed");
  } finally {
    n && Qf(n);
  }
}
function b4() {
  return En("passkey rotation cancelled"), { ok: !0 };
}
async function v4(e) {
  const t = AP(e);
  try {
    const n = await yE(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Pe(n, "delete_authz_failed");
  }
}
function x4() {
  const e = ou();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && hd({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), te(s, "setup.title"), te(a, "setup.subtitle"), te(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", te(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", te(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, te(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = NP(u);
  } catch {
    d.disabled = !0, te(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Uv}${r}`), h = (w) => {
    const y = Pe(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: _e,
      id: r,
      code: y.code,
      message: y.message,
      retryable: y.retryable
    };
    KP(r, y), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, te(l, Re(y.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, te(l, "setup.passkeyPrompt");
    let w;
    try {
      w = af({
        rpId: Ze(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (y) {
      h(y);
      return;
    }
    w.then((y) => {
      const m = { type: "setup-created", build: _e, id: r, result: y };
      DP(r, y), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      te(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function k4() {
  const e = ou();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && hd({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), te(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const S = window.opener;
    if (!S) return [];
    const E = [S];
    try {
      for (let $ = 0; $ < S.frames.length; $ += 1) E.push(S.frames[$]);
    } catch {
    }
    return E;
  };
  let c = null;
  const d = (S) => {
    try {
      c?.postMessage(S, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, h = null, w = null;
  const y = setTimeout(() => te(s, "authorize.waitingLong"), hP), m = () => {
    if (!l)
      for (const S of u ? c ? [c] : [] : a())
        try {
          S.postMessage({ type: "authorization-ready", build: _e, id: r }, window.location.origin);
        } catch {
        }
  }, b = (S) => {
    if (l) return;
    l = !0, w && clearInterval(w), h && clearTimeout(h), clearTimeout(y), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const E = new AbortController(), $ = u;
    if (!(!$ || (f === "passkey-rotate" ? "kind" in S && S.kind === "passkey-rotate-create" && S.rotationId === p : "kind" in S ? S.kind === "protected-display" : S.passkey === "none" && !S.keepOpen))) {
      d({ type: "authorization-error", build: _e, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const H = !$ && ("kind" in S && S.kind === "passkey-rotate-authorize" && S.keepOpen === !0 || !("kind" in S) && S.keepOpen === !0);
    H || window.removeEventListener("message", k);
    const R = (x) => {
      window.removeEventListener("message", k);
      const v = Pe(x, x instanceof Error && x.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: _e,
        id: r,
        ...v.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, z = (x, v) => {
      x.then(
        () => {
          try {
            d({ type: "authorization-approved", build: _e, id: r, result: v() }), H ? K() : setTimeout(() => window.close(), 250);
          } catch (A) {
            R(A);
          }
        },
        R
      );
    }, K = () => {
      const x = "kind" in S && S.kind === "passkey-rotate-authorize";
      if (u = !0, f = x ? "passkey-rotate" : "legacy", p = x ? S.context.rotationId : null, l = !1, x) {
        const v = A_(), A = bo(v.title, v.subtitle);
        A.body.classList.add("waiting"), te(A.body, v.status), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), A.body.classList.remove("waiting"), window.close();
        }, gv);
      } else {
        const v = bo("authorize.continuingTitle", "kind" in S ? Re("") : S.prompt.subtitle);
        v.body.classList.add("waiting"), te(v.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), v.body.classList.remove("waiting"), te(v.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), wP);
        }, yP);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in S && S.kind === "protected-display") {
      const x = Math.min(Date.now() + Un, S.notAfter ?? Number.POSITIVE_INFINITY);
      if (x <= Date.now()) {
        R(new g("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const v = () => E.abort(new g("authorization_window_timeout", "secure window display expired", !0)), A = () => {
        Date.now() >= x && v();
      }, O = () => E.abort(new g("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(v, Math.max(0, x - Date.now()));
      window.addEventListener("pagehide", O, { once: !0 });
      for (const B of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(B, A);
      const P = V8({
        name: S.name,
        abortSignal: E.signal,
        rows: S.rows.map((B) => {
          const C = B.copyChallenge;
          return {
            label: B.label,
            value: new TextEncoder().encode(B.value),
            ...B.fieldType !== void 0 ? { fieldType: B.fieldType } : {},
            ...C ? {
              prepareCopy: async (L) => {
                await Gy({ wrapMeta: S.wrapMeta, challenge: C, abortSignals: [L, E.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", O);
        for (const B of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(B, A);
      });
      z(P, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in S) {
      if (S.kind === "protected-hd-wallet") {
        let A;
        const O = () => E.abort(new g("authorization_cancelled", "protected HD window closed", !0)), _ = setTimeout(() => E.abort(new g("authorization_window_timeout", "protected HD window expired", !0)), mi(S));
        window.addEventListener("pagehide", O, { once: !0 });
        const P = G8(S, E.signal, lP).then((B) => {
          A = B;
        }).catch((B) => {
          throw sf(B) || B instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(B.message) ? new g("authorization_cancelled", "protected HD operation cancelled", !0) : B;
        }).finally(() => {
          clearTimeout(_), window.removeEventListener("pagehide", O);
        });
        z(P, () => {
          if (E.signal.aborted) throw Ce(E.signal);
          if (mi(S), !A) throw new g("authorization_result_invalid", "protected HD result is missing");
          return A;
        });
        return;
      }
      if (S.kind === "standard-reveal") {
        let A;
        try {
          A = mn(S.context);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const _ = rb(S.context, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              mn(S.context), O = await ZT(S.context, E.signal);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: O };
          }
        );
        return;
      }
      if (S.kind === "standard-upgrade") {
        let A;
        try {
          A = Jt(S.context);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const _ = ib(S.context, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              Jt(S.context), O = await a8(S.context, E.signal, S.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
            return O;
          }
        );
        return;
      }
      if (S.kind === "standard-upgrade-key") {
        let A;
        try {
          A = Xe(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const _ = gb(S.context, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              Xe(S.context.expiresAt), O = await f_(S.context, E.signal, S.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
            return O;
          }
        );
        return;
      }
      if (S.kind === "standard-upgrade-key-verify") {
        let A, O;
        try {
          A = Xe(S.context.expiresAt, Date.now(), 33e4), O = xt(S.stagedEnvelope).vmkWrapMeta;
        } catch (L) {
          R(L);
          return;
        }
        let _;
        const P = mb(S.context, { hideCancel: window.self === window.top }), B = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => E.abort(new g("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          Ne(
            P,
            E.signal,
            (L) => st({
              uiShowPending: ot,
              visibilityTarget: L,
              requireParentSurface: !0
            }),
            async () => {
              Xe(S.context.expiresAt, Date.now(), 33e4);
              const L = Kn(O), M = await yo(L, Ze(), E.signal);
              try {
                _ = {
                  kind: "unlock",
                  prfOutput: J(M.prfOutput),
                  prfSalt: J(M.prfSalt),
                  ...M.credentialId ? { credentialId: M.credentialId } : {},
                  ...M.uv !== void 0 ? { uv: M.uv } : {},
                  ...M.authFlags ? { authFlags: M.authFlags } : {}
                };
              } finally {
                M.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return _;
          }
        );
        return;
      }
      if (S.kind === "passkey-rotate-authorize") {
        let A;
        try {
          A = Ut(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const _ = bb(S.context, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              const C = Ut(S.context.expiresAt), L = Kn(S.wrapMeta), M = mv(S.context), N = await xc(L, Ze(), M, E.signal, C);
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: N.assertion,
                  prfOutput: J(N.prfOutput),
                  prfSalt: J(N.prfSalt)
                };
              } finally {
                N.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
            return O;
          }
        );
        return;
      }
      if (S.kind === "passkey-rotate-create") {
        const A = S.expiresAtMs - Date.now();
        if (!Number.isFinite(A) || A <= 0) {
          R(new g("context_expired", "passkey rotation expired", !0));
          return;
        }
        let O;
        const _ = vb(S.vaultHost, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= S.expiresAtMs)
                throw new g("context_expired", "passkey rotation expired", !0);
              const C = hm();
              try {
                const L = await mE({
                  rpId: Ze(),
                  vaultUserHandle: S.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: S.authzRegistrationOptions,
                  prfSalt: C,
                  abortSignal: E.signal
                });
                try {
                  O = {
                    kind: "passkey-rotate-created",
                    credentialId: L.credentialId,
                    registration: L.authzRegistration,
                    prfOutput: J(L.prfOutput),
                    prfSalt: J(L.prfSalt)
                  };
                } finally {
                  L.prfOutput.fill(0);
                }
              } finally {
                C.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
            return O;
          }
        );
        return;
      }
      if (S.kind === "passkey-rotate-verify") {
        let A;
        try {
          A = Ut(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const _ = xb(S.context, { hideCancel: window.self === window.top }), P = () => E.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => E.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), z(
          Ne(
            _,
            E.signal,
            (C) => st({
              uiShowPending: ot,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              const C = Ut(S.context.expiresAt), L = Kn(S.stagedNewWrapMeta), M = bv(S.context), N = await xc(L, Ze(), M, E.signal, C);
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: N.assertion,
                  prfOutput: J(N.prfOutput),
                  prfSalt: J(N.prfSalt)
                };
              } finally {
                N.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
            return O;
          }
        );
        return;
      }
      if (S.kind !== "signing-policy-downgrade") {
        R(new g("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        Hr(S.context);
      } catch (A) {
        R(A);
        return;
      }
      let x;
      const v = Qm(S.context);
      z(
        Ne(
          v,
          E.signal,
          (A) => st({
            uiShowPending: ot,
            visibilityTarget: A,
            requireParentSurface: !0
          }),
          async () => {
            Hr(S.context), x = await MT(S.context, E.signal);
          }
        ),
        () => {
          if (!x) throw new g("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: x };
        }
      );
      return;
    }
    let T = { kind: "confirmed" };
    const I = async () => {
      if (S.passkey === "none") return;
      if (S.passkey === "uv") {
        if (!S.prompt.challenge) throw new g("invalid_payload", "authorization challenge is missing");
        await Gy({
          wrapMeta: S.wrapMeta,
          challenge: S.prompt.challenge,
          abortSignals: [E.signal]
        });
        return;
      }
      const x = await yo(Kn(S.wrapMeta), Ze(), E.signal);
      T = {
        kind: "unlock",
        prfOutput: J(x.prfOutput),
        prfSalt: J(x.prfSalt),
        ...x.credentialId ? { credentialId: x.credentialId } : {},
        ...x.uv !== void 0 ? { uv: x.uv } : {},
        ...x.authFlags ? { authFlags: x.authFlags } : {}
      }, x.prfOutput.fill(0);
    };
    z(Ne(ov(S.prompt), E.signal, void 0, I), () => T);
  }, k = (S) => {
    if (S.origin !== window.location.origin) return;
    const E = S.data;
    if (!E || E.id !== r || !Mi(E.build)) return;
    if (E.type === "authorization-dismiss") {
      u && !l && S.source === c && (l = !0, w && clearInterval(w), h && clearTimeout(h), window.removeEventListener("message", k), window.close());
      return;
    }
    if (E.type !== "authorization-request" || l) return;
    const $ = u ? S.source === c ? c : void 0 : a().find((U) => U === S.source);
    if ($) {
      c = $;
      try {
        b(TP(E.request));
      } catch (U) {
        const H = Pe(U, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: _e,
          id: r,
          ...H.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", k), m(), w = setInterval(m, 500);
}
function S4() {
  if (window.self !== window.top || ou().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && te(e, "sandbox.intro");
}
ye.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new g("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== _e.buildHash)
    throw new g("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = mP(t.appearance);
  r && hd(r);
  const i = qy ? et() : Qu(t.policy === void 0 ? void 0 : Ju(t.policy));
  return qy = !0, {
    accepted: !0,
    channel: Ar,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: _e,
    policy: i
  };
});
ye.register("set-appearance", (e) => (hd(Hv(e)), { accepted: !0 }));
ye.register("status", (e) => {
  const t = xP(e);
  try {
    t.wrapMeta && Lt(t.wrapMeta);
    const n = Lt(), r = et();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Pe(n, "invalid_wrap_meta");
  }
});
ye.register("setup", jP);
ye.register("unlock", VP);
ye.register("lock", () => (Fs(), Hs(), En("vault locked"), { ...St({ broadcast: !0, reason: "manual-lock" }), policy: et() }));
ye.register("seal", qP);
ye.register("sealHdWallet", WP);
ye.register("reveal", GP);
ye.register("sign", ZP);
ye.register("approveRelease", YP);
ye.register("deleteAuthzAssertion", v4);
ye.register("authorizeSigningPolicyDowngrade", JP);
ye.register("authorizeStandardReveal", e4);
ye.register("beginStandardUpgrade", t4);
ye.register("authorizeStandardUpgrade", r4);
ye.register("completeStandardUpgrade", i4);
ye.register("cancelStandardUpgrade", o4);
ye.register("beginStandardUpgradeKey", s4);
ye.register("authorizeStandardUpgradeKey", c4);
ye.register("completeStandardUpgradeKey", d4);
ye.register("cancelStandardUpgradeKey", l4);
ye.register("verifyStandardUpgradeKey", u4);
ye.register("authorizePasskeyRotate", w4);
ye.register("createReplacementPasskey", g4);
ye.register("verifyReplacementPasskey", m4);
ye.register("cancelPasskeyRotate", b4);
rd(() => En("vault lifecycle reset"));
R_((e) => {
  e.preservePasskeyRotateCustody || En("superseded by another vault operation");
});
XA((e) => ye.emit("vault.state", e));
__((e) => ye.emit(e));
await nx();
ye.start();
window.addEventListener("pagehide", () => {
  Fs(), Hs(), En("sandbox unloaded"), aE();
});
window.addEventListener("beforeunload", () => {
  En("passkey rotation interrupted by unload");
});
x4();
k4();
S4();
window.self !== window.top && document.body.classList.add("embedded");
const Wv = globalThis.crypto, A4 = { webcrypto: Wv }, Gv = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: A4,
  webcrypto: Wv
}, Symbol.toStringTag, { value: "Module" }));
export {
  TP as decodeAuthorizationRequest,
  IP as serializeAuthorizationRequest
};
