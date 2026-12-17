const Yr = "avibe.vault.crypto";
const Ee = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "76974d9c48ffe92c8d35f16de3be7256474ef3f5c61add129b287f99c3798815"
};
class g extends Error {
  code;
  retryable;
  constructor(t, n, r = !1) {
    super(n ?? t), this.code = t, this.retryable = r;
  }
}
function qf(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Mv(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Yr && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Dv = /^[A-Za-z0-9_-]{16,128}$/;
function zy(e) {
  return typeof e == "object" && e !== null;
}
function Kv(e) {
  return zy(e) ? e.channel === Yr && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class Fv {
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
        channel: Yr,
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
      channel: Yr,
      version: 2,
      build: Ee,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !qf(t.origin)) return;
    if (Kv(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Mv(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Dv.test(n.authorizationWindow))) {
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
        channel: Yr,
        version: 2,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof g ? c.code : "internal_error", l = c instanceof g ? c.retryable : !1, u = c instanceof g ? c.message : void 0;
      this.reply(t.source, this.fail(n.id, d, u, l)), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !zy(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !qf(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Yr, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Xl() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function My(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return Ee.buildHash !== "dev" && (i.pathname = `/v/${Ee.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function zi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === Ee.buildHash && t.sandboxVersion === Ee.sandboxVersion;
}
async function jv() {
  if (Ee.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${Ee.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${Ee.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (d) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
class nn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class dn extends nn {
}
class Ta extends nn {
}
class Ks extends nn {
}
class Vv extends nn {
}
class qv extends nn {
}
class Wv extends nn {
}
class Gv extends nn {
}
class Zv extends nn {
}
class Yv extends nn {
}
class Xv extends nn {
}
class Jl extends nn {
}
const Jv = {}, Dy = Qv(globalThis, Jv);
function Qv(e, t) {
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
async function ex() {
  if (Dy !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Hv);
    return e.subtle;
  } catch (e) {
    throw new Jl(e);
  }
}
class Ql {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await ex());
  }
}
const rr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Wf = {
  DhkemX25519HkdfSha256: 32
}, Ky = {
  HkdfSha256: 1
}, eu = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Ma = 8192, tx = 268435456, Gf = 32, lt = /* @__PURE__ */ new Uint8Array(0), ln = 0n, Ei = 1n, Fs = 2n, nx = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Zf = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Pa(e) {
  return new Uint8Array(ve(e));
}
function ve(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class rx extends Ql {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ky.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: lt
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
    return r.set(Zf, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Zf, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : ve(t);
    if (r.byteLength !== this.hashSize)
      throw new dn("The salt length must be the same as the hashSize");
    const i = ve(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = ve(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = lt;
    const d = Pa(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = ve(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: ve(t),
      info: ve(r)
    }, s, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === lt)
      throw new Error("Not initialized. Call init()");
  }
}
class Fy extends rx {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ky.HkdfSha256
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
const Co = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Zo(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function js(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Yf(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function ix() {
  if (typeof Dy < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Hv);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function ox(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const sx = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), ax = /* @__PURE__ */ new Uint8Array([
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
function cx(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class dx {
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
    const i = new Uint8Array(nx);
    i.set(Zo(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(ve(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(ve(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = ve(t);
    if (n.byteLength > Ma)
      throw new dn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Co(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Co(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = js(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = js(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Co(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = cx(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Vv(o);
    }
  }
  async decap(t) {
    const n = ve(t.enc), r = await this._prim.deserializePublicKey(n), i = Co(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Co(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = js(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = js(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new qv(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(sx, t), i = this._kdf.buildLabeledInfo(ax, n, this.secretSize);
    return await this._kdf.extractAndExpand(lt, r, i, this.secretSize);
  }
}
const Vs = ["deriveBits"], lx = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), ux = /* @__PURE__ */ new Uint8Array([115, 107]);
class _i {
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
class fx {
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
      return Promise.reject(new Ta(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(ve(t), !0);
    } catch (n) {
      throw new Ks(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Ta(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(ve(t), !1);
    } catch (n) {
      throw new Ks(n);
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
      throw new Ks(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new _i(this._algName, t, "private", Vs);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Jl(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = ve(t), r = await this._hkdf.labeledExtract(lt.buffer, lx, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, ux, lt, this._nSk), o = new _i(this._algName, new Uint8Array(i), "private", Vs);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Xv(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new _i(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Ks(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Ta(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new _i(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Vs));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new _i(this._algName, Yf(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new _i(this._algName, Yf(t.d), "private", Vs)));
    });
  }
}
const px = ["encrypt", "decrypt"];
function hx(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function os(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Kn(e, t, n = "") {
  const r = hx(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function Da(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function yx(e, t) {
  Kn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function wx(e) {
  if (typeof e == "bigint") {
    if (!Oa(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    os(e);
  return e;
}
function Ka(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const gx = /* @__PURE__ */ new Uint32Array([287454020]), mx = /* @__PURE__ */ new Uint8Array(gx.buffer);
mx[0];
function pd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function rn(e, t) {
  return e << 32 - t | e >>> t;
}
const jy = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", bx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), vx = [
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
function xx(e) {
  if (Kn(e), jy)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += bx[e[n]];
  return t;
}
const _n = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function il(e) {
  if (e >= _n._0 && e <= _n._9)
    return e - _n._0;
  if (e >= _n.A && e <= _n.F)
    return e - (_n.A - 10);
  if (e >= _n.a && e <= _n.f)
    return e - (_n.a - 10);
}
function kx(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (jy)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = il(e.charCodeAt(o)), a = il(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Sx(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = ln;
  for (let n = 0; n < e.length; n++) {
    const r = il(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | vx[r];
  }
  return t;
}
function Ax(e) {
  os(e, "numberToBigint");
  let t = e, n = ln, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Xf(e) {
  return Sx(xx(ol(Kn(e)).reverse()));
}
function Ex(e, t) {
  os(t), e = wx(e);
  const n = kx(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function _x(e, t) {
  return Ex(e, t).reverse();
}
function ol(e) {
  return Uint8Array.from(e);
}
function Oa(e) {
  return typeof e == "bigint" && ln <= e;
}
function Ix(e, t, n) {
  return Oa(e) && Oa(t) && Oa(n) && t <= e && e < n;
}
function Jf(e, t, n, r) {
  if (!Ix(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Tx(e, t = {}, n = {}) {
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
async function Px(e = 32) {
  const t = await ix(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function Ox(e) {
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
function Bx(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  os(e.outputLen), os(e.blockLen);
}
function Rx(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Vy = class {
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
    }), Bx(t), Kn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Ka(i);
  }
  update(t) {
    return Da(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Da(this), Kn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const qy = (e, t, n) => new Vy(e, t).update(n).digest();
qy.create = (e, t) => new Vy(e, t);
function Cx(e, t, n) {
  return e & t ^ ~e & n;
}
function $x(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Ux = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = pd(this.buffer);
  }
  update(t) {
    Da(this), Kn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = pd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Da(this), yx(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ka(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, Ax(this.length * 8), o), this.process(r, 0);
    const a = pd(t), c = this.outputLen;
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
const ir = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Hx = /* @__PURE__ */ Uint32Array.from([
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
]), or = /* @__PURE__ */ new Uint32Array(64);
let Lx = class extends Ux {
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
      or[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = or[u - 15], p = or[u - 2], h = rn(f, 7) ^ rn(f, 18) ^ f >>> 3, w = rn(p, 17) ^ rn(p, 19) ^ p >>> 10;
      or[u] = w + or[u - 7] + h + or[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = rn(a, 6) ^ rn(a, 11) ^ rn(a, 25), p = l + f + Cx(a, c, d) + Hx[u] + or[u] | 0, w = (rn(r, 2) ^ rn(r, 13) ^ rn(r, 22)) + $x(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Ka(or);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ka(this.buffer);
  }
}, Nx = class extends Lx {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ir[7] | 0
    });
  }
};
const zx = /* @__PURE__ */ Rx(
  () => new Nx(),
  /* @__PURE__ */ Ox(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Wy(e, t) {
  const n = e % t;
  return n >= ln ? n : t + n;
}
function Kt(e, t, n) {
  let r = e;
  for (; t-- > ln; )
    r *= r, r %= n;
  return r;
}
function Mx(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Dx(e) {
  return Tx(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function Kx(e) {
  const t = Dx(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || Px, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? Fs ** 254n : Fs ** 447n, h = a ? 8n * Fs ** 251n - Ei : 4n * Fs ** 445n - Ei, w = p + h + Ei, y = (x) => Wy(x, n), m = v(u);
  function v(x) {
    return _x(y(x), l);
  }
  function k(x) {
    const b = ol(Kn(x, l, "uCoordinate"));
    return a && (b[31] &= 127), y(Xf(b));
  }
  function S(x) {
    return Xf(i(ol(Kn(x, l, "scalar"))));
  }
  function I(x, b) {
    const A = N(k(b), S(x));
    if (A === ln)
      throw new Error("invalid private or public key received");
    return v(A);
  }
  function $(x) {
    return I(x, m);
  }
  const H = $, U = I;
  function R(x, b, A) {
    const O = y(x * (b - A));
    return b = y(b - O), A = y(A + O), { x_2: b, x_3: A };
  }
  function N(x, b) {
    Jf("u", x, ln, n), Jf("scalar", b, p, w);
    const A = b, O = x;
    let E = Ei, P = ln, B = x, C = Ei, L = ln;
    for (let z = d - 1n; z >= ln; z--) {
      const F = A >> z & Ei;
      L ^= F, { x_2: E, x_3: B } = R(L, E, B), { x_2: P, x_3: C } = R(L, P, C), L = F;
      const j = E + P, W = y(j * j), D = E - P, G = y(D * D), Z = W - G, ce = B + C, se = B - C, Ce = y(se * j), gt = y(ce * D), er = Ce + gt, Ai = Ce - gt;
      B = y(er * er), C = y(O * y(Ai * Ai)), E = y(W * G), P = y(Z * (W + y(f * Z)));
    }
    ({ x_2: E, x_3: B } = R(L, E, B)), { x_2: P, x_3: C } = R(L, P, C);
    const M = o(P);
    return y(E * M);
  }
  const K = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, T = async (x) => (x === void 0 && (x = await c(l)), Kn(x, K.seed, "seed"), x), _ = { randomSecretKey: T };
  return Object.freeze({
    keygen: Mx(T, H),
    getSharedSecret: U,
    getPublicKey: H,
    scalarMult: I,
    scalarMultBase: $,
    utils: _,
    GuBytes: m.slice(),
    lengths: K
  });
}
class Fx extends Ql {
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
    }), this._rawKey = ve(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: ve(t),
      additionalData: ve(r)
    };
    return await this._api.encrypt(i, this._key, ve(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: ve(t),
      additionalData: ve(r)
    };
    return await this._api.decrypt(i, this._key, ve(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, px);
  }
}
class jx {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: eu.Aes128Gcm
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
    return new Fx(t);
  }
}
class Vx extends jx {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: eu.Aes256Gcm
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
function Qf() {
  return new Promise((e, t) => {
    t(new Jl("Not supported"));
  });
}
const qx = new Uint8Array([115, 101, 99]);
class tu {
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
    return await Qf();
  }
  async open(t, n) {
    return await Qf();
  }
  async export(t, n) {
    const r = ve(t);
    if (r.byteLength > Ma)
      throw new dn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, qx, new Uint8Array(r), n);
    } catch (i) {
      throw new Wv(i);
    }
  }
}
class Wx extends tu {
}
class Gx extends tu {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Gy extends tu {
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
    const n = Zo(t.seq, t.baseNonce.byteLength);
    return ox(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Yv("Message limit reached");
    t.seq += 1;
  }
}
var Zx = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Yx = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ba;
class Zy {
  constructor() {
    Ba.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = Zx(this, Ba, "f");
    return Yx(this, Ba, n, "f"), await r, t;
  }
}
Ba = /* @__PURE__ */ new WeakMap();
var ep = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Xx = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ko;
class Jx extends Gy {
  constructor() {
    super(...arguments), Ko.set(this, void 0);
  }
  async open(t, n = lt.buffer) {
    Xx(this, Ko, ep(this, Ko, "f") ?? new Zy(), "f");
    const r = await ep(this, Ko, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), ve(t), ve(n));
    } catch (o) {
      throw new Zv(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ko = /* @__PURE__ */ new WeakMap();
var tp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Qx = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Fo;
class e1 extends Gy {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Fo.set(this, void 0), this.enc = i;
  }
  async seal(t, n = lt.buffer) {
    Qx(this, Fo, tp(this, Fo, "f") ?? new Zy(), "f");
    const r = await tp(this, Fo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), ve(t), ve(n));
    } catch (o) {
      throw new Gv(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Fo = /* @__PURE__ */ new WeakMap();
const t1 = new Uint8Array([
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
]), n1 = new Uint8Array([101, 120, 112]), r1 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), i1 = new Uint8Array([107, 101, 121]), o1 = new Uint8Array([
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
]), s1 = new Uint8Array([115, 101, 99, 114, 101, 116]), a1 = new Uint8Array([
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
class c1 extends Ql {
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
      throw new dn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new dn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new dn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(a1), this._suiteId.set(Zo(this._kem.id, 2), 4), this._suiteId.set(Zo(this._kdf.id, 2), 6), this._suiteId.set(Zo(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? rr.AuthPsk : rr.Psk : r = t.senderKey !== void 0 ? rr.Auth : rr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? rr.AuthPsk : rr.Psk : r = t.senderPublicKey !== void 0 ? rr.Auth : rr.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = lt.buffer) {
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
  async open(t, n, r = lt.buffer) {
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
    const i = r.psk === void 0 ? lt : Pa(r.psk.id), o = await this._kdf.labeledExtract(lt, o1, i), s = r.info === void 0 ? lt : Pa(r.info), a = await this._kdf.labeledExtract(lt, r1, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? lt : Pa(r.psk.key), l = this._kdf.buildLabeledIkm(s1, d), u = this._kdf.buildLabeledInfo(n1, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === eu.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(i1, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(t1, c, this._aead.nonceSize), y = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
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
    return o.key === void 0 ? new Gx(this._api, this._kdf, o.exporterSecret, r) : new e1(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new Wx(this._api, this._kdf, i.exporterSecret) : new Jx(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > tx)
      throw new dn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Gf)
        throw new dn(`PSK must have at least ${Gf} bytes`);
      if (t.psk.key.byteLength > Ma)
        throw new dn("Too long psk.key");
      if (t.psk.id.byteLength > Ma)
        throw new dn("Too long psk.id");
    }
  }
}
class d1 extends c1 {
}
let l1 = class extends Fy {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const u1 = 1n, np = 2n, f1 = 3n, p1 = 5n, Yy = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function h1(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Yy, a = e * e % o * e % o, c = Kt(a, np, o) * a % o, d = Kt(c, u1, o) * e % o, l = Kt(d, p1, o) * d % o, u = Kt(l, t, o) * l % o, f = Kt(u, n, o) * u % o, p = Kt(f, r, o) * f % o, h = Kt(p, i, o) * p % o, w = Kt(h, i, o) * p % o, y = Kt(w, t, o) * l % o;
  return { pow_p_5_8: Kt(y, np, o) * e % o, b2: a };
}
function y1(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const w1 = /* @__PURE__ */ (() => {
  const e = Yy;
  return Kx({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = h1(t);
      return Wy(Kt(n, f1, e) * r, e);
    },
    adjustScalarBytes: y1
  });
})();
class g1 extends Fy {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : ve(t), i = ve(n);
    if (r.byteLength !== this.hashSize)
      return qy(zx, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class m1 extends fx {
  constructor(t) {
    super("X25519", 32, w1, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Ta(r));
    }
  }
}
class b1 extends dx {
  constructor() {
    const t = new g1();
    super(Wf.DhkemX25519HkdfSha256, new m1(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Wf.DhkemX25519HkdfSha256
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
function Xy(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function xn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function kn(e, t, n = "") {
  const r = Xy(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Jy(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (xn(e.outputLen), xn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function ro(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function nu(e, t) {
  kn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function v1(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Sn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function hd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function on(e, t) {
  return e << 32 - t | e >>> t;
}
function qs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const x1 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function k1(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function S1(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = k1(e[t]);
  return e;
}
const rp = x1 ? (e) => e : S1, Qy = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", A1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function ru(e) {
  if (kn(e), Qy)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += A1[e[n]];
  return t;
}
const In = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function ip(e) {
  if (e >= In._0 && e <= In._9)
    return e - In._0;
  if (e >= In.A && e <= In.F)
    return e - (In.A - 10);
  if (e >= In.a && e <= In.f)
    return e - (In.a - 10);
}
function iu(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Qy)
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
    const s = ip(e.charCodeAt(o)), a = ip(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function E1(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    kn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Lc(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function ou(e = 32) {
  xn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const ew = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function _1(e, t, n) {
  return e & t ^ ~e & n;
}
function I1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let su = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = hd(this.buffer);
  }
  update(t) {
    ro(this), kn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = hd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ro(this), nu(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Sn(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = hd(t), c = this.outputLen;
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
const sr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), et = /* @__PURE__ */ Uint32Array.from([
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
]), Ws = /* @__PURE__ */ BigInt(2 ** 32 - 1), op = /* @__PURE__ */ BigInt(32);
function T1(e, t = !1) {
  return t ? { h: Number(e & Ws), l: Number(e >> op & Ws) } : { h: Number(e >> op & Ws) | 0, l: Number(e & Ws) | 0 };
}
function tw(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = T1(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const sp = (e, t, n) => e >>> n, ap = (e, t, n) => e << 32 - n | t >>> n, Ii = (e, t, n) => e >>> n | t << 32 - n, Ti = (e, t, n) => e << 32 - n | t >>> n, Gs = (e, t, n) => e << 64 - n | t >>> n - 32, Zs = (e, t, n) => e >>> n - 32 | t << 64 - n, P1 = (e, t, n) => e << n | t >>> 32 - n, O1 = (e, t, n) => t << n | e >>> 32 - n, B1 = (e, t, n) => t << n - 32 | e >>> 64 - n, R1 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Tn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const C1 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), $1 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, U1 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), H1 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, L1 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), N1 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, z1 = /* @__PURE__ */ Uint32Array.from([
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
]), ar = /* @__PURE__ */ new Uint32Array(64);
class M1 extends su {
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
      ar[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = ar[u - 15], p = ar[u - 2], h = on(f, 7) ^ on(f, 18) ^ f >>> 3, w = on(p, 17) ^ on(p, 19) ^ p >>> 10;
      ar[u] = w + ar[u - 7] + h + ar[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = on(a, 6) ^ on(a, 11) ^ on(a, 25), p = l + f + _1(a, c, d) + z1[u] + ar[u] | 0, w = (on(r, 2) ^ on(r, 13) ^ on(r, 22)) + I1(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Sn(ar);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Sn(this.buffer);
  }
}
class D1 extends M1 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = sr[0] | 0;
  B = sr[1] | 0;
  C = sr[2] | 0;
  D = sr[3] | 0;
  E = sr[4] | 0;
  F = sr[5] | 0;
  G = sr[6] | 0;
  H = sr[7] | 0;
  constructor() {
    super(32);
  }
}
const nw = tw([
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
].map((e) => BigInt(e))), K1 = nw[0], F1 = nw[1], cr = /* @__PURE__ */ new Uint32Array(80), dr = /* @__PURE__ */ new Uint32Array(80);
class j1 extends su {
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
      cr[k] = t.getUint32(n), dr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = cr[k - 15] | 0, I = dr[k - 15] | 0, $ = Ii(S, I, 1) ^ Ii(S, I, 8) ^ sp(S, I, 7), H = Ti(S, I, 1) ^ Ti(S, I, 8) ^ ap(S, I, 7), U = cr[k - 2] | 0, R = dr[k - 2] | 0, N = Ii(U, R, 19) ^ Gs(U, R, 61) ^ sp(U, R, 6), K = Ti(U, R, 19) ^ Zs(U, R, 61) ^ ap(U, R, 6), T = U1(H, K, dr[k - 7], dr[k - 16]), _ = H1(T, $, N, cr[k - 7], cr[k - 16]);
      cr[k] = _ | 0, dr[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const S = Ii(u, f, 14) ^ Ii(u, f, 18) ^ Gs(u, f, 41), I = Ti(u, f, 14) ^ Ti(u, f, 18) ^ Zs(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, U = L1(v, I, H, F1[k], dr[k]), R = N1(U, m, S, $, K1[k], cr[k]), N = U | 0, K = Ii(r, i, 28) ^ Gs(r, i, 34) ^ Gs(r, i, 39), T = Ti(r, i, 28) ^ Zs(r, i, 34) ^ Zs(r, i, 39), _ = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Tn(d | 0, l | 0, R | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = C1(N, T, x);
      r = $1(b, R, K, _), i = b | 0;
    }
    ({ h: r, l: i } = Tn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Tn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Tn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Tn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Tn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Tn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Tn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Tn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Sn(cr, dr);
  }
  destroy() {
    this.destroyed = !0, Sn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class V1 extends j1 {
  Ah = et[0] | 0;
  Al = et[1] | 0;
  Bh = et[2] | 0;
  Bl = et[3] | 0;
  Ch = et[4] | 0;
  Cl = et[5] | 0;
  Dh = et[6] | 0;
  Dl = et[7] | 0;
  Eh = et[8] | 0;
  El = et[9] | 0;
  Fh = et[10] | 0;
  Fl = et[11] | 0;
  Gh = et[12] | 0;
  Gl = et[13] | 0;
  Hh = et[14] | 0;
  Hl = et[15] | 0;
  constructor() {
    super(64);
  }
}
const ne = /* @__PURE__ */ Lc(
  () => new D1(),
  /* @__PURE__ */ ew(1)
), sl = /* @__PURE__ */ Lc(
  () => new V1(),
  /* @__PURE__ */ ew(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const pe = (e, t, n) => kn(e, t, n), rw = xn, q = ru, $t = (...e) => E1(...e), De = (e) => iu(e), au = Xy, cu = (e) => ou(e), Fa = /* @__PURE__ */ BigInt(0), al = /* @__PURE__ */ BigInt(1);
function Ur(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function du(e) {
  if (typeof e == "bigint") {
    if (!Ra(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    rw(e);
  return e;
}
function ja(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Ys(e) {
  const t = du(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function iw(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Fa : BigInt("0x" + e);
}
function Is(e) {
  return iw(ru(e));
}
function io(e) {
  return iw(ru(cl(kn(e)).reverse()));
}
function lu(e, t) {
  if (xn(t), t === 0)
    throw new RangeError("zero length");
  e = du(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return iu(n.padStart(t * 2, "0"));
}
function ow(e, t) {
  return lu(e, t).reverse();
}
function qi(e, t) {
  if (e = pe(e), t = pe(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function cl(e) {
  return Uint8Array.from(pe(e));
}
function q1(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Ra = (e) => typeof e == "bigint" && Fa <= e;
function W1(e, t, n) {
  return Ra(e) && Ra(t) && Ra(n) && t <= e && e < n;
}
function Va(e, t, n, r) {
  if (!W1(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function uu(e) {
  if (e < Fa)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Fa; e >>= al, t += 1)
    ;
  return t;
}
const fu = (e) => (al << BigInt(e)) - al;
function G1(e, t, n) {
  if (xn(e, "hashLen"), xn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (y) => new Uint8Array(y), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...y) => n(d, $t(c, ...y)), p = (y = i) => {
    d = f(o, y), c = f(), y.length !== 0 && (d = f(s, y), c = f());
  }, h = () => {
    if (l++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let y = 0;
    const m = [];
    for (; y < t; ) {
      c = f();
      const v = c.slice();
      m.push(v), y += c.length;
    }
    return $t(...m);
  };
  return (y, m) => {
    u(), p(y);
    let v;
    for (; (v = m(h())) === void 0; )
      p();
    return u(), v;
  };
}
function So(e, t = {}, n = {}) {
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
const cp = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const st = /* @__PURE__ */ BigInt(0), He = /* @__PURE__ */ BigInt(1), Xr = /* @__PURE__ */ BigInt(2), sw = /* @__PURE__ */ BigInt(3), aw = /* @__PURE__ */ BigInt(4), cw = /* @__PURE__ */ BigInt(5), Z1 = /* @__PURE__ */ BigInt(7), dw = /* @__PURE__ */ BigInt(8), Y1 = /* @__PURE__ */ BigInt(9), lw = /* @__PURE__ */ BigInt(16);
function ze(e, t) {
  if (t <= st)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= st ? n : t + n;
}
function Be(e, t, n) {
  if (t < st)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > st; )
    r *= r, r %= n;
  return r;
}
function dp(e, t) {
  if (e === st)
    throw new Error("invert: expected non-zero number");
  if (t <= st)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = ze(e, t), r = t, i = st, o = He;
  for (; n !== st; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== He)
    throw new Error("invert: does not exist");
  return ze(i, t);
}
function pu(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function uw(e, t) {
  const n = e, r = (n.ORDER + He) / aw, i = n.pow(t, r);
  return pu(n, i, t), i;
}
function X1(e, t) {
  const n = e, r = (n.ORDER - cw) / dw, i = n.mul(t, Xr), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, Xr), o), c = n.mul(s, n.sub(a, n.ONE));
  return pu(n, c, t), c;
}
function J1(e) {
  const t = Nc(e), n = fw(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Z1) / lw;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, w);
    const y = d.eql(d.sqr(u), c), m = d.cmov(l, u, y);
    return pu(d, m, c), m;
  });
}
function fw(e) {
  if (e < sw)
    throw new Error("sqrt is not defined for small field");
  let t = e - He, n = 0;
  for (; t % Xr === st; )
    t /= Xr, n++;
  let r = Xr;
  const i = Nc(e);
  for (; lp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return uw;
  let o = i.pow(r, t);
  const s = (t + He) / Xr;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (lp(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, s);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, y = l.sqr(p);
      for (; !l.eql(y, l.ONE); )
        if (w++, y = l.sqr(y), w === u)
          throw new Error("Cannot find square root");
      const m = He << BigInt(u - w - 1), v = l.pow(f, m);
      u = w, f = l.sqr(v), p = l.mul(p, f), h = l.mul(h, v);
    }
    return h;
  };
}
function Q1(e) {
  return e % aw === sw ? uw : e % dw === cw ? X1 : e % lw === Y1 ? J1(e) : fw(e);
}
const qr = (e, t) => (ze(e, t) & He) === He, e2 = [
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
function t2(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = e2.reduce((r, i) => (r[i] = "function", r), t);
  if (So(e, n), ja(e.BYTES, "BYTES"), ja(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= He)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function n2(e, t, n) {
  const r = e;
  if (n < st)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === st)
    return r.ONE;
  if (n === He)
    return t;
  let i = r.ONE, o = t;
  for (; n > st; )
    n & He && (i = r.mul(i, o)), o = r.sqr(o), n >>= He;
  return i;
}
function pw(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function lp(e, t) {
  const n = e, r = (n.ORDER - He) / Xr, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function r2(e, t) {
  if (t !== void 0 && rw(t), e <= st)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = uu(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const up = /* @__PURE__ */ new WeakMap();
class hw {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = st;
  ONE = He;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= He)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = r2(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return ze(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return st <= t && t < this.ORDER;
  }
  is0(t) {
    return t === st;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & He) === He;
  }
  neg(t) {
    return ze(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return ze(t * t, this.ORDER);
  }
  add(t, n) {
    return ze(t + n, this.ORDER);
  }
  sub(t, n) {
    return ze(t - n, this.ORDER);
  }
  mul(t, n) {
    return ze(t * n, this.ORDER);
  }
  pow(t, n) {
    return n2(this, t, n);
  }
  div(t, n) {
    return ze(t * dp(n, this.ORDER), this.ORDER);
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
    return dp(t, this.ORDER);
  }
  sqrt(t) {
    let n = up.get(this);
    return n || up.set(this, n = Q1(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? ow(t, this.BYTES) : lu(t, this.BYTES);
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
    let c = o ? io(t) : Is(t);
    if (a && (c = ze(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return pw(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return Ur(r, "condition"), r ? n : t;
  }
}
Object.freeze(hw.prototype);
function Nc(e, t = {}) {
  return new hw(e, t);
}
function yw(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= He)
    throw new Error("field order must be greater than 1");
  const t = uu(e - He);
  return Math.ceil(t / 8);
}
function ww(e) {
  const t = yw(e);
  return t + Math.ceil(t / 2);
}
function gw(e, t, n = !1) {
  pe(e);
  const r = e.length, i = yw(t), o = Math.max(ww(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? io(e) : Is(e), a = ze(s, t - He) + He;
  return n ? ow(a, i) : lu(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const oo = /* @__PURE__ */ BigInt(0), Jr = /* @__PURE__ */ BigInt(1);
function qa(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Yo(e, t) {
  const n = pw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function mw(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function yd(e, t) {
  mw(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = fu(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function fp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += Jr);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const wd = /* @__PURE__ */ new WeakMap(), bw = /* @__PURE__ */ new WeakMap();
function gd(e) {
  return bw.get(e) || 1;
}
function pp(e) {
  if (e !== oo)
    throw new Error("invalid wNAF");
}
let vw = class {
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
    for (; n > oo; )
      n & Jr && (r = r.add(i)), i = i.double(), n >>= Jr;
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
    const { windows: r, windowSize: i } = yd(n, this.bits), o = [];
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
    const s = yd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = fp(r, a, s);
      r = c, l ? o = o.add(qa(f, n[p])) : i = i.add(qa(u, n[d]));
    }
    return pp(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = yd(t, this.bits);
    for (let s = 0; s < o.windows && r !== oo; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = fp(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return pp(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = wd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), wd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = gd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = gd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    mw(n, this.bits), bw.set(t, n), wd.delete(t);
  }
  hasCache(t) {
    return gd(t) !== 1;
  }
};
function i2(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > oo || r > oo; )
    n & Jr && (o = o.add(i)), r & Jr && (s = s.add(i)), i = i.double(), n >>= Jr, r >>= Jr;
  return { p1: o, p2: s };
}
function hp(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return t2(t), t;
  } else
    return Nc(e, { isLE: n });
}
function xw(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > oo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = hp(t.p, n.Fp, r), o = hp(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function hu(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const lr = /* @__PURE__ */ BigInt(0), Ze = /* @__PURE__ */ BigInt(1), md = /* @__PURE__ */ BigInt(2), o2 = /* @__PURE__ */ BigInt(8);
function s2(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function a2(e, t = {}) {
  const n = t, r = xw("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  So(n, {}, { uvRatio: "function" });
  const c = md << BigInt(o.BYTES * 8) - Ze, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, y) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, y)) };
    } catch {
      return { isValid: !1, value: lr };
    }
  } : n.uvRatio;
  if (!s2(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, y, m = !1) {
    const v = m ? Ze : lr;
    return Va("coordinate " + w, y, v, c), y;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Ze, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(lr, Ze, Ze, lr);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(y, m, v, k) {
      this.X = u("x", y), this.Y = u("y", m), this.Z = u("z", v, !0), this.T = u("t", k), Object.freeze(this);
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
      const { x: m, y: v } = y || {};
      return u("x", m), u("y", v), new p(m, v, Ze, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(y, m = !1) {
      const v = i.BYTES, { a: k, d: S } = s;
      y = cl(pe(y, v, "point")), Ur(m, "zip215");
      const I = cl(y), $ = y[v - 1];
      I[v - 1] = $ & -129;
      const H = io(I), U = m ? c : i.ORDER;
      Va("point.y", H, lr, U);
      const R = d(H * H), N = d(R - Ze), K = d(S * R - k);
      let { isValid: T, value: _ } = l(N, K);
      if (!T)
        throw new Error("bad point: invalid y coordinate");
      const x = (_ & Ze) === Ze, b = ($ & 128) !== 0;
      if (!m && _ === lr && b)
        throw new Error("bad point: x=0 and x_0=1");
      return b !== x && (_ = d(-_)), p.fromAffine({ x: _, y: H });
    }
    static fromHex(y, m = !1) {
      return p.fromBytes(De(y), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(y = 8, m = !0) {
      return h.createCache(this, y), m || this.multiply(md), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const y = this, { a: m, d: v } = s;
      if (y.is0())
        throw new Error("bad point: ZERO");
      const { X: k, Y: S, Z: I, T: $ } = y, H = d(k * k), U = d(S * S), R = d(I * I), N = d(R * R), K = d(H * m), T = d(R * d(K + U)), _ = d(N + d(v * d(H * U)));
      if (T !== _)
        throw new Error("bad point: equation left != right (1)");
      const x = d(k * S), b = d(I * $);
      if (x !== b)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(y) {
      f(y);
      const { X: m, Y: v, Z: k } = this, { X: S, Y: I, Z: $ } = y, H = d(m * $), U = d(S * k), R = d(v * $), N = d(I * k);
      return H === U && R === N;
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
      const { a: y } = s, { X: m, Y: v, Z: k } = this, S = d(m * m), I = d(v * v), $ = d(md * d(k * k)), H = d(y * S), U = m + v, R = d(d(U * U) - S - I), N = H + I, K = N - $, T = H - I, _ = d(R * K), x = d(N * T), b = d(R * T), A = d(K * N);
      return new p(_, x, A, b);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(y) {
      f(y);
      const { a: m, d: v } = s, { X: k, Y: S, Z: I, T: $ } = this, { X: H, Y: U, Z: R, T: N } = y, K = d(k * H), T = d(S * U), _ = d($ * v * N), x = d(I * R), b = d((k + S) * (H + U) - K - T), A = x - _, O = x + _, E = d(T - m * K), P = d(b * A), B = d(O * E), C = d(b * E), L = d(A * O);
      return new p(P, B, L, C);
    }
    subtract(y) {
      return f(y), this.add(y.negate());
    }
    // Constant-time multiplication.
    multiply(y) {
      if (!o.isValidNot0(y))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, y, (k) => Yo(p, k));
      return Yo(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(y) {
      if (!o.isValid(y))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return y === lr ? p.ZERO : this.is0() || y === Ze ? this : h.unsafe(this, y, (m) => Yo(p, m));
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
      let v = y;
      const { X: k, Y: S, Z: I } = m, $ = m.is0();
      v == null && (v = $ ? o2 : i.inv(I));
      const H = d(k * v), U = d(S * v), R = i.mul(I, v);
      if ($)
        return { x: lr, y: Ze };
      if (R !== Ze)
        throw new Error("invZ was invalid");
      return { x: H, y: U };
    }
    clearCofactor() {
      return a === Ze ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: y, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= y & Ze ? 128 : 0, v;
    }
    toHex() {
      return q(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new vw(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class c2 {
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
    cp();
  }
  static fromHex(t) {
    cp();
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
function d2(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  So(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (ja(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? cu : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (T) => T : i.adjustScalarBytes, p = i.domain === void 0 ? (T, _, x) => {
    if (Ur(x, "phflag"), _.length || x)
      throw new Error("Contexts/pre-hash are not supported");
    return T;
  } : i.domain;
  function h(T) {
    return c.create(io(T));
  }
  function w(T) {
    const _ = H.secretKey;
    pe(T, H.secretKey, "secretKey");
    const x = pe(r(T), 2 * _, "hashedSecretKey"), b = f(x.slice(0, _)), A = x.slice(_, 2 * _), O = h(b);
    return { head: b, prefix: A, scalar: O };
  }
  function y(T) {
    const { head: _, prefix: x, scalar: b } = w(T), A = s.multiply(b), O = A.toBytes();
    return { head: _, prefix: x, scalar: b, point: A, pointBytes: O };
  }
  function m(T) {
    return y(T).pointBytes;
  }
  function v(T = Uint8Array.of(), ..._) {
    const x = $t(..._);
    return h(r(p(x, pe(T, void 0, "context"), !!o)));
  }
  function k(T, _, x = {}) {
    T = pe(T, void 0, "message"), o && (T = o(T));
    const { prefix: b, scalar: A, pointBytes: O } = y(_), E = v(x.context, b, T), P = s.multiply(E).toBytes(), B = v(x.context, P, O, T), C = c.create(E + B * A);
    if (!c.isValid(C))
      throw new Error("sign failed: invalid s");
    const L = $t(P, c.toBytes(C));
    return pe(L, H.signature, "result");
  }
  const S = {
    zip215: i.zip215
  };
  function I(T, _, x, b = S) {
    const { context: A } = b, O = b.zip215 === void 0 ? !!S.zip215 : b.zip215, E = H.signature;
    T = pe(T, E, "signature"), _ = pe(_, void 0, "message"), x = pe(x, H.publicKey, "publicKey"), O !== void 0 && Ur(O, "zip215"), o && (_ = o(_));
    const P = E / 2, B = T.subarray(0, P), C = io(T.subarray(P, E));
    let L, M, z;
    try {
      L = e.fromBytes(x, O), M = e.fromBytes(B, O), z = s.multiplyUnsafe(C);
    } catch {
      return !1;
    }
    if (!O && L.isSmallOrder())
      return !1;
    const F = v(A, B, x, _);
    return M.add(L.multiplyUnsafe(F)).subtract(z).clearCofactor().is0();
  }
  const $ = a.BYTES, H = {
    secretKey: $,
    publicKey: $,
    signature: 2 * $,
    seed: $
  };
  function U(T) {
    return T = T === void 0 ? u(H.seed) : T, pe(T, H.seed, "seed");
  }
  function R(T) {
    return au(T) && T.length === H.secretKey;
  }
  function N(T, _) {
    try {
      return !!e.fromBytes(T, _ === void 0 ? S.zip215 : _);
    } catch {
      return !1;
    }
  }
  const K = {
    getExtendedPublicKey: y,
    randomSecretKey: U,
    isValidSecretKey: R,
    isValidPublicKey: N,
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
      const { y: _ } = e.fromBytes(T), x = H.publicKey, b = x === 32;
      if (!b && x !== 57)
        throw new Error("only defined for 25519 and 448");
      const A = b ? a.div(Ze + _, Ze - _) : a.div(_ - Ze, _ + Ze);
      return a.toBytes(A);
    },
    toMontgomerySecret(T) {
      const _ = H.secretKey;
      pe(T, _);
      const x = r(T.subarray(0, _));
      return f(x).subarray(0, _);
    }
  };
  return Object.freeze(H), Object.freeze(K), Object.freeze({
    keygen: hu(U, m),
    getPublicKey: m,
    sign: k,
    verify: I,
    utils: K,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const l2 = /* @__PURE__ */ BigInt(0), Xo = /* @__PURE__ */ BigInt(1), yp = /* @__PURE__ */ BigInt(2), u2 = /* @__PURE__ */ BigInt(5), f2 = /* @__PURE__ */ BigInt(8), ss = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), kw = {
  p: ss,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: f2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function p2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = ss, a = e * e % o * e % o, c = Be(a, yp, o) * a % o, d = Be(c, Xo, o) * e % o, l = Be(d, u2, o) * d % o, u = Be(l, t, o) * l % o, f = Be(u, n, o) * u % o, p = Be(f, r, o) * f % o, h = Be(p, i, o) * p % o, w = Be(h, i, o) * p % o, y = Be(w, t, o) * l % o;
  return { pow_p_5_8: Be(y, yp, o) * e % o, b2: a };
}
function h2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const dl = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Sw(e, t) {
  const n = ss, r = ze(t * t * t, n), i = ze(r * r * t, n), o = p2(e * i).pow_p_5_8;
  let s = ze(e * r * o, n);
  const a = ze(t * s * s, n), c = s, d = ze(s * dl, n), l = a === e, u = a === ze(-e, n), f = a === ze(-e * dl, n);
  return l && (s = c), (u || f) && (s = d), qr(s, n) && (s = ze(-s, n)), { isValid: l || u, value: s };
}
const Qr = /* @__PURE__ */ a2(kw, { uvRatio: Sw }), Wr = Qr.Fp, y2 = Qr.Fn;
function w2(e) {
  return d2(Qr, sl, Object.assign({ adjustScalarBytes: h2, zip215: !0 }, e));
}
const pt = /* @__PURE__ */ w2({}), wp = dl, g2 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), gp = (e) => Sw(Xo, e), m2 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), b2 = (e) => Wr.create(io(e) & m2);
class St extends c2 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new St(Qr.BASE);
  // prettier-ignore
  static ZERO = new St(Qr.ZERO);
  // prettier-ignore
  static Fp = Wr;
  // prettier-ignore
  static Fn = y2;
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
    return new St(Qr.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof St))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new St(t);
  }
  static fromBytes(t) {
    kn(t, 32);
    const { a: n, d: r } = kw, i = ss, o = (S) => Wr.create(S), s = b2(t);
    if (!qi(Wr.toBytes(s), t) || qr(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(Xo + n * a), d = o(Xo - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = gp(o(f * u)), w = o(h * d), y = o(h * w * f);
    let m = o((s + s) * w);
    qr(m, i) && (m = o(-m));
    const v = o(c * y), k = o(m * v);
    if (!p || qr(k, i) || v === l2)
      throw new Error("invalid ristretto255 encoding 2");
    return new St(new Qr(m, v, Xo, k));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return St.fromBytes(iu(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = ss, s = (y) => Wr.create(y), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = gp(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (qr(i * p, o)) {
      let y = s(n * wp), m = s(t * wp);
      t = y, n = m, h = s(u * g2);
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
    return this.equals(St.ZERO);
  }
}
Object.freeze(St.BASE);
Object.freeze(St.ZERO);
Object.freeze(St.prototype);
Object.freeze(St);
class mp {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Jy(t), kn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Sn(i);
  }
  update(t) {
    return ro(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ro(this), nu(t, this), this.finished = !0;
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
const ll = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new mp(t, n).update(r).digest());
  return e.create = (t, n) => new mp(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const bp = (e, t) => (e + (e >= 0 ? t : -t) / Aw) / t;
function v2(e, t, n) {
  Va("scalar", e, un, n);
  const [[r, i], [o, s]] = t, a = bp(s * e, n), c = bp(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < un, f = l < un;
  u && (d = -d), f && (l = -l);
  const p = fu(Math.ceil(uu(n) / 2)) + Tr;
  if (d < un || d >= p || l < un || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function ul(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function bd(e, t) {
  So(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Ur(n.lowS, "lowS"), Ur(n.prehash, "prehash"), n.format !== void 0 && ul(n.format), n;
}
let x2 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const jt = {
  // asn.1 DER encoding utils
  Err: x2,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = jt;
      if (ja(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Ys(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Ys(i.length / 2 | 128) : "";
      return Ys(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = jt;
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
      const { Err: t } = jt;
      if (du(e), e < un)
        throw new t("integer: negative integers are not allowed");
      let n = Ys(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = jt;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Is(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = jt, i = pe(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = jt, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(jt._tlv);
Object.freeze(jt._int);
Object.freeze(jt);
const un = /* @__PURE__ */ BigInt(0), Tr = /* @__PURE__ */ BigInt(1), Aw = /* @__PURE__ */ BigInt(2), Xs = /* @__PURE__ */ BigInt(3), k2 = /* @__PURE__ */ BigInt(4);
function S2(e, t = {}) {
  const n = xw("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  So(t, {}, {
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
  const l = _w(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(K, T, _) {
    if (d && T.is0())
      return Uint8Array.of(0);
    const { x, y: b } = T.toAffine(), A = r.toBytes(x);
    if (Ur(_, "isCompressed"), _) {
      u();
      const O = !r.isOdd(b);
      return $t(Ew(O), A);
    } else
      return $t(Uint8Array.of(4), A, r.toBytes(b));
  }
  function p(K) {
    pe(K, void 0, "Point");
    const { publicKey: T, publicKeyUncompressed: _ } = l, x = K.length, b = K[0], A = K.subarray(1);
    if (d && x === 1 && b === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (x === T && (b === 2 || b === 3)) {
      const O = r.fromBytes(A);
      if (!r.isValid(O))
        throw new Error("bad point: is not on curve, wrong x");
      const E = y(O);
      let P;
      try {
        P = r.sqrt(E);
      } catch (L) {
        const M = L instanceof Error ? ": " + L.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + M);
      }
      u();
      const B = r.isOdd(P);
      return (b & 1) === 1 !== B && (P = r.neg(P)), { x: O, y: P };
    } else if (x === _ && b === 4) {
      const O = r.BYTES, E = r.fromBytes(A.subarray(0, O)), P = r.fromBytes(A.subarray(O, O * 2));
      if (!m(E, P))
        throw new Error("bad point: is not on curve");
      return { x: E, y: P };
    } else
      throw new Error(`bad point: got length ${x}, expected compressed=${T} or uncompressed=${_}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function y(K) {
    const T = r.sqr(K), _ = r.mul(T, K);
    return r.add(r.add(_, r.mul(K, o.a)), o.b);
  }
  function m(K, T) {
    const _ = r.sqr(T), x = y(K);
    return r.eql(_, x);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, Xs), k2), k = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, k)))
    throw new Error("bad curve params: a or b");
  function S(K, T, _ = !1) {
    if (!r.isValid(T) || _ && r.is0(T))
      throw new Error(`bad point coordinate ${K}`);
    return T;
  }
  function I(K) {
    if (!(K instanceof U))
      throw new Error("Weierstrass Point expected");
  }
  function $(K) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return v2(K, c.basises, i.ORDER);
  }
  function H(K, T, _, x, b) {
    return _ = new U(r.mul(_.X, K), _.Y, _.Z), T = qa(x, T), _ = qa(b, _), T.add(_);
  }
  class U {
    // base / generator point
    static BASE = new U(o.Gx, o.Gy, r.ONE);
    // zero / infinity / identity point
    static ZERO = new U(r.ZERO, r.ONE, r.ZERO);
    // 0, 1, 0
    // math field
    static Fp = r;
    // scalar field
    static Fn = i;
    X;
    Y;
    Z;
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(T, _, x) {
      this.X = S("x", T), this.Y = S("y", _, !0), this.Z = S("z", x), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(T) {
      const { x: _, y: x } = T || {};
      if (!T || !r.isValid(_) || !r.isValid(x))
        throw new Error("invalid affine point");
      if (T instanceof U)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(x) ? U.ZERO : new U(_, x, r.ONE);
    }
    static fromBytes(T) {
      const _ = U.fromAffine(w(pe(T, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(T) {
      return U.fromBytes(De(T));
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
    precompute(T = 8, _ = !0) {
      return N.createCache(this, T), _ || this.multiply(Xs), this;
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
      const { x: _, y: x } = T.toAffine();
      if (!r.isValid(_) || !r.isValid(x))
        throw new Error("bad point: x or y not field elements");
      if (!m(_, x))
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
      I(T);
      const { X: _, Y: x, Z: b } = this, { X: A, Y: O, Z: E } = T, P = r.eql(r.mul(_, E), r.mul(A, b)), B = r.eql(r.mul(x, E), r.mul(O, b));
      return P && B;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new U(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: T, b: _ } = o, x = r.mul(_, Xs), { X: b, Y: A, Z: O } = this;
      let E = r.ZERO, P = r.ZERO, B = r.ZERO, C = r.mul(b, b), L = r.mul(A, A), M = r.mul(O, O), z = r.mul(b, A);
      return z = r.add(z, z), B = r.mul(b, O), B = r.add(B, B), E = r.mul(T, B), P = r.mul(x, M), P = r.add(E, P), E = r.sub(L, P), P = r.add(L, P), P = r.mul(E, P), E = r.mul(z, E), B = r.mul(x, B), M = r.mul(T, M), z = r.sub(C, M), z = r.mul(T, z), z = r.add(z, B), B = r.add(C, C), C = r.add(B, C), C = r.add(C, M), C = r.mul(C, z), P = r.add(P, C), M = r.mul(A, O), M = r.add(M, M), C = r.mul(M, z), E = r.sub(E, C), B = r.mul(M, L), B = r.add(B, B), B = r.add(B, B), new U(E, P, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(T) {
      I(T);
      const { X: _, Y: x, Z: b } = this, { X: A, Y: O, Z: E } = T;
      let P = r.ZERO, B = r.ZERO, C = r.ZERO;
      const L = o.a, M = r.mul(o.b, Xs);
      let z = r.mul(_, A), F = r.mul(x, O), j = r.mul(b, E), W = r.add(_, x), D = r.add(A, O);
      W = r.mul(W, D), D = r.add(z, F), W = r.sub(W, D), D = r.add(_, b);
      let G = r.add(A, E);
      return D = r.mul(D, G), G = r.add(z, j), D = r.sub(D, G), G = r.add(x, b), P = r.add(O, E), G = r.mul(G, P), P = r.add(F, j), G = r.sub(G, P), C = r.mul(L, D), P = r.mul(M, j), C = r.add(P, C), P = r.sub(F, C), C = r.add(F, C), B = r.mul(P, C), F = r.add(z, z), F = r.add(F, z), j = r.mul(L, j), D = r.mul(M, D), F = r.add(F, j), j = r.sub(z, j), j = r.mul(L, j), D = r.add(D, j), z = r.mul(F, D), B = r.add(B, z), z = r.mul(G, D), P = r.mul(W, P), P = r.sub(P, z), z = r.mul(W, F), C = r.mul(G, C), C = r.add(C, z), new U(P, B, C);
    }
    subtract(T) {
      return I(T), this.add(T.negate());
    }
    is0() {
      return this.equals(U.ZERO);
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
      const { endo: _ } = t;
      if (!i.isValidNot0(T))
        throw new RangeError("invalid scalar: out of range");
      let x, b;
      const A = (O) => N.cached(this, O, (E) => Yo(U, E));
      if (_) {
        const { k1neg: O, k1: E, k2neg: P, k2: B } = $(T), { p: C, f: L } = A(E), { p: M, f: z } = A(B);
        b = L.add(z), x = H(_.beta, C, M, O, P);
      } else {
        const { p: O, f: E } = A(T);
        x = O, b = E;
      }
      return Yo(U, [x, b])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(T) {
      const { endo: _ } = t, x = this, b = T;
      if (!i.isValid(b))
        throw new RangeError("invalid scalar: out of range");
      if (b === un || x.is0())
        return U.ZERO;
      if (b === Tr)
        return x;
      if (N.hasCache(this))
        return this.multiply(b);
      if (_) {
        const { k1neg: A, k1: O, k2neg: E, k2: P } = $(b), { p1: B, p2: C } = i2(U, x, O, P);
        return H(_.beta, B, C, A, E);
      } else
        return N.unsafe(x, b);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(T) {
      const _ = this;
      let x = T;
      const { X: b, Y: A, Z: O } = _;
      if (r.eql(O, r.ONE))
        return { x: b, y: A };
      const E = _.is0();
      x == null && (x = E ? r.ONE : r.inv(O));
      const P = r.mul(b, x), B = r.mul(A, x), C = r.mul(O, x);
      if (E)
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
      return s === Tr ? !0 : T ? T(U, this) : N.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: T } = t;
      return s === Tr ? this : T ? T(U, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Tr ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(T = !0) {
      return Ur(T, "isCompressed"), this.assertValidity(), h(U, this, T);
    }
    toHex(T = !0) {
      return q(this.toBytes(T));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, N = new vw(U, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && U.BASE.precompute(8), Object.freeze(U.prototype), Object.freeze(U), U;
}
function Ew(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function _w(e, t) {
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
function A2(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? cu : t.randomBytes, i = Object.assign(_w(e.Fp, n), {
    seed: Math.max(ww(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, gw(pe(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: w, publicKeyUncompressed: y } = i, m = n._lengths;
    if (!au(p))
      return;
    const v = pe(p, void 0, "key").length, k = v === w || v === y, S = v === h || !!m?.includes(v);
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
  }, f = hu(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function E2(e, t, n = {}) {
  const r = t;
  Jy(r), So(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? cu : n.randomBytes, o = n.hmac === void 0 ? (b, A) => ll(r, b, A) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = A2(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, y = c * Aw + Tr < s.ORDER;
  function m(b) {
    const A = c >> Tr;
    return b > A;
  }
  function v(b, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${b}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function k() {
    if (y)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function S(b, A) {
    ul(A);
    const O = h.signature, E = A === "compact" ? O : A === "recovered" ? O + 1 : void 0;
    return pe(b, E);
  }
  class I {
    r;
    s;
    recovery;
    constructor(A, O, E) {
      if (this.r = v("r", A), this.s = v("s", O), E != null) {
        if (k(), ![0, 1, 2, 3].includes(E))
          throw new Error("invalid recovery id");
        this.recovery = E;
      }
      Object.freeze(this);
    }
    static fromBytes(A, O = w.format) {
      S(A, O);
      let E;
      if (O === "der") {
        const { r: L, s: M } = jt.toSig(pe(A));
        return new I(L, M);
      }
      O === "recovered" && (E = A[0], O = "compact", A = A.subarray(1));
      const P = h.signature / 2, B = A.subarray(0, P), C = A.subarray(P, P * 2);
      return new I(a.fromBytes(B), a.fromBytes(C), E);
    }
    static fromHex(A, O) {
      return this.fromBytes(De(A), O);
    }
    assertRecovery() {
      const { recovery: A } = this;
      if (A == null)
        throw new Error("invalid recovery id: must be present");
      return A;
    }
    addRecoveryBit(A) {
      return new I(this.r, this.s, A);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(A) {
      const { r: O, s: E } = this, P = this.assertRecovery(), B = P === 2 || P === 3 ? O + c : O;
      if (!s.isValid(B))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const C = s.toBytes(B), L = e.fromBytes($t(Ew((P & 1) === 0), C)), M = a.inv(B), z = H(pe(A, void 0, "msgHash")), F = a.create(-z * M), j = a.create(E * M), W = e.BASE.multiplyUnsafe(F).add(L.multiplyUnsafe(j));
      if (W.is0())
        throw new Error("invalid recovery: point at infinify");
      return W.assertValidity(), W;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(A = w.format) {
      if (ul(A), A === "der")
        return De(jt.hexFromSig(this));
      const { r: O, s: E } = this, P = a.toBytes(O), B = a.toBytes(E);
      return A === "recovered" ? (k(), $t(Uint8Array.of(this.assertRecovery()), P, B)) : $t(P, B);
    }
    toHex(A) {
      return q(this.toBytes(A));
    }
  }
  Object.freeze(I.prototype), Object.freeze(I);
  const $ = n.bits2int === void 0 ? function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const O = Is(A), E = A.length * 8 - d;
    return E > 0 ? O >> BigInt(E) : O;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(A) {
    return a.create($(A));
  } : n.bits2int_modN, U = fu(d);
  function R(b) {
    return Va("num < 2^" + d, b, un, U), a.toBytes(b);
  }
  function N(b, A) {
    return pe(b, void 0, "message"), A ? pe(r(b), void 0, "prehashed message") : b;
  }
  function K(b, A, O) {
    const { lowS: E, prehash: P, extraEntropy: B } = bd(O, w);
    b = N(b, P);
    const C = H(b), L = a.fromBytes(A);
    if (!a.isValidNot0(L))
      throw new Error("invalid private key");
    const M = [R(L), R(C)];
    if (B != null && B !== !1) {
      const W = B === !0 ? i(h.secretKey) : B;
      M.push(pe(W, void 0, "extraEntropy"));
    }
    const z = $t(...M), F = C;
    function j(W) {
      const D = $(W);
      if (!a.isValidNot0(D))
        return;
      const G = a.inv(D), Z = e.BASE.multiply(D).toAffine(), ce = a.create(Z.x);
      if (ce === un)
        return;
      const se = a.create(G * a.create(F + ce * L));
      if (se === un)
        return;
      let Ce = (Z.x === ce ? 0 : 2) | Number(Z.y & Tr), gt = se;
      return E && m(se) && (gt = a.neg(se), Ce ^= 1), new I(ce, gt, y ? void 0 : Ce);
    }
    return { seed: z, k2sig: j };
  }
  function T(b, A, O = {}) {
    const { seed: E, k2sig: P } = K(b, A, O);
    return G1(r.outputLen, a.BYTES, o)(E, P).toBytes(O.format);
  }
  function _(b, A, O, E = {}) {
    const { lowS: P, prehash: B, format: C } = bd(E, w);
    if (O = pe(O, void 0, "publicKey"), A = N(A, B), !au(b)) {
      const L = b instanceof I ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + L);
    }
    S(b, C);
    try {
      const L = I.fromBytes(b, C), M = e.fromBytes(O);
      if (P && L.hasHighS())
        return !1;
      const { r: z, s: F } = L, j = H(A), W = a.inv(F), D = a.create(j * W), G = a.create(z * W), Z = e.BASE.multiplyUnsafe(D).add(M.multiplyUnsafe(G));
      return Z.is0() ? !1 : a.create(Z.x) === z;
    } catch {
      return !1;
    }
  }
  function x(b, A, O = {}) {
    const { prehash: E } = bd(O, w);
    return A = N(A, E), I.fromBytes(b, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: T,
    verify: _,
    recoverPublicKey: x,
    Signature: I,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const zc = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, _2 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, I2 = /* @__PURE__ */ BigInt(0), fl = /* @__PURE__ */ BigInt(2);
function T2(e) {
  const t = zc.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Be(l, n, t) * l % t, f = Be(u, n, t) * l % t, p = Be(f, fl, t) * d % t, h = Be(p, i, t) * p % t, w = Be(h, o, t) * h % t, y = Be(w, a, t) * w % t, m = Be(y, c, t) * y % t, v = Be(m, a, t) * w % t, k = Be(v, n, t) * l % t, S = Be(k, s, t) * h % t, I = Be(S, r, t) * d % t, $ = Be(I, fl, t);
  if (!Wa.eql(Wa.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const Wa = Nc(zc.p, { sqrt: T2 }), bi = /* @__PURE__ */ S2(zc, {
  Fp: Wa,
  endo: _2
}), he = /* @__PURE__ */ E2(bi, ne), vp = {};
function Ga(e, ...t) {
  let n = vp[e];
  if (n === void 0) {
    const r = ne(q1(e));
    n = $t(r, r), vp[e] = n;
  }
  return ne($t(n, ...t));
}
const Mc = (e) => e.toBytes(!0).slice(1), Dc = (e) => e % fl === I2;
function Iw(e) {
  const { Fn: t, BASE: n } = bi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: Dc(i.y) ? r : t.neg(r), bytes: Mc(i) };
}
function Tw(e) {
  const t = Wa;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  Dc(i) || (i = t.neg(i));
  const o = bi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const Wi = Is;
function Pw(...e) {
  return bi.Fn.create(Wi(Ga("BIP0340/challenge", ...e)));
}
function xp(e) {
  return Iw(e).bytes;
}
function P2(e, t, n = ou(32)) {
  const { Fn: r, BASE: i } = bi, o = pe(e, void 0, "message"), { bytes: s, scalar: a } = Iw(t), c = pe(n, 32, "auxRand"), d = r.toBytes(a ^ Wi(Ga("BIP0340/aux", c))), l = Ga("BIP0340/nonce", d, s, o), u = r.create(Wi(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = Dc(f.y) ? u : r.neg(u), h = Mc(f), w = Pw(h, s, o), y = new Uint8Array(64);
  if (y.set(h, 0), y.set(r.toBytes(r.create(p + w * a)), 32), !Ow(y, o, s))
    throw new Error("sign: Invalid signature produced");
  return y;
}
function Ow(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = bi, s = pe(e, 64, "signature"), a = pe(t, void 0, "message"), c = pe(n, 32, "publicKey");
  try {
    const d = Tw(Wi(c)), l = Wi(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = Wi(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Pw(i.toBytes(l), Mc(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: w } = p.toAffine();
    return !(p.is0() || !Dc(w) || h !== l);
  } catch {
    return !1;
  }
}
const xr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? ou(48) : r, gw(r, zc.n));
  return Object.freeze({
    keygen: hu(n, xp),
    getPublicKey: xp,
    sign: P2,
    verify: Ow,
    Point: bi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: Ga,
      lift_x: Tw,
      pointToBytes: Mc
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), O2 = /* @__PURE__ */ Uint8Array.from([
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
]), Bw = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), B2 = Bw.map((e) => (9 * e + 5) % 16), Rw = /* @__PURE__ */ (() => {
  const n = [[Bw], [B2]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => O2[o]));
  return n;
})(), Cw = Rw[0], $w = Rw[1], Uw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), R2 = /* @__PURE__ */ Cw.map((e, t) => e.map((n) => Uw[t][n])), C2 = /* @__PURE__ */ $w.map((e, t) => e.map((n) => Uw[t][n])), $2 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), U2 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function kp(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Js = /* @__PURE__ */ new Uint32Array(16);
class H2 extends su {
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
      Js[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = $2[p], y = U2[p], m = Cw[p], v = $w[p], k = R2[p], S = C2[p];
      for (let I = 0; I < 16; I++) {
        const $ = qs(r + kp(p, o, a, d) + Js[m[I]] + w, k[I]) + u | 0;
        r = u, u = d, d = qs(a, 10) | 0, a = o, o = $;
      }
      for (let I = 0; I < 16; I++) {
        const $ = qs(i + kp(h, s, c, l) + Js[v[I]] + y, S[I]) + f | 0;
        i = f, f = l, l = qs(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Sn(Js);
  }
  destroy() {
    this.destroyed = !0, Sn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const yu = /* @__PURE__ */ Lc(() => new H2()), L2 = BigInt(0), $o = BigInt(1), N2 = BigInt(2), z2 = BigInt(7), M2 = BigInt(256), D2 = BigInt(113), Hw = [], Lw = [], Nw = [];
for (let e = 0, t = $o, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Hw.push(2 * (5 * r + n)), Lw.push((e + 1) * (e + 2) / 2 % 64);
  let i = L2;
  for (let o = 0; o < 7; o++)
    t = (t << $o ^ (t >> z2) * D2) % M2, t & N2 && (i ^= $o << ($o << BigInt(o)) - $o);
  Nw.push(i);
}
const zw = tw(Nw, !0), K2 = zw[0], F2 = zw[1], Sp = (e, t, n) => n > 32 ? B1(e, t, n) : P1(e, t, n), Ap = (e, t, n) => n > 32 ? R1(e, t, n) : O1(e, t, n);
function j2(e, t = 24) {
  if (xn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Sp(d, l, 1) ^ n[a], f = Ap(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Lw[s], c = Sp(i, o, a), d = Ap(i, o, a), l = Hw[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= K2[r], e[1] ^= F2[r];
  }
  Sn(n);
}
let V2 = class Mw {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, xn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = v1(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    rp(this.state32), j2(this.state32, this.rounds), rp(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    ro(this), kn(t);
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
    ro(this, !1), kn(t), this.finish();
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
    return xn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (nu(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Sn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new Mw(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const q2 = (e, t, n, r = {}) => Lc(() => new V2(t, e, n), r), Za = /* @__PURE__ */ q2(1, 136, 32), W2 = 1024 * 1024, Dw = Object.getPrototypeOf(Uint8Array.prototype), G2 = Object.getOwnPropertyDescriptor(Dw, Symbol.toStringTag).get, Z2 = Object.getOwnPropertyDescriptor(Dw, "byteLength").get, Y2 = Uint8Array.prototype.set;
function Kw(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > W2) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Fw(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Kw(Math.ceil((e.length - t) / 2));
}
function wu(e) {
  if (typeof e == "string")
    return Fw(e), De(e.startsWith("0x") ? e.slice(2) : e);
  if (G2.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = Z2.call(e);
  Kw(t);
  const n = new Uint8Array(t);
  return Y2.call(n, e), n;
}
const Pi = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Kc(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function pl(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function At(e, ...t) {
  if (!Kc(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function jw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  pl(e.outputLen), pl(e.blockLen);
}
function Ya(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function X2(e, t) {
  At(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Hr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Gi(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function sn(e, t) {
  return e << 32 - t | e >>> t;
}
function Qs(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Vw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", J2 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function di(e) {
  if (At(e), Vw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += J2[e[n]];
  return t;
}
const Pn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ep(e) {
  if (e >= Pn._0 && e <= Pn._9)
    return e - Pn._0;
  if (e >= Pn.A && e <= Pn.F)
    return e - (Pn.A - 10);
  if (e >= Pn.a && e <= Pn.f)
    return e - (Pn.a - 10);
}
function as(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Vw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Ep(e.charCodeAt(o)), a = Ep(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function qw(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function gu(e) {
  return typeof e == "string" && (e = qw(e)), At(e), e;
}
function Rt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    At(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let Ww = class {
};
function mu(e) {
  const t = (r) => e().update(gu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Gw(e = 32) {
  if (Pi && typeof Pi.getRandomValues == "function")
    return Pi.getRandomValues(new Uint8Array(e));
  if (Pi && typeof Pi.randomBytes == "function")
    return Uint8Array.from(Pi.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const bu = /* @__PURE__ */ BigInt(0), hl = /* @__PURE__ */ BigInt(1);
function Xa(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function ei(e, t, n = "") {
  const r = Kc(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function ea(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Zw(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? bu : BigInt("0x" + e);
}
function Fc(e) {
  return Zw(di(e));
}
function Yw(e) {
  return At(e), Zw(di(Uint8Array.from(e).reverse()));
}
function vu(e, t) {
  return as(e.toString(16).padStart(t * 2, "0"));
}
function Xw(e, t) {
  return vu(e, t).reverse();
}
function mt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = as(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Kc(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const vd = (e) => typeof e == "bigint" && bu <= e;
function Q2(e, t, n) {
  return vd(e) && vd(t) && vd(n) && t <= e && e < n;
}
function ek(e, t, n, r) {
  if (!Q2(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Jw(e) {
  let t;
  for (t = 0; e > bu; e >>= hl, t += 1)
    ;
  return t;
}
const Ts = (e) => (hl << BigInt(e)) - hl;
function tk(e, t, n) {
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
    return Rt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let w;
    for (; !(w = h(u())); )
      l();
    return c(), w;
  };
}
function xu(e, t, n = {}) {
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
function _p(e) {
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
const bt = BigInt(0), ht = BigInt(1), ti = /* @__PURE__ */ BigInt(2), Qw = /* @__PURE__ */ BigInt(3), eg = /* @__PURE__ */ BigInt(4), tg = /* @__PURE__ */ BigInt(5), nk = /* @__PURE__ */ BigInt(7), ng = /* @__PURE__ */ BigInt(8), rk = /* @__PURE__ */ BigInt(9), rg = /* @__PURE__ */ BigInt(16);
function Bt(e, t) {
  const n = e % t;
  return n >= bt ? n : t + n;
}
function Tt(e, t, n) {
  let r = e;
  for (; t-- > bt; )
    r *= r, r %= n;
  return r;
}
function Ip(e, t) {
  if (e === bt)
    throw new Error("invert: expected non-zero number");
  if (t <= bt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Bt(e, t), r = t, i = bt, o = ht;
  for (; n !== bt; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== ht)
    throw new Error("invert: does not exist");
  return Bt(i, t);
}
function ku(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function ig(e, t) {
  const n = (e.ORDER + ht) / eg, r = e.pow(t, n);
  return ku(e, r, t), r;
}
function ik(e, t) {
  const n = (e.ORDER - tg) / ng, r = e.mul(t, ti), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, ti), i), a = e.mul(o, e.sub(s, e.ONE));
  return ku(e, a, t), a;
}
function ok(e) {
  const t = Ps(e), n = og(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + nk) / rg;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const w = a.eql(a.sqr(l), c), y = a.cmov(d, l, w);
    return ku(a, y, c), y;
  };
}
function og(e) {
  if (e < Qw)
    throw new Error("sqrt is not defined for small field");
  let t = e - ht, n = 0;
  for (; t % ti === bt; )
    t /= ti, n++;
  let r = ti;
  const i = Ps(e);
  for (; Tp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return ig;
  let o = i.pow(r, t);
  const s = (t + ht) / ti;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Tp(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (h++, w = c.sqr(w), h === l)
          throw new Error("Cannot find square root");
      const y = ht << BigInt(l - h - 1), m = c.pow(u, y);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function sk(e) {
  return e % eg === Qw ? ig : e % ng === tg ? ik : e % rg === rk ? ok(e) : og(e);
}
const ak = [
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
function ck(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = ak.reduce((r, i) => (r[i] = "function", r), t);
  return xu(e, n), e;
}
function dk(e, t, n) {
  if (n < bt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === bt)
    return e.ONE;
  if (n === ht)
    return t;
  let r = e.ONE, i = t;
  for (; n > bt; )
    n & ht && (r = e.mul(r, i)), i = e.sqr(i), n >>= ht;
  return r;
}
function sg(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function Tp(e, t) {
  const n = (e.ORDER - ht) / ti, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function ag(e, t) {
  t !== void 0 && pl(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Ps(e, t, n = !1, r = {}) {
  if (e <= bt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = ag(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Ts(c),
    ZERO: bt,
    ONE: ht,
    allowedLengths: a,
    create: (f) => Bt(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return bt <= f && f < e;
    },
    is0: (f) => f === bt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & ht) === ht,
    neg: (f) => Bt(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => Bt(f * f, e),
    add: (f, p) => Bt(f + p, e),
    sub: (f, p) => Bt(f - p, e),
    mul: (f, p) => Bt(f * p, e),
    pow: (f, p) => dk(u, f, p),
    div: (f, p) => Bt(f * Ip(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => Ip(f, e),
    sqrt: o || ((f) => (l || (l = sk(e)), l(u, f))),
    toBytes: (f) => n ? Xw(f, d) : vu(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Yw(f) : Fc(f);
      if (s && (h = Bt(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => sg(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function cg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function dg(e) {
  const t = cg(e);
  return t + Math.ceil(t / 2);
}
function lk(e, t, n = !1) {
  const r = e.length, i = cg(t), o = dg(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Yw(e) : Fc(e), a = Bt(s, t - ht) + ht;
  return n ? Xw(a, i) : vu(a, i);
}
function uk(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function fk(e, t, n) {
  return e & t ^ ~e & n;
}
function pk(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Su = class extends Ww {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Gi(this.buffer);
  }
  update(t) {
    Ya(this), t = gu(t), At(t);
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
    Ya(this), X2(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Hr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    uk(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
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
const ur = /* @__PURE__ */ Uint32Array.from([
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
]), ta = /* @__PURE__ */ BigInt(2 ** 32 - 1), Pp = /* @__PURE__ */ BigInt(32);
function hk(e, t = !1) {
  return t ? { h: Number(e & ta), l: Number(e >> Pp & ta) } : { h: Number(e >> Pp & ta) | 0, l: Number(e & ta) | 0 };
}
function yk(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = hk(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Op = (e, t, n) => e >>> n, Bp = (e, t, n) => e << 32 - n | t >>> n, Oi = (e, t, n) => e >>> n | t << 32 - n, Bi = (e, t, n) => e << 32 - n | t >>> n, na = (e, t, n) => e << 64 - n | t >>> n - 32, ra = (e, t, n) => e >>> n - 32 | t << 64 - n;
function On(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const wk = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), gk = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, mk = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), bk = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, vk = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), xk = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, kk = /* @__PURE__ */ Uint32Array.from([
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
]), fr = /* @__PURE__ */ new Uint32Array(64);
let Sk = class extends Su {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = ur[0] | 0, this.B = ur[1] | 0, this.C = ur[2] | 0, this.D = ur[3] | 0, this.E = ur[4] | 0, this.F = ur[5] | 0, this.G = ur[6] | 0, this.H = ur[7] | 0;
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
      fr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = fr[u - 15], p = fr[u - 2], h = sn(f, 7) ^ sn(f, 18) ^ f >>> 3, w = sn(p, 17) ^ sn(p, 19) ^ p >>> 10;
      fr[u] = w + fr[u - 7] + h + fr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = sn(a, 6) ^ sn(a, 11) ^ sn(a, 25), p = l + f + fk(a, c, d) + kk[u] + fr[u] | 0, w = (sn(r, 2) ^ sn(r, 13) ^ sn(r, 22)) + pk(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Hr(fr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Hr(this.buffer);
  }
};
const lg = yk([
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
].map((e) => BigInt(e))), Ak = lg[0], Ek = lg[1], pr = /* @__PURE__ */ new Uint32Array(80), hr = /* @__PURE__ */ new Uint32Array(80);
let _k = class extends Su {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = tt[0] | 0, this.Al = tt[1] | 0, this.Bh = tt[2] | 0, this.Bl = tt[3] | 0, this.Ch = tt[4] | 0, this.Cl = tt[5] | 0, this.Dh = tt[6] | 0, this.Dl = tt[7] | 0, this.Eh = tt[8] | 0, this.El = tt[9] | 0, this.Fh = tt[10] | 0, this.Fl = tt[11] | 0, this.Gh = tt[12] | 0, this.Gl = tt[13] | 0, this.Hh = tt[14] | 0, this.Hl = tt[15] | 0;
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
      pr[k] = t.getUint32(n), hr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = pr[k - 15] | 0, I = hr[k - 15] | 0, $ = Oi(S, I, 1) ^ Oi(S, I, 8) ^ Op(S, I, 7), H = Bi(S, I, 1) ^ Bi(S, I, 8) ^ Bp(S, I, 7), U = pr[k - 2] | 0, R = hr[k - 2] | 0, N = Oi(U, R, 19) ^ na(U, R, 61) ^ Op(U, R, 6), K = Bi(U, R, 19) ^ ra(U, R, 61) ^ Bp(U, R, 6), T = mk(H, K, hr[k - 7], hr[k - 16]), _ = bk(T, $, N, pr[k - 7], pr[k - 16]);
      pr[k] = _ | 0, hr[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const S = Oi(u, f, 14) ^ Oi(u, f, 18) ^ na(u, f, 41), I = Bi(u, f, 14) ^ Bi(u, f, 18) ^ ra(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, U = vk(v, I, H, Ek[k], hr[k]), R = xk(U, m, S, $, Ak[k], pr[k]), N = U | 0, K = Oi(r, i, 28) ^ na(r, i, 34) ^ na(r, i, 39), T = Bi(r, i, 28) ^ ra(r, i, 34) ^ ra(r, i, 39), _ = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = On(d | 0, l | 0, R | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = wk(N, T, x);
      r = gk(b, R, K, _), i = b | 0;
    }
    ({ h: r, l: i } = On(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = On(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = On(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = On(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = On(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = On(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = On(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = On(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Hr(pr, hr);
  }
  destroy() {
    Hr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Au = /* @__PURE__ */ mu(() => new Sk()), Rp = /* @__PURE__ */ mu(() => new _k());
let ug = class extends Ww {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, jw(t);
    const r = gu(n);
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
    this.oHash.update(o), Hr(o);
  }
  update(t) {
    return Ya(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Ya(this), At(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Ja = (e, t, n) => new ug(e, t).update(n).digest();
Ja.create = (e, t) => new ug(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const so = BigInt(0), ni = BigInt(1);
function Qa(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function xd(e, t) {
  const n = sg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function fg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function kd(e, t) {
  fg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Ts(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Cp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ni);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function Ik(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function Tk(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Sd = /* @__PURE__ */ new WeakMap(), pg = /* @__PURE__ */ new WeakMap();
function Ad(e) {
  return pg.get(e) || 1;
}
function $p(e) {
  if (e !== so)
    throw new Error("invalid wNAF");
}
class Pk {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > so; )
      n & ni && (r = r.add(i)), i = i.double(), n >>= ni;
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
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Cp(r, a, s);
      r = c, l ? o = o.add(Qa(f, n[p])) : i = i.add(Qa(u, n[d]));
    }
    return $p(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = kd(t, this.bits);
    for (let s = 0; s < o.windows && r !== so; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Cp(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return $p(r), i;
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
    fg(n, this.bits), pg.set(t, n), Sd.delete(t);
  }
  hasCache(t) {
    return Ad(t) !== 1;
  }
}
function Ok(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > so || r > so; )
    n & ni && (o = o.add(i)), r & ni && (s = s.add(i)), i = i.double(), n >>= ni, r >>= ni;
  return { p1: o, p2: s };
}
function Bk(e, t, n, r) {
  Ik(n, e), Tk(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = Jw(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = Ts(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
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
function Up(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return ck(t), t;
  } else
    return Ps(e, { isLE: n });
}
function Rk(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > so))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Up(t.p, n.Fp, r), o = Up(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Hp = (e, t) => (e + (e >= 0 ? t : -t) / hg) / t;
function Ck(e, t, n) {
  const [[r, i], [o, s]] = t, a = Hp(s * e, n), c = Hp(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Mn, f = l < Mn;
  u && (d = -d), f && (l = -l);
  const p = Ts(Math.ceil(Jw(n) / 2)) + Zi;
  if (d < Mn || d >= p || l < Mn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function yl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Ed(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Xa(n.lowS, "lowS"), Xa(n.prehash, "prehash"), n.format !== void 0 && yl(n.format), n;
}
class $k extends Error {
  constructor(t = "") {
    super(t);
  }
}
const Hn = {
  // asn.1 DER encoding utils
  Err: $k,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Hn;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = ea(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? ea(i.length / 2 | 128) : "";
      return ea(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Hn;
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
      const { Err: t } = Hn;
      if (e < Mn)
        throw new t("integer: negative integers are not allowed");
      let n = ea(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Hn;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Fc(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Hn, i = mt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Hn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, Mn = BigInt(0), Zi = BigInt(1), hg = BigInt(2), ia = BigInt(3), Uk = BigInt(4);
function Mi(e, t) {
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
function Hk(e, t = {}) {
  const n = Rk("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  xu(t, {}, {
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
  const d = wg(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(T, _, x) {
    const { x: b, y: A } = _.toAffine(), O = r.toBytes(b);
    if (Xa(x, "isCompressed"), x) {
      l();
      const E = !r.isOdd(A);
      return Rt(yg(E), O);
    } else
      return Rt(Uint8Array.of(4), O, r.toBytes(A));
  }
  function f(T) {
    ei(T, void 0, "Point");
    const { publicKey: _, publicKeyUncompressed: x } = d, b = T.length, A = T[0], O = T.subarray(1);
    if (b === _ && (A === 2 || A === 3)) {
      const E = r.fromBytes(O);
      if (!r.isValid(E))
        throw new Error("bad point: is not on curve, wrong x");
      const P = w(E);
      let B;
      try {
        B = r.sqrt(P);
      } catch (M) {
        const z = M instanceof Error ? ": " + M.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      l();
      const C = r.isOdd(B);
      return (A & 1) === 1 !== C && (B = r.neg(B)), { x: E, y: B };
    } else if (b === x && A === 4) {
      const E = r.BYTES, P = r.fromBytes(O.subarray(0, E)), B = r.fromBytes(O.subarray(E, E * 2));
      if (!y(P, B))
        throw new Error("bad point: is not on curve");
      return { x: P, y: B };
    } else
      throw new Error(`bad point: got length ${b}, expected compressed=${_} or uncompressed=${x}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function w(T) {
    const _ = r.sqr(T), x = r.mul(_, T);
    return r.add(r.add(x, r.mul(T, o.a)), o.b);
  }
  function y(T, _) {
    const x = r.sqr(_), b = w(T);
    return r.eql(x, b);
  }
  if (!y(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, ia), Uk), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function k(T, _, x = !1) {
    if (!r.isValid(_) || x && r.is0(_))
      throw new Error(`bad point coordinate ${T}`);
    return _;
  }
  function S(T) {
    if (!(T instanceof R))
      throw new Error("ProjectivePoint expected");
  }
  function I(T) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return Ck(T, c.basises, i.ORDER);
  }
  const $ = _p((T, _) => {
    const { X: x, Y: b, Z: A } = T;
    if (r.eql(A, r.ONE))
      return { x, y: b };
    const O = T.is0();
    _ == null && (_ = O ? r.ONE : r.inv(A));
    const E = r.mul(x, _), P = r.mul(b, _), B = r.mul(A, _);
    if (O)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(B, r.ONE))
      throw new Error("invZ was invalid");
    return { x: E, y: P };
  }), H = _p((T) => {
    if (T.is0()) {
      if (t.allowInfinityPoint && !r.is0(T.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: _, y: x } = T.toAffine();
    if (!r.isValid(_) || !r.isValid(x))
      throw new Error("bad point: x or y not field elements");
    if (!y(_, x))
      throw new Error("bad point: equation left != right");
    if (!T.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function U(T, _, x, b, A) {
    return x = new R(r.mul(x.X, T), x.Y, x.Z), _ = Qa(b, _), x = Qa(A, x), _.add(x);
  }
  class R {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(_, x, b) {
      this.X = k("x", _), this.Y = k("y", x, !0), this.Z = k("z", b), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(_) {
      const { x, y: b } = _ || {};
      if (!_ || !r.isValid(x) || !r.isValid(b))
        throw new Error("invalid affine point");
      if (_ instanceof R)
        throw new Error("projective point not allowed");
      return r.is0(x) && r.is0(b) ? R.ZERO : new R(x, b, r.ONE);
    }
    static fromBytes(_) {
      const x = R.fromAffine(h(ei(_, void 0, "point")));
      return x.assertValidity(), x;
    }
    static fromHex(_) {
      return R.fromBytes(mt("pointHex", _));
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
    precompute(_ = 8, x = !0) {
      return K.createCache(this, _), x || this.multiply(ia), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      H(this);
    }
    hasEvenY() {
      const { y: _ } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(_);
    }
    /** Compare one point to another. */
    equals(_) {
      S(_);
      const { X: x, Y: b, Z: A } = this, { X: O, Y: E, Z: P } = _, B = r.eql(r.mul(x, P), r.mul(O, A)), C = r.eql(r.mul(b, P), r.mul(E, A));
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
      const { a: _, b: x } = o, b = r.mul(x, ia), { X: A, Y: O, Z: E } = this;
      let P = r.ZERO, B = r.ZERO, C = r.ZERO, L = r.mul(A, A), M = r.mul(O, O), z = r.mul(E, E), F = r.mul(A, O);
      return F = r.add(F, F), C = r.mul(A, E), C = r.add(C, C), P = r.mul(_, C), B = r.mul(b, z), B = r.add(P, B), P = r.sub(M, B), B = r.add(M, B), B = r.mul(P, B), P = r.mul(F, P), C = r.mul(b, C), z = r.mul(_, z), F = r.sub(L, z), F = r.mul(_, F), F = r.add(F, C), C = r.add(L, L), L = r.add(C, L), L = r.add(L, z), L = r.mul(L, F), B = r.add(B, L), z = r.mul(O, E), z = r.add(z, z), L = r.mul(z, F), P = r.sub(P, L), C = r.mul(z, M), C = r.add(C, C), C = r.add(C, C), new R(P, B, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(_) {
      S(_);
      const { X: x, Y: b, Z: A } = this, { X: O, Y: E, Z: P } = _;
      let B = r.ZERO, C = r.ZERO, L = r.ZERO;
      const M = o.a, z = r.mul(o.b, ia);
      let F = r.mul(x, O), j = r.mul(b, E), W = r.mul(A, P), D = r.add(x, b), G = r.add(O, E);
      D = r.mul(D, G), G = r.add(F, j), D = r.sub(D, G), G = r.add(x, A);
      let Z = r.add(O, P);
      return G = r.mul(G, Z), Z = r.add(F, W), G = r.sub(G, Z), Z = r.add(b, A), B = r.add(E, P), Z = r.mul(Z, B), B = r.add(j, W), Z = r.sub(Z, B), L = r.mul(M, G), B = r.mul(z, W), L = r.add(B, L), B = r.sub(j, L), L = r.add(j, L), C = r.mul(B, L), j = r.add(F, F), j = r.add(j, F), W = r.mul(M, W), G = r.mul(z, G), j = r.add(j, W), W = r.sub(F, W), W = r.mul(M, W), G = r.add(G, W), F = r.mul(j, G), C = r.add(C, F), F = r.mul(Z, G), B = r.mul(D, B), B = r.sub(B, F), F = r.mul(D, j), L = r.mul(Z, L), L = r.add(L, F), new R(B, C, L);
    }
    subtract(_) {
      return this.add(_.negate());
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
    multiply(_) {
      const { endo: x } = t;
      if (!i.isValidNot0(_))
        throw new Error("invalid scalar: out of range");
      let b, A;
      const O = (E) => K.cached(this, E, (P) => xd(R, P));
      if (x) {
        const { k1neg: E, k1: P, k2neg: B, k2: C } = I(_), { p: L, f: M } = O(P), { p: z, f: F } = O(C);
        A = M.add(F), b = U(x.beta, L, z, E, B);
      } else {
        const { p: E, f: P } = O(_);
        b = E, A = P;
      }
      return xd(R, [b, A])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(_) {
      const { endo: x } = t, b = this;
      if (!i.isValid(_))
        throw new Error("invalid scalar: out of range");
      if (_ === Mn || b.is0())
        return R.ZERO;
      if (_ === Zi)
        return b;
      if (K.hasCache(this))
        return this.multiply(_);
      if (x) {
        const { k1neg: A, k1: O, k2neg: E, k2: P } = I(_), { p1: B, p2: C } = Ok(R, b, O, P);
        return U(x.beta, B, C, A, E);
      } else
        return K.unsafe(b, _);
    }
    multiplyAndAddUnsafe(_, x, b) {
      const A = this.multiplyUnsafe(x).add(_.multiplyUnsafe(b));
      return A.is0() ? void 0 : A;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(_) {
      return $(this, _);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: _ } = t;
      return s === Zi ? !0 : _ ? _(R, this) : K.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: _ } = t;
      return s === Zi ? this : _ ? _(R, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(_ = !0) {
      return Xa(_, "isCompressed"), this.assertValidity(), p(R, this, _);
    }
    toHex(_ = !0) {
      return di(this.toBytes(_));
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
    toRawBytes(_ = !0) {
      return this.toBytes(_);
    }
    _setWindowSize(_) {
      this.precompute(_);
    }
    static normalizeZ(_) {
      return xd(R, _);
    }
    static msm(_, x) {
      return Bk(R, i, _, x);
    }
    static fromPrivateKey(_) {
      return R.BASE.multiply(Mi(i, _));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const N = i.BITS, K = new Pk(R, t.endo ? Math.ceil(N / 2) : N);
  return R.BASE.precompute(8), R;
}
function yg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function wg(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function Lk(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Gw, i = Object.assign(wg(e.Fp, n), { seed: dg(n.ORDER) });
  function o(p) {
    try {
      return !!Mi(n, p);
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
    return lk(ei(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Mi(n, p)).toBytes(h);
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
    const y = Mi(n, p);
    return e.fromHex(h).multiply(y).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Mi(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function Nk(e, t, n = {}) {
  jw(t), xu(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Gw, i = n.hmac || ((x, ...b) => Ja(t, x, Rt(...b))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = Lk(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function y(x) {
    const b = a >> Zi;
    return x > b;
  }
  function m(x, b) {
    if (!s.isValidNot0(b))
      throw new Error(`invalid signature ${x}: out of range 1..Point.Fn.ORDER`);
    return b;
  }
  function v(x, b) {
    yl(b);
    const A = p.signature, O = b === "compact" ? A : b === "recovered" ? A + 1 : void 0;
    return ei(x, O, `${b} signature`);
  }
  class k {
    constructor(b, A, O) {
      this.r = m("r", b), this.s = m("s", A), O != null && (this.recovery = O), Object.freeze(this);
    }
    static fromBytes(b, A = w) {
      v(b, A);
      let O;
      if (A === "der") {
        const { r: C, s: L } = Hn.toSig(ei(b));
        return new k(C, L);
      }
      A === "recovered" && (O = b[0], A = "compact", b = b.subarray(1));
      const E = s.BYTES, P = b.subarray(0, E), B = b.subarray(E, E * 2);
      return new k(s.fromBytes(P), s.fromBytes(B), O);
    }
    static fromHex(b, A) {
      return this.fromBytes(as(b), A);
    }
    addRecoveryBit(b) {
      return new k(this.r, this.s, b);
    }
    recoverPublicKey(b) {
      const A = o.ORDER, { r: O, s: E, recovery: P } = this;
      if (P == null || ![0, 1, 2, 3].includes(P))
        throw new Error("recovery id invalid");
      if (a * hg < A && P > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const C = P === 2 || P === 3 ? O + a : O;
      if (!o.isValid(C))
        throw new Error("recovery id 2 or 3 invalid");
      const L = o.toBytes(C), M = e.fromBytes(Rt(yg((P & 1) === 0), L)), z = s.inv(C), F = I(mt("msgHash", b)), j = s.create(-F * z), W = s.create(E * z), D = e.BASE.multiplyUnsafe(j).add(M.multiplyUnsafe(W));
      if (D.is0())
        throw new Error("point at infinify");
      return D.assertValidity(), D;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return y(this.s);
    }
    toBytes(b = w) {
      if (yl(b), b === "der")
        return as(Hn.hexFromSig(this));
      const A = s.toBytes(this.r), O = s.toBytes(this.s);
      if (b === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Rt(Uint8Array.of(this.recovery), A, O);
      }
      return Rt(A, O);
    }
    toHex(b) {
      return di(this.toBytes(b));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(b) {
      return k.fromBytes(mt("sig", b), "compact");
    }
    static fromDER(b) {
      return k.fromBytes(mt("sig", b), "der");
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
  const S = n.bits2int || function(b) {
    if (b.length > 8192)
      throw new Error("input is too large");
    const A = Fc(b), O = b.length * 8 - c;
    return O > 0 ? A >> BigInt(O) : A;
  }, I = n.bits2int_modN || function(b) {
    return s.create(S(b));
  }, $ = Ts(c);
  function H(x) {
    return ek("num < 2^" + c, x, Mn, $), s.toBytes(x);
  }
  function U(x, b) {
    return ei(x, void 0, "message"), b ? ei(t(x), void 0, "prehashed message") : x;
  }
  function R(x, b, A) {
    if (["recovered", "canonical"].some((j) => j in A))
      throw new Error("sign() legacy options not supported");
    const { lowS: O, prehash: E, extraEntropy: P } = Ed(A, h);
    x = U(x, E);
    const B = I(x), C = Mi(s, b), L = [H(C), H(B)];
    if (P != null && P !== !1) {
      const j = P === !0 ? r(p.secretKey) : P;
      L.push(mt("extraEntropy", j));
    }
    const M = Rt(...L), z = B;
    function F(j) {
      const W = S(j);
      if (!s.isValidNot0(W))
        return;
      const D = s.inv(W), G = e.BASE.multiply(W).toAffine(), Z = s.create(G.x);
      if (Z === Mn)
        return;
      const ce = s.create(D * s.create(z + Z * C));
      if (ce === Mn)
        return;
      let se = (G.x === Z ? 0 : 2) | Number(G.y & Zi), Ce = ce;
      return O && y(ce) && (Ce = s.neg(ce), se ^= 1), new k(Z, Ce, se);
    }
    return { seed: M, k2sig: F };
  }
  function N(x, b, A = {}) {
    x = mt("message", x);
    const { seed: O, k2sig: E } = R(x, b, A);
    return tk(t.outputLen, s.BYTES, i)(O, E);
  }
  function K(x) {
    let b;
    const A = typeof x == "string" || Kc(x), O = !A && x !== null && typeof x == "object" && typeof x.r == "bigint" && typeof x.s == "bigint";
    if (!A && !O)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (O)
      b = new k(x.r, x.s);
    else if (A) {
      try {
        b = k.fromBytes(mt("sig", x), "der");
      } catch (E) {
        if (!(E instanceof Hn.Err))
          throw E;
      }
      if (!b)
        try {
          b = k.fromBytes(mt("sig", x), "compact");
        } catch {
          return !1;
        }
    }
    return b || !1;
  }
  function T(x, b, A, O = {}) {
    const { lowS: E, prehash: P, format: B } = Ed(O, h);
    if (A = mt("publicKey", A), b = U(mt("message", b), P), "strict" in O)
      throw new Error("options.strict was renamed to lowS");
    const C = B === void 0 ? K(x) : k.fromBytes(mt("sig", x), B);
    if (C === !1)
      return !1;
    try {
      const L = e.fromBytes(A);
      if (E && C.hasHighS())
        return !1;
      const { r: M, s: z } = C, F = I(b), j = s.inv(z), W = s.create(F * j), D = s.create(M * j), G = e.BASE.multiplyUnsafe(W).add(L.multiplyUnsafe(D));
      return G.is0() ? !1 : s.create(G.x) === M;
    } catch {
      return !1;
    }
  }
  function _(x, b, A = {}) {
    const { prehash: O } = Ed(A, h);
    return b = U(b, O), k.fromBytes(x, "recovered").recoverPublicKey(b).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: N,
    verify: T,
    recoverPublicKey: _,
    Signature: k,
    hash: t
  });
}
function zk(e) {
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
  const i = Ps(t.n, {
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
function Mk(e) {
  const { CURVE: t, curveOpts: n } = zk(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function Dk(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, ag(n.Fn.ORDER, n.Fn.BITS))
  });
}
function Kk(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = Mk(e), o = Hk(t, n), s = Nk(o, r, i);
  return Dk(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Fk(e, t) {
  const n = (r) => Kk({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Eu = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, jk = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Lp = /* @__PURE__ */ BigInt(2);
function Vk(e) {
  const t = Eu.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Tt(l, n, t) * l % t, f = Tt(u, n, t) * l % t, p = Tt(f, Lp, t) * d % t, h = Tt(p, i, t) * p % t, w = Tt(h, o, t) * h % t, y = Tt(w, a, t) * w % t, m = Tt(y, c, t) * y % t, v = Tt(m, a, t) * w % t, k = Tt(v, n, t) * l % t, S = Tt(k, s, t) * h % t, I = Tt(S, r, t) * d % t, $ = Tt(I, Lp, t);
  if (!wl.eql(wl.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const wl = Ps(Eu.p, { sqrt: Vk }), Cn = Fk({ ...Eu, Fp: wl, lowS: !0, endo: jk }, Au), qk = /* @__PURE__ */ Uint8Array.from([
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
]), gg = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), Wk = gg.map((e) => (9 * e + 5) % 16), mg = /* @__PURE__ */ (() => {
  const n = [[gg], [Wk]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => qk[o]));
  return n;
})(), bg = mg[0], vg = mg[1], xg = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Gk = /* @__PURE__ */ bg.map((e, t) => e.map((n) => xg[t][n])), Zk = /* @__PURE__ */ vg.map((e, t) => e.map((n) => xg[t][n])), Yk = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Xk = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Np(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const oa = /* @__PURE__ */ new Uint32Array(16);
class Jk extends Su {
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
      oa[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = Yk[p], y = Xk[p], m = bg[p], v = vg[p], k = Gk[p], S = Zk[p];
      for (let I = 0; I < 16; I++) {
        const $ = Qs(r + Np(p, o, a, d) + oa[m[I]] + w, k[I]) + u | 0;
        r = u, u = d, d = Qs(a, 10) | 0, a = o, o = $;
      }
      for (let I = 0; I < 16; I++) {
        const $ = Qs(i + Np(h, s, c, l) + oa[v[I]] + y, S[I]) + f | 0;
        i = f, f = l, l = Qs(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Hr(oa);
  }
  destroy() {
    this.destroyed = !0, Hr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Qk = /* @__PURE__ */ mu(() => new Jk());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function cs(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function kg(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Sg(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function ao(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function Ao(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function ec(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function tc(e, t) {
  if (!kg(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function _u(e, t) {
  if (!kg(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function jc(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Iu(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  tc("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (ec(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (ec(i), i.map((o) => {
      ao("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Tu(e = "") {
  return ao("join", e), {
    encode: (t) => (tc("join.decode", t), t.join(e)),
    decode: (t) => (ao("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function eS(e, t = "=") {
  return Ao(e), ao("padding", t), {
    encode(n) {
      for (tc("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      tc("padding.decode", n);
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
function gl(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (ec(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (Ao(a), a < 0 || a >= t)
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
const Ag = (e, t) => t === 0 ? e : Ag(t, e % t), nc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - Ag(e, t)), Ca = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function rc(e, t, n, r) {
  if (ec(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ nc(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ nc(t, n)}`);
  let i = 0, o = 0;
  const s = Ca[t], a = Ca[n] - 1, c = [];
  for (const d of e) {
    if (Ao(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = Ca[o];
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
function Eg(e) {
  Ao(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!cs(n))
        throw new Error("radix.encode input should be Uint8Array");
      return gl(Array.from(n), t, e);
    },
    decode: (n) => (_u("radix.decode", n), Uint8Array.from(gl(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function _g(e, t = !1) {
  if (Ao(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ nc(8, e) > 32 || /* @__PURE__ */ nc(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!cs(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return rc(Array.from(n), 8, e, !t);
    },
    decode: (n) => (_u("radix2.decode", n), Uint8Array.from(rc(n, e, 8, t)))
  };
}
function zp(e) {
  return Sg(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Ig(e, t) {
  return Ao(e), Sg(t), {
    encode(n) {
      if (!cs(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!cs(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const sa = {
  alphabet: Iu,
  chain: jc,
  checksum: Ig,
  convertRadix: gl,
  convertRadix2: rc,
  radix: Eg,
  radix2: _g,
  join: Tu,
  padding: eS
}, tS = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ jc(/* @__PURE__ */ Eg(58), /* @__PURE__ */ Iu(e), /* @__PURE__ */ Tu("")), Tg = /* @__PURE__ */ tS("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Pg = (e) => /* @__PURE__ */ jc(Ig(4, (t) => e(e(t))), Tg), nS = Pg, ml = /* @__PURE__ */ jc(/* @__PURE__ */ Iu("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Tu("")), Mp = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Uo(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Mp.length; r++)
    (t >> r & 1) === 1 && (n ^= Mp[r]);
  return n;
}
function Dp(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Uo(i) ^ s >> 5;
  }
  i = Uo(i);
  for (let o = 0; o < r; o++)
    i = Uo(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Uo(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Uo(i);
  return i ^= n, ml.encode(rc([i % Ca[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Og(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ _g(5), r = n.decode, i = n.encode, o = zp(r);
  function s(u, f, p = 90) {
    ao("bech32.encode prefix", u), cs(f) && (f = Array.from(f)), _u("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const w = h + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const y = u.toLowerCase(), m = Dp(y, f, t);
    return `${y}1${ml.encode(f)}${m}`;
  }
  function a(u, f = 90) {
    ao("bech32.decode input", u);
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
    const v = ml.decode(m).slice(0, -6), k = Dp(y, v, t);
    if (!m.endsWith(k))
      throw new Error(`Invalid checksum in ${u}: expected "${k}"`);
    return { prefix: y, words: v };
  }
  const c = zp(a);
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
const Kp = /* @__PURE__ */ Og("bech32"), Fp = /* @__PURE__ */ Og("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const aa = Cn.ProjectivePoint, _d = Pg(Au);
function jp(e) {
  At(e);
  const t = e.length === 0 ? "0" : di(e);
  return BigInt("0x" + t);
}
function rS(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return as(e.toString(16).padStart(64, "0"));
}
const iS = qw("Bitcoin seed"), Id = { private: 76066276, public: 76067358 }, Td = 2147483648, oS = (e) => Qk(Au(e)), sS = (e) => Gi(e).getUint32(0, !1), ca = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Gi(t).setUint32(0, e, !1), t;
};
class Sr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return sS(this.pubHash);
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
    return _d.encode(this.serialize(this.versions.private, Rt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return _d.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Id) {
    if (At(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = Ja(Rp, iS, t);
    return new Sr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Id) {
    const r = _d.decode(t), i = Gi(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Sr({ ...s, privateKey: a.slice(1) }) : new Sr({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Sr.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Id, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!Cn.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : jp(t.privateKey), this.privKeyBytes = rS(this.privKey), this.pubKey = Cn.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = aa.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = oS(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= Td)
        throw new Error("Invalid index");
      o[2] === "'" && (a += Td), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = ca(t);
    if (t >= Td) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = Rt(new Uint8Array([0]), a, n);
    } else
      n = Rt(this.pubKey, n);
    const r = Ja(Rp, this.chainCode, n), i = jp(r.slice(0, 32)), o = r.slice(32);
    if (!Cn.utils.isValidPrivateKey(i))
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
        const a = Bt(this.privKey + i, Cn.CURVE.n);
        if (!Cn.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = aa.fromHex(this.pubKey).add(aa.fromPrivateKey(i));
        if (a.equals(aa.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Sr(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return At(t, 32), Cn.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (At(t, 32), At(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = Cn.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return Cn.verify(r, t, this.publicKey);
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
    return At(n, 33), Rt(ca(t), new Uint8Array([this.depth]), ca(this.parentFingerprint), ca(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function aS(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Jo(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Eo(e, ...t) {
  if (!aS(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Bg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Jo(e.outputLen), Jo(e.blockLen);
}
function ic(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function cS(e, t) {
  Eo(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function yi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function $a(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function an(e, t) {
  return e << 32 - t | e >>> t;
}
function Rg(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Pu(e) {
  return typeof e == "string" && (e = Rg(e)), Eo(e), e;
}
function Vp(e) {
  return typeof e == "string" && (e = Rg(e)), Eo(e), e;
}
function dS(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Cg = class {
};
function $g(e) {
  const t = (r) => e().update(Pu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Ug extends Cg {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Bg(t);
    const r = Pu(n);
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
    return ic(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ic(this), Eo(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Hg = (e, t, n) => new Ug(e, t).update(n).digest();
Hg.create = (e, t) => new Ug(e, t);
function lS(e, t, n, r) {
  Bg(e);
  const i = dS({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Jo(o), Jo(s), Jo(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Vp(t), d = Vp(n), l = new Uint8Array(s), u = Hg.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function uS(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), yi(i), n;
}
function fS(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = lS(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = $a(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const w = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let y = 1; y < i; y++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < w.length; m++)
        w[m] ^= f[m];
    }
  }
  return uS(a, c, s, d, f);
}
function pS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function hS(e, t, n) {
  return e & t ^ ~e & n;
}
function yS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Lg = class extends Cg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = $a(this.buffer);
  }
  update(t) {
    ic(this), t = Pu(t), Eo(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = $a(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ic(this), cS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, yi(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    pS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = $a(t), c = this.outputLen;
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
const yr = /* @__PURE__ */ Uint32Array.from([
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
]), da = /* @__PURE__ */ BigInt(2 ** 32 - 1), qp = /* @__PURE__ */ BigInt(32);
function wS(e, t = !1) {
  return t ? { h: Number(e & da), l: Number(e >> qp & da) } : { h: Number(e >> qp & da) | 0, l: Number(e & da) | 0 };
}
function gS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = wS(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Wp = (e, t, n) => e >>> n, Gp = (e, t, n) => e << 32 - n | t >>> n, Ri = (e, t, n) => e >>> n | t << 32 - n, Ci = (e, t, n) => e << 32 - n | t >>> n, la = (e, t, n) => e << 64 - n | t >>> n - 32, ua = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Bn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const mS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), bS = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, vS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), xS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, kS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), SS = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, AS = /* @__PURE__ */ Uint32Array.from([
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
]), wr = /* @__PURE__ */ new Uint32Array(64);
let ES = class extends Lg {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = yr[0] | 0, this.B = yr[1] | 0, this.C = yr[2] | 0, this.D = yr[3] | 0, this.E = yr[4] | 0, this.F = yr[5] | 0, this.G = yr[6] | 0, this.H = yr[7] | 0;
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
      wr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = wr[u - 15], p = wr[u - 2], h = an(f, 7) ^ an(f, 18) ^ f >>> 3, w = an(p, 17) ^ an(p, 19) ^ p >>> 10;
      wr[u] = w + wr[u - 7] + h + wr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = an(a, 6) ^ an(a, 11) ^ an(a, 25), p = l + f + hS(a, c, d) + AS[u] + wr[u] | 0, w = (an(r, 2) ^ an(r, 13) ^ an(r, 22)) + yS(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    yi(wr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), yi(this.buffer);
  }
};
const Ng = gS([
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
].map((e) => BigInt(e))), _S = Ng[0], IS = Ng[1], gr = /* @__PURE__ */ new Uint32Array(80), mr = /* @__PURE__ */ new Uint32Array(80);
class TS extends Lg {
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
      gr[k] = t.getUint32(n), mr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const S = gr[k - 15] | 0, I = mr[k - 15] | 0, $ = Ri(S, I, 1) ^ Ri(S, I, 8) ^ Wp(S, I, 7), H = Ci(S, I, 1) ^ Ci(S, I, 8) ^ Gp(S, I, 7), U = gr[k - 2] | 0, R = mr[k - 2] | 0, N = Ri(U, R, 19) ^ la(U, R, 61) ^ Wp(U, R, 6), K = Ci(U, R, 19) ^ ua(U, R, 61) ^ Gp(U, R, 6), T = vS(H, K, mr[k - 7], mr[k - 16]), _ = xS(T, $, N, gr[k - 7], gr[k - 16]);
      gr[k] = _ | 0, mr[k] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const S = Ri(u, f, 14) ^ Ri(u, f, 18) ^ la(u, f, 41), I = Ci(u, f, 14) ^ Ci(u, f, 18) ^ ua(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, U = kS(v, I, H, IS[k], mr[k]), R = SS(U, m, S, $, _S[k], gr[k]), N = U | 0, K = Ri(r, i, 28) ^ la(r, i, 34) ^ la(r, i, 39), T = Ci(r, i, 28) ^ ua(r, i, 34) ^ ua(r, i, 39), _ = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Bn(d | 0, l | 0, R | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = mS(N, T, x);
      r = bS(b, R, K, _), i = b | 0;
    }
    ({ h: r, l: i } = Bn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Bn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Bn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Bn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Bn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Bn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Bn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Bn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    yi(gr, mr);
  }
  destroy() {
    yi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const PS = /* @__PURE__ */ $g(() => new ES()), OS = /* @__PURE__ */ $g(() => new TS());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const BS = (e) => e[0] === "あいこくしん";
function zg(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Mg(e) {
  const t = zg(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Dg(e) {
  Eo(e, 16, 20, 24, 28, 32);
}
const RS = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([PS(e)[0] >> t << t]);
};
function Kg(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), sa.chain(sa.checksum(1, RS), sa.radix2(11, !0), sa.alphabet(e));
}
function Fg(e, t) {
  const { words: n } = Mg(e), r = Kg(t).decode(n);
  return Dg(r), r;
}
function CS(e, t) {
  return Dg(e), Kg(t).encode(e).join(BS(t) ? "　" : " ");
}
function $S(e, t) {
  try {
    Fg(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const US = (e) => zg("mnemonic" + e);
function HS(e, t = "") {
  return fS(OS, Mg(e).nfkd, US(t), { c: 2048, dkLen: 64 });
}
const _o = `abandon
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
`), co = "bitcoin-address-types-v1", Xn = 20, jg = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), ri = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Vg = [16, 20, 24, 28, 32], LS = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function Jt(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function wn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function Ou(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Xn) throw new Error("invalid protected HD account");
  return e;
}
function qg(e) {
  const t = Jt(e), n = Ou(t.account);
  if (t.chain === "bitcoin") {
    if (wn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (wn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function ds(e, t, n = "p2tr") {
  if (Ou(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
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
  const n = De(e);
  if (t ? !pt.utils.isValidPublicKey(n, !1) : !he.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function vi(e) {
  const t = Jt(e);
  if (wn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== co || !Array.isArray(t.accounts) || t.accounts.length !== Xn) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: co, accounts: t.accounts.map((n, r) => {
    const i = Jt(n);
    if (wn(i, LS), Ou(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: Nn(i.evm), bitcoin: Nn(i.bitcoin), solana: Nn(i.solana, !0), bitcoin_p2pkh: Nn(i.bitcoin_p2pkh), bitcoin_p2wpkh: Nn(i.bitcoin_p2wpkh) };
  }) };
}
function NS(e) {
  if (!Vg.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(jg), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Wg(e) {
  const t = e[29];
  if (!Vg.includes(t) || e.length !== 95 + t || jg.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function zS(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(ri.length + 64);
  return t.set(ri), t.set(e, ri.length), t;
}
function Gg(e) {
  if (e.length === ri.length + 64 && ri.every((n, r) => n === e[r]))
    return e.slice(ri.length, ri.length + 64);
  const t = Wg(e);
  return t.entropy.fill(0), t.seed;
}
function bl(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Zg(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function MS(e) {
  return CS(e, _o);
}
function Yg(e, t) {
  const n = Zg(e), r = Fg(n, _o);
  try {
    return { entropy: r, seed: HS(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Xg(e, t) {
  let n = ll(sl, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = ll(sl, n.subarray(32), i);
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
function DS(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Sr.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Zp(e, t, n) {
  const r = qg(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return DS(e, ds(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Xg(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function ls(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Sr.fromMasterSeed(e);
  try {
    return Array.from({ length: Xn }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return q(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = Xg(e, r);
      try {
        return { account: r, evm: i(ds("evm", r)), bitcoin: i(ds("bitcoin", r)), solana: q(pt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function Vc(e) {
  const t = De(Nn(e.evm)), n = q(Za(he.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = q(Za(new TextEncoder().encode(n))), i = (d) => yu(ne(De(Nn(d)))), o = De(Nn(e.bitcoin)).slice(1), s = BigInt(`0x${q(xr.utils.taggedHash("TapTweak", o))}`);
  if (s >= he.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = he.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(he.Point.BASE.multiply(s));
  if (c.equals(he.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: nS(ne).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Kp.encode("bc", [0, ...Kp.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Fp.encode("bc", [1, ...Fp.toWords(c.toBytes(!0).slice(1))]),
    solana: Tg.encode(De(Nn(e.solana, !0)))
  };
}
function Bu(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return q(ne(new TextEncoder().encode(t)));
}
function oc(e) {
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
  return r(t, 1), Jt(t);
}
function ii(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function KS(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  ii(e.nonce, [12]), ii(e.ciphertext, [112, 127, 131, 135, 139, 143]), ii(t.dek_nonce, [12]), ii(t.wrapped_dek, [48]);
}
const Yp = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function FS(e) {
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
          if (!Object.hasOwn(Yp, u)) return !1;
          l = Yp[u];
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
const lo = "hpke-x25519-hkdfsha256-aes256gcm-v1", Jg = "avault:blind-box:v1", jS = "avault:blind-box:aad:v1", us = "machine-aesgcm-v1", qc = 1, Wc = "ecdsa-secp256k1-recoverable", fs = "ed25519", sc = "ecdsa-secp256k1-der", Ru = "schnorr-secp256k1-bip340", ps = "schnorr-secp256k1-bip341-keypath", Ie = 32, ac = 12, Gc = 32, VS = "avault:protected-vmk:kek-passkey:v1", qS = /^[A-Za-z_][A-Za-z0-9_]*$/, WS = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, GS = "avault:protected-root-meta:v1", ZS = new TextEncoder(), YS = new TextDecoder();
function Cu(e) {
  switch (e) {
    case fs:
    case Wc:
    case sc:
    case Ru:
    case ps:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Jn(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function $u(e) {
  if (Cu(e), e === fs) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function Oe(e, t = "bytes") {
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
function Je(e) {
  const t = Oe(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function qe(e) {
  return ZS.encode(e);
}
function cc(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(cc).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${cc(t[n])}`).join(",")}}`;
}
function li(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function X(e) {
  const t = Oe(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function te(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function Ut(e) {
  return De(e.startsWith("0x") ? e.slice(2) : e);
}
function Xp(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? Ut(e) : te(e);
}
function XS(e) {
  return q(Oe(e));
}
function Uu(e, t = "bytes") {
  return Oe(e, t);
}
function Ae(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Zt(e) {
  e && new Uint8Array(e).fill(0);
}
async function dc(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Je(e), o = Je(t), s = Je(n), a = r ? Je(r) : void 0;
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
    Zt(i), Zt(o), Zt(s), Zt(a);
  }
}
async function Zc(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Je(e), o = Je(t), s = Je(n), a = r ? Je(r) : void 0;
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
    Zt(i), Zt(o), Zt(s), Zt(a);
  }
}
async function JS(e, t, n, r) {
  let i, o, s;
  try {
    i = Je(e), o = Je(t), s = Je(n);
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
    Zt(i), Zt(o), Zt(s);
  }
}
async function Qg(e, t) {
  const n = Oe(e, "passkey PRF output");
  try {
    const r = Oe(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return Ae(r, Gc, "passkey PRF salt"), await JS(n, r, qe(VS), Ie);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function QS() {
  return li(Ie);
}
function em() {
  return li(Gc);
}
function eA(e) {
  const t = Oe(e, "passkey PRF salt");
  try {
    return Ae(t, Gc, "passkey PRF salt"), { prf: { eval: { first: Je(t) } } };
  } finally {
    t.fill(0);
  }
}
function ct(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== qc || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function tA(e, t) {
  const n = Oe(e, "VMK"), r = li(ac);
  let i, o;
  try {
    Ae(n, Ie, "VMK"), o = Oe(t.prfSalt, "passkey PRF salt"), Ae(o, Gc, "passkey PRF salt"), i = await Qg(t.prfOutput, o);
    const s = await dc(i, r, n);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: X(o),
      nonce: X(r),
      wrapped: X(s),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), n.fill(0);
  }
}
async function tm(e, t) {
  const n = Oe(e, "VMK");
  try {
    if (Ae(n, Ie, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await tA(n, i));
    return JSON.stringify({ v: qc, copies: r });
  } finally {
    n.fill(0);
  }
}
async function nA(e, t) {
  const n = te(e.prf_salt);
  if (t.prfSalt && X(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = await Qg(t.prfOutput, n);
  try {
    return await Zc(r, te(e.nonce), te(e.wrapped));
  } finally {
    r.fill(0), n.fill(0);
  }
}
async function Os(e, t) {
  const n = ct(e);
  for (const r of n.copies)
    try {
      if (r.kind === "passkey") {
        const i = await nA(r, t);
        try {
          return Ae(i, Ie, "VMK"), i;
        } catch (o) {
          throw i.fill(0), o;
        }
      }
    } catch {
    }
  throw new Error("no protected VMK copy could be unwrapped");
}
function Dn(e) {
  return ct(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: te(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function nm(e, t) {
  const n = ct(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Hu(e) {
  const t = ct(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function Lu(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return vi(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Jn(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && Ku(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function rA(e) {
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
    return Lu({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function Fr(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: vi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function Nu(e) {
  return qe(
    cc({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Pr(e.name) : Wn(e.name),
      scheme: e.scheme ?? us,
      version: e.version ?? qc,
      record: Lu(e) ?? null
    })
  );
}
async function ui(e, t, n) {
  const r = Oe(t, "VMK"), i = li(Ie);
  let o;
  try {
    Ae(r, Ie, "VMK"), o = Oe(e, "value");
    const s = Nu(n), a = li(ac), c = await dc(i, a, o, s), d = li(ac), l = await dc(r, d, i, s);
    return {
      ciphertext: X(c),
      nonce: X(a),
      dek_nonce: X(d),
      wrapped_dek: X(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function zu(e, t, n) {
  const r = Oe(t, "VMK");
  try {
    Ae(r, Ie, "VMK");
    const i = await Zc(
      r,
      te(e.dek_nonce),
      te(e.wrapped_dek),
      Nu(n)
    );
    try {
      return Ae(i, Ie, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function gn(e, t, n) {
  const r = await zu(e, t, n);
  try {
    return await Zc(
      r,
      te(e.nonce),
      te(e.ciphertext),
      Nu(n)
    );
  } finally {
    r.fill(0);
  }
}
function fi(e, t, n) {
  const r = ct(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== us)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? Lu(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: us,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function vt(e) {
  const t = FS(e.wrap_meta), n = ct(t ? oc(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : oc(e.wrap_meta);
    KS(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = rA(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function rm(e) {
  const t = { ...ct(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, qe(cc({ domain: GS, vault: t }));
}
async function im(e, t, n) {
  const r = li(ac), i = qe(JSON.stringify(t));
  try {
    const o = await dc(e, r, i, rm(n));
    return { v: 1, nonce: X(r), ciphertext: X(o) };
  } finally {
    i.fill(0);
  }
}
async function uo(e, t) {
  const n = ct(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Zc(t, te(n.nonce), te(n.ciphertext), rm(e));
  try {
    const i = JSON.parse(YS.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function om(e, t) {
  const n = ct(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function sm() {
  return new d1({
    kem: new b1(),
    kdf: new l1(),
    aead: new Vx()
  });
}
function Mu(e) {
  return te(typeof e == "string" ? e : e.public_key);
}
async function am(e) {
  const t = await crypto.subtle.digest("SHA-256", Je(e));
  return q(new Uint8Array(t));
}
async function iA(e) {
  return am(Mu(e));
}
function oA(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function sA(e) {
  const t = oA(e), n = Mu(t);
  if (Ae(n, Ie, "avault public key"), await am(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function aA(e, t, n) {
  const r = sm(), i = Mu(t);
  if (Ae(i, Ie, "avault public key"), typeof t != "string" && t.fingerprint && await iA(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? qe(e) : Oe(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: qe(Jg) },
      s,
      lm(n)
    );
    return {
      scheme: lo,
      enc: X(new Uint8Array(a.enc)),
      ct: X(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function cm() {
  const e = sm(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  Ae(r, Ie, "standard upgrade public key");
  const i = X(r), o = q(new Uint8Array(await crypto.subtle.digest("SHA-256", Je(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== lo)
      throw new Error("unsupported blind-box scheme");
    const d = te(a.enc), l = te(a.ct), u = await e.open(
      {
        recipientKey: n,
        enc: Je(d),
        info: qe(Jg)
      },
      Je(l),
      Je(lm(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const l = await yA(c, d, r);
      return s(a, l);
    },
    async openKeypairRaw(a, c, d, l, u) {
      const f = await gA(
        c,
        d,
        l,
        u,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, l) {
      const u = await bA(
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
function Pr(e) {
  if (typeof e != "string" || !qS.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Wn(e) {
  if (typeof e != "string" || !WS.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Vt(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function Du(e) {
  const t = typeof e == "string" ? Ut(e) : Oe(e, "digest");
  return Ae(t, Ie, "digest"), t;
}
function cA(e) {
  const t = typeof e == "string" ? Ut(e) : Oe(e, "private key");
  try {
    if (Ae(t, Ie, "private key"), !he.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Or(e, t) {
  return typeof e == "string" ? Ut(e) : Oe(e, t);
}
function Ar(e) {
  const t = Or(e, "operation hash");
  return Ae(t, Ie, "operation hash"), t;
}
function lc(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function dm(e, t) {
  const n = lc(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function dA(e) {
  return dm(e, "approval expiry");
}
function Jp(e) {
  const t = Oe(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: lc(e.expiresAtUnix, "approval expiry") };
}
function Ot(e, t) {
  const n = Oe(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function lA(e) {
  switch (e.purpose) {
    case "seal":
      return uA(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: Wn(e.name),
        requestId: Vt(e.requestId, "request id"),
        operationHash: Ar(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Pr(e.name),
        requestId: Vt(e.requestId, "request id"),
        curve: Jn(e.curve),
        operationHash: Ar(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Pr(e.name),
        requestId: Vt(e.requestId, "request id"),
        operationHash: Ar(e.operationHash)
      };
    case "agent-deliver": {
      const t = Jp({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Wn(e.name),
        grantId: Vt(e.grantId, "grant id"),
        ttlSecs: lc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Ar(e.operationHash)
      };
    }
    case "agent-sign": {
      $u(e.signScheme);
      const t = Jp({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Pr(e.name),
        grantId: Vt(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: Du(e.digest),
        ttlSecs: lc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Ar(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function uA(e) {
  return { purpose: "seal", name: Wn(e) };
}
async function fA(e) {
  const t = Ar(e.operationHash), n = await pA(e.name, e.ttlSecs);
  if (q(t) !== q(n))
    throw new Error("operation hash does not match release operation fields");
}
async function Yc(e) {
  const t = [];
  for (const n of e)
    Ot(t, typeof n == "string" ? qe(n) : Oe(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function pA(e, t) {
  return Yc(["agent-deliver", Wn(e), dm(t, "ttl seconds")]);
}
async function hA(e, t, n) {
  const r = typeof n == "string" ? te(n) : Oe(n, "recipient public key");
  return Ae(r, Ie, "recipient public key"), Yc([
    "standard-reveal",
    Vt(e, "request id"),
    Wn(t),
    r
  ]);
}
async function yA(e, t, n) {
  const r = Wn(t), i = Vt(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await hA(
      i,
      r,
      n
    )
  };
}
async function wA(e, t, n, r, i) {
  const o = Jn(n), s = Or(r, "expected public key");
  Ae(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? te(i) : Oe(i, "recipient public key");
  return Ae(a, Ie, "recipient public key"), Yc([
    "standard-upgrade-keypair",
    Vt(e, "request id"),
    Pr(t),
    o,
    s,
    a
  ]);
}
async function gA(e, t, n, r, i) {
  const o = Pr(t), s = Vt(e, "request id"), a = Jn(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await wA(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function mA(e, t, n, r) {
  const i = Or(n.evm, "expected account0 evm public key"), o = Or(n.bitcoin, "expected account0 bitcoin public key"), s = Or(n.solana, "expected account0 solana public key");
  Ae(i, 33, "expected account0 evm public key"), Ae(o, 33, "expected account0 bitcoin public key"), Ae(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? te(r) : Oe(r, "recipient public key");
  return Ae(a, Ie, "recipient public key"), Yc([
    "standard-upgrade-hd-seed",
    Vt(e, "request id"),
    Pr(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function bA(e, t, n, r) {
  const i = Pr(t), o = Vt(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await mA(
      o,
      i,
      n,
      r
    )
  };
}
function lm(e) {
  const t = lA(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...qe(jS)];
  return Ot(o, qe(t.purpose)), Ot(o, qe(t.name)), Ot(o, qe(us)), Ot(o, new Uint8Array([qc])), Ot(o, n ? qe(n.grantId) : r ? qe(r.requestId) : i), Ot(o, i), Ot(
    o,
    t.purpose === "agent-sign" ? qe(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? qe(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? qe("hd-seed") : i
  ), Ot(o, t.purpose === "agent-sign" ? Du(t.digest) : i), Ot(o, n ? Oe(n.approvalNonce, "approval nonce") : i), Ot(o, n ? dA(n.approvalExpiresAtUnix) : i), Ot(
    o,
    n ? Ar(n.operationHash) : r ? Ar(r.operationHash) : i
  ), new Uint8Array(o);
}
async function vA(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Wn(r.name) !== Wn(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await fA(i);
  const o = await sA(n), s = await zu(e, t, r);
  try {
    return await aA(s, o, i);
  } finally {
    s.fill(0);
  }
}
function xA(e = "secp256k1") {
  if (Jn(e) === "ed25519") {
    const n = pt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: q(pt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = he.utils.randomSecretKey();
  return { privateKey: t, publicKey: q(he.getPublicKey(t, !0)) };
}
function Qp(e) {
  return Ut(e.toString(16).padStart(Ie * 2, "0"));
}
function hs(e, t, n, r = {}) {
  if ($u(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = cA(e);
  let o;
  try {
    const s = Du(t);
    if (n === Wc) {
      const a = he.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: q(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === sc)
      return {
        scheme: n,
        signature: q(he.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === Ru) {
      o = r.schnorrAuxRand !== void 0 ? Or(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ie)), Ae(o, Ie, "schnorr aux randomness");
      const a = xr.sign(s, i, o);
      if (!xr.verify(a, s, xr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: q(a), recovery_id: null };
    }
    if (n === ps) {
      const a = he.getPublicKey(i, !0), c = Fu(a.slice(1));
      let d = BigInt(`0x${q(i)}`);
      a[0] === 3 && (d = jo - d);
      const l = BigInt(`0x${q(xr.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= jo) throw new Error("invalid taproot tweak");
      let u = (d + l) % jo;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Qp(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = jo - u, f.fill(0), f = Qp(u)), o = r.schnorrAuxRand !== void 0 ? Or(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ie)), Ae(o, Ie, "schnorr aux randomness");
        const p = xr.sign(s, f, o);
        if (!xr.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function kA(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if ($u(i), Jn(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await gn(e, t, n);
  try {
    if (q(he.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return hs(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function uc(e, t) {
  const n = wu(t), r = Or(e, "Ed25519 seed");
  try {
    Ae(r, Ie, "Ed25519 seed");
    const i = pt.sign(n, r);
    if (!pt.verify(i, n, pt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: fs, signature: q(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Ku(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = Ut(e);
  if (!pt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function SA(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = wu(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Ku(n.publicKey);
  const o = await gn(e, t, n);
  try {
    if (Ae(o, Ie, "Ed25519 seed"), q(pt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return uc(o, i);
  } finally {
    o.fill(0);
  }
}
function fc(e) {
  return hm(Ku(e));
}
function um(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return pt.verify(Xp(e.signature), qe(e.message), Xp(t.publicKey));
}
function fm(e) {
  const t = Ut(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && he.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && he.utils.isValidPublicKey(t))
    return he.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const AA = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", EA = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", _A = 1, IA = 734539939, jo = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function TA(e) {
  return yu(ne(e));
}
function pm(e) {
  const t = ne(ne(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), hm(n);
}
function hm(e) {
  let t = BigInt(`0x${q(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = AA[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function PA(e) {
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
function OA(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function BA(e, t, n) {
  const r = OA(e).concat(t), i = PA(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function RA(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function vl(e, t, n) {
  const r = t === 0 ? _A : IA, i = [t].concat(RA(n, 8, 5));
  return `${e}1${i.concat(BA(e, i, r)).map((o) => EA[o]).join("")}`;
}
function ym(e) {
  const t = e.toLowerCase(), n = q(Za(qe(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function Fu(e) {
  const t = BigInt(`0x${q(xr.utils.taggedHash("TapTweak", e))}`);
  if (t >= jo) throw new Error("invalid taproot tweak");
  const n = he.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(he.Point.BASE.multiply(t));
  if (r.equals(he.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function wm(e) {
  return Fu(fm(e).slice(1)).toBytes(!0).slice(1);
}
function Br(e) {
  const t = fm(e), n = he.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = Za(r), o = TA(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = Fu(a);
  return {
    eth: `0x${ym(q(i.slice(-20)))}`,
    btc_legacy: pm(s),
    btc_segwit: vl("bc", 0, o),
    btc_taproot: vl("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const ju = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let xl = { ...ju };
function CA(e) {
  return e === 300 || e === 600 || e === 1800 ? e : ju.windowSeconds;
}
function $A(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new g("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Vu(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new g("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new g("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: $A(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function UA(e) {
  if (typeof e != "object" || e === null) return { ...ju };
  const t = e;
  return {
    windowSeconds: CA(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function qu(e) {
  return xl = UA(e), xl;
}
function Qe() {
  return { ...xl };
}
const HA = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Fn = null, fo = null, pi = null, ys = null, kl = null, Gn = 0;
const pc = /* @__PURE__ */ new Set();
let Di = 0, gm = null;
const Sl = /* @__PURE__ */ new Set();
function Xc(e) {
  return Sl.add(e), () => {
    Sl.delete(e);
  };
}
function mm(e) {
  for (const t of Sl)
    try {
      t(e);
    } catch {
    }
}
function LA(e) {
  gm = e;
}
function eh() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function bm(e) {
  gm?.({
    state: eh(),
    ...Fn !== null && eh() === "unlocked" ? { expiresAt: Fn } : {},
    reason: e
  });
}
function Wu() {
  pi !== null && (clearTimeout(pi), pi = null);
}
function ws() {
  ys?.close(), ys = null, kl = null;
}
function vm(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function NA(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function xm(e) {
  const t = ct(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? vm(t.vault_user_handle) : `wrap-${NA(e)}`;
}
function zA(e) {
  return vm(e);
}
function Gu(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    ws();
    return;
  }
  const t = `${HA}${e}`;
  kl !== t && (ws(), kl = t, ys = new BroadcastChannel(t), ys.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && kt({ broadcast: !1, reason: "manual-lock" });
  });
}
function MA() {
  V.scopeId && (Gu(V.scopeId), ys?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function fn() {
  return new Error("vault-operation-aborted");
}
function km(e = {}) {
  Gn += 1;
  for (const t of pc)
    t.abort(fn());
  pc.clear();
  for (const [t, n] of Et)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(fn()), Et.delete(t));
}
function ut(e) {
  const t = { ...ct(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function hn(e, t) {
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
function Lr(e, t) {
  return hn(ut(e), ut(t));
}
function Yi(e) {
  return gs(), !V.vmk || !V.wrapMeta ? !1 : Lr(V.wrapMeta, e);
}
const Et = /* @__PURE__ */ new Map();
function Sm(e) {
  if (Et.size === 0) return;
  const t = ut(e);
  for (const [n, r] of Et)
    hn(r.root, t) || n.abort(fn());
}
function Io(e, t = {}) {
  gs();
  const n = ut(e);
  if (V.wrapMeta && !hn(ut(V.wrapMeta), n) || (Nt(e), !V.wrapMeta || !hn(ut(V.wrapMeta), n))) throw fn();
  for (const d of Et.keys()) d.abort(fn());
  Et.clear();
  const r = ++Di, i = Gn, o = t.surviveAutoLock === !0, s = o ? th() : Al(), a = th(), c = new AbortController();
  return Et.set(c, { root: n, surviveAutoLock: o }), Gu(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (gs(), c.signal.aborted || r !== Di || !o && i !== Gn || !o && s !== Al() || !V.wrapMeta || !hn(ut(V.wrapMeta), n)) throw fn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Di ? !1 : Am(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Di && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && hn(ut(V.wrapMeta), n);
      Et.delete(c), c.abort(fn()), l && Em(), !V.vmk && Et.size === 0 && ws();
    }
  };
}
function Am(e, t, n = {}) {
  return e !== Gn || !V.vmk || !V.wrapMeta || !hn(ut(V.wrapMeta), t) ? !1 : (kt(n), !0);
}
function Em() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function DA(e = {}) {
  V.vmk?.fill(0), V.vmk = null, Fn = null, fo = null, Wu(), e.preserveLockChannel || ws(), V.freshSetup && !e.preserveFreshSetupRoot && Em();
}
function KA() {
  return Fn !== null && Date.now() >= Fn;
}
function gs() {
  return V.vmk && KA() ? (kt({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function _m(e) {
  const t = setTimeout(() => {
    pi !== t || fo !== e || e.epoch !== Gn || !V.vmk || (pi = null, kt({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  pi = t;
}
function Im(e, t = Qe()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Fn = Date.now() + n, fo = { epoch: Gn, expiresAt: Fn, pendingCommits: 0 }, Wu(), _m(fo), bm(e), Fn;
}
function FA() {
  const e = fo;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Wu();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(fo !== e || e.epoch !== Gn || !V.vmk || e.pendingCommits !== 0 || pi !== null))) {
      if (e.expiresAt <= Date.now()) {
        kt({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      _m(e);
    }
  };
}
function jA(e) {
  if (e instanceof g && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function VA(e) {
  if (e.signal.aborted || e.epoch !== Gn || !V.vmk)
    throw fn();
}
async function xi(e, t = {}) {
  if (!gs() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : ut(t.expectedWrapMeta);
  if (r !== void 0 && !hn(ut(n), r)) throw fn();
  const i = new Uint8Array(V.vmk), o = Gn, s = Di, a = new AbortController();
  pc.add(a), r !== void 0 && Et.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => VA(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Im("renew"), c.assertCurrent(), t.beforeSuccess && (d = FA(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw jA(l) || (r !== void 0 ? !a.signal.aborted && s === Di && Am(o, r, { broadcast: !0, reason: "manual-lock" }) : kt({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), pc.delete(a), Et.delete(a), i.fill(0);
  }
}
function Al() {
  return V.vmk !== null && V.freshSetup;
}
function th() {
  return V.freshSetup && V.wrapMeta !== null;
}
function Tm(e) {
  km(), mm({ kind: "commit", wrapMeta: e.wrapMeta }), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, Gu(e.scopeId);
  const t = { state: "unlocked", expiresAt: Im("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Io(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Pm(e, t) {
  e.broadcast && MA();
  const n = e.reason === "auto-lock", r = n && V.freshSetup && [...Et.values()].some((i) => i.surviveAutoLock);
  return km({ preserveAutoLockOperations: n }), mm(t), DA({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Et.size > 0
  }), bm(e.reason ?? "manual-lock"), { state: "locked" };
}
function kt(e = {}) {
  return Pm(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Nt(e) {
  gs();
  const t = e ? Hu(e) : void 0;
  if (t && Sm(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: Fn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && hn(ut(V.wrapMeta), ut(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = xm(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Zu(e) {
  const t = Hu(e), n = xm(t), r = V.wrapMeta !== null && hn(ut(V.wrapMeta), ut(t));
  return Sm(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && Pm({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function qA() {
  kt({ broadcast: !1, reason: "unload" }), ws();
}
const fa = "Avibe Vault", nh = "avibe-vault";
function wi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function mn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Om() {
  return mn(crypto.getRandomValues(new Uint8Array(32)));
}
function Bm(e) {
  try {
    return te(e);
  } catch {
    return null;
  }
}
function Jc(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return mn(Uu(e));
  if (typeof e == "string") {
    const n = Bm(e);
    return mn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return mn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Pd(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function WA(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Bm(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = X(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return mn(n);
}
function GA(e) {
  const t = Jc(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function hc(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = wi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: Jc(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function rh(e) {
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
function ih(e) {
  return {
    ...wi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function oh(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function sh(e, t) {
  const n = wi(e) ?? {}, r = wi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: mn(t) } } : r
  };
}
function Ge() {
  return window.location.hostname;
}
function Yu(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Pd(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Pd(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = wi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: fa, id: e.rpId },
        user: {
          id: GA(e.vaultUserHandle),
          name: e.vaultUserHandle || nh,
          displayName: e.displayName || fa
        },
        challenge: Om(),
        pubKeyCredParams: rh(void 0),
        authenticatorSelection: ih(void 0),
        extensions: sh(void 0, e.prfSalt)
      }
    };
  const s = Pd(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : fa,
        id: e.rpId
      },
      user: {
        id: WA(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || nh,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || fa
      },
      challenge: Jc(n.challenge),
      pubKeyCredParams: rh(n.pubKeyCredParams),
      authenticatorSelection: ih(n.authenticatorSelection),
      extensions: sh(n.extensions, e.prfSalt),
      ...hc(n.excludeCredentials) ? { excludeCredentials: hc(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...oh(n.attestation) ? { attestation: oh(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function ZA(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function Rm(e, t, n) {
  const r = ZA(e), i = {
    challenge: n ? mn(n) : Om(),
    rpId: t,
    userVerification: "required",
    extensions: eA(r.prfSalt)
  };
  return r.credentialId && (i.allowCredentials = [
    {
      type: "public-key",
      id: mn(te(r.credentialId))
    }
  ]), i;
}
function YA(e, t, n) {
  const r = {
    challenge: mn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: mn(te(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function XA(e, t = Ge()) {
  const n = wi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: Jc(n.challenge),
    rpId: t,
    userVerification: "required",
    ...hc(n.allowCredentials) ? { allowCredentials: hc(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Xu(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Cm(e) {
  return {
    id: e.id,
    rawId: X(e.rawId),
    type: e.type
  };
}
function $m(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Cm(e),
    response: {
      clientDataJSON: X(t.clientDataJSON),
      attestationObject: X(t.attestationObject),
      transports: n
    }
  };
}
function To(e) {
  const t = e.response;
  return {
    ...Cm(e),
    response: {
      clientDataJSON: X(t.clientDataJSON),
      authenticatorData: X(t.authenticatorData),
      signature: X(t.signature),
      userHandle: t.userHandle ? X(t.userHandle) : null
    }
  };
}
function Um(e) {
  const n = e?.getClientExtensionResults()?.prf?.results?.first;
  if (!n) throw new Error("passkey-prf-unavailable");
  const r = Uu(n, "passkey PRF output");
  if (r.byteLength === 0) throw new Error("passkey-prf-unavailable");
  return r;
}
async function po(e, t, n) {
  const r = await navigator.credentials.get(
    Xu(Rm(e, t), n)
  );
  if (!r) throw new Error("passkey-cancelled");
  const i = Um(r), o = X(r.rawId), s = e.find((a) => a.credentialId === o);
  return { prfOutput: i, prfSalt: s?.prfSalt ?? e[0].prfSalt, credentialId: o };
}
async function yc(e, t, n, r, i) {
  const o = Rm(e, t, n);
  i !== void 0 && (o.timeout = i);
  const s = await navigator.credentials.get(
    Xu(o, r)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = Um(s), c = X(s.rawId), d = e.find((l) => l.credentialId === c);
  return {
    prfOutput: a,
    prfSalt: d?.prfSalt ?? e[0].prfSalt,
    credentialId: c,
    assertion: To(s)
  };
}
async function JA(e, t, n, r) {
  if (!await navigator.credentials.get(
    Xu(YA(e, t, n), r)
  )) throw new Error("passkey-cancelled");
}
async function QA(e) {
  const t = await navigator.credentials.get({
    publicKey: XA(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return To(t);
}
const eE = /ancestor|not the same as its|cross-?origin|different origin/i;
function Hm(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function tE(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Lm(e) {
  const t = Hm(e);
  return t === "SecurityError" || t === "NotSupportedError" || eE.test(tE(e));
}
function Nm(e) {
  return Hm(e) === "NotAllowedError" && !Lm(e);
}
function Ju(e) {
  const { options: t, challengeId: n } = Yu(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = X(i.rawId), s = $m(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
async function nE(e) {
  const { options: t, challengeId: n } = Yu({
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
  const i = X(r.rawId), o = $m(r), s = n ? { challenge_id: n, credential: o } : o, a = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = a?.prf?.results?.first;
  if (c) {
    const l = Uu(c, "passkey PRF output");
    if (l.byteLength === 0) throw new Error("passkey-prf-unavailable");
    return { credentialId: i, authzRegistration: s, prfOutput: l, prfSalt: e.prfSalt };
  }
  if (a?.prf?.enabled === !1)
    throw new Error("passkey-prf-unavailable");
  const d = await po([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
  return { credentialId: i, authzRegistration: s, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
}
const El = {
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
let wc = "en";
function rE(e) {
  return e === "zh" ? "zh" : "en";
}
function iE(e) {
  const t = rE(e);
  return t === wc ? !1 : (wc = t, !0);
}
function oE() {
  return wc;
}
function sE(e) {
  return typeof e == "string" && Object.hasOwn(El.en, e);
}
function J(e, t = {}) {
  const n = El[wc], r = El.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function aE(e) {
  return JSON.stringify(e ?? {});
}
function ah(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function ke(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = aE(n), e.textContent = J(t, n);
}
function xe(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function cE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = J(n, ah(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = J(n, ah(t.dataset.i18nPlaceholderParams)));
  });
}
function zm(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function pn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Pt(e, t, n = "mono") {
  const r = pn("div", "review-field"), i = pn("span", "review-label");
  ke(i, e);
  const o = pn("div", "review-value"), s = pn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? xe(s, t) : ke(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function pa(e, t) {
  const n = pn("p", t);
  return ke(n, e), n;
}
function dE(e, t) {
  xe(e, "");
  const { target: n } = t, r = pn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? pa("policyDowngrade.standardWarning", "review-warning") : pa("policyDowngrade.protectedNotice", "review-info"));
  const i = pn("div", "review-summary");
  i.append(
    Pt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Pt("policyDowngrade.key", n.name),
    Pt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Pt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Pt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, pa("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = pn("details", "review-details"), s = pn("summary", "review-details-toggle");
  ke(s, "policyDowngrade.details");
  const a = pn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(pa("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(Pt(l, u)) : n.signerKind === "hd-seed" && a.append(Pt(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Pt("policyDowngrade.recordId", n.secretId),
    Pt("policyDowngrade.identity", n.identitySha256),
    Pt("policyDowngrade.revision", t.change.revision),
    Pt("policyDowngrade.expires", t.expiresAt),
    Pt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const Mm = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Qu = /^(?:0|[1-9][0-9]*)$/;
function Dm(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function ch(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Mm[t];
  if (!Qu.test(e) || n === "base") return `${e} ${i}`;
  const s = `${Dm(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const lE = 253402300799n;
function uE(e) {
  if (!Qu.test(e) || e.length > 12 || BigInt(e) > lE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const gc = 8, mc = 6, dh = 28;
function lh(e, t) {
  if (!t || e.length <= gc + mc + 2) {
    const r = fe("span", "review-mono");
    return xe(r, e), r;
  }
  const n = fe("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, xe(n, `${e.slice(0, gc)}…${e.slice(-mc)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), xe(n, e));
  }), n;
}
function fe(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const fE = "http://www.w3.org/2000/svg";
function ha(e, t) {
  const n = document.createElementNS(fE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function uh() {
  const e = ha("svg", {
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
    ha("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    ha("path", { d: "M12 9v4.5" }),
    ha("path", { d: "M12 17h.01" })
  ), e;
}
function pE(e) {
  if (!e.notes?.length) return null;
  const t = fe("span", "review-notes");
  for (const n of e.notes) {
    const r = fe("span", "review-note");
    typeof n == "string" ? ke(r, n) : ke(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Od(e, t = "review-label") {
  const n = fe(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return ke(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function hE(e, t) {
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
function ya(e, t = !1) {
  if (e.heading) return Od(e, "review-subheading");
  const n = fe("div", e.raw ? "review-field review-field-raw" : "review-field"), r = pE(e);
  if (e.raw) {
    const c = fe("div", "review-raw-head"), d = fe("pre", "review-raw");
    return xe(d, e.value), c.append(Od(e)), r && c.append(r), c.append(hE(d, e.value)), n.append(c, d), n;
  }
  const i = fe("div", "review-value"), o = e.decimals !== void 0 && Qu.test(e.value) ? Dm(e.value, e.decimals) : null, s = e.time ? uE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? ch(e.value, e.native, e.unit).length : o !== null || e.time ? dh + 1 : t && e.elide && e.value.length > gc + mc + 2 ? gc + mc + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= dh && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = fe("span", "review-word");
    ke(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = fe("span", "review-mono");
    xe(c, ch(e.value, e.native, e.unit)), i.append(c);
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
    i.append(lh(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = fe("span", "review-mono review-secondary");
    xe(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = fe("span", "review-arrow");
    xe(c, "→"), i.append(c, lh(e.to, t));
  }
  return r && i.append(r), n.append(Od(e), i), n;
}
function fh(e, t, n) {
  const r = fe("section", "review-group"), i = fe("h2", "review-group-title");
  return ke(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function yE(e, t, n = {}) {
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
    ke(f, l), u.append(uh(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = fe("p", "review-notice"), u = fe("span", "review-notice-text");
    ke(u, "sign.blindNotice"), l.append(uh(), u), r.append(l);
  }
  const s = fe("div", "review-summary");
  s.append(...t.summary.map((l) => ya(l, !0)), ya(t.signer, !0)), r.append(s);
  const a = fe("details", "review-details"), c = fe("summary", "review-details-toggle");
  ke(c, "review.details");
  const d = fe("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => ya(p));
    d.append(fh(l.title, l.index, u === 0 ? [ya(t.signer), ...f] : f));
  }), n.rows && d.append(fh("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function Fe(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function bc(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Fe(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Fe(`${n}.${i} is not a review field`);
  return r;
}
function oi(e, t, n) {
  return (!sE(e) || !e.startsWith(`${t}.`)) && Fe(`${n} must be a ${t} translation key`), e;
}
function _l(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Fe(`${t} must be a non-negative integer`), e;
}
function Vo(e, t) {
  return Array.isArray(e) || Fe(`${t} must be a list`), e;
}
const wE = 4096, gE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Bd(e, t) {
  const n = bc(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = _l(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > wE : !gE.test(n.name))) && Fe(`${t}.name is not a valid field name`), typeof n.value != "string" && Fe(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Mm, n.native) && Fe(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Fe(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Fe(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Fe(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Fe(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Fe(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Fe(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : oi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Fe(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Fe(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Fe(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Vo(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return oi(s, "review.note", c);
    const d = bc(s, ["key", "count"], c), l = _l(d.count, `${c}.count`);
    return l === void 0 && Fe(`${c}.count is required`), { key: oi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: oi(n.label, "review.field", `${t}.label`),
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
function Km(e) {
  const t = bc(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Fe("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Vo(t.warnings, "review.warnings").map((r, i) => oi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: oi(t.kind, "review.kind", "review.kind"),
    signer: Bd(t.signer, "review.signer"),
    summary: Vo(t.summary, "review.summary").map((r, i) => Bd(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Vo(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = bc(r, ["title", "index", "fields"], o), a = _l(s.index, `${o}.index`);
      return {
        title: oi(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: Vo(s.fields, `${o}.fields`).map((c, d) => Bd(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Fm(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function mE(e, t) {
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
function jm(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function bE(e, t) {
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
function Mt(e) {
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
const vE = 512, Vm = "avibe-vault-signed-context-replay:v2", xE = "avibe-vault-signed-context-replay:v2", kE = "avibe-vault-signed-context-replay:v2", Yt = /* @__PURE__ */ new Map();
let ph = !1, qo = null;
function Ft(e) {
  return typeof e == "object" && e !== null;
}
function Un(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Ho(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Rd(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new g("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function SE(e, t) {
  if (e !== "static" && e !== "keypair") throw new g("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function AE(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new g("invalid_payload", "context purpose is invalid");
  return e;
}
function Il(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new g("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function EE(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new g("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function ef(e, t) {
  if (!Ft(e)) throw new g(t, "agent delivery context.release must be an object");
  return {
    name: Un(e.name, "context.release.name"),
    ttlSecs: Il(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: EE(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Il(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: Un(e.operationHash, "context.release.operationHash")
  };
}
function ae(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ae).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ae(t[n])}`).join(",")}}`;
}
function tf(e) {
  const t = Ft(e) ? e : null;
  if (!t) throw new g("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new g("invalid_payload", "context version must be 2");
  const n = AE(t.purpose);
  Un(t.requestId, "context.requestId"), t.grantId !== void 0 && Ho(t.grantId, "context.grantId");
  const r = Ft(t.display) ? t.display : null;
  if (!r) throw new g("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new g("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!Ft(c)) throw new g("invalid_payload", `context.display.secrets[${d}] must be an object`);
    Un(c.name, `context.display.secrets[${d}].name`), SE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Ho(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Ho(r.command, "context.display.command"), r.egress !== void 0 && Ho(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!Ft(i)) throw new g("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Rd(i.env, "context.display.source.env"), i.tags !== void 0 && Rd(i.tags, "context.display.source.tags"), i.skills !== void 0 && Rd(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Il(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = Ft(t.signature) ? t.signature : null;
  if (!o) throw new g("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new g("invalid_payload", "context signature alg must be ed25519");
  Un(o.keyId, "context.signature.keyId"), Un(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!Ft(s)) throw new g("invalid_payload", "context.agent must be an object");
    const c = Ft(s.publicKey) ? s.publicKey : null;
    if (!c) throw new g("invalid_payload", "context.agent.publicKey must be an object");
    Un(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Ho(c.fingerprint, "context.agent.publicKey.fingerprint"), Un(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = ef(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new g("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new g("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !Ft(a))
    throw new g("invalid_payload", "context.release must be an object");
  return Un(t.expiresAt, "context.expiresAt"), t;
}
function Qc(e) {
  const { signature: t, ...n } = e;
  return ae(n);
}
function nf(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new g("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function vc(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new g("context_expired", "signed context is expired", !0);
  if (!um({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: Qc(e.context)
  })) throw new g("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && ef(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new g("context_expired", "signed release approval is expired", !0);
}
function rf(e) {
  for (const [t, n] of Yt)
    n <= e && Yt.delete(t);
}
function _E() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function ho() {
  return typeof window < "u";
}
function of() {
  return new g("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function qm(e) {
  const t = _E();
  if (!t && e && ho()) throw of();
  return t;
}
function Wm(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!Ft(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function sf(e = Date.now(), t = !1) {
  rf(e);
  const n = qm(t);
  if (n)
    try {
      n.setItem(Vm, JSON.stringify({ version: 2, entries: [...Yt] }));
    } catch {
      if (t && ho()) throw of();
    }
}
function Gm(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && Yt.set(r, Math.max(Yt.get(r) ?? 0, i));
  n && sf(t);
}
function af() {
  if (!(qo || typeof BroadcastChannel > "u"))
    try {
      qo = new BroadcastChannel(xE), qo.addEventListener("message", (e) => {
        const t = Ft(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Gm(Wm({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      qo = null;
    }
}
function IE(e = Date.now()) {
  ph || (af(), Zm(e, ho()), ph = !0);
}
function Zm(e = Date.now(), t = !1) {
  af();
  const n = qm(t);
  if (n)
    try {
      Gm(Wm(JSON.parse(n.getItem(Vm) ?? "null"), e), e, !1), rf(e);
    } catch {
      if (t && ho()) throw of();
      sf(e);
    }
}
function TE(e) {
  af();
  try {
    qo?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function PE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function OE(e) {
  const t = PE();
  if (t) return await t.request(kE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new g("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Ym(e, t) {
  IE(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new g("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  rf(t);
  for (const r of n.keys())
    if (Yt.has(r))
      throw new g("context_replayed", "signed context requestId was already used", !0);
  if (Yt.size + n.size > vE)
    throw new g("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function yo(e, t = Date.now()) {
  Ym(e, t);
}
async function ms(e, t = Date.now()) {
  const n = [...e];
  await OE(() => {
    Zm(t, ho());
    const r = Ym(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, Yt.get(o));
    for (const [o, s] of r) Yt.set(o, s);
    try {
      sf(t, ho());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? Yt.delete(s) : Yt.set(s, a);
      throw o;
    }
    TE([...r]);
  });
}
async function BE(e, t) {
  if (e.purpose !== "agent-deliver") throw new g("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  const n = ef(e.release, "invalid_context");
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
function RE(e) {
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new g("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function CE(e) {
  const t = e.map((n) => Qc(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ae(t))));
}
function hh(e) {
  return ae(e.display);
}
function cf(e, t) {
  try {
    const n = qg(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== Bu(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: ds(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new g("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function ed(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await gn(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Gg(n), Zp(r, e.identity.selection, (i) => {
      const o = q(e.identity.selection.chain === "solana" ? pt.getPublicKey(i) : he.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new g("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new g("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && Zp(r, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (q(he.getPublicKey(d, !0)) !== a[c]) throw new g("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function $E(e) {
  return ed(e, (t) => e.payload.kind === "message" ? uc(t, e.payload.messageHex) : hs(t, e.payload.digest, e.request.scheme));
}
const yh = "vault-standard-upgrade-key", UE = `avibe:vault:standard-upgrade-key:v1
`, wh = "vault-standard-upgrade-key-verify", HE = "avibe:vault-standard-upgrade:key-proof:v1\0", si = 131072, LE = 300 * 1e3, Tl = /^[A-Za-z0-9_-]{1,80}$/, bs = /^[0-9a-f]{64}$/, NE = /^(02|03)[0-9a-f]{64}$/, zE = /^[0-9a-f]{64}$/, ME = /[\u0000-\u001f\u007f]/, Qo = /^[A-Za-z_][A-Za-z0-9_]*$/, DE = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Se = null;
const wo = /* @__PURE__ */ new Map();
let Nr = 0;
function Vr(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Lt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Se === e && (Se = null), wo.get(e.id) === e && wo.delete(e.id);
  }
}
function df(e = "upgrade key session cancelled") {
  for (const t of [...wo.values()])
    Lt(t, e);
}
Xc((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Se && (Se.unlockingWrapMeta === null || !Lr(Se.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Lt(Se, "vault root changed"));
    for (const r of [...wo.values()])
      (!r.authorized || !Lr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Lt(r, "vault root changed"));
    n && (Nr += 1);
    return;
  }
  Nr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Se && Lt(Se, t), df(t);
});
function Y(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function Xe(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Y(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Y(`${n} has missing or unknown fields`), r;
}
function es(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || ME.test(e)) && Y(`${t} must be a valid nonempty label`), e;
}
function qt(e, t) {
  return (typeof e != "string" || !Tl.test(e)) && Y(`${t} is not a valid ID`), e;
}
function Wt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Y("noncanonical base64");
  const r = te(e);
  return (r.length < t || r.length > n || X(r) !== e) && Y("base64 length or padding is invalid"), r;
}
function Pl(e) {
  return X(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ts(e, t) {
  return (typeof e != "string" || !NE.test(e)) && Y(`${t} must be 66 lowercase hex compressed secp256k1`), he.utils.isValidPublicKey(De(e)) || Y(`${t} is not a valid secp256k1 point`), e;
}
function xc(e, t) {
  return (typeof e != "string" || !zE.test(e)) && Y(`${t} must be 64 lowercase hex ed25519`), pt.utils.isValidPublicKey(De(e), !1) || Y(`${t} is not a valid ed25519 point`), e;
}
function Xm(e) {
  const t = es(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Y("upgrade expiry must be an exact UTC millisecond date"), t;
}
function Ln(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function Jm(e) {
  const t = new TextEncoder(), n = [];
  return Ln(n, t.encode(e.ciphertext)), Ln(n, t.encode(e.nonce)), Ln(n, t.encode(e.wrap_meta)), q(ne(new Uint8Array(n)));
}
function KE(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function FE(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = Br(ts(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: fc(xc(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== Xn) && Y("context.expectedAccounts must have 20 accounts");
  const t = Vc(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Qm(e, t) {
  const n = vt(e);
  if (te(e.nonce).length !== 12)
    throw new g("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = te(e.ciphertext);
  if (i.length < 16)
    throw new g("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = Fr(t.name, n.recordMetadata);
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
  for (let a = 0; a < Xn; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new g("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function Cd(e) {
  Tl.test(e.verifyChallengeId) || Y("invalid verifyChallengeId for proof message"), Tl.test(e.secretId) || Y("invalid secretId for proof message"), Qo.test(e.name) || Y("invalid secret name for proof message"), bs.test(e.proofNonceHex) || Y("invalid proofNonce for proof message"), bs.test(e.actualEnvelopeSha256Hex) || Y("invalid envelope digest for proof message"), KE(e.slot) || Y("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(HE), r = Array.from(n);
  return Ln(r, t.encode(e.verifyChallengeId)), Ln(r, t.encode(e.secretId)), Ln(r, t.encode(e.name)), Ln(r, De(e.proofNonceHex)), Ln(r, De(e.actualEnvelopeSha256Hex)), Ln(r, t.encode(e.slot)), new Uint8Array(r);
}
function jE(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > Xn) && Y("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function VE(e) {
  return UE + ae(e);
}
function lf(e) {
  return ne(new TextEncoder().encode(VE(e)));
}
function Ye(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Y("invalid upgrade expiry"), r <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function eb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > si) && Y("upgrade key context exceeds its size bound"), Mt(e);
    const i = Xe(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== yh) && Y("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Y("upgrade origin or RP does not match this sandbox");
    const o = Xm(i.expiresAt);
    Wt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !bs.test(i.recipientPublicKeySha256)) && Y("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && Y("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = Xe(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = qt(p.secretId, "target.secretId"), w = es(p.name, "target.name", 256);
      Qo.test(w) || Y("target.name must be a valid vault secret name");
      const y = ts(p.expectedPublicKey, "target.expectedPublicKey"), m = Br(y);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && Y("derived secp256k1 addresses are incomplete");
      const v = Xe(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && Y("target.addresses disagree with derived secp256k1 addresses"), c = {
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
      const p = Xe(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = qt(p.secretId, "target.secretId"), w = es(p.name, "target.name", 256);
      Qo.test(w) || Y("target.name must be a valid vault secret name");
      const y = xc(p.expectedPublicKey, "target.expectedPublicKey"), m = fc(y);
      Xe(p.addresses, ["solana"], "target.addresses").solana !== m && Y("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: w, mode: a, expectedPublicKey: y, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = Xe(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = qt(p.secretId, "target.secretId"), w = es(p.name, "target.name", 256);
      Qo.test(w) || Y("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > Xn) && Y("target.enabledAccountCount must be an integer 1..20");
      const y = Xe(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = ts(y.evm, "target.expectedAccount0.evm"), v = ts(y.bitcoin, "target.expectedAccount0.bitcoin"), k = xc(y.solana, "target.expectedAccount0.solana"), S = Br(m).eth, I = Br(v).btc_taproot;
      (!S || !I) && Y("derived account-0 addresses are incomplete");
      const $ = fc(k), H = Xe(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (H.eth !== S || H.btc_taproot !== I || H.solana !== $) && Y("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: k },
        account0Addresses: { eth: S, btc_taproot: I, solana: $ }
      };
    } else
      Y("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && Y("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = Xe(p, ["factorId", "credentialId"], "factor"), w = qt(h.factorId, "factorId");
      Wt(h.credentialId, 1, 1023);
      const y = h.credentialId;
      return (w <= l || d.has(y)) && Y("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(y), { factorId: w, credentialId: y };
    }), f = {
      v: 1,
      purpose: yh,
      challengeId: qt(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(ae(f)).length > si && Y("upgrade key context exceeds its UTF-8 size bound"), Ye(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof g) throw r;
    Y("upgrade key context is not canonical JSON");
  }
}
function qE(e, t, n = Date.now()) {
  const r = Xe(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = qt(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = eb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function WE(e) {
  const t = Xe(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = qt(t.upgradeSessionId, "upgradeSessionId"), r = qt(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const i = Xe(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== lo)
    throw new g("invalid_payload", "blindBox has unsupported scheme");
  return Wt(i.enc, 32, 32), Wt(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: lo, enc: i.enc, ct: i.ct }
  };
}
function GE(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: qt(t.upgradeSessionId, "upgradeSessionId") };
}
function tb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > si) && Y("verify payload exceeds size bound"), Mt(e);
    const i = Xe(e, ["context", "stagedEnvelope"], "payload"), o = Xe(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = Xe(a, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== wh) && Y("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Y("verify origin or RP does not match this sandbox");
    const f = qt(u.verifyChallengeId, "context.verifyChallengeId"), p = qt(u.secretId, "context.secretId"), h = es(u.name, "context.name", 256);
    Qo.test(h) || Y("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !bs.test(u.proofNonce)) && Y("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !bs.test(u.stagedEnvelopeSha256)) && Y("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = Xm(u.expiresAt);
    if (Ye(w, n, 33e4), Jm(s) !== u.stagedEnvelopeSha256)
      throw new g("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, k;
    c === "keypair-secp256k1" ? m = ts(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = xc(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > Xn) && Y("context.enabledAccountCount must be an integer 1..20"), k = u.enabledAccountCount, v = vi({ kind: "hd-seed", profile: co, accounts: u.expectedAccounts }).accounts);
    const S = jE(c, k), I = u.slots;
    (!Array.isArray(I) || I.length !== S.length || !S.every((H, U) => I[U] === H)) && Y("context.slots do not match the closed verification slot allowlist for this key");
    const $ = {
      v: 1,
      purpose: wh,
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
      ...v !== void 0 ? { expectedAccounts: v } : {},
      ...k !== void 0 ? { enabledAccountCount: k } : {}
    };
    return Qm(s, $), {
      context: $,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof g) throw r;
    Y("verify payload is not canonical JSON");
  }
}
function ZE(e) {
  const t = Ye(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(lf(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Wt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function ns(e, t) {
  try {
    const n = Xe(e, ["id", "rawId", "type", "response"], "assertion"), r = Wt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Pl(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Y("assertion does not identify a frozen factor");
    const i = Xe(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Wt(i.clientDataJSON, 1, si), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Pl(lf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Y("assertion client data does not bind this upgrade key context");
    const a = Wt(i.authenticatorData, 37, si), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Y("assertion RP or UP/UV flags are invalid"), Wt(i.signature, 1, si), i.userHandle !== null && Wt(i.userHandle, 0, si), Ye(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function YE(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: ZE(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: ns(To(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = Ye(e.expiresAt), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = Wt(n.prfSalt, 16, 128), s = await yc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    lf(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: ns(s.assertion, e),
      prfOutput: X(s.prfOutput),
      prfSalt: X(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function XE() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Pl(e)}`;
}
function Bs() {
  Nr += 1, Se && Lt(Se, "vault locked"), df("vault locked");
}
async function JE(e = Date.now()) {
  const t = ++Nr;
  Se && Lt(Se, "upgrade key session superseded");
  const n = await cm();
  if (Nr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Se && Lt(Se, "upgrade key session superseded");
  const r = XE();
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
function Rs(e, t = Date.now()) {
  if (!Se || Se.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Se.createdAt > LE)
    throw Nr += 1, Lt(Se, "upgrade key session expired"), new g("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Se;
}
function QE(e, t = Date.now()) {
  return Rs(e, t).controller.signal;
}
async function e_(e, t, n, r = Date.now()) {
  const i = Rs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function wa(e, t, n = Date.now()) {
  const r = Rs(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function t_(e, t, n, r = Date.now()) {
  const i = Rs(e, r);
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
async function n_(e) {
  const t = Rs(e.upgradeSessionId, e.now);
  Se = null, wo.set(t.id, t);
  try {
    Vr(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!Lr(e.wrapMeta, n.wrapMeta))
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
        const l = q(pt.getPublicKey(i));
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
      const s = ls(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = zS(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: co, accounts: s }
      }, c = await ui(o, e.vmk, a);
      Vr(t);
      const d = fi(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Lt(t, "upgrade key session completed");
  }
}
function nb(e) {
  if (e === void 0) {
    Nr += 1, Se && Lt(Se, "upgrade key session cancelled"), df("upgrade key session cancelled");
    return;
  }
  const t = Se && Se.id === e ? Se : null, n = wo.get(e) ?? null;
  !t && !n || (Nr += 1, t && Lt(t, "upgrade key session cancelled"), n && n !== t && Lt(n, "upgrade key session cancelled"));
}
function r_(e) {
  const t = DE.exec(e);
  t || Y(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function i_(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = Jm(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new g("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = Qm(n, t);
  if (!Lr(s.vmkWrapMeta, i))
    throw new g("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = Fr(t.name, s.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await gn(s.sealed, r, a);
    try {
      if (p.length !== 32 || !he.utils.isValidSecretKey(p))
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (q(he.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:secp256k1:ecdsa" && y !== "local:secp256k1:taproot" && Y(`unsupported secp256k1 verification slot ${y}`);
        const m = Cd({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        }), v = q(ne(m)), k = y === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[y] = hs(p, v, k);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await gn(s.sealed, r, a);
    try {
      if (p.length !== 32)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (q(pt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:ed25519" && Y(`unsupported ed25519 verification slot ${y}`);
        const m = Cd({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        });
        w[y] = uc(p, q(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new g("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = vi(s.recordMetadata), l = await gn(s.sealed, r, a);
  let u;
  try {
    u = Gg(l);
    const p = ls(u);
    for (let h = 0; h < Xn; h += 1) {
      const w = p[h], y = d.accounts[h], m = c[h];
      if (w.evm !== y.evm || w.bitcoin !== y.bitcoin || w.bitcoin_p2pkh !== y.bitcoin_p2pkh || w.bitcoin_p2wpkh !== y.bitcoin_p2wpkh || w.solana !== y.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new g("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  Bu(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: w } = r_(p), y = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? y.bitcoin_p2pkh : m === "p2wpkh" ? y.bitcoin_p2wpkh : y[h.chain], k = {
      selection: h,
      publicKey: v,
      path: ds(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: y.bitcoin_p2pkh, p2wpkh: y.bitcoin_p2wpkh, p2tr: y.bitcoin } } : {}
    }, S = Cd({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await ed(
      { sealed: s.sealed, vmk: r, context: a, identity: k },
      (I) => w === "ed25519" ? uc(I, q(S)) : hs(I, q(ne(S)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function o_(e) {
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
function s_(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: FE(e)
  };
}
function rb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: o_(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function ib(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: s_(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function $d(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", xe(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", xe(o, n), r.append(i, o), e.append(r);
}
function a_(e, t) {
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
  s.className = "compact-address-list", t.addresses.eth && $d(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && $d(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && $d(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
function ob(e, t = {}) {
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
function sb(e, t = {}) {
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
function ab(e, t = {}) {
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
function c_() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function ga(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", ke(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? xe(o, n.raw) : ke(o, n.key, n.params), r.append(i, o), e.append(r);
}
function d_(e, t) {
  xe(e, "");
  const n = document.createElement("dl");
  n.className = "compact-facts", ga(n, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? ga(n, "passkeyRotate.tap1ProtectedItems", {
    key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
    params: { count: t.protectedCount }
  }) : t.stage === "create" ? ga(n, "passkeyRotate.tap2OldPasskey", {
    key: "passkeyRotate.tap2OldPasskeyValue"
  }) : ga(n, "passkeyRotate.tap3AfterVerify", {
    key: "passkeyRotate.tap3AfterVerifyValue"
  }), e.append(n);
}
let uf = null, ff = 0;
function l_(e) {
  uf = e;
}
function it() {
  return Date.now() < ff;
}
function u_() {
  ff = Date.now() + 150, uf?.("ui.show");
}
function f_() {
  ff = 0, uf?.("ui.hide");
}
function p_() {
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
function cb(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Re(e) {
  return { text: e };
}
function Ve(e, t) {
  return { key: e, params: t };
}
function ee(e, t) {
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
function go(e, t, n) {
  const r = p_();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), u_(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ee(r.title, e), ee(r.subtitle, t), n ? ee(r.body, n) : xe(r.body, ""), cb(r.card), r;
}
function td() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), cb(e)), f_();
}
function oe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function gh(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function h_(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, ee(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", ee(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function db(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ee(i, n.label), r.append(i, h_(n)), t.append(r);
  }
  return t;
}
function y_(e, t, n) {
  if (xe(e, ""), e.append(db(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ee(r, n), e.append(r);
  }
}
function Ct(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ee(t, e), t;
}
function kc(e = Re("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ee(t, e), t;
}
let ma = null;
const Ol = /* @__PURE__ */ new Set();
function w_(e) {
  return Ol.add(e), () => Ol.delete(e);
}
function lb() {
  return new Error("operation-superseded");
}
function g_(e) {
  const t = e.reason;
  return t instanceof Error ? t : lb();
}
function at(e) {
  for (const n of Ol) n();
  ma?.abort(lb());
  const t = new AbortController();
  return ma = t, Promise.resolve().then(() => e(t.signal)).finally(() => {
    ma === t && (ma = null);
  });
}
function Ne(e, t, n, r) {
  const i = go(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? mE(i.body, e.standardReveal) : e.standardUpgrade ? bE(i.body, e.standardUpgrade) : e.standardUpgradeKey ? a_(i.body, e.standardUpgradeKey) : e.passkeyRotate ? d_(i.body, e.passkeyRotate) : e.policyDowngrade ? dE(i.body, e.policyDowngrade) : e.review ? yE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && db(e.details)
  }) : e.details && y_(i.body, e.details, e.body);
  const o = Ct(e.confirmLabel), s = e.hideCancel ? null : Ct("common.cancel");
  return s && (s.classList.add("secondary"), gh(i.card, s)), gh(i.card, o), o.disabled = !0, new Promise((a, c) => {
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
      h(() => c(g_(t)));
    }, p = (w) => {
      w.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), td(), w());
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
function Sc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function m_(e) {
  return new Promise((t, n) => {
    const r = () => n(Sc(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function mh(e) {
  if (e?.aborted) throw Sc(e);
}
async function ub(e) {
  const t = Zu(e.wrapMeta), n = Dn(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      po(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Sc(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Sc(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [m_(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Cs({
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
async function Cs(e) {
  const t = Zu(e.wrapMeta);
  let n;
  try {
    mh(e.abortSignal), n = await Os(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt
    }), mh(e.abortSignal);
    const r = Tm({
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
function b_(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function v_(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function bh(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function x_(e) {
  const t = b_(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new g("invalid_payload", "kind must be static or keypair");
  const r = bh(t.name, "name");
  if (t.rootMetadata !== void 0) throw new g("invalid_payload", "seal cannot set vault root metadata");
  const i = v_(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new g("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new g("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: bh(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new g("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new g("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Jn(t.curve);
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
const k_ = "1.2.3";
let Dt = class Bl extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof Bl ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof Bl && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${k_}`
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
function Qn(e, t) {
  return e.exec(t)?.groups;
}
const fb = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, pb = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, hb = /^\(.+?\).*?$/, vh = /^tuple(?<array>(\[(\d*)\])*)$/;
function Rl(e) {
  let t = e.type;
  if (vh.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += Rl(o), i < n - 1 && (t += ", ");
    }
    const r = Qn(vh, e.type);
    return t += `)${r?.array || ""}`, Rl({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Lo(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += Rl(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function S_(e) {
  return e.type === "function" ? `function ${e.name}(${Lo(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Lo(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Lo(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Lo(e.inputs)})` : e.type === "constructor" ? `constructor(${Lo(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const yb = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function A_(e) {
  return yb.test(e);
}
function E_(e) {
  return Qn(yb, e);
}
const wb = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function __(e) {
  return wb.test(e);
}
function I_(e) {
  return Qn(wb, e);
}
const gb = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function T_(e) {
  return gb.test(e);
}
function P_(e) {
  return Qn(gb, e);
}
const mb = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function bb(e) {
  return mb.test(e);
}
function O_(e) {
  return Qn(mb, e);
}
const vb = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function B_(e) {
  return vb.test(e);
}
function R_(e) {
  return Qn(vb, e);
}
const xb = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function C_(e) {
  return xb.test(e);
}
function $_(e) {
  return Qn(xb, e);
}
const U_ = /^receive\(\) external payable$/;
function H_(e) {
  return U_.test(e);
}
const L_ = /* @__PURE__ */ new Set(["indexed"]), Cl = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class N_ extends Dt {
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
class z_ extends Dt {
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
class M_ extends Dt {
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
class D_ extends Dt {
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
class K_ extends Dt {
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
class F_ extends Dt {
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
class j_ extends Dt {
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
class Po extends Dt {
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
class V_ extends Dt {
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
class q_ extends Dt {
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
class W_ extends Dt {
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
class G_ extends Dt {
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
function Z_(e, t, n) {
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
const Ud = /* @__PURE__ */ new Map([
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
function Y_(e, t = {}) {
  if (T_(e))
    return X_(e, t);
  if (__(e))
    return J_(e, t);
  if (A_(e))
    return Q_(e, t);
  if (B_(e))
    return eI(e, t);
  if (C_(e))
    return tI(e);
  if (H_(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new V_({ signature: e });
}
function X_(e, t = {}) {
  const n = P_(e);
  if (!n)
    throw new Po({ signature: e, type: "function" });
  const r = Gt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(gi(r[a], {
      modifiers: Cl,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = Gt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(gi(a[d], {
        modifiers: Cl,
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
function J_(e, t = {}) {
  const n = I_(e);
  if (!n)
    throw new Po({ signature: e, type: "event" });
  const r = Gt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], {
      modifiers: L_,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function Q_(e, t = {}) {
  const n = E_(e);
  if (!n)
    throw new Po({ signature: e, type: "error" });
  const r = Gt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function eI(e, t = {}) {
  const n = R_(e);
  if (!n)
    throw new Po({ signature: e, type: "constructor" });
  const r = Gt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(gi(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function tI(e) {
  const t = $_(e);
  if (!t)
    throw new Po({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const nI = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, rI = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, iI = /^u?int$/;
function gi(e, t) {
  const n = Z_(e, t?.type, t?.structs);
  if (Ud.has(n))
    return Ud.get(n);
  const r = hb.test(e), i = Qn(r ? rI : nI, e);
  if (!i)
    throw new M_({ param: e });
  if (i.name && sI(i.name))
    throw new D_({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = Gt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(gi(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (iI.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !kb(c))
    throw new z_({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new K_({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (Cl.has(i.modifier) && !aI(c, !!i.array))
      throw new F_({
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
  return Ud.set(n, l), l;
}
function Gt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? Gt(a, [...t, n.trim()]) : Gt(a, t, `${n}${s}`, r);
      case "(":
        return Gt(a, t, `${n}${s}`, r + 1);
      case ")":
        return Gt(a, t, `${n}${s}`, r - 1);
      default:
        return Gt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new G_({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function kb(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || fb.test(e) || pb.test(e);
}
const oI = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function sI(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || fb.test(e) || pb.test(e) || oI.test(e);
}
function aI(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function cI(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!bb(a))
      continue;
    const c = O_(a);
    if (!c)
      throw new Po({ signature: a, type: "struct" });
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
      throw new q_({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = Sb(c, t);
  }
  return r;
}
const dI = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function Sb(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (hb.test(s.type))
      r.push(s);
    else {
      const c = Qn(dI, s.type);
      if (!c?.type)
        throw new j_({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new W_({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: Sb(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (kb(l))
        r.push(s);
      else
        throw new N_({ type: l });
    }
  }
  return r;
}
function lI(e) {
  const t = cI(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    bb(o) || n.push(Y_(o, t));
  }
  return n;
}
function Ab(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => uI(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function uI(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${Ab(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function $s(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Ke(e) {
  return $s(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const Eb = "2.54.6";
let Hd = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${Eb}`
};
class ie extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ie ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ie && n.cause.docsPath || n.docsPath, o = Hd.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Hd.version ? [`Version: ${Hd.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = Eb;
  }
  walk(t) {
    return _b(this, t);
  }
}
function _b(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? _b(e.cause, t) : t ? null : e;
}
class fI extends ie {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${Ab(n, { includeName: !0 })})`,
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
class pI extends ie {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class hI extends ie {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class yI extends ie {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Ke(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class wI extends ie {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class gI extends ie {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class mI extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class bI extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class vI extends ie {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class Ib extends ie {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class Tb extends ie {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Oo(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Rr(e, { dir: t, size: n }) : xI(e, { dir: t, size: n });
}
function Rr(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new Tb({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function xI(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new Tb({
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
class pf extends ie {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class kI extends ie {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class SI extends ie {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function vs(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function En(e, { size: t }) {
  if (Ke(e) > t)
    throw new SI({
      givenSize: Ke(e),
      maxSize: t
    });
}
function Pb(e, t = {}) {
  const { signed: n } = t;
  t.size && En(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function hf(e, t = {}) {
  const n = Pb(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new pf({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const AI = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function xs(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? re(e, t) : typeof e == "string" ? Bb(e, t) : typeof e == "boolean" ? Ob(e, t) : xt(e, t);
}
function Ob(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (En(n, { size: t.size }), Oo(n, { size: t.size })) : n;
}
function xt(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += AI[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (En(r, { size: t.size }), Oo(r, { dir: "right", size: t.size })) : r;
}
function re(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new pf({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Oo(a, { size: r }) : a;
}
const EI = /* @__PURE__ */ new TextEncoder();
function Bb(e, t = {}) {
  const n = EI.encode(e);
  return xt(n, t);
}
const _I = /* @__PURE__ */ new TextEncoder();
function yf(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? TI(e, t) : typeof e == "boolean" ? II(e, t) : $s(e) ? zr(e, t) : Rb(e, t);
}
function II(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (En(n, { size: t.size }), Oo(n, { size: t.size })) : n;
}
const Rn = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function xh(e) {
  if (e >= Rn.zero && e <= Rn.nine)
    return e - Rn.zero;
  if (e >= Rn.A && e <= Rn.F)
    return e - (Rn.A - 10);
  if (e >= Rn.a && e <= Rn.f)
    return e - (Rn.a - 10);
}
function zr(e, t = {}) {
  let n = e;
  t.size && (En(n, { size: t.size }), n = Oo(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = xh(r.charCodeAt(a++)), d = xh(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ie(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function TI(e, t) {
  const n = re(e, t);
  return zr(n);
}
function Rb(e, t = {}) {
  const n = _I.encode(e);
  return typeof t.size == "number" ? (En(n, { size: t.size }), Oo(n, { dir: "right", size: t.size })) : n;
}
const ba = /* @__PURE__ */ BigInt(2 ** 32 - 1), kh = /* @__PURE__ */ BigInt(32);
function PI(e, t = !1) {
  return t ? { h: Number(e & ba), l: Number(e >> kh & ba) } : { h: Number(e >> kh & ba) | 0, l: Number(e & ba) | 0 };
}
function OI(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = PI(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const BI = (e, t, n) => e << n | t >>> 32 - n, RI = (e, t, n) => t << n | e >>> 32 - n, CI = (e, t, n) => t << n - 32 | e >>> 64 - n, $I = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function UI(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Sh(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ks(e, ...t) {
  if (!UI(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ac(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Cb(e, t) {
  ks(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function HI(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Ss(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ld(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function cn(e, t) {
  return e << 32 - t | e >>> t;
}
const LI = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function NI(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function zI(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = NI(e[t]);
  return e;
}
const Ah = LI ? (e) => e : zI;
function MI(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function wf(e) {
  return typeof e == "string" && (e = MI(e)), ks(e), e;
}
class $b {
}
function Ub(e) {
  const t = (r) => e().update(wf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const DI = BigInt(0), No = BigInt(1), KI = BigInt(2), FI = BigInt(7), jI = BigInt(256), VI = BigInt(113), Hb = [], Lb = [], Nb = [];
for (let e = 0, t = No, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Hb.push(2 * (5 * r + n)), Lb.push((e + 1) * (e + 2) / 2 % 64);
  let i = DI;
  for (let o = 0; o < 7; o++)
    t = (t << No ^ (t >> FI) * VI) % jI, t & KI && (i ^= No << (No << /* @__PURE__ */ BigInt(o)) - No);
  Nb.push(i);
}
const zb = OI(Nb, !0), qI = zb[0], WI = zb[1], Eh = (e, t, n) => n > 32 ? CI(e, t, n) : BI(e, t, n), _h = (e, t, n) => n > 32 ? $I(e, t, n) : RI(e, t, n);
function GI(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Eh(d, l, 1) ^ n[a], f = _h(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Lb[s], c = Eh(i, o, a), d = _h(i, o, a), l = Hb[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= qI[r], e[1] ^= WI[r];
  }
  Ss(n);
}
class gf extends $b {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Sh(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = HI(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Ah(this.state32), GI(this.state32, this.rounds), Ah(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Ac(this), t = wf(t), ks(t);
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
    Ac(this, !1), ks(t), this.finish();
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
    return Sh(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Cb(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Ss(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new gf(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const ZI = (e, t, n) => Ub(() => new gf(t, e, n)), YI = ZI(1, 136, 256 / 8);
function yn(e, t) {
  const n = t || "hex", r = YI($s(e, { strict: !1 }) ? yf(e) : e);
  return n === "bytes" ? r : xs(r);
}
const XI = (e) => yn(yf(e));
function JI(e) {
  return XI(e);
}
function QI(e) {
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
const e5 = (e) => {
  const t = typeof e == "string" ? e : S_(e);
  return QI(t);
};
function t5(e) {
  return JI(e5(e));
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
class Mb extends Map {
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
const Nd = /* @__PURE__ */ new Mb(8192);
function Db(e, t) {
  if (Nd.has(`${e}.${t}`))
    return Nd.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = yn(Rb(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return Nd.set(`${e}.${t}`, o), o;
}
const n5 = /^0x[a-fA-F0-9]{40}$/, zd = /* @__PURE__ */ new Mb(8192);
function Si(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (zd.has(r))
    return zd.get(r);
  const i = n5.test(e) ? e.toLowerCase() === e ? !0 : n ? Db(e) === e : !0 : !1;
  return zd.set(r, i), i;
}
function r5(e) {
  return typeof e[0] == "string" ? en(e) : i5(e);
}
function i5(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function en(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function mf(e, t, n, { strict: r } = {}) {
  return $s(e, { strict: !1 }) ? Vb(e, t, n, {
    strict: r
  }) : jb(e, t, n, {
    strict: r
  });
}
function Kb(e, t) {
  if (typeof t == "number" && t > 0 && t > Ke(e) - 1)
    throw new Ib({
      offset: t,
      position: "start",
      size: Ke(e)
    });
}
function Fb(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Ke(e) !== n - t)
    throw new Ib({
      offset: n,
      position: "end",
      size: Ke(e)
    });
}
function jb(e, t, n, { strict: r } = {}) {
  Kb(e, t);
  const i = e.slice(t, n);
  return r && Fb(i, t, n), i;
}
function Vb(e, t, n, { strict: r } = {}) {
  Kb(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Fb(i, t, n), i;
}
const o5 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, qb = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function bf(e, t) {
  if (e.length !== t.length)
    throw new wI({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = s5({
    params: e,
    values: t
  });
  return xf(n);
}
function s5({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(vf({ param: e[r], value: t[r] }));
  return n;
}
function vf({ param: e, value: t }) {
  const n = nd(e.type);
  if (n) {
    const [r, i] = n;
    return c5(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return p5(t, {
      param: e
    });
  if (e.type === "address")
    return a5(t);
  if (e.type === "bool")
    return l5(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = qb.exec(e.type) ?? [];
    return u5(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return d5(t, { param: e });
  if (e.type === "string")
    return f5(t);
  throw new mI(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function xf(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += Ke(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(re(t + i, { size: 32 })), r.push(a), i += Ke(a)) : n.push(a);
  }
  return en([...n, ...r]);
}
function a5(e) {
  if (!Si(e))
    throw new ki({ address: e });
  return { dynamic: !1, encoded: Rr(e.toLowerCase()) };
}
function c5(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new vI(e);
  if (!r && e.length !== t)
    throw new hI({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && $l(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = vf({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = xf(o);
    if (r) {
      const a = re(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: en([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: en(o.map(({ encoded: s }) => s))
  };
}
function d5(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Ke(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Rr(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: en([
        Rr(re(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new yI({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Rr(e, { dir: "right" }) };
}
function l5(e) {
  if (typeof e != "boolean")
    throw new ie(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Rr(Ob(e)) };
}
function u5(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new pf({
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
function f5(e) {
  const t = Bb(e), n = Math.ceil(Ke(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Rr(mf(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: en([
      Rr(re(Ke(t), { size: 32 })),
      ...r
    ])
  };
}
function p5(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = vf({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? xf(r) : en(r.map(({ encoded: i }) => i))
  };
}
function nd(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function $l(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some($l);
  const n = nd(t);
  return n ? $l({ ...e, type: n[1] }) : !1;
}
const h5 = (e) => mf(t5(e), 0, 4);
class Ih extends ie {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class y5 extends ie {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class w5 extends ie {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const g5 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new w5({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new y5({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Ih({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Ih({ offset: e });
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
function kf(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(g5);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function m5(e, t = {}) {
  typeof t.size < "u" && En(e, { size: t.size });
  const n = xt(e, t);
  return Pb(n, t);
}
function b5(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (En(n, { size: t.size }), n = vs(n)), n.length > 1 || n[0] > 1)
    throw new kI(n);
  return !!n[0];
}
function jn(e, t = {}) {
  typeof t.size < "u" && En(e, { size: t.size });
  const n = xt(e, t);
  return hf(n, t);
}
function v5(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (En(n, { size: t.size }), n = vs(n, { dir: "right" })), new TextDecoder().decode(n);
}
function x5(e, t) {
  const n = typeof t == "string" ? zr(t) : t, r = kf(n);
  if (Ke(n) === 0 && e.length > 0)
    throw new pI();
  if (Ke(t) && Ke(t) < 32)
    throw new fI({
      data: typeof t == "string" ? t : xt(t),
      params: e,
      size: Ke(t)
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
  const r = nd(t.type);
  if (r) {
    const [i, o] = r;
    return S5(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return I5(e, t, { staticPosition: n });
  if (t.type === "address")
    return k5(e);
  if (t.type === "bool")
    return A5(e);
  if (t.type.startsWith("bytes"))
    return E5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return _5(e, t);
  if (t.type === "string")
    return T5(e, { staticPosition: n });
  throw new bI(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Th = 32, Ul = 32;
function k5(e) {
  const t = e.readBytes(32);
  return [Db(xt(jb(t, -20))), 32];
}
function S5(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = jn(e.readBytes(Ul)), a = r + s, c = a + Th;
    e.setPosition(a);
    const d = jn(e.readBytes(Th)), l = As(t);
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
  if (As(t)) {
    const s = jn(e.readBytes(Ul)), a = r + s, c = [];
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
function A5(e) {
  return [b5(e.readBytes(32), { size: 32 }), 32];
}
function E5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = jn(e.readBytes(32));
    e.setPosition(n + s);
    const a = jn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [xt(c), 32];
  }
  return [xt(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function _5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? m5(i, { signed: n }) : jn(i, { signed: n }),
    32
  ];
}
function I5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (As(t)) {
    const s = jn(e.readBytes(Ul)), a = n + s;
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
function T5(e, { staticPosition: t }) {
  const n = jn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = jn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = v5(vs(o));
  return e.setPosition(t + 32), [s, 32];
}
function As(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(As);
  const n = nd(e.type);
  return !!(n && As({ ...e, type: n[1] }));
}
const P5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), O5 = {
  ether: -9,
  wei: 9
};
function B5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function Hl(e, t = "wei") {
  return B5(e, O5[t]);
}
function R5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class C5 extends ie {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        R5(t),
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
class $5 extends ie {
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
class U5 extends ie {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function mo(e, t = "hex") {
  const n = Wb(e), r = kf(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? xt(r.bytes) : r.bytes;
}
function Wb(e) {
  return Array.isArray(e) ? H5(e.map((t) => Wb(t))) : L5(e);
}
function H5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = Gb(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function L5(e) {
  const t = typeof e == "string" ? zr(e) : e, n = Gb(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function Gb(e) {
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
class rd extends ie {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${Hl(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(rd, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class Zb extends ie {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${Hl(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${Hl(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Zb, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Sf = 2n ** 256n - 1n;
function Yb(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => zr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => xt(o));
}
function Xb(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => zr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => zr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => xt(s));
}
function N5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function z5(e, t, n) {
  return e & t ^ ~e & n;
}
function M5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class D5 extends $b {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ld(this.buffer);
  }
  update(t) {
    Ac(this), t = wf(t), ks(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Ld(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Ac(this), Cb(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ss(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    N5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Ld(t), c = this.outputLen;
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
const br = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), K5 = /* @__PURE__ */ Uint32Array.from([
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
]), vr = /* @__PURE__ */ new Uint32Array(64);
class F5 extends D5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = br[0] | 0, this.B = br[1] | 0, this.C = br[2] | 0, this.D = br[3] | 0, this.E = br[4] | 0, this.F = br[5] | 0, this.G = br[6] | 0, this.H = br[7] | 0;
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
      vr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = vr[u - 15], p = vr[u - 2], h = cn(f, 7) ^ cn(f, 18) ^ f >>> 3, w = cn(p, 17) ^ cn(p, 19) ^ p >>> 10;
      vr[u] = w + vr[u - 7] + h + vr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = cn(a, 6) ^ cn(a, 11) ^ cn(a, 25), p = l + f + z5(a, c, d) + K5[u] + vr[u] | 0, w = (cn(r, 2) ^ cn(r, 13) ^ cn(r, 22)) + M5(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Ss(vr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ss(this.buffer);
  }
}
const j5 = /* @__PURE__ */ Ub(() => new F5()), V5 = j5;
function q5(e, t) {
  return V5($s(e, { strict: !1 }) ? yf(e) : e);
}
function W5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = q5(t);
  return i.set([n], 0), r === "bytes" ? i : xt(i);
}
function G5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(W5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const Ph = 6, Jb = 32, Af = 4096, Qb = Jb * Af, Oh = Qb * Ph - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Af * Ph, e0 = 1;
class Z5 extends ie {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class t0 extends ie {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class Y5 extends ie {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class X5 extends ie {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${e0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function J5(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? zr(e.data) : e.data, r = Ke(n);
  if (!r)
    throw new t0();
  if (r > Oh)
    throw new Z5({
      maxSize: Oh,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = kf(new Uint8Array(Qb));
    let c = 0;
    for (; c < Af; ) {
      const d = n.slice(s, s + (Jb - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => xt(a.bytes));
}
function Q5(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? J5({ data: t, to: r }), o = e.commitments ?? Yb({ blobs: i, kzg: n, to: r }), s = e.proofs ?? Xb({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function e6(e) {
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
  throw new C5({ transaction: e });
}
class id extends ie {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function t6(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Si(i))
        throw new ki({ address: i });
      if (r < 0)
        throw new id({ chainId: r });
    }
  Ef(e);
}
function n6(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new t0();
    for (const n of t) {
      const r = Ke(n), i = hf(mf(n, 0, 1));
      if (r !== 32)
        throw new Y5({ hash: n, size: r });
      if (i !== e0)
        throw new X5({
          hash: n,
          version: i
        });
    }
  }
  Ef(e);
}
function Ef(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new id({ chainId: t });
  if (i && !Si(i))
    throw new ki({ address: i });
  if (r && r > Sf)
    throw new rd({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Zb({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function r6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new id({ chainId: t });
  if (o && !Si(o))
    throw new ki({ address: o });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Sf)
    throw new rd({ maxFeePerGas: r });
}
function i6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Si(o))
    throw new ki({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new id({ chainId: t });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Sf)
    throw new rd({ maxFeePerGas: r });
}
function od(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new U5({ storageKey: i[o] });
    if (!Si(r, { strict: !1 }))
      throw new ki({ address: r });
    t.push([r, i]);
  }
  return t;
}
function o6(e, t) {
  const n = e6(e);
  return n === "eip1559" ? c6(e, t) : n === "eip2930" ? d6(e, t) : n === "eip4844" ? a6(e, t) : n === "eip7702" ? s6(e, t) : l6(e);
}
function s6(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  t6(e);
  const f = od(l), p = u6(n);
  return en([
    "0x04",
    mo([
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
      ...Us(e, t)
    ])
  ]);
}
function a6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  n6(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const k = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map(($) => xt($)), S = e.kzg, I = Yb({
      blobs: k,
      kzg: S
    });
    if (typeof f > "u" && (f = G5({
      commitments: I
    })), typeof p > "u") {
      const $ = Xb({ blobs: k, commitments: I, kzg: S });
      p = Q5({ blobs: k, commitments: I, proofs: $ });
    }
  }
  const h = od(l), w = [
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
    ...Us(e, t)
  ], y = [], m = [], v = [];
  if (p)
    for (let k = 0; k < p.length; k++) {
      const { blob: S, commitment: I, proof: $ } = p[k];
      y.push(S), m.push(I), v.push($);
    }
  return en([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    mo(p ? [w, y, m, v] : w)
  ]);
}
function c6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Ef(e);
  const u = od(d), f = [
    re(n),
    i ? re(i) : "0x",
    c ? re(c) : "0x",
    a ? re(a) : "0x",
    r ? re(r) : "0x",
    o ?? "0x",
    s ? re(s) : "0x",
    l ?? "0x",
    u,
    ...Us(e, t)
  ];
  return en([
    "0x02",
    mo(f)
  ]);
}
function d6(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  r6(e);
  const l = od(c), u = [
    re(n),
    o ? re(o) : "0x",
    d ? re(d) : "0x",
    r ? re(r) : "0x",
    s ?? "0x",
    a ? re(a) : "0x",
    i ?? "0x",
    l,
    ...Us(e, t)
  ];
  return en([
    "0x01",
    mo(u)
  ]);
}
function l6(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  i6(e);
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
  ]), mo(d);
}
function Us(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = vs(n.r), s = vs(n.s);
  return [typeof i == "number" ? i ? re(1) : "0x" : r === 0n ? "0x" : r === 1n ? re(1) : r === 27n ? "0x" : re(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function u6(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? xs(r) : "0x",
      s,
      i ? xs(i) : "0x",
      ...Us({}, o)
    ]);
  }
  return t;
}
class f6 extends ie {
  constructor({ domain: t }) {
    super(`Invalid domain "${P5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class p6 extends ie {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class h6 extends ie {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function y6(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(qb);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, y, m] = f;
        re(u, {
          signed: y === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Si(u))
        throw new ki({ address: u });
      const p = l.match(o5);
      if (p) {
        const [w, y] = p;
        if (y && Ke(u) !== Number.parseInt(y, 10))
          throw new gI({
            expectedSize: Number.parseInt(y, 10),
            givenSize: Ke(u)
          });
      }
      const h = i[l];
      h && (w6(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new f6({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new p6({ primaryType: r, types: i });
}
function n0({ domain: e }) {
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
function w6(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new h6({ type: e });
}
function g6(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: n0({ domain: t }),
    ...e.types
  };
  y6({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(m6({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(r0({
    data: n,
    primaryType: r,
    types: i
  })), yn(r5(o));
}
function m6({ domain: e, types: t }) {
  return r0({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function r0({ data: e, primaryType: t, types: n }) {
  const r = i0({
    data: e,
    primaryType: t,
    types: n
  });
  return yn(r);
}
function i0({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [b6({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = s0({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return bf(r, i);
}
function b6({ primaryType: e, types: t }) {
  const n = xs(v6({ primaryType: e, types: t }));
  return yn(n);
}
function v6({ primaryType: e, types: t }) {
  let n = "";
  const r = o0({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function o0({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    o0({ primaryType: o.type, types: t }, n);
  return n;
}
function s0({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      yn(i0({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, yn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, yn(xs(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => s0({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      yn(bf(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function x6(e) {
  const t = Vb(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && hf(t) >= 192)
    return "legacy";
  throw new $5({ serializedType: t });
}
const Bh = "bitcoin-taproot-keypath-v1", Rh = "bip341-sighash-default-keypath", a0 = ["bitcoin", "testnet", "signet", "regtest"], bo = 21000000n * 100000000n, c0 = 137, d0 = /^[0-9a-f]+$/, k6 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", S6 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", A6 = 734539939, E6 = 1;
function ue(e) {
  throw new g("invalid_payload", e);
}
function Ch(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ue(`${t} must be an object`), e;
}
function $h(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ue(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ue(`${n} is missing required fields: ${i.join(", ")}`);
}
function Ua(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !d0.test(e)) && ue(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function _6(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ue(`${t} must be an integer in ${n}..${r}`), e;
}
function _e(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function $i(e, t, n, r) {
  return t + n > e.length && ue(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function va(e, t, n) {
  t >= e.length && ue(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ue(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Md(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function I6(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function dt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Ec(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function l0(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ue("transaction output uses an unsupported script template");
}
function u0(e) {
  (e.length === 0 || e.length % 2 || e.length > c0 * 2 || !d0.test(e)) && ue("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ue("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = va(t, n, "input count");
  n = i, r !== 1 && ue("transaction must contain exactly one input");
  const [o, s] = $i(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && ue("outpoint hash must not be null");
  const [a, c] = $i(t, n, 4, "outpoint index");
  n = c;
  const d = Md(a), [l, u] = va(t, n, "scriptSig length");
  n = u, l !== 0 && ue("scriptSig must be empty");
  const [f, p] = $i(t, n, 4, "sequence");
  n = p;
  const h = Md(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && ue("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, y] = va(t, n, "output count");
  n = y, w !== 1 && w !== 2 && ue("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < w; H += 1) {
    const [U, R] = $i(t, n, 8, `output ${H} amount`);
    n = R;
    const N = I6(U);
    (N < 1n || N > bo) && ue(`output ${H} amount is outside the Bitcoin money range`);
    const [K, T] = va(t, n, `output ${H} script length`);
    n = T;
    const [_, x] = $i(t, n, K, `output ${H} script`);
    n = x;
    const b = l0(_);
    K !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[b] && ue(`output ${H} script length is not canonical for ${b}`), N < v[b] && ue(`output ${H} is below the V1 ${b} dust floor`), m.push({ amountSats: N, scriptPubKey: _, kind: b });
  }
  const [k, S] = $i(t, n, 4, "locktime");
  n = S;
  const I = Md(k);
  I !== 0 && ue("locktime must be exactly zero"), n !== t.length && ue("transaction has trailing bytes");
  const $ = m.reduce((H, U) => H + U.amountSats, 0n);
  return ($ < 1n || $ > bo) && ue("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: I };
}
function T6(e, t) {
  const n = ne(new TextEncoder().encode(e));
  return ne(_e(n, n, t));
}
function P6(e, t, n) {
  const r = _e(e.prevoutHashLe, dt(e.prevoutIndex)), i = _e(new Uint8Array([n.length]), n), o = e.outputs.map((a) => _e(Ec(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = _e(
    new Uint8Array([0, 0]),
    dt(2),
    dt(e.locktime),
    ne(r),
    ne(Ec(t)),
    ne(i),
    ne(dt(e.sequence)),
    ne(_e(...o)),
    new Uint8Array([0]),
    dt(0)
  );
  return T6("TapSighash", s);
}
function O6(e) {
  return BigInt(`0x${q(e)}`);
}
function Ll(e) {
  return yu(ne(e));
}
function Uh(e, t) {
  const n = _e(new Uint8Array([e]), t), r = ne(ne(n)).slice(0, 4), i = _e(n, r);
  let o = O6(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = k6[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function B6(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function R6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function Dd(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...B6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? E6 : A6, a = R6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => S6[d]).join("")}`;
}
function Es(e, t) {
  const n = l0(t), r = e === "bitcoin";
  return n === "p2pkh" ? Uh(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Uh(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? Dd(e, 0, t.slice(2)) : Dd(e, 1, t.slice(2));
}
function C6(e) {
  const t = Ll(e), n = _e(new Uint8Array([0, 20]), t);
  return [
    _e(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    _e(new Uint8Array([169, 20]), Ll(n), new Uint8Array([135]))
  ];
}
function Ji(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function xa(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function f0(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function p0(e) {
  return q(ne(ne(e.raw)).slice().reverse());
}
function $6(e, t) {
  const n = t.transaction, r = J("bitcoin.network", { network: e.network }), i = [
    J("bitcoin.title"),
    ...t.highFeeWarning ? [J("bitcoin.highFeeWarning"), ""] : [],
    r,
    J("bitcoin.networkWarning"),
    J("bitcoin.input", { txid: q(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    J("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: xa(BigInt(e.prevout.amountSats)) }),
    J("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(J("bitcoin.output", {
      index: s + 1,
      address: Es(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: xa(o.amountSats),
      role: J(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    J("bitcoin.fee", { sats: t.feeSats.toString(), btc: xa(t.feeSats), rate: f0(t.feeSats, t.signedVsize) }),
    J("bitcoin.vsize", { vsize: t.signedVsize }),
    J(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    J("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: xa(t.netLeavingSats) }),
    J("bitcoin.unsignedTxid", { txid: p0(n) }),
    J("bitcoin.outputKey", { key: q(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function U6(e, t) {
  const n = Ch(e, "signingContext");
  $h(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Bh && ue("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !a0.includes(n.network)) && ue("bitcoin signing_context network is invalid");
  const r = Ua(n.unsignedTransaction, "unsignedTransaction");
  r.length > c0 * 2 && ue("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Ch(n.prevout, "signingContext.prevout");
  $h(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = _6(i.amountSats, "prevout.amountSats", 1, Number(bo)), s = Ua(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || ue("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== Rh && ue("unsupported Bitcoin digest algorithm");
  const a = Ua(n.digest, "signingContext.digest", 64);
  return a !== t && ue("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Bh,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: Rh,
    digest: a
  };
}
function h0(e, t, n) {
  const r = U6(e, t), i = u0(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = Ua(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (k) => Number.parseInt(k, 16)), a[0] !== 2 && a[0] !== 3 && ue("signing public key must be compressed secp256k1");
    const v = wm(m);
    Ji(s, v) || ue("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      C6(a).some((v) => Ji(v, m.scriptPubKey)) && ue("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => Ji(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && ue("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && ue("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && ue("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = q(P6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ue("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, y = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: $6(r, {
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
      spendingAddress: Es(r.network, o),
      inputTxid: q(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: Es(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: f0(l, f),
      signedVsize: f,
      netLeavingSats: y,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: p0(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: q(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const Hh = `avault-agent-operation:v1
`;
function Ui(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function Lh(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Kd(e, t) {
  const n = Lh(e), r = Lh(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Ha(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Qi(e);
}
function Qi(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Qi).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Qi(t[n])}`).join(",")}}`;
}
const H6 = lI([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), L6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, N6 = new Map(
  H6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [h5(e), { call: t, item: e }];
  })
);
function z6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function M6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const D6 = /* @__PURE__ */ new Set([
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
]), K6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Fd(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function y0(e) {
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
function F6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function j6(e) {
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
function V6(e) {
  if (e.length < 10) return null;
  const t = N6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = x5(t.item.inputs, `0x${e.slice(10)}`), bf(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: z6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Ha(n[i])
    }))
  };
}
function q6(e, t, n) {
  const r = y0(e), i = M6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : V6(i);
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
function W6(e) {
  const t = [J("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(J("sign.blindNotice")), t.push(
    J("evm.type", { type: e.type }),
    e.to === null ? J("evm.contractCreation") : J("evm.to", { to: e.to }),
    J("evm.value", { value: e.value }),
    J("evm.nonce", { value: e.nonce }),
    J("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(J("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(J("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(J("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(J("evm.call", { call: `${L6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? J("evm.selectorNone") : J("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? J("evm.calldataNone") : J("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function G6(e) {
  Mt(e);
  const t = Ui(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Fd(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Ui(e.unsignedTransaction);
      Fd(i, D6, "EVM transaction"), F6(e, i), y0(i);
      const o = j6(i), s = o6(o), a = Kd(e.digest, yn(s)), c = q6(i, o, s);
      if (x6(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: Ut(a),
        display: W6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Ui(e.typedData);
      Fd(i, K6, "EIP-712 typed data");
      const o = Ui(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = Kd(e.digest, g6(i));
      return {
        digest: s,
        challenge: Ut(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Ha(o.chainId)}`,
          `domain.verifyingContract: ${Ha(o.verifyingContract)}`,
          `domain: ${Qi(o)}`,
          `types: ${Qi(Ui(i.types))}`,
          `primaryType: ${Ha(i.primaryType)}`,
          `message: ${Qi(Ui(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Hh) || e.canonicalPreimage.slice(Hh.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Kd(e.digest, XS(ne(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: Ut(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = h0(e, e.digest);
      return {
        digest: i.digest,
        challenge: Ut(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function La(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Fw(t);
    } catch {
      throw new g("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function sd(e) {
  if (La(e), Mt(e), !e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new g("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function Z6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Jn(n.curve);
  if (e === fs || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== fs || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new g("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    sd(t);
  }
}
const Hs = 1048576, Y6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function ft(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new g("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new g("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Nh = 524288, X6 = 4718592, J6 = 2162688;
function $e(e) {
  throw new g("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function me(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function _c(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function Q6(e) {
  return Y6.includes(me(e, "kind")) || _c(me(e, "prevout"), "parentTransaction");
}
function w0(e, t) {
  if (!e || typeof e != "object") return;
  const n = me(e, "prevout");
  _c(n, "parentTransaction") && (ft(me(n, "parentTransaction"), Hs, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = me(e, "unsignedTransaction");
  r !== void 0 && ft(r, 137, "unsignedTransaction");
  const i = me(e, "digest");
  i !== void 0 && ft(i, 32, "digest", 32);
  const o = me(n, "txid");
  o !== void 0 && ft(o, 32, "parent txid", 32);
  const s = me(n, "scriptPubKey");
  s !== void 0 && ft(s, 25, "prevout script");
}
function _f(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > Nh) && $e("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Hs * 2 : Nh) && $e("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const y = p.charCodeAt(w);
      let m;
      if (y === 34 || y === 92 || y === 8 || y === 9 || y === 10 || y === 12 || y === 13) m = 2;
      else if (y < 32) m = 6;
      else if (y < 128) m = 1;
      else if (y < 2048) m = 2;
      else if (y >= 55296 && y <= 56319) {
        const v = p.charCodeAt(++w);
        v >= 56320 && v <= 57343 || $e("unpaired Unicode surrogate"), m = 4;
      } else
        y >= 56320 && y <= 57343 && $e("unpaired Unicode surrogate"), m = 3;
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
    (++s > 4096 || p.depth > 16) && $e("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || $e("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && $e("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && $e("only JSON values are permitted"), d.has(h) && $e("cyclic structure");
    const w = Array.isArray(h);
    !w && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && $e("only plain JSON objects are permitted"), w && h.length > 2048 && $e("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const y = Reflect.ownKeys(h);
    if (w) {
      y.length !== h.length + 1 && $e("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(h, String(m));
        (!v || !("value" in v) || !v.enumerable) && $e("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      y.length > 128 && $e("object field budget exceeded");
      const m = [];
      for (const v of y) {
        typeof v != "string" && $e("symbol fields are not JSON");
        const k = Object.getOwnPropertyDescriptor(h, v);
        (!("value" in k) || !k.enumerable) && $e("accessor/nonenumerable fields are not JSON"), m.push([v, k.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, k] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(h) !== v && $e("additional embedded proof copy");
        const S = t.get(h) === v;
        S && typeof k != "string" && $e("proof must be a string"), f.push({ value: k, depth: p.depth + 1, proof: S });
      }
    }
  }
}
function g0(e) {
  const t = /* @__PURE__ */ new Map();
  w0(e, t), _f(e, t, me(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : J6);
}
function e3(e) {
  const t = me(me(e, "context"), "release"), n = me(e, "delivery"), r = me(me(n, "operation_context"), "release"), i = [me(e, "signingContext"), me(e, "signing_context"), me(t, "signingContext"), me(n, "signing_context"), me(r, "signingContext")];
  if (!i.some(Q6)) return;
  _c(e, "signingContext") && _c(e, "signing_context") && $e("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) w0(a, o);
  const s = me(me(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && $e("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && $e("material envelope string exceeded");
    }
  }
  _f(e, o, X6);
  for (const a of i) a !== void 0 && g0(a);
}
const t3 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], n3 = 2621440;
function m0(e) {
  const t = me(e, "review");
  if (!t3.includes(me(t, "kind"))) return;
  const n = me(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = me(me(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = me(o, String(s));
          me(a, "label") === "review.field.parentTransaction" && (ft(me(a, "value"), Hs, "parentTransaction"), r.set(a, "value"));
        }
    }
  _f(e, r, n3, 1);
}
function Mr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function we(e) {
  throw new g("invalid_payload", e);
}
function zh(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && we(`${t} must be an object`), e;
}
function Mh(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && we(`${n} has unsupported or missing fields`);
}
function Dh(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && we(`${r} is outside its integer range`), e;
}
function Ki(e) {
  return ne(ne(e));
}
function Nl(e) {
  return q(Ki(e).reverse());
}
function If(e) {
  ft(e, 33, "selected public key", 33), /^(02|03)/.test(e) || we("selected public key must be compressed secp256k1");
  const t = De(e);
  try {
    he.Point.fromBytes(t).assertValidity();
  } catch {
    we("selected public key is not a secp256k1 point");
  }
  return t;
}
function ka(e) {
  const t = Ll(If(e));
  return {
    p2pkh: _e(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: _e(new Uint8Array([0, 20]), t),
    p2tr: _e(new Uint8Array([81, 32]), wm(e))
  };
}
function r3(e) {
  const t = ft(e, Hs, "parentTransaction"), n = De(t);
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
    l += p, (p > bo || l > bo) && we("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && we("funding transaction has trailing bytes or witnesses");
  const u = Ki(n);
  return { raw: n, outputs: d, hash: u, txid: q(u.slice().reverse()) };
}
function i3(e, t) {
  g0(e);
  const n = zh(e, "Bitcoin signingContext"), r = zh(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && ft(r.parentTransaction, Hs, "parentTransaction"), Mh(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && we("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), a0.includes(n.network) || we("Bitcoin network is invalid"), ft(n.unsignedTransaction, 137, "unsignedTransaction"), ft(n.digest, 32, "digest", 32), n.digest !== t && we("Bitcoin context digest differs from request digest"), Mh(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Dh(r.amountSats, 1, Number(bo), "prevout amount"), ft(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (ft(r.txid, 32, "parent txid", 32), Dh(r.vout, 0, 4294967295, "prevout vout")), n;
}
function o3(e) {
  return _e(...e.outputs.map((t) => _e(Ec(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function s3(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && we("unsupported ECDSA Bitcoin type");
  const i = _e(e.prevoutHashLe, dt(e.prevoutIndex)), o = _e(new Uint8Array([r.length]), r), s = o3(e), a = t === "p2pkh" ? _e(dt(2), new Uint8Array([1]), i, o, dt(e.sequence), new Uint8Array([e.outputs.length]), s, dt(e.locktime), dt(1)) : _e(dt(2), Ki(i), Ki(dt(e.sequence)), i, o, Ec(n), dt(e.sequence), Ki(s), dt(e.locktime), dt(1));
  return q(Ki(a));
}
function a3(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function b0(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function v0(e, t, n) {
  return e <= 0n && we("transaction fee must be positive"), e > 10000n * BigInt(n) && we("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function x0(e, t, n, r) {
  const i = i3(e, t), o = u0(i.unsignedTransaction), s = ka(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = r3(v.parentTransaction), (!Ji(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && we("Legacy parent txid/outpoint/vout mismatch");
    const k = c.outputs[v.vout];
    (k.amountSats <= 0n || k.amountSats !== BigInt(v.amountSats) || q(k.scriptPubKey) !== v.scriptPubKey) && we("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== q(a) && we("prevout script does not match the selected key/type");
  const d = s3(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && we("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && we("selected BTC purpose point differs from selected key");
  const u = r ? [ka(l.p2pkh).p2pkh, ka(l.p2wpkh).p2wpkh, ka(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((v, k) => u.some((S) => Ji(S, v.scriptPubKey)) ? [k] : []);
  f.length > 1 && we("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, k) => v + k.amountSats, 0n), w = a3(i.addressType, o.raw.length), y = v0(h, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Es(i.network, a),
      inputTxid: q(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: q(s.p2pkh),
      serializedScriptCode: `19${q(s.p2pkh)}`,
      outputs: o.outputs.map((v, k) => ({ index: k, address: Es(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: q(v.scriptPubKey), returned: f.includes(k) })),
      feeSats: h,
      vsize: w,
      rate: b0(h, w.min, w.max),
      highFeeWarning: y,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Nl(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function c3(e, t, n) {
  const r = ft(e, 71, "DER signature");
  r.length < 16 && we("DER signature must be 8..71 bytes"), ft(t, 32, "digest", 32);
  const i = If(n), o = De(r);
  try {
    const s = he.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !Ji(s.toBytes("der"), o) || !he.verify(o, De(t), i, { prehash: !1, lowS: !0, format: "der" })) && we("invalid strict low-S DER signature for selected point/digest");
  } catch {
    we("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function d3(e, t, n, r, i) {
  const o = x0(e, t, n, i), s = c3(r, o.digest, n), a = o.transaction, c = If(n), d = _e(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = _e(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = _e(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && we("Legacy signed size closure failed");
  } else {
    const h = _e(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = _e(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && we("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && we("signed vsize is outside its conservative range");
  const p = v0(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: q(s),
    signedTransaction: q(l),
    weight: u,
    vsize: f,
    txid: Nl(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: Nl(l),
    feeSats: o.facts.feeSats,
    rate: b0(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Na = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function l3(e = Na) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const k0 = "11111111111111111111111111111111", S0 = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", u3 = "SysvarRecentB1ockHashes11111111111111111111", f3 = 2, p3 = 4, h3 = 3, y3 = 12;
function Vn(e) {
  return { decoded: null, undecodedReason: e };
}
function A0(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function Tf(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function w3(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === f3 && t.length === 12 ? g3(e, t) : n === p3 && t.length === 4 ? m3(e) : Vn("unsupported_instruction");
}
function g3(e, t) {
  if (e.length !== 2) return Vn("unsupported_instruction");
  const n = Tf(e);
  if (!n) return Vn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: A0(t, 4) }, undecodedReason: null };
}
function m3(e) {
  if (e.length !== 3) return Vn("unsupported_instruction");
  const t = Tf(e);
  if (!t) return Vn("unresolved_account");
  const [n, r, i] = t;
  return r !== u3 ? Vn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function b3(e, t) {
  const n = t.length === 9 && t[0] === h3 && e.length === 3, r = t.length === 10 && t[0] === y3 && e.length === 4;
  if (!n && !r) return Vn("unsupported_instruction");
  const i = Tf(e);
  if (!i) return Vn("unresolved_account");
  const o = A0(t, 1);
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
function v3(e, t, n) {
  return e === k0 ? w3(t, n) : e === S0 ? b3(t, n) : Vn("unsupported_program");
}
const x3 = 32, jd = 512, zo = 256, Kh = 8, E0 = 3, _0 = /* @__PURE__ */ new Map([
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
]), I0 = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function T0(e) {
  return _0.has(e) ? [] : ["review.note.unknownChain"];
}
function P0(e) {
  const t = _0.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Ic(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function O0(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Cr(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = O0(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Fh extends Error {
}
function Tc(e, t, n, r, i, o) {
  if (i > x3) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new Fh(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) Tc(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Fh(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Tc(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Cr(t, n) });
}
function k3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const B0 = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], R0 = [["token", "address"], ["amount", "uint256"]], S3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, A3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: B0 } }, E3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: B0 } }, _3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: R0 }
}, I3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: R0 }
};
function Mo(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = k3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const jh = (1n << 256n) - 1n, T3 = (1n << 160n) - 1n;
function Vd(e, t, n, r, i) {
  const o = O0(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Cr("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function Gr(e) {
  return typeof e == "string" ? e : Cr("string", e);
}
function qd(e, t, n) {
  return { label: e, value: Cr("uint256", t), time: "unix-seconds", notes: [n] };
}
function Vh(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, E0 - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function qh(e, t, n, r) {
  return t.maxima <= E0 ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function P3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Mo(e, t, S3)) {
    const s = Vd("review.field.permitAmount", n.value, jh, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        s.field,
        qd("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Gr(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Cr("uint256", n.nonce) }
      ]
    };
  }
  const i = Mo(e, t, A3);
  if (i || Mo(e, t, E3)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = Vh(s.map((c, d) => {
      const l = Ic(c) ? c : {}, u = Vd("review.field.permitTokenAmount", l.amount, T3, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: Gr(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: Cr("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: qh(
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        a,
        s.length,
        qd("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Mo(e, t, _3);
  if (o || Mo(e, t, I3)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = Vh(s.map((c, d) => {
      const l = Ic(c) ? c : {}, u = Vd("review.field.permitTokenAmount", l.amount, jh, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: Gr(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: qh(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Gr(n.spender), elide: !0 },
        a,
        s.length,
        qd("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Cr("uint256", n.nonce) }]
    };
  }
  return null;
}
function C0(e) {
  return e.length <= jd ? { name: e } : { name: `${e.slice(0, jd / 2)} … ${e.slice(-jd / 4)}`, notes: ["review.note.pathShortened"] };
}
function Wd(e) {
  const { name: t, notes: n } = C0(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function O3(e, t) {
  const n = e, r = Ic(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: n0({ domain: r }),
    ...i
  }, s = Br(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Tc(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, U) => {
    if (!Object.hasOwn(r, H)) return [];
    const R = l.has(H), N = o.EIP712Domain.find((T) => T.name === H), K = R && N ? Cr(N.type, r[H]) : Gr(r[H]);
    return [{
      label: U,
      value: H === "chainId" ? P0(K) : K,
      notes: [...H === "chainId" ? T0(K) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Ic(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Tc(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const w = h.covered, y = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? P3(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = w.slice(0, Kh).map((H) => H.type === "address" ? { ...Wd(H), elide: !0 } : Wd(H)), k = Math.max(0, w.length - Kh) + y;
  k > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: k }] });
  const S = (H, U = 0) => {
    const R = Math.max(0, H.length - zo) + U;
    return [
      ...H.slice(0, zo).map(Wd),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, I = JSON.stringify(n, null, 2), $ = [
    { title: "review.group.typedDomain", fields: S(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: S(w, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, zo).map((H) => {
          const U = C0(H);
          return { label: "review.field.typedField", name: U.name, value: "", notes: ["review.note.notInTypedHash", ...U.notes ?? []] };
        }),
        ...d.length > zo ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - zo }] }] : []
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
        { label: "review.field.typedData", value: I, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(I).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: m?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: s, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...m ? m.summary : v,
      ...d.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: d.length }] }] : [],
      ...u("chainId", "review.field.chainId"),
      ...u("name", "review.field.domainName"),
      ...u("verifyingContract", "review.field.verifyingContract").map((H) => ({ ...H, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...m ? m.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...m ? { warnings: m.warnings } : {},
    details: $
  };
}
const Wh = 3, Gh = 3, B3 = 3;
function $0(e) {
  return e === k0 ? ["review.note.systemProgram"] : e === S0 ? ["review.note.tokenProgram"] : [];
}
function Ls(e) {
  return e.length / 2;
}
function U0(e) {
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
function R3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Zh(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ls(e.dataHex) }, "review.note.notDecoded"]
  };
}
function C3(e, t) {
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
function Yh(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function $3(e) {
  const t = U0(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Pc = (e) => e.kind !== "system-advance-nonce";
function U3(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Pc(s.decoded) ? $3(s.decoded) : Yh(1) : [{ ...Zh(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Pc(a) ? (t += 1, t <= Wh ? C3(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= Gh ? [{ ...Zh(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Wh),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Gh),
    ...Yh(n)
  ];
}
function H3(e) {
  return Pc(e) ? [
    { label: "review.field.instruction", value: R3(e) },
    ...U0(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function L3(e) {
  return e.map((t) => t.index).join(", ");
}
function N3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ls(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: $0(e.programId) },
      ...t ? H3(t) : [],
      { label: "review.field.accountIndexes", value: L3(e.accounts) },
      n
    ]
  };
}
function z3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Pc(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: U3(e),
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
            ...$0(n.address)
          ]
        }))
      },
      ...e.instructions.map(N3),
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
function zl(e) {
  return I0.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function H0(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function L0(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function M3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = L0(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= B3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Xh = ((1n << 256n) - 1n).toString();
function D3(e) {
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
    const i = r.value === Xh;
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
    const i = r.value === Xh;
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
function K3(e) {
  const t = { label: "review.field.chainId", value: P0(e.chainId), notes: T0(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [I0.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = D3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, zl(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...H0(e), elide: !0 }, zl(e), ...M3(e), t] };
}
function F3(e, t) {
  const n = Br(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = K3(e);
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
          H0(e),
          zl(e),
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
          ...L0(e)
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
            notes: [{ key: "review.note.bytes", count: Ls(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function N0(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function j3(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = N0(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: Ls(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Jh = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function V3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = N0(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Jh[e.addressType]] },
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
              notes: [Jh[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Ls(e.unsignedTransaction) }],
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
const q3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Wo(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = q3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class z0 extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Sa = 1232, Qh = 64, Do = 32, W3 = 32, ey = 128, ty = 256;
function je(e, t) {
  throw new z0(e, t);
}
function ny(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function G3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function Z3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && je("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && je("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && je("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && je("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class Y3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && je("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && je("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = Z3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function M0(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) M0(t);
    Object.freeze(e);
  }
  return e;
}
function X3(e, t) {
  e instanceof Uint8Array || je("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Do) && je("invalid_input", "expected public key must be 32 bytes"), e.length > Sa - 1 - Qh && je("packet_too_large", `message of ${e.length} bytes cannot fit a ${Sa}-byte transaction`);
  const n = new Uint8Array(e), r = Wo(new Uint8Array(t)), i = new Y3(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & ey) !== 0) {
    const R = o & ~ey;
    R !== 0 && je("unsupported_version", `Solana message version ${R} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Do, "account keys"), f = Array.from({ length: l }, (R, N) => Wo(u.subarray(N * Do, (N + 1) * Do))), p = Wo(i.take(W3, "recent blockhash")), h = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const N = i.u8("instruction program id index"), K = i.take(i.compactU16("instruction account count"), "instruction account indexes"), T = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: N, accountIndexes: K, data: T });
  }
  const w = [];
  if (s === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const N = i.take(Do, "address table key"), K = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), T = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: N, writableIndexes: K, readonlyIndexes: T });
    }
  i.remaining !== 0 && je("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && je("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && je("invalid_header", "header leaves no writable signer to pay the fee");
  let y = 0, m = 0;
  for (const R of w)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && je("invalid_address_table_lookup", "an address table lookup loads no account"), y += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + y + m;
  v > ty && je("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${ty}`);
  for (const R of h) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && je("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const N of R.accountIndexes)
      N >= v && je("invalid_account_index", `instruction account index ${N} is outside the message's ${v} accounts`);
  }
  const k = G3(a) + a * Qh + n.length;
  k > Sa && je("packet_too_large", `signed transaction would be ${k} bytes; the limit is ${Sa}`);
  const S = f.indexOf(r);
  (S === -1 || S >= a) && je("signer_not_required", "the expected key is not a required signer of this message");
  const I = f.map((R, N) => ({
    index: N,
    address: R,
    signer: N < a,
    writable: N < a ? N < a - c : N < l - d
  })), $ = w.map((R) => ({
    accountKey: Wo(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), H = (R) => {
    if (R < l) return { source: "static", ...I[R] };
    const N = R - l < y;
    let K = R - l - (N ? 0 : y);
    for (const [T, _] of $.entries()) {
      const x = N ? _.writableIndexes : _.readonlyIndexes;
      if (K < x.length)
        return { source: "lookup", index: R, lookupIndex: T, accountKey: _.accountKey, tableIndex: x[K], writable: N };
      K -= x.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, U = h.map((R, N) => {
    const K = f[R.programIdIndex], T = Array.from(R.accountIndexes, H);
    return {
      index: N,
      programIdIndex: R.programIdIndex,
      programId: K,
      accounts: T,
      dataHex: ny(R.data),
      ...v3(K, T, R.data)
    };
  });
  return M0({
    version: s,
    messageHex: ny(n),
    messageLength: n.length,
    transactionLength: k,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: S, address: r, isFeePayer: S === 0 },
    staticAccountKeys: I,
    recentBlockhash: p,
    instructions: U,
    addressTableLookups: $,
    hasUndecodedContent: $.length > 0 || U.some((R) => R.decoded === null)
  });
}
function kr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function Aa(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ai(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new g("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function Pf(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) Pf(t);
    Object.freeze(e);
  }
  return e;
}
function Of(e, t) {
  if (La(e), t && typeof t == "object") {
    const n = t.release;
    La(n), n && typeof n == "object" && La(n.signingContext);
  }
}
function D0(e) {
  const t = kr(e, "sign request");
  e3(t), Of(t.signingContext, t.context), Mt(t);
  const n = kr(structuredClone(t), "sign request");
  ai(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = kr(n.material, "material");
  ai(r, ["name", "envelope"], "material");
  const i = kr(r.envelope, "envelope");
  ai(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = tf(n.context);
  ai(kr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = Cu(n.scheme);
  } catch {
    throw new g("invalid_payload", "unsupported signing scheme");
  }
  const a = kr(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && sd(a), Pf({
    material: {
      name: Aa(r.name, "material.name"),
      envelope: {
        ciphertext: Aa(i.ciphertext, "envelope.ciphertext"),
        nonce: Aa(i.nonce, "envelope.nonce"),
        wrap_meta: Aa(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function rt() {
  throw new g("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function Ml(e, t, n) {
  Of(e.signingContext, e.context), nf({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && rt();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && rt();
  const o = vt(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? cf(e, o) : void 0;
  s && s.publicKey !== n && rt();
  const a = Mr(e.signingContext);
  if (ai(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Mr(e.signingContext)) {
    const c = s ? Na.hdInputTypes : Na.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Na.ecdsaReturnTypes.includes(f)) || rt();
    const d = kr(r.signingKey, "sign context.release.signingKey");
    ai(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = kr(r.sandboxCohort, "sign context.release.sandboxCohort");
    ai(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== Bu(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== Ee.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && rt();
    const u = l.manifestHash.slice(7);
    X(te(u)) !== u && rt(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && rt();
  }
  if (i) {
    const c = sd(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && rt();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && rt();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || ae(r.signingContext) !== ae(e.signingContext)) && rt();
}
function J3(e) {
  return Of(e.signingContext, e.context), ne(new TextEncoder().encode(Qc(e.context)));
}
function ry(e, t) {
  if (Cu(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === Ru ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === ps ? J("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Wc ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function Q3(e, t) {
  const n = sd(e.signingContext);
  Ml(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = X3(wu(n.messageHex), Ut(t));
  } catch (i) {
    throw i instanceof z0 ? new g("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && rt(), { payload: { kind: "message", messageHex: r.messageHex }, review: z3(r) };
}
function eT(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && rt(), Mr(r)) {
    if (e.scheme !== sc) throw new g("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = x0(r, r.digest, t, n?.bitcoinReturnKeys);
    return Ml(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: ry(e.scheme, t),
      review: V3(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = G6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== ps)
      throw new g("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === ps)
      throw new g("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Wc && e.scheme !== sc)
      throw new g("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = h0(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return Ml(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${ry(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: F3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: j3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...tT(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function tT(e, t) {
  if (e === void 0) return {};
  try {
    const n = O3(e, t);
    return Km(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function K0(e) {
  const t = vt(e.material.envelope), n = Fr(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? cf(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  Z6(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? Q3(e, o) : eT(e, o, r);
  if (r && !Mr(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Br(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && rt(), s.display = `${J("review.field.walletAccount")}: ${a}
${J("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function nT(e) {
  const t = D0(e), { unpacked: n, recordContext: r, content: i } = K0(t), o = J3(t);
  return Pf({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: cf(t, n.recordMetadata) } : {} });
}
async function F0(e, t, n, r = !0) {
  const i = D0(e.request), o = K0(i);
  (!e.verified || ae(e.verified.payload) !== ae(o.content.payload)) && rt();
  const s = await uo(n, t);
  return vc({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), yo([i.context]), r && (o.hd ? await ed({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Mr(i.signingContext) && await j0(o, t, () => {
  })), { request: i, ...o };
}
async function iy(e, t, n) {
  return (await F0(e, t, n)).content;
}
async function j0(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && rt();
  const i = await gn(e.unpacked.sealed, t, r);
  try {
    return q(he.getPublicKey(i, !0)) !== r.publicKey && rt(), n(i);
  } finally {
    i.fill(0);
  }
}
async function oy(e, t, n, r) {
  const i = await F0(e, t, n, !Mr(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (Mr(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new g("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), yo([o.context]);
      const h = hs(p, u, o.scheme);
      return d3(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? ed({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : j0(i, t, f);
  }
  return d ? $E({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? SA(a.sealed, t, c, s.payload.messageHex) : kA(a.sealed, t, c, s.payload.digest, o.scheme);
}
function V0(e, t = e.label) {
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
function rT(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: X(t) } : {}
  };
}
function Dl(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function ci(e, t) {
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
function iT(e) {
  const t = Dl(e, "details");
  if (!Array.isArray(t.rows)) throw new g("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = Dl(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new g("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = ci(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new g("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new g("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => ci(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: ci(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function oT(e) {
  try {
    return Km(e);
  } catch (t) {
    throw new g("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function sT(e) {
  const t = Dl(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new g("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new g("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : te(t.challenge);
  return {
    title: ci(t.title, "prompt.title"),
    subtitle: ci(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: ci(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: iT(t.details) } : {},
    ...t.review !== void 0 ? { review: oT(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: ci(t.label, "prompt.label")
  };
}
const sy = 320, ay = 220, aT = 6e4, cT = 1e3;
function dT(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < sy || e.frameHeight < ay)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > aT && n.push("parent frame visibility is stale"), (r.frameWidth < sy || r.frameHeight < ay) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function cy(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Zr(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Hi(e) {
  const t = Zr(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function Gd(e) {
  return typeof e == "boolean" ? e : void 0;
}
function lT(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function uT(e) {
  if (!e) return;
  const t = cy(e.value);
  if (!t) return;
  const n = cy(t.frame) ?? t, r = Zr(n.frameWidth) ?? Zr(n.width), i = Zr(n.frameHeight) ?? Zr(n.height), o = Zr(n.intersectionRatio), s = Gd(n.visibleByIntersectionObserver) ?? Gd(n.isVisible) ?? Gd(n.visible), a = Zr(n.opacity), c = lT(n.pointerEvents), d = Hi(t.sampledAt) ?? Hi(t.measuredAt) ?? Hi(t.timestamp) ?? Hi(n.sampledAt) ?? Hi(n.measuredAt) ?? Hi(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + cT))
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
function ot(e) {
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
    parent: uT(e.parentSurface?.())
  }), c = (h) => {
    const w = a(), y = dT(w, { requireFocus: h });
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
function q0(e) {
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
async function fT(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await ui(t, e.vmk, n);
    return { envelope: fi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function pT(e) {
  const t = Jn(e.curve), n = xA(t);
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
      addresses: t === "ed25519" ? { solana: fc(n.publicKey) } : Br(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function Bf(e) {
  return (e?.kind ?? "static") === "static";
}
function hT(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: tf(n.context)
  };
}
function W0(e) {
  const t = e[0]?.context.display;
  if (!t) throw new g("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = hh(e[0].context), r = dy(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (hh(s.context) !== n)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (dy(s.context) !== r)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = vt(s.material.envelope), c = a?.kind ?? "static";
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
function dy(e) {
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  return ae({ agent: e.agent, grantId: e.grantId });
}
async function yT(e) {
  if (e.items.length === 0) throw new g("invalid_payload", "approveRelease requires at least one item");
  const t = W0(e.items), n = await uo(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    vc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  yo(r, e.now);
  const i = await CE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    vc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), yo(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = vt(a.material.envelope);
    if (!Bf(d)) throw new g("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await vA(
        c,
        e.vmk,
        RE(a.context),
        Fr(a.material.name, d),
        await BE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ms(r, o), { blindBoxes: s };
}
const ly = "vault-signing-policy-downgrade", wT = `avibe:vault:signing-policy-downgrade:v1
`, Fi = 65536, gT = /^[A-Za-z0-9_-]{1,80}$/, uy = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function de(e) {
  throw new g("policy_context_invalid", e);
}
function Er(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && de(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && de(`${n} has missing or unknown fields`), r;
}
function Kl(e, t) {
  return (typeof e != "string" || e.length === 0) && de(`${t} must be a nonempty string`), e;
}
function Zd(e, t) {
  return (typeof e != "string" || !gT.test(e)) && de(`${t} is not a valid ID`), e;
}
function _r(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && de("noncanonical policy base64");
  const r = te(e);
  return (r.length < t || r.length > n || X(r) !== e) && de("policy base64 length or padding is invalid"), r;
}
const mT = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function bT(e) {
  let t = 0n;
  for (const i of e) {
    const o = mT.indexOf(i);
    o < 0 && de("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const fy = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function py(e, t, n) {
  (!e.startsWith(`bc1${fy[t]}`) || e.length !== (n === 20 ? 42 : 62)) && de("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = fy.indexOf(c);
    return d < 0 && de("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && de("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return vl("bc", t, a) !== e && de("invalid witness address checksum"), a;
}
function vT(e, t) {
  if (e === null) return null;
  const n = Kl(e, `addresses.${t}`);
  if (n.length > 128 && de("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${ym(n.slice(2))}` !== n) && de("noncanonical EIP-55 address");
  else if (t === "btc_segwit") py(n, 0, 20);
  else if (t === "btc_taproot") py(n, 1, 32);
  else {
    const r = bT(n);
    t === "solana" ? (r.length !== 32 || Wo(r) !== n) && de("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || pm(r.slice(0, 21)) !== n) && de("invalid mainnet P2PKH address");
  }
  return n;
}
function xT(e) {
  return wT + ae(e);
}
function G0(e) {
  return ne(new TextEncoder().encode(xT(e)));
}
function $r(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || de("invalid policy expiry"), n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new g("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Z0(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Fi) && de("policy context exceeds its size bound"), Mt(e);
    const o = Er(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== ly) && de("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && de("policy origin or RP does not match this sandbox");
    const s = Kl(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && de("policy expiry must be an exact UTC millisecond date"), _r(o.nonce, 32, 32);
    const c = Er(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && de("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && de("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && de("invalid identity digest");
    const d = Er(c.addresses, uy, "addresses"), l = Object.fromEntries(uy.map((y) => [y, vT(d[y], y)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && de("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && de("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && de("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && de("ordinary keys cannot carry an HD account");
      const y = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !y && !m && de("invalid ordinary key address set"), y && c.protection === "protected" && !l3(r) && de("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Er(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && de("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && de("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((y) => {
      const m = Er(y, ["factorId", "credentialId"], "factor"), v = Zd(m.factorId, "factorId");
      _r(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && de("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: ly,
      challengeId: Zd(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: Zd(c.secretId, "secretId"),
        name: Kl(c.name, "name"),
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
    return new TextEncoder().encode(ae(w)).length > Fi && de("policy context exceeds its UTF-8 size bound"), $r(w, n), w;
  } catch (i) {
    if (i instanceof g) throw i;
    de("policy context is not canonical JSON");
  }
}
function kT(e, t) {
  return Z0(Er(e, ["context"], "payload").context, t);
}
function ST(e) {
  const t = $r(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(G0(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array(_r(r.credentialId, 1, 1023)).buffer }))
  };
}
function hy(e) {
  return X(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Fl(e, t) {
  try {
    const n = Er(e, ["id", "rawId", "type", "response"], "assertion"), r = _r(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== hy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && de("assertion does not identify a frozen factor");
    const i = Er(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = _r(i.clientDataJSON, 1, Fi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== hy(G0(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && de("assertion client data does not bind this policy context");
    const a = _r(i.authenticatorData, 37, Fi), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && de("assertion RP or UP/UV flags are invalid"), _r(i.signature, 1, Fi), i.userHandle !== null && _r(i.userHandle, 0, Fi), $r(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "policy_context_invalid" ? n : new g("authorization_result_invalid", "invalid policy assertion");
  }
}
async function AT(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: ST(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Fl(To(n), e);
}
const yy = "vault-standard-reveal", ET = `avibe:vault:standard-reveal:v1
`, ji = 65536, _T = 128, IT = /^[A-Za-z0-9_-]{1,80}$/, TT = /^[0-9a-f]{64}$/, PT = /[\u0000-\u001f\u007f]/;
function Ue(e) {
  throw new g("standard_reveal_context_invalid", e);
}
function eo(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ue(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ue(`${n} has missing or unknown fields`), r;
}
function Yd(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || PT.test(e)) && Ue(`${t} must be a valid nonempty label`), e;
}
function Xd(e, t) {
  return (typeof e != "string" || !IT.test(e)) && Ue(`${t} is not a valid ID`), e;
}
function Ir(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ue("noncanonical base64");
  const r = te(e);
  return (r.length < t || r.length > n || X(r) !== e) && Ue("base64 length or padding is invalid"), r;
}
function OT(e) {
  return ET + ae(e);
}
function Y0(e) {
  return ne(new TextEncoder().encode(OT(e)));
}
function bn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ue("invalid reveal expiry"), n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new g("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function X0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ji) && Ue("reveal context exceeds its size bound"), Mt(e);
    const i = eo(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== yy) && Ue("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ue("reveal origin or RP does not match this sandbox");
    const o = Yd(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Ue("reveal expiry must be an exact UTC millisecond date"), Ir(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !TT.test(i.recipientPublicKeySha256)) && Ue("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = eo(i.target, ["secretId", "name", "fields"], "target"), c = Xd(a.secretId, "target.secretId"), d = Yd(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > _T) && Ue("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = Yd(y, `target.fields[${m}]`, 128);
      return v <= l && Ue("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ue("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = eo(y, ["factorId", "credentialId"], "factor"), v = Xd(m.factorId, "factorId");
      Ir(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Ue("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: yy,
      challengeId: Xd(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(ae(w)).length > ji && Ue("reveal context exceeds its UTF-8 size bound"), bn(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Ue("reveal context is not canonical JSON");
  }
}
function BT(e, t) {
  return X0(eo(e, ["context"], "payload").context, t);
}
function RT(e) {
  const t = bn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Y0(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Ir(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function wy(e) {
  return X(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function jl(e, t) {
  try {
    const n = eo(e, ["id", "rawId", "type", "response"], "assertion"), r = Ir(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== wy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ue("assertion does not identify a frozen factor");
    const i = eo(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Ir(i.clientDataJSON, 1, ji), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== wy(Y0(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Ue("assertion client data does not bind this reveal context");
    const a = Ir(i.authenticatorData, 37, ji), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Ue("assertion RP or UP/UV flags are invalid"), Ir(i.signature, 1, ji), i.userHandle !== null && Ir(i.userHandle, 0, ji), bn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_reveal_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function CT(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: RT(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return jl(To(n), e);
}
const gy = "vault-standard-upgrade", $T = `avibe:vault:standard-upgrade:v1
`, Vi = 65536, J0 = 128, UT = 300 * 1e3, HT = /^[A-Za-z0-9_-]{1,80}$/, LT = /^[0-9a-f]{64}$/, NT = /[\u0000-\u001f\u007f]/, zT = /^[A-Za-z_][A-Za-z0-9_]*$/, Q0 = /^[a-z][a-z0-9_]{0,63}$/;
let Me = null;
const vo = /* @__PURE__ */ new Map();
let Dr = 0;
function Li(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade session cancelled", !0);
}
function qn(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Me === e && (Me = null), vo.get(e.id) === e && vo.delete(e.id);
  }
}
function Rf(e = "upgrade session cancelled") {
  for (const t of [...vo.values()])
    qn(t, e);
}
Xc((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Me && (Me.unlockingWrapMeta === null || !Lr(Me.unlockingWrapMeta, e.wrapMeta)) && (n = !0, qn(Me, "vault root changed"));
    for (const r of [...vo.values()])
      (!r.authorized || !Lr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, qn(r, "vault root changed"));
    n && (Dr += 1);
    return;
  }
  Dr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Me && qn(Me, t), Rf(t);
});
function Pe(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function vn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Pe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Pe(`${n} has missing or unknown fields`), r;
}
function rs(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || NT.test(e)) && Pe(`${t} must be a valid nonempty label`), e;
}
function hi(e, t) {
  return (typeof e != "string" || !HT.test(e)) && Pe(`${t} is not a valid ID`), e;
}
function _t(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Pe("noncanonical base64");
  const r = te(e);
  return (r.length < t || r.length > n || X(r) !== e) && Pe("base64 length or padding is invalid"), r;
}
function MT(e) {
  return $T + ae(e);
}
function Cf(e) {
  return ne(new TextEncoder().encode(MT(e)));
}
function Qt(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Pe("invalid upgrade expiry"), n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ev(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Vi) && Pe("upgrade context exceeds its size bound"), Mt(e);
    const i = vn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== gy) && Pe("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Pe("upgrade origin or RP does not match this sandbox");
    const o = rs(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Pe("upgrade expiry must be an exact UTC millisecond date"), _t(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !LT.test(i.recipientPublicKeySha256)) && Pe("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = vn(i.target, ["secretId", "name", "fields"], "target"), c = hi(a.secretId, "target.secretId"), d = rs(a.name, "target.name", 256);
    zT.test(d) || Pe("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > J0) && Pe("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = rs(y, `target.fields[${m}]`, 64);
      return Q0.test(v) || Pe(`target.fields[${m}] is not a valid field name`), v <= l && Pe("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Pe("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = vn(y, ["factorId", "credentialId"], "factor"), v = hi(m.factorId, "factorId");
      _t(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Pe("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: gy,
      challengeId: hi(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(ae(w)).length > Vi && Pe("upgrade context exceeds its UTF-8 size bound"), Qt(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Pe("upgrade context is not canonical JSON");
  }
}
function DT(e, t, n = Date.now()) {
  const r = vn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = hi(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = ev(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function KT(e) {
  const t = vn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = hi(t.upgradeSessionId, "upgradeSessionId"), r = hi(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > J0)
    throw new g("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = vn(o, ["field", "name", "blindBox"], `items[${s}]`), c = rs(a.field, `items[${s}].field`, 64);
    Q0.test(c) || Pe(`items[${s}].field is invalid`);
    const d = rs(a.name, `items[${s}].name`, 320), l = vn(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== lo)
      throw new g("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return _t(l.enc, 32, 32), _t(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: lo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function FT(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: hi(t.upgradeSessionId, "upgradeSessionId") };
}
function my(e) {
  const t = vn(e, ["credentialId", "prfSalt"], "prfUnlock");
  return _t(t.credentialId, 1, 1023), _t(t.prfSalt, 16, 128), {
    credentialId: t.credentialId,
    prfSalt: t.prfSalt
  };
}
function Vl(e) {
  return X(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function jT(e) {
  const t = Qt(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Cf(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(_t(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function is(e, t) {
  try {
    const n = vn(e, ["id", "rawId", "type", "response"], "assertion"), r = _t(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Vl(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Pe("assertion does not identify a frozen factor");
    const i = vn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = _t(i.clientDataJSON, 1, Vi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Vl(Cf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Pe("assertion client data does not bind this upgrade context");
    const a = _t(i.authenticatorData, 37, Vi), c = ne(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Pe("assertion RP or UP/UV flags are invalid"), _t(i.signature, 1, Vi), i.userHandle !== null && _t(i.userHandle, 0, Vi), Qt(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function VT(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: jT(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: is(To(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = Qt(e), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = _t(n.prfSalt, 16, 128), s = await yc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    Cf(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: is(s.assertion, e),
      prfOutput: X(s.prfOutput),
      prfSalt: X(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function qT(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function WT(e) {
  const t = { name: e.name, kind: "static" }, n = await ui(e.plaintext, e.vmk, t), r = fi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = vt(i);
    if (o = await gn(
      s.sealed,
      e.vmk,
      Fr(e.name, s.recordMetadata)
    ), !qT(o, e.plaintext))
      throw new g("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof g && s.code === "upgrade_self_verify_failed" ? s : new g("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function GT() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${Vl(e)}`;
}
function Oc(e = "upgrade session cancelled") {
  Me && qn(Me, e);
}
function Ns() {
  Dr += 1, Oc("vault locked"), Rf("vault locked");
}
async function ZT(e = Date.now()) {
  const t = ++Dr;
  Oc("upgrade session superseded");
  const n = await cm();
  if (Dr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Oc("upgrade session superseded");
  const r = GT();
  return Me = {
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
function zs(e, t = Date.now()) {
  if (!Me || Me.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Me.createdAt > UT)
    throw Dr += 1, qn(Me, "upgrade session expired"), new g("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Me;
}
function YT(e, t = Date.now()) {
  return zs(e, t).controller.signal;
}
async function XT(e, t, n, r = Date.now()) {
  const i = zs(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ea(e, t, n = Date.now()) {
  const r = zs(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function JT(e, t, n, r = Date.now()) {
  const i = zs(e, r);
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
async function QT(e) {
  const t = zs(e.upgradeSessionId, e.now);
  Me = null, vo.set(t.id, t);
  try {
    Li(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!Lr(e.wrapMeta, n.wrapMeta))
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
      Li(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw Li(t), u;
        }
        Li(t);
        const l = await WT({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        Li(t), a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return Li(t), { envelopes: a };
  } finally {
    qn(t, "upgrade session completed");
  }
}
function tv(e) {
  if (e === void 0) {
    Dr += 1, Oc("upgrade session cancelled"), Rf("upgrade session cancelled");
    return;
  }
  const t = Me && Me.id === e ? Me : null, n = vo.get(e) ?? null;
  !t && !n || (Dr += 1, t && qn(t, "upgrade session cancelled"), n && n !== t && qn(n, "upgrade session cancelled"));
}
const Bc = "vault-passkey-rotate-authorize", e8 = `avibe:vault:passkey-rotate:v1
`, t8 = "vault-passkey-rotate-verify", n8 = `avibe:vault:passkey-rotate-verify:v1
`, r8 = `avibe:vault:passkey-rotate-context:v1
`, i8 = "avibe:vault:passkey-rotate-proof:v1", nv = 300 * 1e3, rv = 30 * 1e3, jr = new TextEncoder(), Xt = 65536, by = /^[0-9a-f]{64}$/, to = /^[A-Za-z0-9_-]{16,128}$/, vy = /^[A-Za-z0-9_-]{1,128}$/, ql = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function le(e) {
  throw new g("invalid_payload", e);
}
function Zn(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof g) throw t;
    le("invalid passkey rotation payload");
  }
}
function ge(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || ql.test(e) || n && !n.test(e)) && le("invalid passkey rotation field"), e;
}
function xo(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && le("expected a plain object"), e;
}
function yt(e, t, n = []) {
  const r = xo(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && le("missing or unexpected rotation fields"), r;
}
function Bo(e, t = Xt) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && le("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || ql.test(o)) && le("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && le("invalid rotation array") : xo(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (ql.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && le("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), Mt(e);
  const i = JSON.stringify(e);
  return jr.encode(i).length > t && le("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Ms(e) {
  (e.length > Xt || jr.encode(e).length > Xt) && le("rotation JSON exceeds byte limit");
  const t = xo(Bo(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && le("duplicate rotation field"), t;
}
function We(e, t, n = t) {
  const r = ge(e, Math.ceil(n / 3) * 4), i = te(r);
  return (i.length < t || i.length > n || X(i) !== r) && le("invalid base64 field"), i;
}
function xy(e) {
  return X(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function $f(e) {
  const t = ge(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && le("mixed user handle alphabets");
  const n = te(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = X(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && le("invalid user handle"), n;
}
function Uf(e) {
  const t = yt(Bo(e), ["daemon"]), { verificationKeys: n } = yt(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && le("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = yt(i, ["alg", "keyId", "publicKey"]), s = ge(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(s)) && le("invalid daemon key"), r.add(s);
    const a = ge(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(a) ? De(a.replace(/^0x/, "")) : We(a, 32), d = pt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && le("invalid daemon key point");
  }
  return t;
}
function Rc(e, t) {
  const n = ct(Ms(e));
  yt(n, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), n.scheme !== void 0 && n.scheme !== us && le("unexpected wrap scheme"), n.copies.length !== 1 && le("rotation requires exactly one VMK copy");
  const r = yt(n.copies[0], ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  if ((r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256") && le("unexpected VMK copy"), We(r.credential_id, 1, 1023), We(r.nonce, 12), We(r.wrapped, 48), We(r.prf_salt, 32), n.rp_id !== void 0 && ge(n.rp_id, 253), n.vault_user_handle !== void 0 && (t ? $f(n.vault_user_handle) : ge(n.vault_user_handle, 256)), n.root_meta !== void 0) {
    const i = yt(n.root_meta, ["v", "nonce", "ciphertext"]);
    i.v !== 1 && le("invalid root metadata box"), We(i.nonce, 12), We(i.ciphertext, 16, Xt);
  }
  return n;
}
function Wl(e) {
  return Zn(() => {
    const t = ct(Ms(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return q(ne(jr.encode(ae(t))));
  });
}
function Hf(e) {
  const { daemonSignature: t, ...n } = e;
  return ae(n);
}
function iv(e) {
  return ne(jr.encode(e8 + Hf(e)));
}
function ov(e) {
  return ne(jr.encode(n8 + Hf(e)));
}
async function sv(e, { rotationId: t, serverNonce: n, newWrapMeta: r }) {
  e.length !== 32 && le("invalid VMK length");
  const i = Zn(() => (Ms(r), Rc(Hu(r), !0))), o = ae({ domain: i8, rotationId: t, serverNonce: n, newWrapMeta: i }), s = await crypto.subtle.importKey("raw", e, { name: "HMAC", hash: "SHA-256" }, !1, ["sign"]);
  return q(new Uint8Array(await crypto.subtle.sign("HMAC", s, jr.encode(o))));
}
function Lf(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new g("context_expired", "passkey rotation expired", !0);
}
function Ht(e, t = Date.now(), n = nv) {
  const r = Date.parse(e);
  return Lf(r, t), Math.min(n, r - t);
}
function av(e, t, n, r) {
  const i = yt(Bo(e), [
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
    ...n === Bc ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], ["daemonSignature"]);
  (i.v !== 1 || i.purpose !== n || ge(i.rpId, 253) !== t.hostname || ge(i.origin, 512) !== t.origin) && le("rotation purpose, version, origin or RP mismatch"), ge(i.vaultHost, 256), ge(i.rotationId, 128, to), ge(i.challengeId, 128, vy), to.test(ge(i.nonce, 128)) || We(i.nonce, 32);
  const o = Date.parse(ge(i.expiresAt, 32));
  if ((!Number.isFinite(o) || new Date(o).toISOString() !== i.expiresAt) && le("invalid rotation expiry"), Lf(o, r), (typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < 1) && le("rotation requires a protected record"), ge(i.oldRootSha256, 64, by), i.daemonSignature !== void 0) {
    const a = yt(i.daemonSignature, ["alg", "keyId", "value"]);
    a.alg !== "ed25519" && le("invalid daemon signature algorithm"), ge(a.keyId, 256), ge(a.value, 130);
  }
  function s(a) {
    const c = yt(a, ["factorId", "credentialId"]);
    return ge(c.factorId, 128, vy), We(c.credentialId, 1, 1023), c.credentialId;
  }
  return n === Bc ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && le("invalid factor set"), (new Set(i.factors.map(s)).size !== i.factors.length || new Set(i.factors.map((a) => a.factorId)).size !== i.factors.length) && le("duplicate rotation factor")) : (s(i.factor), ge(i.serverNonce, 128, to), ge(i.newRootSha256, 64, by) === i.oldRootSha256 && le("rotation requires a different root")), i;
}
function Nf(e, t, n = Date.now()) {
  return Zn(() => {
    const r = yt(e, ["context", "wrapMeta"]), i = av(r.context, t, Bc, n), o = ge(r.wrapMeta, Xt), s = Rc(o, !1);
    return (s.rp_id !== void 0 && s.rp_id !== t.hostname || Wl(o) !== i.oldRootSha256 || !i.factors.some((a) => a.credentialId === s.copies[0].credential_id)) && le("old rotation root mismatch"), { context: i, wrapMeta: o };
  });
}
function cv(e) {
  return Zn(() => {
    const t = yt(Bo(e), ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"], ["rootMetadata"]);
    return ge(t.rotationId, 128, to), ge(t.serverNonce, 128, to), $f(t.vaultUserHandle), xo(t.authzRegistrationOptions), t.rootMetadata !== void 0 && Uf(t.rootMetadata), t;
  });
}
function zf(e, t, n = Date.now()) {
  return Zn(() => {
    const r = yt(e, ["context", "stagedNewWrapMeta", "sampleRecord"]), i = av(r.context, t, t8, n), o = ge(r.stagedNewWrapMeta, Xt), s = Rc(o, !0);
    (s.rp_id !== t.hostname || Wl(o) !== i.newRootSha256 || s.copies[0].credential_id !== i.factor.credentialId) && le("staged rotation root mismatch");
    const a = yt(r.sampleRecord, ["name", "ciphertext", "nonce", "wrap_meta"]), c = {
      name: ge(a.name, 321, /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/),
      ciphertext: ge(a.ciphertext, 15e5),
      nonce: ge(a.nonce, 16),
      wrap_meta: ge(a.wrap_meta, Xt)
    };
    We(c.nonce, 12), We(c.ciphertext, 16, 1024 * 1024 + 16);
    const d = Ms(c.wrap_meta), l = vt(c);
    We(l.sealed.dek_nonce, 12), We(l.sealed.wrapped_dek, 48);
    const u = Rc(l.vmkWrapMeta, !1);
    return (Wl(l.vmkWrapMeta) !== i.oldRootSha256 || u.rp_id && u.rp_id !== t.hostname || u.root_meta && !s.root_meta || u.copies[0].credential_id === i.factor.credentialId || ae(d.record_meta) !== ae(l.recordMetadata)) && le("invalid rotation sample or root transition"), { context: i, stagedNewWrapMeta: o, sampleRecord: c };
  });
}
function dv(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function lv(e, t, n) {
  try {
    const r = Bo(e, Xt * 4);
    yt(r, ["type", "id", "rawId", "response"]);
    const i = yt(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Ms(new TextDecoder("utf-8", { fatal: !0 }).decode(We(i.clientDataJSON, 1, Xt))), s = t.purpose === Bc ? iv(t) : ov(t), a = We(i.authenticatorData, 37, Xt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== xy(We(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== xy(s) || (a[32] & 5) !== 5 || !qi(a.subarray(0, 32), ne(jr.encode(t.rpId)))) && le("rotation assertion binding mismatch"), We(i.signature, 1, Xt), i.userHandle !== null && We(i.userHandle, 1, 64), r;
  } catch {
    throw new g("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function uv(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await uo(t, n);
    if (!i && !r) return null;
    if (i && r && um({
      rootMetadata: Uf(i),
      keyId: r.keyId,
      signature: r.value,
      message: r8 + Hf(e)
    })) return i;
  } catch {
  }
  throw new g("context_signature_invalid", "rotation daemon signature is invalid");
}
let tn = null, Cc = 0;
function no(e, t) {
  tn === e && (tn = null), clearTimeout(e.timer), e.oldVmk?.fill(0), e.oldVmk = null, e.controller.abort(new g("authorization_cancelled", t, !0));
}
function Yn(e = "passkey rotation cancelled") {
  ++Cc, tn && no(tn, e);
}
Xc(() => Yn("vault lifecycle reset"));
function fv() {
  return tn !== null;
}
function zn(e, t = Date.now()) {
  if (tn !== e || e.controller.signal.aborted)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw no(e, "passkey rotation expired"), new g("context_expired", "passkey rotation expired", !0);
}
function Ds(e, t) {
  const n = tn;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new g("rotation_session_invalid", "no matching authorized rotation", !0);
  return zn(n, t), n;
}
function pv(e) {
  return Ds(e).controller.signal;
}
function o8(e, t) {
  return Ds(e, t).vaultHost;
}
function s8(e, t = Date.now()) {
  const n = Ds(e, t);
  return Math.max(1, n.expiresAtMs - t);
}
function Gl(e, t) {
  const n = Zn(() => $f(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = te(r);
    } catch {
    }
  if (r && (r === t || qi(jr.encode(r), n)) || i && qi(i, n) || e.oldUserId && qi(te(e.oldUserId), n))
    throw new g("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function hv(e, t) {
  const n = e.existingRootMeta;
  if (t === void 0) return n;
  if (!n) return Zn(() => Uf(t));
  if (ae(Zn(() => Bo(t))) !== ae(n))
    throw new g("root_metadata_immutable", "rotation must preserve existing root metadata");
  return n;
}
function Jd(e, t) {
  const n = Ds(e.rotationId, t);
  hv(n, e.rootMetadata), Gl(n, e.vaultUserHandle);
  const r = e.authzRegistrationOptions, i = Object.hasOwn(r, "webauthn") ? xo(r.webauthn) : r;
  Gl(n, ge(xo(i.user).id, 88));
}
async function a8(e) {
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r } = Nf(
    { context: e.context, wrapMeta: e.wrapMeta },
    dv(e.context),
    t
  ), i = ct(r), o = i.copies[0].credential_id, s = lv(e.assertion, n, o), a = {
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
    expiresAtMs: Math.min(t + nv, Date.parse(n.expiresAt))
  }, c = new Uint8Array(e.prfOutput), d = tn;
  ++Cc, tn = a, d && no(d, "rotation superseded");
  try {
    zn(a, e.now), a.timer = setTimeout(() => no(a, "passkey rotation expired"), a.expiresAtMs - (e.now ?? Date.now()));
    const l = await Os(r, { kind: "passkey", prfOutput: c, prfSalt: e.prfSalt });
    return a.oldVmk = l, zn(a, e.now), a.existingRootMeta = await uv(n, r, l), zn(a, e.now), a.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: s };
  } catch (l) {
    throw no(a, "rotation authorization failed"), l;
  } finally {
    c.fill(0);
  }
}
async function c8(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = tn?.phase === "authorized" ? tn : null;
  let d;
  try {
    const l = Ds(t, a);
    l.phase = "creating";
    const u = l.oldVmk;
    Gl(l, r), ge(n, 128, to);
    const f = e.createdCredential.credentialId;
    Zn(() => We(f, 1, 1023)), (i !== l.rpId || f === l.oldCredentialId) && le("replacement credential or RP mismatch");
    const p = hv(l, e.rootMetadata), h = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: f }, w = await tm(u, [h]);
    zn(l, a);
    let y = nm(w, { rpId: i, vaultUserHandle: r });
    if (p) {
      const v = await im(u, p, y);
      zn(l, a), y = om(y, v);
      const k = await uo(y, u);
      zn(l, a), ae(k) !== ae(p) && le("replacement metadata did not authenticate");
    }
    d = await Os(y, h), zn(l, a), qi(d, u) || le("replacement VMK did not authenticate"), d.fill(0);
    const m = await sv(u, { rotationId: t, serverNonce: n, newWrapMeta: y });
    return zn(l, a), { rotationId: t, newWrapMeta: y, tag1: m };
  } finally {
    c && no(c, "rotation creation finished"), d?.fill(0), o.fill(0);
  }
}
async function d8(e) {
  if (fv())
    throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Cc, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = zf({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, dv(e.context), e.now), o = lv(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== Cc) throw new g("authorization_cancelled", "rotation verification cancelled", !0);
    Lf(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c;
  try {
    c = await Os(r, { kind: "passkey", prfOutput: a, prfSalt: e.prfSalt }), s(), await uv(n, r, c), s();
    const d = vt(i), l = Fr(i.name, d.recordMetadata), u = await zu(d.sealed, c, l);
    try {
      s();
    } finally {
      u.fill(0);
    }
    const { rotationId: f, challengeId: p, serverNonce: h } = n, w = await sv(c, { rotationId: f, serverNonce: h, newWrapMeta: r });
    return s(), { rotationId: f, challengeId: p, assertion: o, tag2: w };
  } finally {
    c?.fill(0), a.fill(0);
  }
}
function za(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "reveal material must be an object");
  return e;
}
function _a(e) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function $c(e) {
  return e && typeof e == "object" && (Object.values(e).forEach($c), Object.freeze(e)), e;
}
function l8(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return Mt(t), q(ne(new TextEncoder().encode(ae(t))));
}
function yv(e) {
  nf({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== l8(e.material.envelope))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const u8 = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), f8 = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), p8 = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function Qd(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new g("invalid_payload", `${n} has unknown fields`);
}
function h8(e) {
  Mt(e);
  const t = za(structuredClone(e));
  Qd(t, u8, "reveal request");
  const n = za(t.material);
  if (Qd(n, f8, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new g("invalid_payload", "reveal material kind must be static");
  const r = za(n.envelope);
  Qd(r, p8, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new g("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = $c({
    material: { name: _a(n.name), envelope: {
      ciphertext: _a(r.ciphertext),
      nonce: _a(r.nonce),
      wrap_meta: _a(r.wrap_meta)
    } },
    context: tf(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return yv(o), o;
}
const Zl = 128, y8 = /^[A-Za-z_][A-Za-z0-9_]*$/, wv = /^[a-z][a-z0-9_]{0,63}$/;
function w8(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!y8.test(n) || r !== null && !wv.test(r))
    throw new g("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function g8(e) {
  Mt(e);
  const t = za(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new g("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > Zl)
    throw new g("invalid_payload", `reveal items must hold 1 to ${Zl} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !wv.test(i)))
    throw new g("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = h8(c), l = w8(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new g("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new g("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), $c({ ...d, field: l.field });
  });
  return $c({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const ky = 30, Sy = 6, Ay = 300, m8 = 512, b8 = 4096;
function v8(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function x8(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function Ey(e) {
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
      const u = x8(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > m8) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function k8(e) {
  if (e.length > b8) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? v8(d) : "SHA-1", u = a.get("digits");
    let f = Sy;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = a.get("period");
    let h = ky;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > Ay)
        throw new Error(`TOTP period must be between 1 and ${Ay} seconds`);
      h = w;
    }
    return {
      secret: Ey(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: Ey(t),
    algorithm: "SHA-1",
    digits: Sy,
    period: ky
  };
}
function S8(e) {
  e?.secret.fill(0);
}
function A8(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function el(e, t) {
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
const E8 = "••••••••";
function Ia(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function _8(e) {
  return at(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Ia(t);
      if (e.abortSignal?.aborted) throw Ia(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), a = go(
        s ? "plaintext.totpTitle" : "plaintext.title",
        Re(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = kc();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ee(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, h = !1;
      const w = /* @__PURE__ */ new Set(), y = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const k = document.createElement("div");
        k.className = "secret-row";
        const S = v.label ?? J("plaintext.valueLabel"), I = document.createElement("span");
        I.className = "secret-row-label", I.textContent = S;
        const $ = document.createElement("div");
        if ($.className = "secret-row-actions", v.fieldType === "totp") {
          const T = document.createElement("div");
          T.className = "secret-row-totp";
          let _ = null;
          try {
            _ = k8(y(v)), n.push(_);
          } catch {
            _ = null;
          } finally {
            v.value.fill(0);
          }
          const x = Ct("plaintext.copy");
          if (x.classList.add("secondary", "secret-row-button"), x.setAttribute("aria-label", J("plaintext.copyRow", { label: S })), _) {
            const b = _, A = document.createElement("span");
            A.className = "secret-row-totp-code";
            const O = document.createElement("span");
            O.className = "secret-row-totp-timer", T.append(A, O);
            let E = null, P = null, B = null, C = null, L = "", M = -1;
            i.push(() => {
              E = null, P = null, B = null, C = null;
            });
            const z = (D) => {
              const G = Math.floor(D / b.period);
              return E && E.counter === G && D < E.expiresAtUnix ? E : P && P.counter === G && D < P.expiresAtUnix ? (E = P, P = null, E) : null;
            }, F = (D, G) => {
              if (p) return;
              D.code !== L && (L = D.code, A.textContent = A8(D.code));
              const Z = Math.max(1, D.expiresAtUnix - G);
              Z !== M && (M = Z, O.textContent = J("plaintext.totpCountdown", { seconds: Z }), Z <= 5 ? O.classList.add("secret-row-totp-timer-urgent") : O.classList.remove("secret-row-totp-timer-urgent"));
              const ce = D.counter + 1;
              !P && C !== ce && (C = ce, el(b, D.expiresAtUnix).then(
                (se) => {
                  p || (P = { counter: ce, code: se.code, expiresAtUnix: se.expiresAtUnix });
                },
                () => {
                  C === ce && (C = null);
                }
              ));
            }, j = () => {
              if (p) return;
              const D = Math.floor(Date.now() / 1e3), G = z(D);
              if (G) {
                F(G, D);
                return;
              }
              const Z = Math.floor(D / b.period);
              B !== Z && (B = Z, el(b, D).then((ce) => {
                p || (E = { counter: Z, code: ce.code, expiresAtUnix: ce.expiresAtUnix }, P = null, C = null, F(E, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (B === Z && (B = null), A.textContent = "", O.textContent = J("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let W = !v.prepareCopy;
            f.push({ node: x, reset: () => {
              ee(x, "plaintext.copy"), x.setAttribute("aria-label", J("plaintext.copyRow", { label: S }));
            } }), x.addEventListener("click", () => {
              if (p || h) return;
              h = !0, x.disabled = !0;
              const D = new AbortController();
              w.add(D);
              const G = () => {
                if (!(D.signal.aborted || p)) {
                  v.prepareCopy && (W = !1);
                  for (const ce of f) ce.reset();
                  ee(x, "plaintext.copied"), x.setAttribute("aria-label", J("plaintext.copiedRow", { label: S })), l(null);
                }
              };
              let Z;
              if (v.prepareCopy && !W)
                Z = v.prepareCopy(D.signal).then(() => {
                  D.signal.aborted || p || (W = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: S })));
                });
              else {
                const ce = z(Math.floor(Date.now() / 1e3));
                ce ? Z = u(ce.code).then(G) : Z = el(b, Math.floor(Date.now() / 1e3)).then((se) => {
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
            const b = document.createElement("span");
            b.className = "secret-row-totp-invalid", b.textContent = J("plaintext.totpInvalid"), T.append(b), x.disabled = !0;
          }
          $.append(x), k.append(I, T, $), c.append(k);
          continue;
        }
        const H = document.createElement("pre");
        H.className = "secret-row-value plaintext";
        let U = o;
        const R = () => {
          if (H.textContent = "", U) {
            H.textContent = y(v), H.classList.remove("secret-row-hidden");
            return;
          }
          const T = document.createElement("span");
          T.setAttribute("aria-hidden", "true"), T.textContent = E8;
          const _ = document.createElement("span");
          _.className = "secret-row-spoken", _.textContent = J("plaintext.hiddenValue"), H.append(T, _), H.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const T = Ct("plaintext.show");
          T.classList.add("secondary", "secret-row-button"), T.setAttribute("aria-label", J("plaintext.showRow", { label: S })), T.addEventListener("click", () => {
            p || (U = !U, R(), ee(T, U ? "plaintext.hide" : "plaintext.show"), T.setAttribute("aria-label", J(U ? "plaintext.hideRow" : "plaintext.showRow", { label: S })));
          }), $.append(T);
        }
        const N = Ct("plaintext.copy");
        N.classList.add("secondary", "secret-row-button"), N.setAttribute("aria-label", J("plaintext.copyRow", { label: S }));
        let K = !v.prepareCopy;
        f.push({ node: N, reset: () => {
          ee(N, "plaintext.copy"), N.setAttribute("aria-label", J("plaintext.copyRow", { label: S }));
        } }), N.addEventListener("click", () => {
          if (p || h) return;
          h = !0, N.disabled = !0;
          const T = new AbortController();
          w.add(T), (v.prepareCopy && !K ? v.prepareCopy(T.signal).then(() => {
            T.signal.aborted || p || (K = !0, l(o ? "plaintext.copyReady" : Ve("plaintext.copyReadyRow", { label: S })));
          }) : u(y(v)).then(() => {
            if (!(T.signal.aborted || p)) {
              v.prepareCopy && (K = !1);
              for (const x of f) x.reset();
              ee(N, "plaintext.copied"), N.setAttribute("aria-label", J("plaintext.copiedRow", { label: S })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !T.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(T), h = !1, p || (N.disabled = !1);
          });
        }), $.append(N), k.append(I, H, $), c.append(k);
      }
      const m = Ct("common.done");
      oe(a.card, c), oe(a.card, d), oe(a.card, m), await new Promise((v, k) => {
        const S = (H) => {
          if (!p) {
            p = !0;
            for (const U of w) U.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", I), e.abortSignal?.removeEventListener("abort", $), H();
          }
        }, I = () => S(() => k(Ia(t))), $ = () => S(() => k(Ia(e.abortSignal)));
        t.addEventListener("abort", I, { once: !0 }), e.abortSignal?.addEventListener("abort", $, { once: !0 }), m.addEventListener("click", () => S(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) S8(o);
      for (const o of e.rows) o.value.fill(0);
      td();
    }
  });
}
function gv(e) {
  const t = oc(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = Jt(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    ii(r.prf_salt, [32]), ii(r.nonce, [12]), ii(r.wrapped, [48]);
  }
  return e;
}
function _y(e) {
  const t = oc(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return ae(t);
}
function mv(e, t, n) {
  const r = Jt(e);
  wn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = Jt(r.envelope);
  if (wn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = vt(o);
  if (s.recordMetadata?.kind !== "hd-seed" || _y(o.wrap_meta) !== _y(n)) throw new Error("protected HD result root mismatch");
  const a = vi({ kind: "hd-seed", profile: co, accounts: r.accounts });
  if (ae(a) !== ae(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = Jt(r.expectedAccount0);
  wn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = Vc(a.accounts[0]);
  if (ae(c) !== ae(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function I8(e) {
  e.assertCurrent(), gv(e.wrapMeta);
  const t = Yg(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = ls(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: co, accounts: o }, a = Fr(e.name, s);
    n = NS(t);
    const c = await ui(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: fi(c, e.wrapMeta, a), accounts: o, expectedAccount0: Vc(o[0]) };
    r = await gn(c, e.vmk, a), e.assertCurrent(), i = Wg(r);
    const u = (p, h) => p.length === h.length && p.every((w, y) => w === h[y]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || ae(ls(i.seed)) !== ae(o)) throw new Error("protected HD creation reopen mismatch");
    const f = mv(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), bl(i), bl(t);
  }
}
const bv = 21e5;
function vv(e) {
  try {
    const t = Jt(e);
    if (wn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: gv(t.wrapMeta) };
  } catch {
    throw new g("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function mi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > bv) throw new g("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function T8(e) {
  const t = Jt(e);
  if (wn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new g("invalid_payload", "invalid protected HD window request");
  const r = { ...vv({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return mi(r), Object.freeze(r);
}
function Uc(e, t) {
  try {
    const n = Jt(e);
    if (wn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return mi(t), { kind: "sealed-hd-wallet", ...mv({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof g ? n : new g("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function P8(e, t, n) {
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
      s(), h = Dn(e.wrapMeta);
      const w = await po(h, Ge(), r.signal);
      u = w.prfOutput, f = w.prfSalt, s(), p = await Os(e.wrapMeta, { kind: "passkey", prfOutput: u, prfSalt: f }), s();
      const y = await I8({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), ae(y.accounts) !== ae(l.reviewedAccounts)) throw new g("authorization_result_invalid", "protected HD reviewed account table changed");
      a = Uc({ kind: "sealed-hd-wallet", ...y }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new g("authorization_result_invalid", "protected HD wallet was not sealed");
    return Uc(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const O8 = [12, 15, 18, 21, 24];
function Yl(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const B8 = new Set(_o);
function R8(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = _o.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Iy(e) {
  const t = Yl(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !B8.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: R8(t[n]) } : O8.includes(t.length) ? $S(t.join(" "), _o) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function C8(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(_o));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const Ty = (e, t) => e.every((n) => t[n.position] === n.answer);
async function $8(e, t) {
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
function U8() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function H8(e, t = U8) {
  return C8(e, t);
}
function Q(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ee(r, n), r;
}
function xv(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Hc = "http://www.w3.org/2000/svg", L8 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], N8 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function z8(e) {
  const t = document.createElementNS(Hc, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? N8 : L8) {
    const i = document.createElementNS(Hc, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function M8(e) {
  const t = document.createElementNS(Hc, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Hc, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let D8 = 0;
function tl(e) {
  const t = Q("div", "hd-field"), n = `hd-passphrase-${++D8}`, r = Q("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = Q("div", "hd-secret-row"), o = xv("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = Q("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), ee(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(z8(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function K8(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Ni(e, ...t) {
  const n = Q("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(Q("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function nl(e) {
  const t = Q("ol", "hd-stepper");
  return kv(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", ee(a, n), o.append(s, a), t.append(o);
  }), t;
}
function kv(e, t) {
  const n = document.createElement("span");
  ee(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Py(e, t, n) {
  const r = Q("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = Q("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = Q("span", "hd-fold-title", e), a = Q("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = Q("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(M8(n)), c.hidden = !n, a.hidden = n, ee(a, n ? Re("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Oy(e, t = {}) {
  const n = Q("ol", "hd-words");
  return kv(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? ee(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function F8(e) {
  const t = Vc(e), n = Q("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const s = document.createElement("div");
    s.className = "hd-address";
    const a = document.createElement("span");
    a.className = "hd-address-label", ee(a, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, s.append(a, c), n.append(s);
  }
  return n;
}
function By(e, t) {
  const n = Yg(e, t);
  try {
    return ls(n.seed);
  } finally {
    bl(n);
  }
}
const j8 = 250, V8 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, w = 0;
  const y = () => {
    for (const E of o.splice(0)) E();
  }, m = (E, P) => (y(), w += 1, go(E, P)), v = (E) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", k), y(), s = [], a = "", c = "", d = "";
      for (const P of l)
        P.answer = "", P.options.fill("");
      l = [], u = {}, f = [], td(), E();
    }
  }, k = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    k();
    return;
  }
  t.addEventListener("abort", k, { once: !0 });
  const S = "hd.title", I = Re(e.name), $ = (E, P, B = !1, C = !1) => {
    const L = w;
    E.addEventListener("click", () => {
      if (!(p || L !== w || h && !C))
        try {
          P();
        } catch (M) {
          v(() => i(M));
        }
    }, { once: B });
  }, H = (E, P, B = "input") => {
    const C = w;
    E.addEventListener(B, (L) => {
      if (!(p || C !== w || h))
        try {
          P(L);
        } catch (M) {
          v(() => i(M));
        }
    });
  }, U = (E) => {
    const P = Ct(E);
    return P.classList.add("secondary"), P;
  }, R = () => {
    const E = U("common.cancel");
    return $(E, () => v(() => i(new Error("operation-cancelled"))), !0, !0), E;
  }, N = (E) => {
    o.push(() => {
      E.value = "";
    });
  }, K = (E) => {
    o.push(() => {
      E.textContent = "";
    });
  }, T = (E, P, B, C) => {
    if (h) return;
    h = !0;
    for (const M of ["input", "textarea", "button"])
      E.querySelectorAll(M).forEach((z) => {
        z !== P && (z.disabled = !0);
      });
    ee(B, "hd.working"), n(C).then(() => v(r), (M) => v(() => i(M)));
  }, _ = () => {
    const E = () => !!(a || c);
    let P = !1;
    const B = () => K8(a, c, P), C = () => {
      const D = B();
      return D === "mismatch" ? "hd.passphraseMismatch" : D === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, L = Py("hd.passphraseTitle", () => a !== c ? C() : E() ? "hd.passphraseSet" : "hd.passphraseFolded", E()), M = tl("hd.passphraseLabel"), z = tl("hd.passphraseAgain");
    M.input.value = a, z.input.value = c;
    for (const D of [M, z])
      N(D.input), o.push(D.hide);
    const F = Q("p", "hd-hint"), j = () => {
      c === "" && (P = !1);
      const D = B() === "mismatch";
      F.className = `hd-hint dynamic${D ? " hd-error" : B() === "match" ? " hd-ok" : ""}`, F.setAttribute("role", D ? "alert" : "status"), z.input.setAttribute("aria-invalid", String(D)), ee(F, C());
    }, W = () => {
      P = !0, j();
    };
    return H(z.input, W, "blur"), H(z.input, (D) => {
      D.key === "Enter" && W();
    }, "keydown"), $(z.toggle, W), H(z.input, () => {
      P = !1, j();
    }, "focus"), L.body.append(Q("p", "hd-hint", "hd.passphraseBody"), M.wrap, z.wrap, F), { wrap: L.wrap, fields: [M, z], refresh: j };
  }, x = () => {
    const E = m(S, I);
    oe(E.card, nl(1)), oe(E.card, Q("p", "hd-hint", "hd.generateHint"));
    const P = _(), B = Ct("hd.generateCta"), C = () => {
      a = P.fields[0].input.value, c = P.fields[1].input.value, P.refresh(), B.disabled = a !== c;
    };
    P.fields.forEach((L) => H(L.input, C)), P.refresh(), B.disabled = a !== c, $(B, () => {
      if (a === c) {
        if (s.length === 0) {
          const L = new Uint8Array(16);
          try {
            crypto.getRandomValues(L), s = MS(L).split(" ");
          } finally {
            L.fill(0);
          }
        }
        l.length === 0 && (l = H8(s)), b();
      }
    }), oe(E.card, P.wrap), oe(E.card, B), oe(E.card, R());
  }, b = () => {
    const E = m(S, I);
    oe(E.card, nl(2)), oe(E.card, Q("p", "hd-step-title", Ve("hd.backupTitle", { count: s.length }))), oe(E.card, Q("p", "hd-hint", "hd.backupBody"));
    const P = Q("div", "hd-backup");
    K(P);
    let B = !1;
    const C = (z) => {
      P.textContent = "";
      const F = Q("div", "hd-words-frame");
      if (F.append(Oy(s, { hidden: z })), z) {
        const Z = Q("div", "hd-reveal-overlay"), ce = U(Ve("hd.backupShow", { count: s.length }));
        ce.classList.add("hd-inline"), $(ce, () => C(!1)), Z.append(ce, Q("span", "hd-reveal-note", "hd.backupScreen")), F.append(Z), P.append(F);
        return;
      }
      const j = Q("div", "hd-word-tools"), W = U(B ? "hd.backupCopied" : "hd.backupCopy");
      W.classList.add("hd-inline");
      const D = w;
      $(W, () => {
        $8(s.join(" "), () => !p && D === w).then((Z) => {
          !Z || p || D !== w || (B = !0, ee(W, "hd.backupCopied"));
        }, () => {
        });
      });
      const G = U("hd.backupHide");
      G.classList.add("hd-inline"), $(G, () => C(!0)), j.append(W, G, Q("span", "hd-hint", "hd.backupClipboard")), P.append(F, j);
    };
    C(!0), oe(E.card, P), a && oe(E.card, Ni("warning", "hd.passphraseBackupReminder")), oe(E.card, Ni("note", "hd.backupAgentNote"));
    const L = U("hd.back");
    $(L, () => {
      u = {}, x();
    }, !0);
    const M = Ct("hd.backupDone");
    $(M, () => A(), !0), oe(E.card, M), oe(E.card, L), oe(E.card, R());
  }, A = () => {
    const E = m(S, I);
    f = By(s.join(" "), a), oe(E.card, nl(3)), oe(E.card, Q("p", "hd-step-title", "hd.checkTitle")), oe(E.card, Q("p", "hd-hint", "hd.checkBody"));
    const P = Q("div", "hd-problem"), B = Ct("hd.createCta");
    B.classList.add("hd-gated");
    const C = () => {
      const F = l.find((j) => u[j.position] && u[j.position] !== j.answer);
      P.textContent = "", F && P.append(Ni("error", Ve("hd.checkWrong", { position: F.position }), Ve("hd.checkWrongHint", { position: F.position }))), B.disabled = h || !Ty(l, u);
    };
    for (const F of l) {
      const j = Q("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const W = Q("span", "hd-field-label", Ve("hd.checkWord", { position: F.position }));
      W.id = `hd-quiz-${F.position}`, j.setAttribute("aria-labelledby", W.id), j.append(W);
      const D = F.options.map((G) => {
        const Z = document.createElement("button");
        return Z.type = "button", Z.className = "hd-option", Z.setAttribute("role", "radio"), Z.setAttribute("aria-checked", "false"), Z.textContent = G, $(Z, () => {
          u = { ...u, [F.position]: G }, D.forEach((ce) => {
            const se = ce === Z;
            ce.setAttribute("aria-checked", String(se)), ce.classList.remove("selected", "wrong"), se && ce.classList.add(G === F.answer ? "selected" : "wrong");
          }), C();
        }), Z;
      });
      j.append(...D), K(j), oe(E.card, j);
    }
    C();
    const L = kc(), M = U("hd.checkAgain"), z = R();
    $(M, () => {
      u = {}, f = [], b();
    }, !0), $(B, () => {
      B.disabled || !Ty(l, u) || T(E.card, z, L, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), oe(E.card, P), oe(E.card, Q("p", "hd-hint", "hd.passkeyNote")), oe(E.card, L), oe(E.card, B), oe(E.card, M), oe(E.card, z);
  }, O = () => {
    const E = m(S, I);
    oe(E.card, Q("p", "hd-hint", "hd.importHint"));
    const P = Q("label", "hd-field"), B = Q("span", "hd-field-label", "hd.importLabel"), C = xv("textarea");
    C.rows = 3;
    const L = document.createElement("span");
    ee(L, "hd.importPlaceholder"), C.placeholder = L.textContent ?? "", C.value = d, N(C), P.append(B, C);
    const M = Q("div", "hd-import-words"), z = Q("div", "hd-import-verdict"), F = Q("div", "hd-import-passphrase"), j = Q("div", "hd-preview");
    for (const Le of [M, z, j]) K(Le);
    const W = Py("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), D = tl("hd.passphraseLabel");
    D.input.value = a, N(D.input), o.push(D.hide), W.body.append(D.wrap, Q("p", "hd-hint", "hd.importPassphraseHint")), F.append(W.wrap);
    const G = kc(), Z = Ct("hd.importCta"), ce = R();
    Z.classList.add("hd-gated");
    let se = Iy(d), Ce = null, gt, er = 0;
    o.push(() => {
      gt !== void 0 && clearTimeout(gt), gt = void 0, er += 1, Ce = null;
    });
    const Ai = () => se.ok ? { words: Zg(se.words.join(" ")), passphrase: a } : null, Lv = () => {
      z.textContent = "";
      const Le = Yl(d);
      if (M.textContent = "", Le.length > 0 ? M.append(Oy(Le, { bad: !se.ok && se.reason === "unknown-word" ? se.position - 1 : void 0 })) : M.append(Q("p", "hd-hint", "hd.importLocal")), se.ok)
        z.append(Q("p", "hd-hint hd-ok", Ve("hd.importOk", { count: se.words.length })));
      else if (se.reason === "unknown-word") {
        const tr = Ni(
          "error",
          Ve("hd.importUnknown", { position: se.position, word: se.word }),
          ...se.suggestions[0] ? [Ve("hd.importDidYouMean", { word: se.suggestions[0] })] : []
        );
        if (se.suggestions.length > 0) {
          const nr = Q("div", "hd-suggestions"), Ro = se.position;
          for (const Vf of se.suggestions) {
            const fd = U(Ve("hd.importUse", { word: Vf }));
            fd.classList.add("hd-inline"), $(fd, () => {
              d = Yl(d).map((Nv, zv) => zv === Ro - 1 ? Vf : Nv).join(" "), C.value = d, ud();
            }), nr.append(fd);
          }
          tr.append(nr);
        }
        z.append(tr);
      } else se.reason === "checksum" ? z.append(Ni("error", Ve("hd.importChecksum", { count: Le.length }), "hd.importChecksumHint")) : se.reason === "count" && z.append(Ni("error", Ve("hd.importCount", { count: se.count })));
      F.hidden = !se.ok;
    }, Ff = () => {
      j.textContent = "";
      const Le = Ai();
      if (Z.disabled = h || !Ce || !Le || Ce.words !== Le.words || Ce.passphrase !== Le.passphrase, !Ce || Z.disabled) return;
      const tr = Q("div", "hd-preview-box"), nr = Q("p", "hd-preview-title");
      nr.append(Q("span", "hd-account-index", Ve("hd.accountIndex", { account: 0 })), Q("span", "", "hd.importPreviewTitle")), tr.append(nr, F8(Ce.accounts[0]), Q("p", "hd-hint", "hd.btcTaprootInfo"), Q("p", "hd-hint", "hd.importPreviewHint")), j.append(tr);
    }, jf = () => {
      gt !== void 0 && clearTimeout(gt), gt = void 0, Ce = null, er += 1, Ff();
      const Le = Ai();
      if (!Le) return;
      const tr = er, nr = w;
      gt = setTimeout(() => {
        if (gt = void 0, !(p || nr !== w || tr !== er))
          try {
            const Ro = By(Le.words, Le.passphrase);
            if (p || nr !== w || tr !== er) return;
            Ce = { ...Le, accounts: Ro }, Ff();
          } catch (Ro) {
            v(() => i(Ro));
          }
      }, j8);
    }, ud = () => {
      se = Iy(d), Lv(), jf();
    };
    H(C, () => {
      d = C.value, ud();
    }), H(D.input, () => {
      a = D.input.value, jf();
    }), $(Z, () => {
      const Le = Ai();
      Z.disabled || !Le || !Ce || Ce.words !== Le.words || Ce.passphrase !== Le.passphrase || T(E.card, ce, G, { words: Le.words, passphrase: Le.passphrase, reviewedAccounts: Ce.accounts });
    }), ud(), oe(E.card, P), oe(E.card, M), oe(E.card, z), oe(E.card, F), oe(E.card, j), oe(E.card, Q("p", "hd-hint", "hd.passkeyNote")), oe(E.card, G), oe(E.card, Z), oe(E.card, ce);
  };
  try {
    e.mode === "create" ? x() : O();
  } catch (E) {
    v(() => i(E));
  }
}), Sv = `avibe-vault-setup:v1:${Ee.buildHash}:`, q8 = `avibe-vault-setup-result:${Ee.buildHash}:`, W8 = `avibe-vault-setup-error:${Ee.buildHash}:`, G8 = 300 * 1e3, $n = 300 * 1e3, Ry = 30 * 1e3, Z8 = 8 * 1e3, Y8 = 5 * 1e3, X8 = 1500, ye = new Fv();
let Cy = !1;
function J8(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function Av(e) {
  if (!J8(e))
    throw new g("invalid_payload", "appearance must include locale and theme");
  return e;
}
function Q8(e) {
  return e == null ? null : Av(e);
}
function ad(e) {
  const t = iE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && cE();
}
function Ev() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: oE(), theme: e };
}
function An(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function _v(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function be(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Mf(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function eP(e) {
  const t = Mf(e, "envelope");
  return {
    ciphertext: be(t.ciphertext, "envelope.ciphertext"),
    nonce: be(t.nonce, "envelope.nonce"),
    wrap_meta: be(t.wrap_meta, "envelope.wrap_meta")
  };
}
function tP(e) {
  const t = Mf(e, "material");
  return { name: be(t.name, "material.name"), envelope: eP(t.envelope) };
}
function nP(e) {
  const t = e == null ? {} : An(e);
  return { wrapMeta: _v(t.wrapMeta, "wrapMeta") };
}
function Iv(e) {
  const t = An(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new g("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new g("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: be(t.vaultUserHandle, "vaultUserHandle"),
    displayName: be(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Vu(t.policy) } : {}
  };
}
function rP(e) {
  const t = An(e);
  return {
    wrapMeta: be(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Vu(t.policy) } : {}
  };
}
function iP(e) {
  const t = An(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new g("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => hT(n, tP)) };
}
function oP(e) {
  const t = An(e);
  if (t.operation !== "delete_secret") throw new g("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: be(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: be(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Tv() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function $y(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function sP(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(wt(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function aP(e) {
  for (const t of e)
    if (t.aborted) return wt(t);
  return new Error("operation-superseded");
}
function Kr(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(wt(i));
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
async function Uy(e) {
  const t = Kr(e.abortSignals);
  try {
    await Promise.race([
      JA(Dn(e.wrapMeta), Ge(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? aP(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => sP(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function cd(e) {
  await at(async (t) => {
    const n = async (o, s) => {
      const a = Kr([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await zt(
          {
            prompt: Hy(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Cs({
            wrapMeta: e.wrapMeta,
            currentRpId: Ge(),
            assertion: {
              prfOutput: te(c.prfOutput),
              prfSalt: te(c.prfSalt)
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
        if (!Df(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Ne(V0(Hy(e), "common.continue"), t, void 0, n);
  });
}
function Hy(e) {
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
function cP(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: X(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = rT(e.prompt);
  return m0(t), { ...e, prompt: t };
}
function dP(e) {
  const t = An(e);
  if (!t) throw new g("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return T8(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new g("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > Zl)
      throw new g("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new g("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: be(t.name, "name"),
      wrapMeta: be(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = Mf(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new g("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new g("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new g("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: be(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: te(be(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new g("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: Z0(t.context, {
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
      context: X0(t.context, {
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
      context: ev(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: my(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: eb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: my(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new g("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = tb(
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
    const i = Nf(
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
    const i = be(t.vaultHost, "vaultHost");
    if (i.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(i))
      throw new g("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new g("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new g("context_expired", "passkey rotation expired", !0);
    const o = cv({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions
    });
    try {
      Yu({
        rpId: Ge(),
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
    const i = zf(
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
  return m0(t.prompt), {
    prompt: sT(t.prompt),
    wrapMeta: be(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function lP(e) {
  return My("authorize", e, Ev());
}
function uP(e, t) {
  const n = An(e);
  if (!n) throw new g("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Uc(n, t);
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
          prfOutput: be(n.prfOutput, "result.prfOutput"),
          prfSalt: be(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") {
      if (n.kind !== "unlock" || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 3)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "unlock",
        prfOutput: be(n.prfOutput, "result.prfOutput"),
        prfSalt: be(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: be(n.prfOutput, "result.prfOutput"),
        prfSalt: be(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-created",
        credentialId: be(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: be(n.prfOutput, "result.prfOutput"),
        prfSalt: be(n.prfSalt, "result.prfSalt")
      };
    }
    throw new g("authorization_result_invalid", "authorization request kind is invalid");
  }
  if (n.kind === "confirmed") return { kind: "confirmed" };
  if (n.kind === "unlock")
    return {
      kind: "unlock",
      prfOutput: be(n.prfOutput, "result.prfOutput"),
      prfSalt: be(n.prfSalt, "result.prfSalt")
    };
  throw new g("authorization_result_invalid", "authorization result kind is invalid");
}
function zt(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  Go(t);
  const a = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, u = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, p = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, h = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (c && mi(c), d && bn(d.context), l && Qt(l.context), u && Ye(u.context.expiresAt), f && Ye(f.context.expiresAt, Date.now(), 33e4), p && Ht(p.context.expiresAt), h && (!Number.isFinite(h.expiresAtMs) || h.expiresAtMs <= Date.now()))
    throw new g("context_expired", "passkey rotation expired", !0);
  w && Ht(w.context.expiresAt);
  const y = n ?? Tv(), m = `avibe-vault-authorization-${y}`;
  return new Promise((v, k) => {
    let S = null, I = !1, $ = null, H = null, U = null, R = null;
    const N = () => b(() => k(wt(t))), K = () => b(() => k(new g("authorization_cancelled", "requesting sandbox was unloaded", !0))), T = () => new g("authorization_window_closed", "authorization window was closed", !0), _ = (A) => {
      S = A, H = setInterval(() => {
        !A.closed || U || (U = setTimeout(() => b(() => k(T())), 2500));
      }, 500);
    }, x = (A) => {
      if (A.origin !== window.location.origin) return;
      const O = A.data;
      if (!(!O || O.id !== y || !zi(O.build)) && (!S && n && O.type === "authorization-ready" && A.source && (R && clearTimeout(R), R = null, _(A.source)), A.source === S))
        if (O.type === "authorization-ready") {
          R && clearTimeout(R), R = null;
          try {
            const E = a && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            S?.postMessage(
              {
                type: "authorization-request",
                build: Ee,
                id: y,
                request: cP(E)
              },
              window.location.origin
            ), s?.();
          } catch (E) {
            b(() => k(E));
          }
        } else if (O.type === "authorization-approved")
          try {
            const E = uP(O.result, e);
            if (a && i) {
              const P = S, B = {
                id: y,
                target: P,
                isOpen: () => !P.closed,
                dismiss: () => {
                  try {
                    P.closed || P.postMessage({ type: "authorization-dismiss", build: Ee, id: y }, window.location.origin);
                  } catch {
                  }
                }
              };
              b(() => {
                i(B), v(E);
              }, !0);
            } else b(() => v(E));
          } catch (E) {
            b(() => k(E));
          }
        else O.type === "authorization-error" && b(() => k(new g(O.code, O.message, !!O.retryable)));
    }, b = (A, O = !1) => {
      if (!I) {
        I = !0, $ && clearTimeout($), H && clearInterval(H), U && clearTimeout(U), R && clearTimeout(R), window.removeEventListener("message", x), window.removeEventListener("pagehide", K), t?.removeEventListener("abort", N);
        try {
          !O && S && !S.closed && S.close();
        } catch {
        }
        A();
      }
    };
    if (window.addEventListener("message", x), window.addEventListener("pagehide", K, { once: !0 }), n && o) {
      if (o.closed) {
        b(() => k(T()));
        return;
      }
      _(o), R = setTimeout(() => b(() => k(T())), Ry);
    } else if (n)
      R = setTimeout(() => b(() => k(T())), Ry);
    else {
      const A = window.open(lP(y), m, "popup,width=520,height=760");
      if (!A) {
        b(() => k(new g("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      A.focus(), _(A);
    }
    if ($ = setTimeout(
      () => b(() => k(new g("authorization_window_timeout", "authorization window timed out", !0))),
      c ? mi(c) : d ? Math.min($n, bn(d.context)) : l ? Math.min($n, Qt(l.context)) : u ? Math.min($n, Ye(u.context.expiresAt)) : f ? Math.min($n, Ye(f.context.expiresAt, Date.now(), 33e4)) : p ? Math.min($n, Ht(p.context.expiresAt)) : h ? Math.min($n, Math.max(1, h.expiresAtMs - Date.now())) : w ? Math.min($n, Ht(w.context.expiresAt)) : $n
    ), t) {
      if (t.aborted) {
        N();
        return;
      }
      t.addEventListener("abort", N, { once: !0 });
    }
  });
}
function fP(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ve("context.minutes", { count: e / 60 }) : Ve("context.seconds", { count: e });
}
function _s(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Re(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Re(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Re(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Re(`${J(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Re(`${J("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Re(`${J("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Re(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Re(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: fP(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Re(`${o.name} · ${J(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function Df(e) {
  return e instanceof g && e.code === "authorization_window_closed";
}
async function pP(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof g && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await at(async (c) => {
    const d = Kr([c, n]);
    try {
      return await zt(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !Df(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await at(async (a) => {
        const c = Kr([a, n]);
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
function hP(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function yP(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Pv(e, t) {
  return hP(e) ? !0 : yP(e) && Nt(t).state === "locked";
}
async function wP(e, t = Qe(), n) {
  await ub({ wrapMeta: e, currentRpId: Ge(), policy: t, abortSignal: n });
}
async function gP(e, t = Qe()) {
  await at((n) => wP(e, t, n));
}
async function Kf(e) {
  let t;
  try {
    await cd({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : Nt(e.wrapMeta).state === "unlocked" && kt({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function mP(e, t) {
  if (Nt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await gP(e);
  }
  return await xi(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Ov(e) {
  const t = Nt(e.bindRoot ? void 0 : e.wrapMeta).state, n = Qe(), r = q0({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Io(e.wrapMeta) : void 0;
    try {
      await Kf({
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
          return r.confirm && !d && (await cd({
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
      throw !e.bindRoot && i && !l && Nt().state === "unlocked" && kt({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && Pv(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Te(e, t) {
  if (e instanceof g) return e;
  if (Nm(e)) return new g("passkey_cancelled", "passkey-cancelled", !0);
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
function bP(e) {
  return X(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function vP(e) {
  return Iv(JSON.parse(new TextDecoder().decode(te(e))));
}
function xP(e, t) {
  return My("setup", e, Ev(), { req: bP(t) });
}
function rl(e) {
  const t = An(e);
  return {
    credentialId: be(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function dd(e) {
  return `${q8}${e}`;
}
function ld(e) {
  return `${W8}${e}`;
}
function Ly(e) {
  try {
    localStorage.removeItem(dd(e)), localStorage.removeItem(ld(e));
  } catch {
  }
}
function kP(e, t) {
  try {
    localStorage.setItem(dd(e), JSON.stringify({ build: Ee, result: t })), localStorage.removeItem(ld(e));
  } catch {
  }
}
function SP(e, t) {
  try {
    localStorage.setItem(
      ld(e),
      JSON.stringify({ build: Ee, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(dd(e));
  } catch {
  }
}
function Bv(e) {
  if (window.self === window.top)
    return Ju({
      rpId: Ge(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Tv(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Sv}${t}`);
  let r = null;
  return Ly(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new g("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), Ly(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, y = null;
      try {
        w = localStorage.getItem(dd(t)), y = localStorage.getItem(ld(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = An(JSON.parse(w));
          if (!zi(m.build)) throw new g("sandbox_build_mismatch");
          const v = rl(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new g("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (y) {
        try {
          const m = An(JSON.parse(y));
          if (!zi(m.build)) throw new g("sandbox_build_mismatch");
          u(
            () => o(new g(be(m.code, "code"), _v(m.message, "message"), !!m.retryable))
          );
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup error is invalid";
          u(() => o(new g("setup_storage_invalid", v)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (w) => {
      if (w.origin !== window.location.origin || w.source !== r) return;
      const y = w.data;
      !y || y.id !== t || !zi(y.build) || (y.type === "setup-created" ? u(() => i(rl(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new g("setup_window_timeout", "setup window timed out", !0)));
    }, G8), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new g("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const y = w.data;
      !y || y.id !== t || !zi(y.build) || (y.type === "setup-created" ? u(() => i(rl(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(xP(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new g("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function wt(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Go(e) {
  if (e?.aborted) throw wt(e);
}
function AP() {
  const e = window.navigator;
  return /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1;
}
function Ny(e) {
  return AP() && Lm(e);
}
async function Rv(e, t, n, r, i = Qe()) {
  const o = em();
  let s, a;
  try {
    Go(r), s = (await po([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Go(r), a = QS();
    const d = await tm(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    Go(r);
    let l = nm(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = om(l, await im(a, e.rootMetadata, l)), Go(r));
    const u = Tm({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: zA(e.vaultUserHandle),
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
function EP(e, t, n) {
  return at((r) => {
    const i = go(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = Ct("setup.createPasskey"), s = kc("setup.ready");
    return oe(i.card, o), oe(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (I) => {
        d || (d = !0, r.removeEventListener("abort", y), td(), I());
      }, h = (I) => {
        p(() => c(I));
      }, w = (I) => {
        d || (l = "create", u = null, ee(o, "setup.createPasskey"), o.disabled = !1, ee(s, I));
      }, y = () => {
        h(wt(r));
      }, m = (I) => {
        if (I instanceof g && I.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        h(I);
      }, v = () => {
        f = !0, o.disabled = !0, ee(s, "setup.popupPrompt");
        let I;
        try {
          I = Bv(e);
        } catch ($) {
          m($);
          return;
        }
        I.then(
          ($) => {
            d || (u = $, l = "finish", ee(o, "setup.finish"), o.disabled = !1, ee(s, "setup.createdFinish"));
          },
          ($) => {
            m($);
          }
        );
      }, k = (I) => {
        o.disabled = !0, ee(s, "setup.passkeyPrompt"), Rv(e, t, I, r, n).then(
          ($) => p(() => a($)),
          ($) => h($)
        );
      }, S = () => {
        o.disabled = !0, ee(s, "setup.passkeyPrompt");
        let I;
        try {
          I = Ju({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch ($) {
          if (Ny($)) {
            v();
            return;
          }
          h($);
          return;
        }
        I.then(
          ($) => k($),
          ($) => {
            if (Ny($)) {
              v();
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
            v();
            return;
          }
          S();
        }
      });
    });
  });
}
async function _P(e) {
  const t = Iv(e);
  try {
    const n = Ge(), r = t.policy ?? Qe(), i = window.self !== window.top ? await EP(t, n, r) : await Rv(t, n, await Bv(t), void 0, r), o = t.policy ? qu(r) : Qe();
    return { ...i, policy: o };
  } catch (n) {
    throw Te(n, "setup_failed");
  }
}
async function IP(e) {
  const t = rP(e);
  try {
    const n = Ge(), r = t.policy ?? Qe(), i = await at(async (s) => {
      let a;
      if (await Ne(
        {
          title: "unlock.sessionTitle",
          subtitle: Ve("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await ub({ wrapMeta: t.wrapMeta, currentRpId: n, abortSignal: s, policy: r });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? qu(r) : Qe();
    return { ...i, policy: o };
  } catch (n) {
    throw Te(n, "unlock_failed");
  }
}
async function TP(e) {
  const t = x_(e);
  t.wrapMeta && Zu(t.wrapMeta);
  try {
    if (t.kind === "static" && !Qe().parentValueSealAllowed)
      throw new g("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await mP(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await fT({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await pT({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Al() }));
  } catch (n) {
    throw Te(n, "seal_failed");
  }
}
async function PP(e, t) {
  try {
    const n = vv(e), r = t.takeAuthorizationWindow();
    if (!r) throw new g("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Io(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + bv };
    try {
      const a = await at(async (c) => {
        const d = Kr([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await zt(s, d.signal, r);
          i.assertCurrent();
          const u = Uc(l, s);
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
    throw Te(n, "seal_hd_failed");
  }
}
async function OP(e, t) {
  const n = g8(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = vt(u.material.envelope);
      if (!Bf(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return nf({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== s)) throw new g("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return ae(p);
    };
    if (a.some((u) => c(u) !== c(a[0])))
      throw new g("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        vc({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), yv(f);
    };
    return await Ov({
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
        details: _s(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await uo(f, u)), yo(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Re(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: _s(d),
        challenge: await $y(a.map((p) => Qc(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await uo(f, u);
        p.assertCurrent(), l(h), yo(a);
        const w = [];
        try {
          for (const S of o)
            w.push(await gn(S.sealed, u, Fr(S.item.material.name, S.recordMetadata))), p.assertCurrent();
          l(h), await ms(a), p.assertCurrent(), l(h);
          const y = r;
          r = void 0;
          const m = Qe().strictApprovals, v = [];
          for (const [S, I] of o.entries()) {
            const $ = I.item.field ?? n.defaultFieldLabel;
            v.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(w[S]),
              ...I.item.fieldType !== void 0 ? { fieldType: I.item.fieldType } : {},
              ...m ? { copyChallenge: await $y(`reveal-copy:${I.item.context.requestId}:${I.item.material.name}`) } : {}
            });
          }
          const k = Nt().expiresAt;
          await pP({ kind: "protected-display", name: n.secret, rows: v, wrapMeta: f, ...k !== void 0 ? { notAfter: k } : {} }, y, p.signal, () => {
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
    throw Te(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function BP(e, t) {
  try {
    const n = nT(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new g("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Re(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: Re(s.display ?? "") },
        details: _s(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Mr(r.signingContext)) {
      const s = !Qe().strictApprovals;
      let a, c;
      try {
        if (Nt().state !== "unlocked") {
          const d = Io(i);
          try {
            await Kf({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Re(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: Qe(),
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
          const f = await iy(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await cd({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), oy(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => ms([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await Ov({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await iy(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => oy(n, s, a),
      beforeSuccess: () => ms([r.context])
    });
  } catch (n) {
    throw Te(n, "sign_failed");
  }
}
async function RP(e, t) {
  const n = iP(e);
  try {
    const i = vt(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = vt(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new g("invalid_payload", "approveRelease items must share one VMK context");
      if (!Bf(p.recordMetadata)) throw new g("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = W0(n.items), s = Nt(i).state, a = Qe(), c = q0({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await Kf({
        title: "release.title",
        subtitle: Ve("release.subtitle", { count: n.items.length }),
        details: _s(o.display, o.recipient),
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
          async (m, v, k) => {
            const S = await yT({
              items: n.items,
              vmk: m,
              wrapMeta: v,
              consumeReplayIds: !1,
              onApprovalAccepted: (I) => {
                w = I;
              },
              confirm: (I) => !c.confirm || p ? Promise.resolve() : cd({
                title: "release.title",
                subtitle: Ve("release.subtitle", { count: n.items.length }),
                details: _s(I.display, I.recipient),
                challenge: I.challenge,
                label: "release.confirm",
                wrapMeta: v,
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
            beforeSuccess: () => ms(n.items.map((m) => m.context), w)
          }
        );
        return h = !0, y;
      } catch (y) {
        throw d && !h && Nt().state === "unlocked" && kt({ broadcast: !0, reason: "manual-lock" }), y;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && Pv(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Te(r, "approve_release_failed");
  }
}
async function CP(e, t) {
  let n;
  if (await at(async (r) => {
    $r(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      $r(e);
      const d = await zt(i, r, c);
      if (d.kind !== "assertion") throw new g("authorization_result_invalid", "policy assertion is missing");
      n = Fl(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    $r(e);
    const a = zm(e);
    await Ne(
      a,
      r,
      (c) => ot({
        uiShowPending: it,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new g("authorization_result_invalid", "policy assertion is missing");
  return Fl(n, e);
}
async function $P(e, t) {
  try {
    const n = kT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await CP(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Te(n, "policy_authorization_failed");
  }
}
async function UP(e, t) {
  let n;
  if (await at(async (r) => {
    bn(e);
    const i = { kind: "standard-reveal", context: e }, o = async (c) => {
      bn(e);
      const d = await zt(i, r, c);
      if (d.kind !== "assertion") throw new g("authorization_result_invalid", "standard reveal assertion is missing");
      n = jl(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    bn(e);
    const a = Fm(e);
    await Ne(
      a,
      r,
      (c) => ot({
        uiShowPending: it,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new g("authorization_result_invalid", "standard reveal assertion is missing");
  return jl(n, e);
}
async function HP(e, t) {
  try {
    const n = BT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await UP(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Te(n, "standard_reveal_authorization_failed");
  }
}
async function LP() {
  try {
    return await ZT();
  } catch (e) {
    throw Te(e, "standard_upgrade_begin_failed");
  }
}
async function NP(e, t, n, r) {
  Ea(e, t);
  const i = YT(e), o = Yi(n);
  let s;
  if (!o) {
    const l = Dn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 1) throw new Error("passkey-multiple-not-supported");
    const u = l[0];
    if (!u.credentialId || !t.factors.some((f) => f.credentialId === u.credentialId))
      throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: u.credentialId,
      prfSalt: X(u.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Io(n);
  let d;
  try {
    if (await at(async (u) => {
      const f = Kr([u, i, ...c ? [c.signal] : []]);
      try {
        Qt(t), Ea(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          Qt(t), Ea(e, t), c?.assertCurrent();
          const v = await zt(p, f.signal, m);
          if (f.signal.aborted) throw wt(f.signal);
          if (Ea(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const k = is(v.assertion, t);
            if (await XT(e, n, async () => {
              await Cs({
                wrapMeta: n,
                currentRpId: Ge(),
                assertion: {
                  prfOutput: te(v.prfOutput),
                  prfSalt: te(v.prfSalt)
                },
                abortSignal: f.signal,
                onCommitted: (S) => {
                  d = S;
                }
              });
            }), f.signal.aborted) throw wt(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (v.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!Yi(n)) throw new Error("vault-locked");
          a = is(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        Qt(t);
        const y = jm(t);
        await Ne(
          y,
          f.signal,
          (m) => ot({
            uiShowPending: it,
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
    const l = is(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Yi(n)) throw new Error("vault-locked");
    return JT(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function zP(e, t) {
  try {
    const n = DT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await NP(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Te(n, "standard_upgrade_authorization_failed");
  }
}
async function MP(e) {
  const t = KT(e);
  try {
    return await xi(
      async (n, r) => QT({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw tv(t.upgradeSessionId), Te(n, "standard_upgrade_complete_failed");
  }
}
function DP(e) {
  const t = FT(e);
  return tv(t.upgradeSessionId), { cancelled: !0 };
}
async function KP() {
  try {
    return await JE();
  } catch (e) {
    throw Te(e, "standard_upgrade_begin_failed");
  }
}
async function FP(e, t, n, r) {
  wa(e, t);
  const i = QE(e), o = Yi(n);
  let s;
  if (!o) {
    const l = Dn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 1) throw new Error("passkey-multiple-not-supported");
    const u = l[0];
    if (!u.credentialId || !t.factors.some((f) => f.credentialId === u.credentialId))
      throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: u.credentialId,
      prfSalt: X(u.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Io(n);
  let d;
  try {
    if (await at(async (u) => {
      const f = Kr([u, i, ...c ? [c.signal] : []]);
      try {
        Ye(t.expiresAt), wa(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          Ye(t.expiresAt), wa(e, t), c?.assertCurrent();
          const v = await zt(p, f.signal, m);
          if (f.signal.aborted) throw wt(f.signal);
          if (wa(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const k = ns(v.assertion, t);
            if (await e_(e, n, async () => {
              await Cs({
                wrapMeta: n,
                currentRpId: Ge(),
                assertion: {
                  prfOutput: te(v.prfOutput),
                  prfSalt: te(v.prfSalt)
                },
                abortSignal: f.signal,
                onCommitted: (S) => {
                  d = S;
                }
              });
            }), f.signal.aborted) throw wt(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (v.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!Yi(n)) throw new Error("vault-locked");
          a = ns(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        Ye(t.expiresAt);
        const y = rb(t);
        await Ne(
          y,
          f.signal,
          (m) => ot({
            uiShowPending: it,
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
    const l = ns(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !Yi(n)) throw new Error("vault-locked");
    return t_(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function jP(e, t) {
  try {
    const n = qE(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await FP(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Te(n, "standard_upgrade_authorization_failed");
  }
}
async function VP(e) {
  const t = WE(e);
  try {
    return await xi(
      async (n, r) => n_({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw nb(t.upgradeSessionId), Te(n, "standard_upgrade_complete_failed");
  }
}
function qP(e) {
  const t = GE(e);
  return nb(t.upgradeSessionId), { cancelled: !0 };
}
async function WP(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = tb(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), s = vt(i).vmkWrapMeta;
    return Ns(), Bs(), kt({ broadcast: !1, reason: "manual-lock" }), await at(async (a) => {
      Ye(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        Ye(r.expiresAt, Date.now(), 33e4);
        const p = await zt(c, a, f);
        if (a.aborted) throw wt(a);
        if (p.kind !== "unlock")
          throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Cs({
          wrapMeta: s,
          currentRpId: Ge(),
          assertion: {
            prfOutput: te(p.prfOutput),
            prfSalt: te(p.prfSalt)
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
      const u = ib(r);
      await Ne(
        u,
        a,
        (f) => ot({
          uiShowPending: it,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await xi(
      async (a, c) => i_({
        context: r,
        stagedEnvelope: i,
        vmk: a,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: s, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Te(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let ko = null;
function It(e = !0) {
  const t = ko;
  if (ko = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function GP(e, t) {
  if (It(!0), !t.isOpen()) return;
  const n = pv(e), r = () => It(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    It(!0), Yn("passkey rotation handoff timed out");
  }, rv);
  ko = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function ZP(e) {
  const t = ko;
  if (t) {
    if (t.rotationId !== e) {
      It(!0);
      return;
    }
    return ko = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Cv(e) {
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
async function YP(e, t) {
  let n;
  try {
    const r = Nf(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    ct(r.wrapMeta).root_meta === void 0 && Cv(r.context.vaultHost), It(!0), Ns(), Bs(), kt({ broadcast: !0, reason: "manual-lock" });
    let i;
    if (await at(async (c) => {
      Ht(r.context.expiresAt);
      const d = {
        kind: "passkey-rotate-authorize",
        context: r.context,
        wrapMeta: r.wrapMeta
      }, l = async (p) => {
        Ht(r.context.expiresAt);
        const h = await zt(d, c, p, {
          onKeepOpen: (w) => {
            n?.dismiss(), n = w;
          }
        });
        if (c.aborted) throw wt(c);
        if (h.kind !== "passkey-rotate-unlock")
          throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
        i = h;
      }, u = t.takeAuthorizationWindow();
      if (u) {
        await l(u);
        return;
      }
      const f = ob(r.context);
      await Ne(
        f,
        c,
        (p) => ot({
          uiShowPending: it,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: p,
          requireParentSurface: !0
        }),
        () => l()
      );
    }), !i)
      throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
    const o = te(i.prfOutput), s = te(i.prfSalt);
    let a;
    try {
      a = await a8({
        context: r.context,
        wrapMeta: r.wrapMeta,
        assertion: i.assertion,
        prfOutput: o,
        prfSalt: s
      });
    } finally {
      o.fill(0), s.fill(0);
    }
    if (n) {
      const c = n;
      n = void 0, GP(r.context.rotationId, c);
    }
    return a;
  } catch (r) {
    if (n) {
      n.dismiss();
      try {
        n.target.closed || n.target.close();
      } catch {
      }
      n = void 0;
    }
    throw It(!0), Yn("passkey rotation authorize failed"), Te(r, "passkey_rotate_authorize_failed");
  }
}
async function XP(e, t) {
  let n, r, i, o, s, a = !1;
  try {
    n = cv(e), Jd(n), r = o8(n.rotationId), i = pv(n.rotationId), o = Date.now() + s8(n.rotationId), s = ZP(n.rotationId);
  } catch (d) {
    throw It(!0), Yn("passkey rotation create validation failed"), Te(d, "passkey_rotate_create_failed");
  }
  let c;
  try {
    if (await at(async (u) => {
      const f = Kr([u, i]);
      try {
        Jd(n);
        const p = {
          kind: "passkey-rotate-create",
          rotationId: n.rotationId,
          vaultHost: r,
          vaultUserHandle: n.vaultUserHandle,
          authzRegistrationOptions: n.authzRegistrationOptions,
          expiresAtMs: o
        }, h = async (m, v) => {
          Jd(n);
          let k = !1;
          try {
            const S = await zt(p, f.signal, m, {
              knownTarget: v,
              onPosted: () => {
                k = !0;
              }
            });
            if (f.signal.aborted) throw wt(f.signal);
            if (S.kind !== "passkey-rotate-created")
              throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
            c = S;
          } catch (S) {
            throw v && !k && Df(S) ? new Error("waiting-window-gone") : S;
          }
        };
        if (s?.isOpen())
          try {
            await h(s.id, s.target);
            return;
          } catch (m) {
            if (!(m instanceof Error && m.message === "waiting-window-gone")) throw m;
          }
        const w = t.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        const y = sb(r);
        await Ne(
          y,
          f.signal,
          (m) => ot({
            uiShowPending: it,
            parentSurface: () => t.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !c)
      throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
    const d = te(c.prfOutput), l = te(c.prfSalt);
    try {
      const u = await c8({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        ...n.rootMetadata !== void 0 ? { rootMetadata: n.rootMetadata } : {},
        rpId: Ge(),
        createdCredential: { credentialId: c.credentialId },
        prfOutput: d,
        prfSalt: l
      });
      return a = !0, {
        rotationId: u.rotationId,
        newWrapMeta: u.newWrapMeta,
        registration: c.registration,
        tag1: u.tag1
      };
    } finally {
      d.fill(0), l.fill(0);
    }
  } catch (d) {
    throw a || Yn("passkey rotation create failed"), Te(d, "passkey_rotate_create_failed");
  } finally {
    if (s) {
      s.dismiss();
      try {
        s.target.closed || s.target.close();
      } catch {
      }
    }
    It(!0);
  }
}
async function JP(e, t) {
  try {
    if (fv())
      throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const n = zf(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    ct(n.stagedNewWrapMeta).root_meta === void 0 && Cv(n.context.vaultHost), Ns(), Bs(), kt({ broadcast: !0, reason: "manual-lock" });
    let r;
    if (await at(async (s) => {
      Ht(n.context.expiresAt);
      const a = {
        kind: "passkey-rotate-verify",
        context: n.context,
        stagedNewWrapMeta: n.stagedNewWrapMeta,
        sampleRecord: n.sampleRecord
      }, c = async (u) => {
        Ht(n.context.expiresAt);
        const f = await zt(a, s, u);
        if (s.aborted) throw wt(s);
        if (f.kind !== "passkey-rotate-unlock")
          throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
        r = f;
      }, d = t.takeAuthorizationWindow();
      if (d) {
        await c(d);
        return;
      }
      const l = ab(n.context);
      await Ne(
        l,
        s,
        (u) => ot({
          uiShowPending: it,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: u,
          requireParentSurface: !0
        }),
        () => c()
      );
    }), !r)
      throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
    const i = te(r.prfOutput), o = te(r.prfSalt);
    try {
      return await d8({
        context: n.context,
        stagedNewWrapMeta: n.stagedNewWrapMeta,
        sampleRecord: n.sampleRecord,
        assertion: r.assertion,
        prfOutput: i,
        prfSalt: o
      });
    } finally {
      i.fill(0), o.fill(0);
    }
  } catch (n) {
    throw Te(n, "passkey_rotate_verify_failed");
  }
}
function QP() {
  return It(!0), Yn(), { ok: !0 };
}
async function e4(e) {
  const t = oP(e);
  try {
    const n = await QA(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Te(n, "delete_authz_failed");
  }
}
function t4() {
  const e = Xl();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && ad({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), ee(s, "setup.title"), ee(a, "setup.subtitle"), ee(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", ee(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", ee(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, ee(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = vP(u);
  } catch {
    d.disabled = !0, ee(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Sv}${r}`), h = (w) => {
    const y = Te(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: Ee,
      id: r,
      code: y.code,
      message: y.message,
      retryable: y.retryable
    };
    SP(r, y), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ee(l, Re(y.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ee(l, "setup.passkeyPrompt");
    let w;
    try {
      w = Ju({
        rpId: Ge(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (y) {
      h(y);
      return;
    }
    w.then((y) => {
      const m = { type: "setup-created", build: Ee, id: r, result: y };
      kP(r, y), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ee(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function n4() {
  const e = Xl();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && ad({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), ee(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const S = window.opener;
    if (!S) return [];
    const I = [S];
    try {
      for (let $ = 0; $ < S.frames.length; $ += 1) I.push(S.frames[$]);
    } catch {
    }
    return I;
  };
  let c = null;
  const d = (S) => {
    try {
      c?.postMessage(S, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, h = null, w = null;
  const y = setTimeout(() => ee(s, "authorize.waitingLong"), Z8), m = () => {
    if (!l)
      for (const S of u ? c ? [c] : [] : a())
        try {
          S.postMessage({ type: "authorization-ready", build: Ee, id: r }, window.location.origin);
        } catch {
        }
  }, v = (S) => {
    if (l) return;
    l = !0, w && clearInterval(w), h && clearTimeout(h), clearTimeout(y), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const I = new AbortController(), $ = u;
    if (!(!$ || (f === "passkey-rotate" ? "kind" in S && S.kind === "passkey-rotate-create" && S.rotationId === p : "kind" in S ? S.kind === "protected-display" : S.passkey === "none" && !S.keepOpen))) {
      d({ type: "authorization-error", build: Ee, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const U = !$ && ("kind" in S && S.kind === "passkey-rotate-authorize" && S.keepOpen === !0 || !("kind" in S) && S.keepOpen === !0);
    U || window.removeEventListener("message", k);
    const R = (x) => {
      window.removeEventListener("message", k);
      const b = Te(x, x instanceof Error && x.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: Ee,
        id: r,
        code: b.code,
        message: b.message,
        retryable: b.retryable
      }), setTimeout(() => window.close(), 250);
    }, N = (x, b) => {
      x.then(
        () => {
          try {
            d({ type: "authorization-approved", build: Ee, id: r, result: b() }), U ? K() : setTimeout(() => window.close(), 250);
          } catch (A) {
            R(A);
          }
        },
        R
      );
    }, K = () => {
      const x = "kind" in S && S.kind === "passkey-rotate-authorize";
      if (u = !0, f = x ? "passkey-rotate" : "legacy", p = x ? S.context.rotationId : null, l = !1, x) {
        const b = c_(), A = go(b.title, b.subtitle);
        A.body.classList.add("waiting"), ee(A.body, b.status), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), A.body.classList.remove("waiting"), window.close();
        }, rv);
      } else {
        const b = go("authorize.continuingTitle", "kind" in S ? Re("") : S.prompt.subtitle);
        b.body.classList.add("waiting"), ee(b.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), b.body.classList.remove("waiting"), ee(b.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), X8);
        }, Y8);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in S && S.kind === "protected-display") {
      const x = Math.min(Date.now() + $n, S.notAfter ?? Number.POSITIVE_INFINITY);
      if (x <= Date.now()) {
        R(new g("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const b = () => I.abort(new g("authorization_window_timeout", "secure window display expired", !0)), A = () => {
        Date.now() >= x && b();
      }, O = () => I.abort(new g("authorization_window_closed", "secure window was closed", !0)), E = setTimeout(b, Math.max(0, x - Date.now()));
      window.addEventListener("pagehide", O, { once: !0 });
      for (const B of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(B, A);
      const P = _8({
        name: S.name,
        abortSignal: I.signal,
        rows: S.rows.map((B) => {
          const C = B.copyChallenge;
          return {
            label: B.label,
            value: new TextEncoder().encode(B.value),
            ...B.fieldType !== void 0 ? { fieldType: B.fieldType } : {},
            ...C ? {
              prepareCopy: async (L) => {
                await Uy({ wrapMeta: S.wrapMeta, challenge: C, abortSignals: [L, I.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(E), window.removeEventListener("pagehide", O);
        for (const B of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(B, A);
      });
      N(P, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in S) {
      if (S.kind === "protected-hd-wallet") {
        let A;
        const O = () => I.abort(new g("authorization_cancelled", "protected HD window closed", !0)), E = setTimeout(() => I.abort(new g("authorization_window_timeout", "protected HD window expired", !0)), mi(S));
        window.addEventListener("pagehide", O, { once: !0 });
        const P = P8(S, I.signal, V8).then((B) => {
          A = B;
        }).catch((B) => {
          throw Nm(B) || B instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(B.message) ? new g("authorization_cancelled", "protected HD operation cancelled", !0) : B;
        }).finally(() => {
          clearTimeout(E), window.removeEventListener("pagehide", O);
        });
        N(P, () => {
          if (I.signal.aborted) throw wt(I.signal);
          if (mi(S), !A) throw new g("authorization_result_invalid", "protected HD result is missing");
          return A;
        });
        return;
      }
      if (S.kind === "standard-reveal") {
        let A;
        try {
          A = bn(S.context);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const E = Fm(S.context, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              bn(S.context), O = await CT(S.context, I.signal);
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
          A = Qt(S.context);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const E = jm(S.context, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              Qt(S.context), O = await VT(S.context, I.signal, S.prfUnlock);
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
          A = Ye(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const E = rb(S.context, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              Ye(S.context.expiresAt), O = await YE(S.context, I.signal, S.prfUnlock);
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
          A = Ye(S.context.expiresAt, Date.now(), 33e4), O = vt(S.stagedEnvelope).vmkWrapMeta;
        } catch (L) {
          R(L);
          return;
        }
        let E;
        const P = ib(S.context, { hideCancel: window.self === window.top }), B = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => I.abort(new g("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), N(
          Ne(
            P,
            I.signal,
            (L) => ot({
              uiShowPending: it,
              visibilityTarget: L,
              requireParentSurface: !0
            }),
            async () => {
              Ye(S.context.expiresAt, Date.now(), 33e4);
              const L = Dn(O), M = await po(L, Ge(), I.signal);
              try {
                E = {
                  kind: "unlock",
                  prfOutput: X(M.prfOutput),
                  prfSalt: X(M.prfSalt)
                };
              } finally {
                M.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!E) throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return E;
          }
        );
        return;
      }
      if (S.kind === "passkey-rotate-authorize") {
        let A;
        try {
          A = Ht(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const E = ob(S.context, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              const C = Ht(S.context.expiresAt), L = Dn(S.wrapMeta), M = iv(S.context), z = await yc(L, Ge(), M, I.signal, C);
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: z.assertion,
                  prfOutput: X(z.prfOutput),
                  prfSalt: X(z.prfSalt)
                };
              } finally {
                z.prfOutput.fill(0);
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
        const E = sb(S.vaultHost, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= S.expiresAtMs)
                throw new g("context_expired", "passkey rotation expired", !0);
              const C = em();
              try {
                const L = await nE({
                  rpId: Ge(),
                  vaultUserHandle: S.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: S.authzRegistrationOptions,
                  prfSalt: C,
                  abortSignal: I.signal
                });
                try {
                  O = {
                    kind: "passkey-rotate-created",
                    credentialId: L.credentialId,
                    registration: L.authzRegistration,
                    prfOutput: X(L.prfOutput),
                    prfSalt: X(L.prfSalt)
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
          A = Ht(S.context.expiresAt);
        } catch (C) {
          R(C);
          return;
        }
        let O;
        const E = ab(S.context, { hideCancel: window.self === window.top }), P = () => I.abort(new g("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => I.abort(new g("context_expired", "passkey rotation expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), N(
          Ne(
            E,
            I.signal,
            (C) => ot({
              uiShowPending: it,
              visibilityTarget: C,
              requireParentSurface: !0
            }),
            async () => {
              const C = Ht(S.context.expiresAt), L = Dn(S.stagedNewWrapMeta), M = ov(S.context), z = await yc(L, Ge(), M, I.signal, C);
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: z.assertion,
                  prfOutput: X(z.prfOutput),
                  prfSalt: X(z.prfSalt)
                };
              } finally {
                z.prfOutput.fill(0);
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
        $r(S.context);
      } catch (A) {
        R(A);
        return;
      }
      let x;
      const b = zm(S.context);
      N(
        Ne(
          b,
          I.signal,
          (A) => ot({
            uiShowPending: it,
            visibilityTarget: A,
            requireParentSurface: !0
          }),
          async () => {
            $r(S.context), x = await AT(S.context, I.signal);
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
    const _ = async () => {
      if (S.passkey === "none") return;
      if (S.passkey === "uv") {
        if (!S.prompt.challenge) throw new g("invalid_payload", "authorization challenge is missing");
        await Uy({
          wrapMeta: S.wrapMeta,
          challenge: S.prompt.challenge,
          abortSignals: [I.signal]
        });
        return;
      }
      const x = await po(Dn(S.wrapMeta), Ge(), I.signal);
      T = {
        kind: "unlock",
        prfOutput: X(x.prfOutput),
        prfSalt: X(x.prfSalt)
      }, x.prfOutput.fill(0);
    };
    N(Ne(V0(S.prompt), I.signal, void 0, _), () => T);
  }, k = (S) => {
    if (S.origin !== window.location.origin) return;
    const I = S.data;
    if (!I || I.id !== r || !zi(I.build)) return;
    if (I.type === "authorization-dismiss") {
      u && !l && S.source === c && (l = !0, w && clearInterval(w), h && clearTimeout(h), window.removeEventListener("message", k), window.close());
      return;
    }
    if (I.type !== "authorization-request" || l) return;
    const $ = u ? S.source === c ? c : void 0 : a().find((H) => H === S.source);
    if ($) {
      c = $;
      try {
        v(dP(I.request));
      } catch (H) {
        const U = Te(H, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: Ee,
          id: r,
          code: U.code,
          message: U.message,
          retryable: U.retryable
        });
      }
    }
  };
  window.addEventListener("message", k), m(), w = setInterval(m, 500);
}
function r4() {
  if (window.self !== window.top || Xl().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ee(e, "sandbox.intro");
}
ye.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new g("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== Ee.buildHash)
    throw new g("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = Q8(t.appearance);
  r && ad(r);
  const i = Cy ? Qe() : qu(t.policy === void 0 ? void 0 : Vu(t.policy));
  return Cy = !0, {
    accepted: !0,
    channel: Yr,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: Ee,
    policy: i
  };
});
ye.register("set-appearance", (e) => (ad(Av(e)), { accepted: !0 }));
ye.register("status", (e) => {
  const t = nP(e);
  try {
    t.wrapMeta && Nt(t.wrapMeta);
    const n = Nt(), r = Qe();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Te(n, "invalid_wrap_meta");
  }
});
ye.register("setup", _P);
ye.register("unlock", IP);
ye.register("lock", () => (Ns(), Bs(), It(!0), Yn("vault locked"), { ...kt({ broadcast: !0, reason: "manual-lock" }), policy: Qe() }));
ye.register("seal", TP);
ye.register("sealHdWallet", PP);
ye.register("reveal", OP);
ye.register("sign", BP);
ye.register("approveRelease", RP);
ye.register("deleteAuthzAssertion", e4);
ye.register("authorizeSigningPolicyDowngrade", $P);
ye.register("authorizeStandardReveal", HP);
ye.register("beginStandardUpgrade", LP);
ye.register("authorizeStandardUpgrade", zP);
ye.register("completeStandardUpgrade", MP);
ye.register("cancelStandardUpgrade", DP);
ye.register("beginStandardUpgradeKey", KP);
ye.register("authorizeStandardUpgradeKey", jP);
ye.register("completeStandardUpgradeKey", VP);
ye.register("cancelStandardUpgradeKey", qP);
ye.register("verifyStandardUpgradeKey", WP);
ye.register("authorizePasskeyRotate", YP);
ye.register("createReplacementPasskey", XP);
ye.register("verifyReplacementPasskey", JP);
ye.register("cancelPasskeyRotate", QP);
Xc(() => It(!0));
w_(() => {
  ko && (It(!0), Yn("operation superseded"));
});
LA((e) => ye.emit("vault.state", e));
l_((e) => ye.emit(e));
await jv();
ye.start();
const $v = () => {
  Ns(), Bs(), It(!0), Yn("sandbox unloaded"), qA();
};
window.addEventListener("pagehide", $v);
window.addEventListener("beforeunload", $v);
t4();
n4();
r4();
window.self !== window.top && document.body.classList.add("embedded");
const Uv = globalThis.crypto, i4 = { webcrypto: Uv }, Hv = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: i4,
  webcrypto: Uv
}, Symbol.toStringTag, { value: "Module" }));
export {
  dP as decodeAuthorizationRequest,
  cP as serializeAuthorizationRequest
};
