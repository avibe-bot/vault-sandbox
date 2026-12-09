const Jn = "avibe.vault.crypto";
const pe = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "82d0ecd35e192353dbcd7adf8454de56e384f48999d42fdc51c240425be3cb16"
};
class S extends Error {
  code;
  retryable;
  constructor(t, n, r = !1) {
    super(n ?? t), this.code = t, this.retryable = r;
  }
}
function Hd(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Mm(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Jn && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Km = /^[A-Za-z0-9_-]{16,128}$/;
function kp(e) {
  return typeof e == "object" && e !== null;
}
function Fm(e) {
  return kp(e) ? e.channel === Jn && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class jm {
  handlers = /* @__PURE__ */ new Map();
  pinnedParentOrigin = null;
  pinnedSource = null;
  handshakeNonce = null;
  activeSurfaceSlots = /* @__PURE__ */ new Map();
  register(t, n) {
    this.handlers.set(t, n);
  }
  emit(t, n) {
    !this.pinnedSource || this.pinnedParentOrigin === null || this.pinnedSource.postMessage(
      {
        channel: Jn,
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
      channel: Jn,
      version: 2,
      build: pe,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Hd(t.origin)) return;
    if (Fm(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Mm(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Km.test(n.authorizationWindow))) {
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
        channel: Jn,
        version: 2,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const l = c instanceof S ? c.code : "internal_error", u = c instanceof S ? c.retryable : !1, d = c instanceof S ? c.message : void 0;
      this.reply(t.source, this.fail(n.id, l, d, u)), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !kp(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Hd(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Jn, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Qc() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Ep(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return pe.buildHash !== "dev" && (i.pathname = `/v/${pe.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Lr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === pe.buildHash && t.sandboxVersion === pe.sandboxVersion;
}
async function Vm() {
  if (pe.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${pe.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${pe.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (l) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), l ? i(l) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
class St extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Ot extends St {
}
class Fo extends St {
}
class oo extends St {
}
class qm extends St {
}
class Wm extends St {
}
class Gm extends St {
}
class Zm extends St {
}
class Ym extends St {
}
class Xm extends St {
}
class Jm extends St {
}
class el extends St {
}
const Qm = {}, Ap = eb(globalThis, Qm);
function eb(e, t) {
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
async function tb() {
  if (Ap !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Nm);
    return e.subtle;
  } catch (e) {
    throw new el(e);
  }
}
class tl {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await tb());
  }
}
const wn = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Nd = {
  DhkemX25519HkdfSha256: 32
}, Sp = {
  HkdfSha256: 1
}, nl = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, ts = 8192, nb = 268435456, Ud = 32, je = /* @__PURE__ */ new Uint8Array(0), Ct = 0n, kr = 1n, so = 2n, rb = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Dd = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function jo(e) {
  return new Uint8Array(de(e));
}
function de(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class ib extends tl {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Sp.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: je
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
    return r.set(Dd, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Dd, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : de(t);
    if (r.byteLength !== this.hashSize)
      throw new Ot("The salt length must be the same as the hashSize");
    const i = de(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = de(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = je;
    const l = jo(n), u = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const d = new Uint8Array(this.hashSize + l.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      u[0] = f, d.set(c, 0), d.set(l, c.length), d.set(u, c.length + l.length), c = new Uint8Array(await this._api.sign("HMAC", o, d.slice(0, c.length + l.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = de(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: de(t),
      info: de(r)
    }, s, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === je)
      throw new Error("Not initialized. Call init()");
  }
}
class _p extends ib {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Sp.HkdfSha256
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
const pi = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Bi(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function ao(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function zd(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function ob() {
  if (typeof Ap < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Nm);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function sb(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const ab = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), cb = /* @__PURE__ */ new Uint8Array([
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
function lb(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class db {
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
    const i = new Uint8Array(rb);
    i.set(Bi(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(de(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(de(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = de(t);
    if (n.byteLength > ts)
      throw new Ot("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : pi(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = pi(t.senderKey) ? t.senderKey.privateKey : t.senderKey, l = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), u = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = ao(l, u);
      }
      let s;
      if (t.senderKey === void 0)
        s = ao(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = pi(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), l = await this._prim.serializePublicKey(c);
        s = lb(new Uint8Array(r), new Uint8Array(i), new Uint8Array(l));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new qm(o);
    }
  }
  async decap(t) {
    const n = de(t.enc), r = await this._prim.deserializePublicKey(n), i = pi(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = pi(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const l = new Uint8Array(await this._prim.dh(i, r)), u = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = ao(l, u);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = ao(new Uint8Array(n), new Uint8Array(s));
      else {
        const l = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + l.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(l), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Wm(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(ab, t), i = this._kdf.buildLabeledInfo(cb, n, this.secretSize);
    return await this._kdf.extractAndExpand(je, r, i, this.secretSize);
  }
}
const co = ["deriveBits"], ub = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), fb = /* @__PURE__ */ new Uint8Array([115, 107]);
class Er {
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
class pb {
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
      return Promise.reject(new Fo(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(de(t), !0);
    } catch (n) {
      throw new oo(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Fo(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(de(t), !1);
    } catch (n) {
      throw new oo(n);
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
      throw new oo(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Er(this._algName, t, "private", co);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new el(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = de(t), r = await this._hkdf.labeledExtract(je.buffer, ub, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, fb, je, this._nSk), o = new Er(this._algName, new Uint8Array(i), "private", co);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Jm(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Er(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new oo(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Fo(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Er(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : co));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Er(this._algName, zd(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Er(this._algName, zd(t.d), "private", co)));
    });
  }
}
const hb = ["encrypt", "decrypt"];
function wb(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ci(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function on(e, t, n = "") {
  const r = wb(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function ns(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function yb(e, t) {
  on(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function gb(e) {
  if (typeof e == "bigint") {
    if (!Vo(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Ci(e);
  return e;
}
function rs(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const mb = /* @__PURE__ */ new Uint32Array([287454020]), bb = /* @__PURE__ */ new Uint8Array(mb.buffer);
bb[0];
function $a(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function It(e, t) {
  return e << 32 - t | e >>> t;
}
const Ip = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", vb = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), xb = [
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
function kb(e) {
  if (on(e), Ip)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += vb[e[n]];
  return t;
}
const Vt = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function wc(e) {
  if (e >= Vt._0 && e <= Vt._9)
    return e - Vt._0;
  if (e >= Vt.A && e <= Vt.F)
    return e - (Vt.A - 10);
  if (e >= Vt.a && e <= Vt.f)
    return e - (Vt.a - 10);
}
function Eb(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Ip)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = wc(e.charCodeAt(o)), a = wc(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Ab(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Ct;
  for (let n = 0; n < e.length; n++) {
    const r = wc(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | xb[r];
  }
  return t;
}
function Sb(e) {
  Ci(e, "numberToBigint");
  let t = e, n = Ct, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Md(e) {
  return Ab(kb(yc(on(e)).reverse()));
}
function _b(e, t) {
  Ci(t), e = gb(e);
  const n = Eb(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function Ib(e, t) {
  return _b(e, t).reverse();
}
function yc(e) {
  return Uint8Array.from(e);
}
function Vo(e) {
  return typeof e == "bigint" && Ct <= e;
}
function Tb(e, t, n) {
  return Vo(e) && Vo(t) && Vo(n) && t <= e && e < n;
}
function Kd(e, t, n, r) {
  if (!Tb(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Bb(e, t = {}, n = {}) {
  if (!e || typeof e != "object")
    throw new Error("expected valid options object");
  function r(o, s, a) {
    const c = e[o];
    if (a && c === void 0)
      return;
    const l = typeof c;
    if (l !== s || c === null)
      throw new Error(`param "${o}" is invalid: expected ${s}, got ${l}`);
  }
  const i = (o, s) => Object.entries(o).forEach(([a, c]) => r(a, c, s));
  i(t, !1), i(n, !0);
}
async function Pb(e = 32) {
  const t = await ob(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function $b(e) {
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
function Ob(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Ci(e.outputLen), Ci(e.blockLen);
}
function Cb(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Tp = class {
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
    }), Ob(t), on(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), rs(i);
  }
  update(t) {
    return ns(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ns(this), on(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Bp = (e, t, n) => new Tp(e, t).update(n).digest();
Bp.create = (e, t) => new Tp(e, t);
function Rb(e, t, n) {
  return e & t ^ ~e & n;
}
function Lb(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Hb = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = $a(this.buffer);
  }
  update(t) {
    ns(this), on(t);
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
    ns(this), yb(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, rs(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let d = s; d < i; d++)
      n[d] = 0;
    r.setBigUint64(i - 8, Sb(this.length * 8), o), this.process(r, 0);
    const a = $a(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const l = c / 4, u = this.get();
    if (l > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let d = 0; d < l; d++)
      a.setUint32(4 * d, u[d], o);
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
const yn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Nb = /* @__PURE__ */ Uint32Array.from([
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
]), gn = /* @__PURE__ */ new Uint32Array(64);
let Ub = class extends Hb {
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
    for (let d = 0; d < 16; d++, n += 4)
      gn[d] = t.getUint32(n, !1);
    for (let d = 16; d < 64; d++) {
      const f = gn[d - 15], p = gn[d - 2], h = It(f, 7) ^ It(f, 18) ^ f >>> 3, y = It(p, 17) ^ It(p, 19) ^ p >>> 10;
      gn[d] = y + gn[d - 7] + h + gn[d - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: l, H: u } = this;
    for (let d = 0; d < 64; d++) {
      const f = It(a, 6) ^ It(a, 11) ^ It(a, 25), p = u + f + Rb(a, c, l) + Nb[d] + gn[d] | 0, y = (It(r, 2) ^ It(r, 13) ^ It(r, 22)) + Lb(r, i, o) | 0;
      u = l, l = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, l = l + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, l, u);
  }
  roundClean() {
    rs(gn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), rs(this.buffer);
  }
}, Db = class extends Ub {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: yn[7] | 0
    });
  }
};
const zb = /* @__PURE__ */ Cb(
  () => new Db(),
  /* @__PURE__ */ $b(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Pp(e, t) {
  const n = e % t;
  return n >= Ct ? n : t + n;
}
function yt(e, t, n) {
  let r = e;
  for (; t-- > Ct; )
    r *= r, r %= n;
  return r;
}
function Mb(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Kb(e) {
  return Bb(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function Fb(e) {
  const t = Kb(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || Pb, l = a ? 255n : 448n, u = a ? 32 : 56, d = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? so ** 254n : so ** 447n, h = a ? 8n * so ** 251n - kr : 4n * so ** 445n - kr, y = p + h + kr, w = (k) => Pp(k, n), g = m(d);
  function m(k) {
    return Ib(w(k), u);
  }
  function b(k) {
    const x = yc(on(k, u, "uCoordinate"));
    return a && (x[31] &= 127), w(Md(x));
  }
  function C(k) {
    return Md(i(yc(on(k, u, "scalar"))));
  }
  function B(k, x) {
    const _ = D(b(x), C(k));
    if (_ === Ct)
      throw new Error("invalid private or public key received");
    return m(_);
  }
  function R(k) {
    return B(k, g);
  }
  const H = R, L = B;
  function I(k, x, _) {
    const $ = w(k * (x - _));
    return x = w(x - $), _ = w(_ + $), { x_2: x, x_3: _ };
  }
  function D(k, x) {
    Kd("u", k, Ct, n), Kd("scalar", x, p, y);
    const _ = x, $ = k;
    let A = kr, T = Ct, P = k, O = kr, N = Ct;
    for (let z = l - 1n; z >= Ct; z--) {
      const K = _ >> z & kr;
      N ^= K, { x_2: A, x_3: P } = I(N, A, P), { x_2: T, x_3: O } = I(N, T, O), N = K;
      const F = A + T, q = w(F * F), j = A - T, G = w(j * j), J = q - G, we = P + O, se = P - O, xe = w(se * F), Ze = w(we * j), fn = xe + Ze, xr = xe - Ze;
      P = w(fn * fn), O = w($ * w(xr * xr)), A = w(q * G), T = w(J * (q + w(f * J)));
    }
    ({ x_2: A, x_3: P } = I(N, A, P)), { x_2: T, x_3: O } = I(N, T, O);
    const M = o(T);
    return w(A * M);
  }
  const U = {
    secretKey: u,
    publicKey: u,
    seed: u
  }, E = async (k) => (k === void 0 && (k = await c(u)), on(k, U.seed, "seed"), k), v = { randomSecretKey: E };
  return Object.freeze({
    keygen: Mb(E, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: B,
    scalarMultBase: R,
    utils: v,
    GuBytes: g.slice(),
    lengths: U
  });
}
class jb extends tl {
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
    }), this._rawKey = de(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: de(t),
      additionalData: de(r)
    };
    return await this._api.encrypt(i, this._key, de(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: de(t),
      additionalData: de(r)
    };
    return await this._api.decrypt(i, this._key, de(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, hb);
  }
}
class Vb {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: nl.Aes128Gcm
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
    return new jb(t);
  }
}
class qb extends Vb {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: nl.Aes256Gcm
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
function Fd() {
  return new Promise((e, t) => {
    t(new el("Not supported"));
  });
}
const Wb = new Uint8Array([115, 101, 99]);
class rl {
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
    return await Fd();
  }
  async open(t, n) {
    return await Fd();
  }
  async export(t, n) {
    const r = de(t);
    if (r.byteLength > ts)
      throw new Ot("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, Wb, new Uint8Array(r), n);
    } catch (i) {
      throw new Gm(i);
    }
  }
}
class Gb extends rl {
}
class Zb extends rl {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class $p extends rl {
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
    const n = Bi(t.seq, t.baseNonce.byteLength);
    return sb(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Xm("Message limit reached");
    t.seq += 1;
  }
}
var Yb = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Xb = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, qo;
class Op {
  constructor() {
    qo.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = Yb(this, qo, "f");
    return Xb(this, qo, n, "f"), await r, t;
  }
}
qo = /* @__PURE__ */ new WeakMap();
var jd = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Jb = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, ki;
class Qb extends $p {
  constructor() {
    super(...arguments), ki.set(this, void 0);
  }
  async open(t, n = je.buffer) {
    Jb(this, ki, jd(this, ki, "f") ?? new Op(), "f");
    const r = await jd(this, ki, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), de(t), de(n));
    } catch (o) {
      throw new Ym(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
ki = /* @__PURE__ */ new WeakMap();
var Vd = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, e0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ei;
class t0 extends $p {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Ei.set(this, void 0), this.enc = i;
  }
  async seal(t, n = je.buffer) {
    e0(this, Ei, Vd(this, Ei, "f") ?? new Op(), "f");
    const r = await Vd(this, Ei, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), de(t), de(n));
    } catch (o) {
      throw new Zm(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ei = /* @__PURE__ */ new WeakMap();
const n0 = new Uint8Array([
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
]), r0 = new Uint8Array([101, 120, 112]), i0 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), o0 = new Uint8Array([107, 101, 121]), s0 = new Uint8Array([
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
]), a0 = new Uint8Array([115, 101, 99, 114, 101, 116]), c0 = new Uint8Array([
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
class l0 extends tl {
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
      throw new Ot("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Ot("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Ot("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(c0), this._suiteId.set(Bi(this._kem.id, 2), 4), this._suiteId.set(Bi(this._kdf.id, 2), 6), this._suiteId.set(Bi(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? wn.AuthPsk : wn.Psk : r = t.senderKey !== void 0 ? wn.Auth : wn.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? wn.AuthPsk : wn.Psk : r = t.senderPublicKey !== void 0 ? wn.Auth : wn.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = je.buffer) {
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
  async open(t, n, r = je.buffer) {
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
    const i = r.psk === void 0 ? je : jo(r.psk.id), o = await this._kdf.labeledExtract(je, s0, i), s = r.info === void 0 ? je : jo(r.info), a = await this._kdf.labeledExtract(je, i0, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const l = r.psk === void 0 ? je : jo(r.psk.key), u = this._kdf.buildLabeledIkm(a0, l), d = this._kdf.buildLabeledInfo(r0, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, u, d, this._kdf.hashSize);
    if (this._aead.id === nl.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(o0, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, u, p, this._aead.keySize), y = this._kdf.buildLabeledInfo(n0, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, u, y, this._aead.nonceSize);
    return {
      aead: this._aead,
      exporterSecret: f,
      key: h,
      baseNonce: new Uint8Array(w),
      seq: 0
    };
  }
  async _keyScheduleS(t, n, r, i) {
    const o = await this._keySchedule(t, n, i);
    return o.key === void 0 ? new Zb(this._api, this._kdf, o.exporterSecret, r) : new t0(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new Gb(this._api, this._kdf, i.exporterSecret) : new Qb(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > nb)
      throw new Ot("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Ud)
        throw new Ot(`PSK must have at least ${Ud} bytes`);
      if (t.psk.key.byteLength > ts)
        throw new Ot("Too long psk.key");
      if (t.psk.id.byteLength > ts)
        throw new Ot("Too long psk.id");
    }
  }
}
class d0 extends l0 {
}
let u0 = class extends _p {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const f0 = 1n, qd = 2n, p0 = 3n, h0 = 5n, Cp = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function w0(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Cp, a = e * e % o * e % o, c = yt(a, qd, o) * a % o, l = yt(c, f0, o) * e % o, u = yt(l, h0, o) * l % o, d = yt(u, t, o) * u % o, f = yt(d, n, o) * d % o, p = yt(f, r, o) * f % o, h = yt(p, i, o) * p % o, y = yt(h, i, o) * p % o, w = yt(y, t, o) * u % o;
  return { pow_p_5_8: yt(w, qd, o) * e % o, b2: a };
}
function y0(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const g0 = /* @__PURE__ */ (() => {
  const e = Cp;
  return Fb({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = w0(t);
      return Pp(yt(n, p0, e) * r, e);
    },
    adjustScalarBytes: y0
  });
})();
class m0 extends _p {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : de(t), i = de(n);
    if (r.byteLength !== this.hashSize)
      return Bp(zb, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class b0 extends pb {
  constructor(t) {
    super("X25519", 32, g0, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Fo(r));
    }
  }
}
class v0 extends db {
  constructor() {
    const t = new m0();
    super(Nd.DhkemX25519HkdfSha256, new b0(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Nd.DhkemX25519HkdfSha256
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
function Rp(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Dt(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function zt(e, t, n = "") {
  const r = Rp(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, l = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(l) : new TypeError(l);
  }
  return e;
}
function Lp(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Dt(e.outputLen), Dt(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function qr(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function il(e, t) {
  zt(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function x0(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Mt(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Oa(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Tt(e, t) {
  return e << 32 - t | e >>> t;
}
function lo(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const k0 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function E0(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function A0(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = E0(e[t]);
  return e;
}
const Wd = k0 ? (e) => e : A0, Hp = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", S0 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function ol(e) {
  if (zt(e), Hp)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += S0[e[n]];
  return t;
}
const qt = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Gd(e) {
  if (e >= qt._0 && e <= qt._9)
    return e - qt._0;
  if (e >= qt.A && e <= qt.F)
    return e - (qt.A - 10);
  if (e >= qt.a && e <= qt.f)
    return e - (qt.a - 10);
}
function sl(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Hp)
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
    const s = Gd(e.charCodeAt(o)), a = Gd(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function _0(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    zt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Js(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function al(e = 32) {
  Dt(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Np = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function I0(e, t, n) {
  return e & t ^ ~e & n;
}
function T0(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let cl = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Oa(this.buffer);
  }
  update(t) {
    qr(this), zt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Oa(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    qr(this), il(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Mt(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let d = s; d < i; d++)
      n[d] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Oa(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const l = c / 4, u = this.get();
    if (l > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let d = 0; d < l; d++)
      a.setUint32(4 * d, u[d], o);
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
const mn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), He = /* @__PURE__ */ Uint32Array.from([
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
]), uo = /* @__PURE__ */ BigInt(2 ** 32 - 1), Zd = /* @__PURE__ */ BigInt(32);
function B0(e, t = !1) {
  return t ? { h: Number(e & uo), l: Number(e >> Zd & uo) } : { h: Number(e >> Zd & uo) | 0, l: Number(e & uo) | 0 };
}
function Up(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = B0(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Yd = (e, t, n) => e >>> n, Xd = (e, t, n) => e << 32 - n | t >>> n, Ar = (e, t, n) => e >>> n | t << 32 - n, Sr = (e, t, n) => e << 32 - n | t >>> n, fo = (e, t, n) => e << 64 - n | t >>> n - 32, po = (e, t, n) => e >>> n - 32 | t << 64 - n, P0 = (e, t, n) => e << n | t >>> 32 - n, $0 = (e, t, n) => t << n | e >>> 32 - n, O0 = (e, t, n) => t << n - 32 | e >>> 64 - n, C0 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Wt(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const R0 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), L0 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, H0 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), N0 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, U0 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), D0 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, z0 = /* @__PURE__ */ Uint32Array.from([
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
]), bn = /* @__PURE__ */ new Uint32Array(64);
class M0 extends cl {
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
    for (let d = 0; d < 16; d++, n += 4)
      bn[d] = t.getUint32(n, !1);
    for (let d = 16; d < 64; d++) {
      const f = bn[d - 15], p = bn[d - 2], h = Tt(f, 7) ^ Tt(f, 18) ^ f >>> 3, y = Tt(p, 17) ^ Tt(p, 19) ^ p >>> 10;
      bn[d] = y + bn[d - 7] + h + bn[d - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: l, H: u } = this;
    for (let d = 0; d < 64; d++) {
      const f = Tt(a, 6) ^ Tt(a, 11) ^ Tt(a, 25), p = u + f + I0(a, c, l) + z0[d] + bn[d] | 0, y = (Tt(r, 2) ^ Tt(r, 13) ^ Tt(r, 22)) + T0(r, i, o) | 0;
      u = l, l = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, l = l + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, l, u);
  }
  roundClean() {
    Mt(bn);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Mt(this.buffer);
  }
}
class K0 extends M0 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = mn[0] | 0;
  B = mn[1] | 0;
  C = mn[2] | 0;
  D = mn[3] | 0;
  E = mn[4] | 0;
  F = mn[5] | 0;
  G = mn[6] | 0;
  H = mn[7] | 0;
  constructor() {
    super(32);
  }
}
const Dp = Up([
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
].map((e) => BigInt(e))), F0 = Dp[0], j0 = Dp[1], vn = /* @__PURE__ */ new Uint32Array(80), xn = /* @__PURE__ */ new Uint32Array(80);
class V0 extends cl {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: l, El: u, Fh: d, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = l | 0, this.El = u | 0, this.Fh = d | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let b = 0; b < 16; b++, n += 4)
      vn[b] = t.getUint32(n), xn[b] = t.getUint32(n += 4);
    for (let b = 16; b < 80; b++) {
      const C = vn[b - 15] | 0, B = xn[b - 15] | 0, R = Ar(C, B, 1) ^ Ar(C, B, 8) ^ Yd(C, B, 7), H = Sr(C, B, 1) ^ Sr(C, B, 8) ^ Xd(C, B, 7), L = vn[b - 2] | 0, I = xn[b - 2] | 0, D = Ar(L, I, 19) ^ fo(L, I, 61) ^ Yd(L, I, 6), U = Sr(L, I, 19) ^ po(L, I, 61) ^ Xd(L, I, 6), E = H0(H, U, xn[b - 7], xn[b - 16]), v = N0(E, R, D, vn[b - 7], vn[b - 16]);
      vn[b] = v | 0, xn[b] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: l, Dl: u, Eh: d, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: g, Hl: m } = this;
    for (let b = 0; b < 80; b++) {
      const C = Ar(d, f, 14) ^ Ar(d, f, 18) ^ fo(d, f, 41), B = Sr(d, f, 14) ^ Sr(d, f, 18) ^ po(d, f, 41), R = d & p ^ ~d & y, H = f & h ^ ~f & w, L = U0(m, B, H, j0[b], xn[b]), I = D0(L, g, C, R, F0[b], vn[b]), D = L | 0, U = Ar(r, i, 28) ^ fo(r, i, 34) ^ fo(r, i, 39), E = Sr(r, i, 28) ^ po(r, i, 34) ^ po(r, i, 39), v = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      g = y | 0, m = w | 0, y = p | 0, w = h | 0, p = d | 0, h = f | 0, { h: d, l: f } = Wt(l | 0, u | 0, I | 0, D | 0), l = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const x = R0(D, E, k);
      r = L0(x, I, U, v), i = x | 0;
    }
    ({ h: r, l: i } = Wt(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Wt(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Wt(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: l, l: u } = Wt(this.Dh | 0, this.Dl | 0, l | 0, u | 0), { h: d, l: f } = Wt(this.Eh | 0, this.El | 0, d | 0, f | 0), { h: p, l: h } = Wt(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = Wt(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: g, l: m } = Wt(this.Hh | 0, this.Hl | 0, g | 0, m | 0), this.set(r, i, o, s, a, c, l, u, d, f, p, h, y, w, g, m);
  }
  roundClean() {
    Mt(vn, xn);
  }
  destroy() {
    this.destroyed = !0, Mt(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class q0 extends V0 {
  Ah = He[0] | 0;
  Al = He[1] | 0;
  Bh = He[2] | 0;
  Bl = He[3] | 0;
  Ch = He[4] | 0;
  Cl = He[5] | 0;
  Dh = He[6] | 0;
  Dl = He[7] | 0;
  Eh = He[8] | 0;
  El = He[9] | 0;
  Fh = He[10] | 0;
  Fl = He[11] | 0;
  Gh = He[12] | 0;
  Gl = He[13] | 0;
  Hh = He[14] | 0;
  Hl = He[15] | 0;
  constructor() {
    super(64);
  }
}
const ue = /* @__PURE__ */ Js(
  () => new K0(),
  /* @__PURE__ */ Np(1)
), gc = /* @__PURE__ */ Js(
  () => new q0(),
  /* @__PURE__ */ Np(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const oe = (e, t, n) => zt(e, t, n), zp = Dt, Z = ol, ut = (...e) => _0(...e), We = (e) => sl(e), ll = Rp, dl = (e) => al(e), is = /* @__PURE__ */ BigInt(0), mc = /* @__PURE__ */ BigInt(1);
function Fn(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function ul(e) {
  if (typeof e == "bigint") {
    if (!Wo(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    zp(e);
  return e;
}
function os(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function ho(e) {
  const t = ul(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Mp(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? is : BigInt("0x" + e);
}
function Xi(e) {
  return Mp(ol(e));
}
function Wr(e) {
  return Mp(ol(bc(zt(e)).reverse()));
}
function fl(e, t) {
  if (Dt(t), t === 0)
    throw new RangeError("zero length");
  e = ul(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return sl(n.padStart(t * 2, "0"));
}
function Kp(e, t) {
  return fl(e, t).reverse();
}
function W0(e, t) {
  if (e = oe(e), t = oe(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function bc(e) {
  return Uint8Array.from(oe(e));
}
function G0(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Wo = (e) => typeof e == "bigint" && is <= e;
function Z0(e, t, n) {
  return Wo(e) && Wo(t) && Wo(n) && t <= e && e < n;
}
function ss(e, t, n, r) {
  if (!Z0(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function pl(e) {
  if (e < is)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > is; e >>= mc, t += 1)
    ;
  return t;
}
const hl = (e) => (mc << BigInt(e)) - mc;
function Y0(e, t, n) {
  if (Dt(e, "hashLen"), Dt(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), l = r(e), u = 0;
  const d = () => {
    c.fill(1), l.fill(0), u = 0;
  }, f = (...w) => n(l, ut(c, ...w)), p = (w = i) => {
    l = f(o, w), c = f(), w.length !== 0 && (l = f(s, w), c = f());
  }, h = () => {
    if (u++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let w = 0;
    const g = [];
    for (; w < t; ) {
      c = f();
      const m = c.slice();
      g.push(m), w += c.length;
    }
    return ut(...g);
  };
  return (w, g) => {
    d(), p(w);
    let m;
    for (; (m = g(h())) === void 0; )
      p();
    return d(), m;
  };
}
function ii(e, t = {}, n = {}) {
  if (Object.prototype.toString.call(e) !== "[object Object]")
    throw new TypeError("expected valid options object");
  function r(o, s, a) {
    if (!a && s !== "function" && !Object.hasOwn(e, o))
      throw new TypeError(`param "${o}" is invalid: expected own property`);
    const c = e[o];
    if (a && c === void 0)
      return;
    const l = typeof c;
    if (l !== s || c === null)
      throw new TypeError(`param "${o}" is invalid: expected ${s}, got ${l}`);
  }
  const i = (o, s) => Object.entries(o).forEach(([a, c]) => r(a, c, s));
  i(t, !1), i(n, !0);
}
const Jd = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Me = /* @__PURE__ */ BigInt(0), Ee = /* @__PURE__ */ BigInt(1), Qn = /* @__PURE__ */ BigInt(2), Fp = /* @__PURE__ */ BigInt(3), jp = /* @__PURE__ */ BigInt(4), Vp = /* @__PURE__ */ BigInt(5), X0 = /* @__PURE__ */ BigInt(7), qp = /* @__PURE__ */ BigInt(8), J0 = /* @__PURE__ */ BigInt(9), Wp = /* @__PURE__ */ BigInt(16);
function Ie(e, t) {
  if (t <= Me)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= Me ? n : t + n;
}
function ge(e, t, n) {
  if (t < Me)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > Me; )
    r *= r, r %= n;
  return r;
}
function Qd(e, t) {
  if (e === Me)
    throw new Error("invert: expected non-zero number");
  if (t <= Me)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Ie(e, t), r = t, i = Me, o = Ee;
  for (; n !== Me; ) {
    const a = r / n, c = r - n * a, l = i - o * a;
    r = n, n = c, i = o, o = l;
  }
  if (r !== Ee)
    throw new Error("invert: does not exist");
  return Ie(i, t);
}
function wl(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Gp(e, t) {
  const n = e, r = (n.ORDER + Ee) / jp, i = n.pow(t, r);
  return wl(n, i, t), i;
}
function Q0(e, t) {
  const n = e, r = (n.ORDER - Vp) / qp, i = n.mul(t, Qn), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, Qn), o), c = n.mul(s, n.sub(a, n.ONE));
  return wl(n, c, t), c;
}
function ev(e) {
  const t = Qs(e), n = Zp(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + X0) / Wp;
  return ((a, c) => {
    const l = a;
    let u = l.pow(c, s), d = l.mul(u, r);
    const f = l.mul(u, i), p = l.mul(u, o), h = l.eql(l.sqr(d), c), y = l.eql(l.sqr(f), c);
    u = l.cmov(u, d, h), d = l.cmov(p, f, y);
    const w = l.eql(l.sqr(d), c), g = l.cmov(u, d, w);
    return wl(l, g, c), g;
  });
}
function Zp(e) {
  if (e < Fp)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ee, n = 0;
  for (; t % Qn === Me; )
    t /= Qn, n++;
  let r = Qn;
  const i = Qs(e);
  for (; eu(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Gp;
  let o = i.pow(r, t);
  const s = (t + Ee) / Qn;
  return function(c, l) {
    const u = c;
    if (u.is0(l))
      return l;
    if (eu(u, l) !== 1)
      throw new Error("Cannot find square root");
    let d = n, f = u.mul(u.ONE, o), p = u.pow(l, t), h = u.pow(l, s);
    for (; !u.eql(p, u.ONE); ) {
      if (u.is0(p))
        return u.ZERO;
      let y = 1, w = u.sqr(p);
      for (; !u.eql(w, u.ONE); )
        if (y++, w = u.sqr(w), y === d)
          throw new Error("Cannot find square root");
      const g = Ee << BigInt(d - y - 1), m = u.pow(f, g);
      d = y, f = u.sqr(m), p = u.mul(p, f), h = u.mul(h, m);
    }
    return h;
  };
}
function tv(e) {
  return e % jp === Fp ? Gp : e % qp === Vp ? Q0 : e % Wp === J0 ? ev(e) : Zp(e);
}
const Gn = (e, t) => (Ie(e, t) & Ee) === Ee, nv = [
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
function rv(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = nv.reduce((r, i) => (r[i] = "function", r), t);
  if (ii(e, n), os(e.BYTES, "BYTES"), os(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Ee)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function iv(e, t, n) {
  const r = e;
  if (n < Me)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Me)
    return r.ONE;
  if (n === Ee)
    return t;
  let i = r.ONE, o = t;
  for (; n > Me; )
    n & Ee && (i = r.mul(i, o)), o = r.sqr(o), n >>= Ee;
  return i;
}
function Yp(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, l) => r.is0(c) ? a : (i[l] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, l) => r.is0(c) ? a : (i[l] = r.mul(a, i[l]), r.mul(a, c)), s), i;
}
function eu(e, t) {
  const n = e, r = (n.ORDER - Ee) / Qn, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function ov(e, t) {
  if (t !== void 0 && zp(t), e <= Me)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = pl(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const tu = /* @__PURE__ */ new WeakMap();
class Xp {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = Me;
  ONE = Ee;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Ee)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = ov(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Ie(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return Me <= t && t < this.ORDER;
  }
  is0(t) {
    return t === Me;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Ee) === Ee;
  }
  neg(t) {
    return Ie(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Ie(t * t, this.ORDER);
  }
  add(t, n) {
    return Ie(t + n, this.ORDER);
  }
  sub(t, n) {
    return Ie(t - n, this.ORDER);
  }
  mul(t, n) {
    return Ie(t * n, this.ORDER);
  }
  pow(t, n) {
    return iv(this, t, n);
  }
  div(t, n) {
    return Ie(t * Qd(n, this.ORDER), this.ORDER);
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
    return Qd(t, this.ORDER);
  }
  sqrt(t) {
    let n = tu.get(this);
    return n || tu.set(this, n = tv(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Kp(t, this.BYTES) : fl(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    oe(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const l = new Uint8Array(i);
      l.set(t, o ? 0 : l.length - t.length), t = l;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? Wr(t) : Xi(t);
    if (a && (c = Ie(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Yp(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return Fn(r, "condition"), r ? n : t;
  }
}
Object.freeze(Xp.prototype);
function Qs(e, t = {}) {
  return new Xp(e, t);
}
function Jp(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ee)
    throw new Error("field order must be greater than 1");
  const t = pl(e - Ee);
  return Math.ceil(t / 8);
}
function Qp(e) {
  const t = Jp(e);
  return t + Math.ceil(t / 2);
}
function eh(e, t, n = !1) {
  oe(e);
  const r = e.length, i = Jp(t), o = Math.max(Qp(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Wr(e) : Xi(e), a = Ie(s, t - Ee) + Ee;
  return n ? Kp(a, i) : fl(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Gr = /* @__PURE__ */ BigInt(0), er = /* @__PURE__ */ BigInt(1);
function as(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Pi(e, t) {
  const n = Yp(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function th(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Ca(e, t) {
  th(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = hl(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function nu(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += er);
  const l = t * r, u = l + Math.abs(a) - 1, d = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: u, isZero: d, isNeg: f, isNegF: p, offsetF: l };
}
const Ra = /* @__PURE__ */ new WeakMap(), nh = /* @__PURE__ */ new WeakMap();
function La(e) {
  return nh.get(e) || 1;
}
function ru(e) {
  if (e !== Gr)
    throw new Error("invalid wNAF");
}
let rh = class {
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
    for (; n > Gr; )
      n & er && (r = r.add(i)), i = i.double(), n >>= er;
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
    const { windows: r, windowSize: i } = Ca(n, this.bits), o = [];
    let s = t, a = s;
    for (let c = 0; c < r; c++) {
      a = s, o.push(a);
      for (let l = 1; l < i; l++)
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
    const s = Ca(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: l, isZero: u, isNeg: d, isNegF: f, offsetF: p } = nu(r, a, s);
      r = c, u ? o = o.add(as(f, n[p])) : i = i.add(as(d, n[l]));
    }
    return ru(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Ca(t, this.bits);
    for (let s = 0; s < o.windows && r !== Gr; s++) {
      const { nextN: a, offset: c, isZero: l, isNeg: u } = nu(r, s, o);
      if (r = a, !l) {
        const d = n[c];
        i = i.add(u ? d.negate() : d);
      }
    }
    return ru(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Ra.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Ra.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = La(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = La(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    th(n, this.bits), nh.set(t, n), Ra.delete(t);
  }
  hasCache(t) {
    return La(t) !== 1;
  }
};
function sv(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > Gr || r > Gr; )
    n & er && (o = o.add(i)), r & er && (s = s.add(i)), i = i.double(), n >>= er, r >>= er;
  return { p1: o, p2: s };
}
function iu(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return rv(t), t;
  } else
    return Qs(e, { isLE: n });
}
function ih(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const l = t[c];
    if (!(typeof l == "bigint" && l > Gr))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = iu(t.p, n.Fp, r), o = iu(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function yl(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const kn = /* @__PURE__ */ BigInt(0), Oe = /* @__PURE__ */ BigInt(1), Ha = /* @__PURE__ */ BigInt(2), av = /* @__PURE__ */ BigInt(8);
function cv(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function lv(e, t = {}) {
  const n = t, r = ih("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  ii(n, {}, { uvRatio: "function" });
  const c = Ha << BigInt(o.BYTES * 8) - Oe, l = (y) => i.create(y), u = n.uvRatio === void 0 ? (y, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(y, w)) };
    } catch {
      return { isValid: !1, value: kn };
    }
  } : n.uvRatio;
  if (!cv(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function d(y, w, g = !1) {
    const m = g ? Oe : kn;
    return ss("coordinate " + y, w, m, c), w;
  }
  function f(y) {
    if (!(y instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Oe, l(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(kn, Oe, Oe, kn);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(w, g, m, b) {
      this.X = d("x", w), this.Y = d("y", g), this.Z = d("z", m, !0), this.T = d("t", b), Object.freeze(this);
    }
    static CURVE() {
      return s;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(w) {
      if (w instanceof p)
        throw new Error("extended point not allowed");
      const { x: g, y: m } = w || {};
      return d("x", g), d("y", m), new p(g, m, Oe, l(g * m));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, g = !1) {
      const m = i.BYTES, { a: b, d: C } = s;
      w = bc(oe(w, m, "point")), Fn(g, "zip215");
      const B = bc(w), R = w[m - 1];
      B[m - 1] = R & -129;
      const H = Wr(B), L = g ? c : i.ORDER;
      ss("point.y", H, kn, L);
      const I = l(H * H), D = l(I - Oe), U = l(C * I - b);
      let { isValid: E, value: v } = u(D, U);
      if (!E)
        throw new Error("bad point: invalid y coordinate");
      const k = (v & Oe) === Oe, x = (R & 128) !== 0;
      if (!g && v === kn && x)
        throw new Error("bad point: x=0 and x_0=1");
      return x !== k && (v = l(-v)), p.fromAffine({ x: v, y: H });
    }
    static fromHex(w, g = !1) {
      return p.fromBytes(We(w), g);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, g = !0) {
      return h.createCache(this, w), g || this.multiply(Ha), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: g, d: m } = s;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: b, Y: C, Z: B, T: R } = w, H = l(b * b), L = l(C * C), I = l(B * B), D = l(I * I), U = l(H * g), E = l(I * l(U + L)), v = l(D + l(m * l(H * L)));
      if (E !== v)
        throw new Error("bad point: equation left != right (1)");
      const k = l(b * C), x = l(B * R);
      if (k !== x)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: g, Y: m, Z: b } = this, { X: C, Y: B, Z: R } = w, H = l(g * R), L = l(C * b), I = l(m * R), D = l(B * b);
      return H === L && I === D;
    }
    is0() {
      return this.equals(p.ZERO);
    }
    negate() {
      return new p(l(-this.X), this.Y, this.Z, l(-this.T));
    }
    // Fast algo for doubling Extended Point.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#doubling-dbl-2008-hwcd
    // Cost: 4M + 4S + 1*a + 6add + 1*2.
    double() {
      const { a: w } = s, { X: g, Y: m, Z: b } = this, C = l(g * g), B = l(m * m), R = l(Ha * l(b * b)), H = l(w * C), L = g + m, I = l(l(L * L) - C - B), D = H + B, U = D - R, E = H - B, v = l(I * U), k = l(D * E), x = l(I * E), _ = l(U * D);
      return new p(v, k, _, x);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: g, d: m } = s, { X: b, Y: C, Z: B, T: R } = this, { X: H, Y: L, Z: I, T: D } = w, U = l(b * H), E = l(C * L), v = l(R * m * D), k = l(B * I), x = l((b + C) * (H + L) - U - E), _ = k - v, $ = k + v, A = l(E - g * U), T = l(x * _), P = l($ * A), O = l(x * A), N = l(_ * $);
      return new p(T, P, N, O);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: g, f: m } = h.cached(this, w, (b) => Pi(p, b));
      return Pi(p, [g, m])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === kn ? p.ZERO : this.is0() || w === Oe ? this : h.unsafe(this, w, (g) => Pi(p, g));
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
    toAffine(w) {
      const g = this;
      let m = w;
      const { X: b, Y: C, Z: B } = g, R = g.is0();
      m == null && (m = R ? av : i.inv(B));
      const H = l(b * m), L = l(C * m), I = i.mul(B, m);
      if (R)
        return { x: kn, y: Oe };
      if (I !== Oe)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === Oe ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: w, y: g } = this.toAffine(), m = i.toBytes(g);
      return m[m.length - 1] |= w & Oe ? 128 : 0, m;
    }
    toHex() {
      return Z(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new rh(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class dv {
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
    Jd();
  }
  static fromHex(t) {
    Jd();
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
    return Z(this.toBytes());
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
function uv(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  ii(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, l = r.outputLen, u = 2 * a.BYTES;
  if (l !== void 0 && (os(l, "hash.outputLen"), l !== u))
    throw new Error(`hash.outputLen must be ${u}, got ${l}`);
  const d = i.randomBytes === void 0 ? dl : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (E) => E : i.adjustScalarBytes, p = i.domain === void 0 ? (E, v, k) => {
    if (Fn(k, "phflag"), v.length || k)
      throw new Error("Contexts/pre-hash are not supported");
    return E;
  } : i.domain;
  function h(E) {
    return c.create(Wr(E));
  }
  function y(E) {
    const v = H.secretKey;
    oe(E, H.secretKey, "secretKey");
    const k = oe(r(E), 2 * v, "hashedSecretKey"), x = f(k.slice(0, v)), _ = k.slice(v, 2 * v), $ = h(x);
    return { head: x, prefix: _, scalar: $ };
  }
  function w(E) {
    const { head: v, prefix: k, scalar: x } = y(E), _ = s.multiply(x), $ = _.toBytes();
    return { head: v, prefix: k, scalar: x, point: _, pointBytes: $ };
  }
  function g(E) {
    return w(E).pointBytes;
  }
  function m(E = Uint8Array.of(), ...v) {
    const k = ut(...v);
    return h(r(p(k, oe(E, void 0, "context"), !!o)));
  }
  function b(E, v, k = {}) {
    E = oe(E, void 0, "message"), o && (E = o(E));
    const { prefix: x, scalar: _, pointBytes: $ } = w(v), A = m(k.context, x, E), T = s.multiply(A).toBytes(), P = m(k.context, T, $, E), O = c.create(A + P * _);
    if (!c.isValid(O))
      throw new Error("sign failed: invalid s");
    const N = ut(T, c.toBytes(O));
    return oe(N, H.signature, "result");
  }
  const C = {
    zip215: i.zip215
  };
  function B(E, v, k, x = C) {
    const { context: _ } = x, $ = x.zip215 === void 0 ? !!C.zip215 : x.zip215, A = H.signature;
    E = oe(E, A, "signature"), v = oe(v, void 0, "message"), k = oe(k, H.publicKey, "publicKey"), $ !== void 0 && Fn($, "zip215"), o && (v = o(v));
    const T = A / 2, P = E.subarray(0, T), O = Wr(E.subarray(T, A));
    let N, M, z;
    try {
      N = e.fromBytes(k, $), M = e.fromBytes(P, $), z = s.multiplyUnsafe(O);
    } catch {
      return !1;
    }
    if (!$ && N.isSmallOrder())
      return !1;
    const K = m(_, P, k, v);
    return M.add(N.multiplyUnsafe(K)).subtract(z).clearCofactor().is0();
  }
  const R = a.BYTES, H = {
    secretKey: R,
    publicKey: R,
    signature: 2 * R,
    seed: R
  };
  function L(E) {
    return E = E === void 0 ? d(H.seed) : E, oe(E, H.seed, "seed");
  }
  function I(E) {
    return ll(E) && E.length === H.secretKey;
  }
  function D(E, v) {
    try {
      return !!e.fromBytes(E, v === void 0 ? C.zip215 : v);
    } catch {
      return !1;
    }
  }
  const U = {
    getExtendedPublicKey: w,
    randomSecretKey: L,
    isValidSecretKey: I,
    isValidPublicKey: D,
    /**
     * Converts ed public key to x public key. Uses formula:
     * - ed25519:
     *   - `(u, v) = ((1+y)/(1-y), sqrt(-486664)*u/x)`
     *   - `(x, y) = (sqrt(-486664)*u/v, (u-1)/(u+1))`
     * - ed448:
     *   - `(u, v) = ((y-1)/(y+1), sqrt(156324)*u/x)`
     *   - `(x, y) = (sqrt(156324)*u/v, (1+u)/(1-u))`
     */
    toMontgomery(E) {
      const { y: v } = e.fromBytes(E), k = H.publicKey, x = k === 32;
      if (!x && k !== 57)
        throw new Error("only defined for 25519 and 448");
      const _ = x ? a.div(Oe + v, Oe - v) : a.div(v - Oe, v + Oe);
      return a.toBytes(_);
    },
    toMontgomerySecret(E) {
      const v = H.secretKey;
      oe(E, v);
      const k = r(E.subarray(0, v));
      return f(k).subarray(0, v);
    }
  };
  return Object.freeze(H), Object.freeze(U), Object.freeze({
    keygen: yl(L, g),
    getPublicKey: g,
    sign: b,
    verify: B,
    utils: U,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const fv = /* @__PURE__ */ BigInt(0), $i = /* @__PURE__ */ BigInt(1), ou = /* @__PURE__ */ BigInt(2), pv = /* @__PURE__ */ BigInt(5), hv = /* @__PURE__ */ BigInt(8), Ri = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), oh = {
  p: Ri,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: hv,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function wv(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Ri, a = e * e % o * e % o, c = ge(a, ou, o) * a % o, l = ge(c, $i, o) * e % o, u = ge(l, pv, o) * l % o, d = ge(u, t, o) * u % o, f = ge(d, n, o) * d % o, p = ge(f, r, o) * f % o, h = ge(p, i, o) * p % o, y = ge(h, i, o) * p % o, w = ge(y, t, o) * u % o;
  return { pow_p_5_8: ge(w, ou, o) * e % o, b2: a };
}
function yv(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const vc = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function sh(e, t) {
  const n = Ri, r = Ie(t * t * t, n), i = Ie(r * r * t, n), o = wv(e * i).pow_p_5_8;
  let s = Ie(e * r * o, n);
  const a = Ie(t * s * s, n), c = s, l = Ie(s * vc, n), u = a === e, d = a === Ie(-e, n), f = a === Ie(-e * vc, n);
  return u && (s = c), (d || f) && (s = l), Gn(s, n) && (s = Ie(-s, n)), { isValid: u || d, value: s };
}
const tr = /* @__PURE__ */ lv(oh, { uvRatio: sh }), Zn = tr.Fp, gv = tr.Fn;
function mv(e) {
  return uv(tr, gc, Object.assign({ adjustScalarBytes: yv, zip215: !0 }, e));
}
const kt = /* @__PURE__ */ mv({}), su = vc, bv = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), au = (e) => sh($i, e), vv = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), xv = (e) => Zn.create(Wr(e) & vv);
class Qe extends dv {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Qe(tr.BASE);
  // prettier-ignore
  static ZERO = new Qe(tr.ZERO);
  // prettier-ignore
  static Fp = Zn;
  // prettier-ignore
  static Fn = gv;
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
    return new Qe(tr.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Qe))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Qe(t);
  }
  static fromBytes(t) {
    zt(t, 32);
    const { a: n, d: r } = oh, i = Ri, o = (C) => Zn.create(C), s = xv(t);
    if (!W0(Zn.toBytes(s), t) || Gn(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o($i + n * a), l = o($i - n * a), u = o(c * c), d = o(l * l), f = o(n * r * u - d), { isValid: p, value: h } = au(o(f * d)), y = o(h * l), w = o(h * y * f);
    let g = o((s + s) * y);
    Gn(g, i) && (g = o(-g));
    const m = o(c * w), b = o(g * m);
    if (!p || Gn(b, i) || m === fv)
      throw new Error("invalid ristretto255 encoding 2");
    return new Qe(new tr(g, m, $i, b));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Qe.fromBytes(sl(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Ri, s = (w) => Zn.create(w), a = s(s(r + n) * s(r - n)), c = s(t * n), l = s(c * c), { value: u } = au(s(a * l)), d = s(u * a), f = s(u * c), p = s(d * f * i);
    let h;
    if (Gn(i * p, o)) {
      let w = s(n * su), g = s(t * su);
      t = w, n = g, h = s(d * bv);
    } else
      h = f;
    Gn(t * p, o) && (n = s(-n));
    let y = s((r - n) * h);
    return Gn(y, o) && (y = s(-y)), Zn.toBytes(y);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (l) => Zn.create(l), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(Qe.ZERO);
  }
}
Object.freeze(Qe.BASE);
Object.freeze(Qe.ZERO);
Object.freeze(Qe.prototype);
Object.freeze(Qe);
class cu {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Lp(t), zt(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Mt(i);
  }
  update(t) {
    return qr(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    qr(this), il(t, this), this.finished = !0;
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
const xc = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new cu(t, n).update(r).digest());
  return e.create = (t, n) => new cu(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const lu = (e, t) => (e + (e >= 0 ? t : -t) / ah) / t;
function kv(e, t, n) {
  ss("scalar", e, Rt, n);
  const [[r, i], [o, s]] = t, a = lu(s * e, n), c = lu(-i * e, n);
  let l = e - a * r - c * o, u = -a * i - c * s;
  const d = l < Rt, f = u < Rt;
  d && (l = -l), f && (u = -u);
  const p = hl(Math.ceil(pl(n) / 2)) + Un;
  if (l < Rt || l >= p || u < Rt || u >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: d, k1: l, k2neg: f, k2: u };
}
function kc(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Na(e, t) {
  ii(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Fn(n.lowS, "lowS"), Fn(n.prehash, "prehash"), n.format !== void 0 && kc(n.format), n;
}
let Ev = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const mt = {
  // asn.1 DER encoding utils
  Err: Ev,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = mt;
      if (os(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = ho(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? ho(i.length / 2 | 128) : "";
      return ho(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = mt;
      t = oe(t, void 0, "DER data");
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
        const l = t.subarray(r, r + c);
        if (l.length !== c)
          throw new n("tlv.decode: length bytes not complete");
        if (l[0] === 0)
          throw new n("tlv.decode(long): zero leftmost byte");
        for (const u of l)
          s = s << 8 | u;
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
      const { Err: t } = mt;
      if (ul(e), e < Rt)
        throw new t("integer: negative integers are not allowed");
      let n = ho(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = mt;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Xi(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = mt, i = oe(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: l, l: u } = r.decode(2, c);
    if (u.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(l) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = mt, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(mt._tlv);
Object.freeze(mt._int);
Object.freeze(mt);
const Rt = /* @__PURE__ */ BigInt(0), Un = /* @__PURE__ */ BigInt(1), ah = /* @__PURE__ */ BigInt(2), wo = /* @__PURE__ */ BigInt(3), Av = /* @__PURE__ */ BigInt(4);
function Sv(e, t = {}) {
  const n = ih("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  ii(t, {}, {
    allowInfinityPoint: "boolean",
    clearCofactor: "function",
    isTorsionFree: "function",
    fromBytes: "function",
    toBytes: "function",
    endo: "object"
  });
  const { endo: c, allowInfinityPoint: l } = t;
  if (c && (!r.is0(o.a) || typeof c.beta != "bigint" || !Array.isArray(c.basises)))
    throw new Error('invalid endo: expected "beta": bigint and "basises": array');
  const u = lh(r, i);
  function d() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(U, E, v) {
    if (l && E.is0())
      return Uint8Array.of(0);
    const { x: k, y: x } = E.toAffine(), _ = r.toBytes(k);
    if (Fn(v, "isCompressed"), v) {
      d();
      const $ = !r.isOdd(x);
      return ut(ch($), _);
    } else
      return ut(Uint8Array.of(4), _, r.toBytes(x));
  }
  function p(U) {
    oe(U, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: v } = u, k = U.length, x = U[0], _ = U.subarray(1);
    if (l && k === 1 && x === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (k === E && (x === 2 || x === 3)) {
      const $ = r.fromBytes(_);
      if (!r.isValid($))
        throw new Error("bad point: is not on curve, wrong x");
      const A = w($);
      let T;
      try {
        T = r.sqrt(A);
      } catch (N) {
        const M = N instanceof Error ? ": " + N.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + M);
      }
      d();
      const P = r.isOdd(T);
      return (x & 1) === 1 !== P && (T = r.neg(T)), { x: $, y: T };
    } else if (k === v && x === 4) {
      const $ = r.BYTES, A = r.fromBytes(_.subarray(0, $)), T = r.fromBytes(_.subarray($, $ * 2));
      if (!g(A, T))
        throw new Error("bad point: is not on curve");
      return { x: A, y: T };
    } else
      throw new Error(`bad point: got length ${k}, expected compressed=${E} or uncompressed=${v}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, y = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(U) {
    const E = r.sqr(U), v = r.mul(E, U);
    return r.add(r.add(v, r.mul(U, o.a)), o.b);
  }
  function g(U, E) {
    const v = r.sqr(E), k = w(U);
    return r.eql(v, k);
  }
  if (!g(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, wo), Av), b = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, b)))
    throw new Error("bad curve params: a or b");
  function C(U, E, v = !1) {
    if (!r.isValid(E) || v && r.is0(E))
      throw new Error(`bad point coordinate ${U}`);
    return E;
  }
  function B(U) {
    if (!(U instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function R(U) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return kv(U, c.basises, i.ORDER);
  }
  function H(U, E, v, k, x) {
    return v = new L(r.mul(v.X, U), v.Y, v.Z), E = as(k, E), v = as(x, v), E.add(v);
  }
  class L {
    // base / generator point
    static BASE = new L(o.Gx, o.Gy, r.ONE);
    // zero / infinity / identity point
    static ZERO = new L(r.ZERO, r.ONE, r.ZERO);
    // 0, 1, 0
    // math field
    static Fp = r;
    // scalar field
    static Fn = i;
    X;
    Y;
    Z;
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(E, v, k) {
      this.X = C("x", E), this.Y = C("y", v, !0), this.Z = C("z", k), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: v, y: k } = E || {};
      if (!E || !r.isValid(v) || !r.isValid(k))
        throw new Error("invalid affine point");
      if (E instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(v) && r.is0(k) ? L.ZERO : new L(v, k, r.ONE);
    }
    static fromBytes(E) {
      const v = L.fromAffine(y(oe(E, void 0, "point")));
      return v.assertValidity(), v;
    }
    static fromHex(E) {
      return L.fromBytes(We(E));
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
    precompute(E = 8, v = !0) {
      return D.createCache(this, E), v || this.multiply(wo), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      const E = this;
      if (E.is0()) {
        if (t.allowInfinityPoint && r.is0(E.X) && r.eql(E.Y, r.ONE) && r.is0(E.Z))
          return;
        throw new Error("bad point: ZERO");
      }
      const { x: v, y: k } = E.toAffine();
      if (!r.isValid(v) || !r.isValid(k))
        throw new Error("bad point: x or y not field elements");
      if (!g(v, k))
        throw new Error("bad point: equation left != right");
      if (!E.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
    }
    hasEvenY() {
      const { y: E } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(E);
    }
    /** Compare one point to another. */
    equals(E) {
      B(E);
      const { X: v, Y: k, Z: x } = this, { X: _, Y: $, Z: A } = E, T = r.eql(r.mul(v, A), r.mul(_, x)), P = r.eql(r.mul(k, A), r.mul($, x));
      return T && P;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new L(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: E, b: v } = o, k = r.mul(v, wo), { X: x, Y: _, Z: $ } = this;
      let A = r.ZERO, T = r.ZERO, P = r.ZERO, O = r.mul(x, x), N = r.mul(_, _), M = r.mul($, $), z = r.mul(x, _);
      return z = r.add(z, z), P = r.mul(x, $), P = r.add(P, P), A = r.mul(E, P), T = r.mul(k, M), T = r.add(A, T), A = r.sub(N, T), T = r.add(N, T), T = r.mul(A, T), A = r.mul(z, A), P = r.mul(k, P), M = r.mul(E, M), z = r.sub(O, M), z = r.mul(E, z), z = r.add(z, P), P = r.add(O, O), O = r.add(P, O), O = r.add(O, M), O = r.mul(O, z), T = r.add(T, O), M = r.mul(_, $), M = r.add(M, M), O = r.mul(M, z), A = r.sub(A, O), P = r.mul(M, N), P = r.add(P, P), P = r.add(P, P), new L(A, T, P);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      B(E);
      const { X: v, Y: k, Z: x } = this, { X: _, Y: $, Z: A } = E;
      let T = r.ZERO, P = r.ZERO, O = r.ZERO;
      const N = o.a, M = r.mul(o.b, wo);
      let z = r.mul(v, _), K = r.mul(k, $), F = r.mul(x, A), q = r.add(v, k), j = r.add(_, $);
      q = r.mul(q, j), j = r.add(z, K), q = r.sub(q, j), j = r.add(v, x);
      let G = r.add(_, A);
      return j = r.mul(j, G), G = r.add(z, F), j = r.sub(j, G), G = r.add(k, x), T = r.add($, A), G = r.mul(G, T), T = r.add(K, F), G = r.sub(G, T), O = r.mul(N, j), T = r.mul(M, F), O = r.add(T, O), T = r.sub(K, O), O = r.add(K, O), P = r.mul(T, O), K = r.add(z, z), K = r.add(K, z), F = r.mul(N, F), j = r.mul(M, j), K = r.add(K, F), F = r.sub(z, F), F = r.mul(N, F), j = r.add(j, F), z = r.mul(K, j), P = r.add(P, z), z = r.mul(G, j), T = r.mul(q, T), T = r.sub(T, z), z = r.mul(q, K), O = r.mul(G, O), O = r.add(O, z), new L(T, P, O);
    }
    subtract(E) {
      return B(E), this.add(E.negate());
    }
    is0() {
      return this.equals(L.ZERO);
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
    multiply(E) {
      const { endo: v } = t;
      if (!i.isValidNot0(E))
        throw new RangeError("invalid scalar: out of range");
      let k, x;
      const _ = ($) => D.cached(this, $, (A) => Pi(L, A));
      if (v) {
        const { k1neg: $, k1: A, k2neg: T, k2: P } = R(E), { p: O, f: N } = _(A), { p: M, f: z } = _(P);
        x = N.add(z), k = H(v.beta, O, M, $, T);
      } else {
        const { p: $, f: A } = _(E);
        k = $, x = A;
      }
      return Pi(L, [k, x])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: v } = t, k = this, x = E;
      if (!i.isValid(x))
        throw new RangeError("invalid scalar: out of range");
      if (x === Rt || k.is0())
        return L.ZERO;
      if (x === Un)
        return k;
      if (D.hasCache(this))
        return this.multiply(x);
      if (v) {
        const { k1neg: _, k1: $, k2neg: A, k2: T } = R(x), { p1: P, p2: O } = sv(L, k, $, T);
        return H(v.beta, P, O, _, A);
      } else
        return D.unsafe(k, x);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      const v = this;
      let k = E;
      const { X: x, Y: _, Z: $ } = v;
      if (r.eql($, r.ONE))
        return { x, y: _ };
      const A = v.is0();
      k == null && (k = A ? r.ONE : r.inv($));
      const T = r.mul(x, k), P = r.mul(_, k), O = r.mul($, k);
      if (A)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(O, r.ONE))
        throw new Error("invZ was invalid");
      return { x: T, y: P };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return s === Un ? !0 : E ? E(L, this) : D.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return s === Un ? this : E ? E(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Un ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(E = !0) {
      return Fn(E, "isCompressed"), this.assertValidity(), h(L, this, E);
    }
    toHex(E = !0) {
      return Z(this.toBytes(E));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const I = i.BITS, D = new rh(L, t.endo ? Math.ceil(I / 2) : I);
  return I >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function ch(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function lh(e, t) {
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
function _v(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? dl : t.randomBytes, i = Object.assign(lh(e.Fp, n), {
    seed: Math.max(Qp(n.ORDER), 16)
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
    const { publicKey: y, publicKeyUncompressed: w } = i;
    try {
      const g = p.length;
      return h === !0 && g !== y || h === !1 && g !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p) {
    return p = p === void 0 ? r(i.seed) : p, eh(oe(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function l(p) {
    const { secretKey: h, publicKey: y, publicKeyUncompressed: w } = i, g = n._lengths;
    if (!ll(p))
      return;
    const m = oe(p, void 0, "key").length, b = m === y || m === w, C = m === h || !!g?.includes(m);
    if (!(b && C))
      return b;
  }
  function u(p, h, y = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const w = n.fromBytes(p);
    return e.fromBytes(h).multiply(w).toBytes(y);
  }
  const d = {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a
  }, f = yl(a, c);
  return Object.freeze(d), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: f, Point: e, utils: d, lengths: i });
}
function Iv(e, t, n = {}) {
  const r = t;
  Lp(r), ii(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? dl : n.randomBytes, o = n.hmac === void 0 ? (x, _) => xc(r, x, _) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: l } = a, { keygen: u, getPublicKey: d, getSharedSecret: f, utils: p, lengths: h } = _v(e, n), y = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * ah + Un < s.ORDER;
  function g(x) {
    const _ = c >> Un;
    return x > _;
  }
  function m(x, _) {
    if (!a.isValidNot0(_))
      throw new Error(`invalid signature ${x}: out of range 1..Point.Fn.ORDER`);
    return _;
  }
  function b() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function C(x, _) {
    kc(_);
    const $ = h.signature, A = _ === "compact" ? $ : _ === "recovered" ? $ + 1 : void 0;
    return oe(x, A);
  }
  class B {
    r;
    s;
    recovery;
    constructor(_, $, A) {
      if (this.r = m("r", _), this.s = m("s", $), A != null) {
        if (b(), ![0, 1, 2, 3].includes(A))
          throw new Error("invalid recovery id");
        this.recovery = A;
      }
      Object.freeze(this);
    }
    static fromBytes(_, $ = y.format) {
      C(_, $);
      let A;
      if ($ === "der") {
        const { r: N, s: M } = mt.toSig(oe(_));
        return new B(N, M);
      }
      $ === "recovered" && (A = _[0], $ = "compact", _ = _.subarray(1));
      const T = h.signature / 2, P = _.subarray(0, T), O = _.subarray(T, T * 2);
      return new B(a.fromBytes(P), a.fromBytes(O), A);
    }
    static fromHex(_, $) {
      return this.fromBytes(We(_), $);
    }
    assertRecovery() {
      const { recovery: _ } = this;
      if (_ == null)
        throw new Error("invalid recovery id: must be present");
      return _;
    }
    addRecoveryBit(_) {
      return new B(this.r, this.s, _);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(_) {
      const { r: $, s: A } = this, T = this.assertRecovery(), P = T === 2 || T === 3 ? $ + c : $;
      if (!s.isValid(P))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const O = s.toBytes(P), N = e.fromBytes(ut(ch((T & 1) === 0), O)), M = a.inv(P), z = H(oe(_, void 0, "msgHash")), K = a.create(-z * M), F = a.create(A * M), q = e.BASE.multiplyUnsafe(K).add(N.multiplyUnsafe(F));
      if (q.is0())
        throw new Error("invalid recovery: point at infinify");
      return q.assertValidity(), q;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return g(this.s);
    }
    toBytes(_ = y.format) {
      if (kc(_), _ === "der")
        return We(mt.hexFromSig(this));
      const { r: $, s: A } = this, T = a.toBytes($), P = a.toBytes(A);
      return _ === "recovered" ? (b(), ut(Uint8Array.of(this.assertRecovery()), T, P)) : ut(T, P);
    }
    toHex(_) {
      return Z(this.toBytes(_));
    }
  }
  Object.freeze(B.prototype), Object.freeze(B);
  const R = n.bits2int === void 0 ? function(_) {
    if (_.length > 8192)
      throw new Error("input is too large");
    const $ = Xi(_), A = _.length * 8 - l;
    return A > 0 ? $ >> BigInt(A) : $;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(_) {
    return a.create(R(_));
  } : n.bits2int_modN, L = hl(l);
  function I(x) {
    return ss("num < 2^" + l, x, Rt, L), a.toBytes(x);
  }
  function D(x, _) {
    return oe(x, void 0, "message"), _ ? oe(r(x), void 0, "prehashed message") : x;
  }
  function U(x, _, $) {
    const { lowS: A, prehash: T, extraEntropy: P } = Na($, y);
    x = D(x, T);
    const O = H(x), N = a.fromBytes(_);
    if (!a.isValidNot0(N))
      throw new Error("invalid private key");
    const M = [I(N), I(O)];
    if (P != null && P !== !1) {
      const q = P === !0 ? i(h.secretKey) : P;
      M.push(oe(q, void 0, "extraEntropy"));
    }
    const z = ut(...M), K = O;
    function F(q) {
      const j = R(q);
      if (!a.isValidNot0(j))
        return;
      const G = a.inv(j), J = e.BASE.multiply(j).toAffine(), we = a.create(J.x);
      if (we === Rt)
        return;
      const se = a.create(G * a.create(K + we * N));
      if (se === Rt)
        return;
      let xe = (J.x === we ? 0 : 2) | Number(J.y & Un), Ze = se;
      return A && g(se) && (Ze = a.neg(se), xe ^= 1), new B(we, Ze, w ? void 0 : xe);
    }
    return { seed: z, k2sig: F };
  }
  function E(x, _, $ = {}) {
    const { seed: A, k2sig: T } = U(x, _, $);
    return Y0(r.outputLen, a.BYTES, o)(A, T).toBytes($.format);
  }
  function v(x, _, $, A = {}) {
    const { lowS: T, prehash: P, format: O } = Na(A, y);
    if ($ = oe($, void 0, "publicKey"), _ = D(_, P), !ll(x)) {
      const N = x instanceof B ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + N);
    }
    C(x, O);
    try {
      const N = B.fromBytes(x, O), M = e.fromBytes($);
      if (T && N.hasHighS())
        return !1;
      const { r: z, s: K } = N, F = H(_), q = a.inv(K), j = a.create(F * q), G = a.create(z * q), J = e.BASE.multiplyUnsafe(j).add(M.multiplyUnsafe(G));
      return J.is0() ? !1 : a.create(J.x) === z;
    } catch {
      return !1;
    }
  }
  function k(x, _, $ = {}) {
    const { prehash: A } = Na($, y);
    return _ = D(_, A), B.fromBytes(x, "recovered").recoverPublicKey(_).toBytes();
  }
  return Object.freeze({
    keygen: u,
    getPublicKey: d,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: E,
    verify: v,
    recoverPublicKey: k,
    Signature: B,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ea = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, Tv = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Bv = /* @__PURE__ */ BigInt(0), Ec = /* @__PURE__ */ BigInt(2);
function Pv(e) {
  const t = ea.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), l = e * e * e % t, u = l * l * e % t, d = ge(u, n, t) * u % t, f = ge(d, n, t) * u % t, p = ge(f, Ec, t) * l % t, h = ge(p, i, t) * p % t, y = ge(h, o, t) * h % t, w = ge(y, a, t) * y % t, g = ge(w, c, t) * w % t, m = ge(g, a, t) * y % t, b = ge(m, n, t) * u % t, C = ge(b, s, t) * h % t, B = ge(C, r, t) * l % t, R = ge(B, Ec, t);
  if (!cs.eql(cs.sqr(R), e))
    throw new Error("Cannot find square root");
  return R;
}
const cs = Qs(ea.p, { sqrt: Pv }), yr = /* @__PURE__ */ Sv(ea, {
  Fp: cs,
  endo: Tv
}), fe = /* @__PURE__ */ Iv(yr, ue), du = {};
function ls(e, ...t) {
  let n = du[e];
  if (n === void 0) {
    const r = ue(G0(e));
    n = ut(r, r), du[e] = n;
  }
  return ue(ut(n, ...t));
}
const ta = (e) => e.toBytes(!0).slice(1), na = (e) => e % Ec === Bv;
function dh(e) {
  const { Fn: t, BASE: n } = yr, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: na(i.y) ? r : t.neg(r), bytes: ta(i) };
}
function uh(e) {
  const t = cs;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  na(i) || (i = t.neg(i));
  const o = yr.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const zr = Xi;
function fh(...e) {
  return yr.Fn.create(zr(ls("BIP0340/challenge", ...e)));
}
function uu(e) {
  return dh(e).bytes;
}
function $v(e, t, n = al(32)) {
  const { Fn: r, BASE: i } = yr, o = oe(e, void 0, "message"), { bytes: s, scalar: a } = dh(t), c = oe(n, 32, "auxRand"), l = r.toBytes(a ^ zr(ls("BIP0340/aux", c))), u = ls("BIP0340/nonce", l, s, o), d = r.create(zr(u));
  if (d === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(d), p = na(f.y) ? d : r.neg(d), h = ta(f), y = fh(h, s, o), w = new Uint8Array(64);
  if (w.set(h, 0), w.set(r.toBytes(r.create(p + y * a)), 32), !ph(w, o, s))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function ph(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = yr, s = oe(e, 64, "signature"), a = oe(t, void 0, "message"), c = oe(n, 32, "publicKey");
  try {
    const l = uh(zr(c)), u = zr(s.subarray(0, 32));
    if (!r.isValidNot0(u))
      return !1;
    const d = zr(s.subarray(32, 64));
    if (!i.isValidNot0(d))
      return !1;
    const f = fh(i.toBytes(u), ta(l), a), p = o.multiplyUnsafe(d).add(l.multiplyUnsafe(i.neg(f))), { x: h, y } = p.toAffine();
    return !(p.is0() || !na(y) || h !== u);
  } catch {
    return !1;
  }
}
const Cn = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? al(48) : r, eh(r, ea.n));
  return Object.freeze({
    keygen: yl(n, uu),
    getPublicKey: uu,
    sign: $v,
    verify: ph,
    Point: yr,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: ls,
      lift_x: uh,
      pointToBytes: ta
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), Ov = /* @__PURE__ */ Uint8Array.from([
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
]), hh = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), Cv = hh.map((e) => (9 * e + 5) % 16), wh = /* @__PURE__ */ (() => {
  const n = [[hh], [Cv]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => Ov[o]));
  return n;
})(), yh = wh[0], gh = wh[1], mh = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Rv = /* @__PURE__ */ yh.map((e, t) => e.map((n) => mh[t][n])), Lv = /* @__PURE__ */ gh.map((e, t) => e.map((n) => mh[t][n])), Hv = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Nv = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function fu(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const yo = /* @__PURE__ */ new Uint32Array(16);
class Uv extends cl {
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
      yo[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, l = this.h3 | 0, u = l, d = this.h4 | 0, f = d;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = Hv[p], w = Nv[p], g = yh[p], m = gh[p], b = Rv[p], C = Lv[p];
      for (let B = 0; B < 16; B++) {
        const R = lo(r + fu(p, o, a, l) + yo[g[B]] + y, b[B]) + d | 0;
        r = d, d = l, l = lo(a, 10) | 0, a = o, o = R;
      }
      for (let B = 0; B < 16; B++) {
        const R = lo(i + fu(h, s, c, u) + yo[m[B]] + w, C[B]) + f | 0;
        i = f, f = u, u = lo(c, 10) | 0, c = s, s = R;
      }
    }
    this.set(this.h1 + a + u | 0, this.h2 + l + f | 0, this.h3 + d + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Mt(yo);
  }
  destroy() {
    this.destroyed = !0, Mt(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const gl = /* @__PURE__ */ Js(() => new Uv()), Dv = BigInt(0), hi = BigInt(1), zv = BigInt(2), Mv = BigInt(7), Kv = BigInt(256), Fv = BigInt(113), bh = [], vh = [], xh = [];
for (let e = 0, t = hi, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], bh.push(2 * (5 * r + n)), vh.push((e + 1) * (e + 2) / 2 % 64);
  let i = Dv;
  for (let o = 0; o < 7; o++)
    t = (t << hi ^ (t >> Mv) * Fv) % Kv, t & zv && (i ^= hi << (hi << BigInt(o)) - hi);
  xh.push(i);
}
const kh = Up(xh, !0), jv = kh[0], Vv = kh[1], pu = (e, t, n) => n > 32 ? O0(e, t, n) : P0(e, t, n), hu = (e, t, n) => n > 32 ? C0(e, t, n) : $0(e, t, n);
function qv(e, t = 24) {
  if (Dt(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, l = n[c], u = n[c + 1], d = pu(l, u, 1) ^ n[a], f = hu(l, u, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= d, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = vh[s], c = pu(i, o, a), l = hu(i, o, a), u = bh[s];
      i = e[u], o = e[u + 1], e[u] = c, e[u + 1] = l;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], l = e[s + 2], u = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & l, e[s + 9] ^= ~c & u;
    }
    e[0] ^= jv[r], e[1] ^= Vv[r];
  }
  Mt(n);
}
let Wv = class Eh {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Dt(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = x0(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Wd(this.state32), qv(this.state32, this.rounds), Wd(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    qr(this), zt(t);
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
    qr(this, !1), zt(t), this.finish();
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
    return Dt(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (il(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Mt(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new Eh(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const Gv = (e, t, n, r = {}) => Js(() => new Wv(t, e, n), r), ds = /* @__PURE__ */ Gv(1, 136, 32), Zv = 1024 * 1024, Ah = Object.getPrototypeOf(Uint8Array.prototype), Yv = Object.getOwnPropertyDescriptor(Ah, Symbol.toStringTag).get, Xv = Object.getOwnPropertyDescriptor(Ah, "byteLength").get, Jv = Uint8Array.prototype.set;
function Sh(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > Zv) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function _h(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Sh(Math.ceil((e.length - t) / 2));
}
function ml(e) {
  if (typeof e == "string")
    return _h(e), We(e.startsWith("0x") ? e.slice(2) : e);
  if (Yv.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = Xv.call(e);
  Sh(t);
  const n = new Uint8Array(t);
  return Jv.call(n, e), n;
}
const _r = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ra(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ac(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function et(e, ...t) {
  if (!ra(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ih(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Ac(e.outputLen), Ac(e.blockLen);
}
function us(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Qv(e, t) {
  et(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function jn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Mr(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Bt(e, t) {
  return e << 32 - t | e >>> t;
}
function go(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Th = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", e1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function lr(e) {
  if (et(e), Th)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += e1[e[n]];
  return t;
}
const Gt = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function wu(e) {
  if (e >= Gt._0 && e <= Gt._9)
    return e - Gt._0;
  if (e >= Gt.A && e <= Gt.F)
    return e - (Gt.A - 10);
  if (e >= Gt.a && e <= Gt.f)
    return e - (Gt.a - 10);
}
function Li(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Th)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = wu(e.charCodeAt(o)), a = wu(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Bh(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function bl(e) {
  return typeof e == "string" && (e = Bh(e)), et(e), e;
}
function lt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    et(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let Ph = class {
};
function vl(e) {
  const t = (r) => e().update(bl(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function $h(e = 32) {
  if (_r && typeof _r.getRandomValues == "function")
    return _r.getRandomValues(new Uint8Array(e));
  if (_r && typeof _r.randomBytes == "function")
    return Uint8Array.from(_r.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const xl = /* @__PURE__ */ BigInt(0), Sc = /* @__PURE__ */ BigInt(1);
function fs(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function nr(e, t, n = "") {
  const r = ra(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function mo(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Oh(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? xl : BigInt("0x" + e);
}
function ia(e) {
  return Oh(lr(e));
}
function Ch(e) {
  return et(e), Oh(lr(Uint8Array.from(e).reverse()));
}
function kl(e, t) {
  return Li(e.toString(16).padStart(t * 2, "0"));
}
function Rh(e, t) {
  return kl(e, t).reverse();
}
function Ye(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = Li(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (ra(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Ua = (e) => typeof e == "bigint" && xl <= e;
function t1(e, t, n) {
  return Ua(e) && Ua(t) && Ua(n) && t <= e && e < n;
}
function n1(e, t, n, r) {
  if (!t1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Lh(e) {
  let t;
  for (t = 0; e > xl; e >>= Sc, t += 1)
    ;
  return t;
}
const Ji = (e) => (Sc << BigInt(e)) - Sc;
function r1(e, t, n) {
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
  }, l = (...p) => n(s, o, ...p), u = (p = r(0)) => {
    s = l(i(0), p), o = l(), p.length !== 0 && (s = l(i(1), p), o = l());
  }, d = () => {
    if (a++ >= 1e3)
      throw new Error("drbg: tried 1000 values");
    let p = 0;
    const h = [];
    for (; p < t; ) {
      o = l();
      const y = o.slice();
      h.push(y), p += o.length;
    }
    return lt(...h);
  };
  return (p, h) => {
    c(), u(p);
    let y;
    for (; !(y = h(d())); )
      u();
    return c(), y;
  };
}
function El(e, t, n = {}) {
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
function yu(e) {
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
const Xe = BigInt(0), Ge = BigInt(1), rr = /* @__PURE__ */ BigInt(2), Hh = /* @__PURE__ */ BigInt(3), Nh = /* @__PURE__ */ BigInt(4), Uh = /* @__PURE__ */ BigInt(5), i1 = /* @__PURE__ */ BigInt(7), Dh = /* @__PURE__ */ BigInt(8), o1 = /* @__PURE__ */ BigInt(9), zh = /* @__PURE__ */ BigInt(16);
function ct(e, t) {
  const n = e % t;
  return n >= Xe ? n : t + n;
}
function ot(e, t, n) {
  let r = e;
  for (; t-- > Xe; )
    r *= r, r %= n;
  return r;
}
function gu(e, t) {
  if (e === Xe)
    throw new Error("invert: expected non-zero number");
  if (t <= Xe)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = ct(e, t), r = t, i = Xe, o = Ge;
  for (; n !== Xe; ) {
    const a = r / n, c = r % n, l = i - o * a;
    r = n, n = c, i = o, o = l;
  }
  if (r !== Ge)
    throw new Error("invert: does not exist");
  return ct(i, t);
}
function Al(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Mh(e, t) {
  const n = (e.ORDER + Ge) / Nh, r = e.pow(t, n);
  return Al(e, r, t), r;
}
function s1(e, t) {
  const n = (e.ORDER - Uh) / Dh, r = e.mul(t, rr), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, rr), i), a = e.mul(o, e.sub(s, e.ONE));
  return Al(e, a, t), a;
}
function a1(e) {
  const t = Qi(e), n = Kh(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + i1) / zh;
  return (a, c) => {
    let l = a.pow(c, s), u = a.mul(l, r);
    const d = a.mul(l, i), f = a.mul(l, o), p = a.eql(a.sqr(u), c), h = a.eql(a.sqr(d), c);
    l = a.cmov(l, u, p), u = a.cmov(f, d, h);
    const y = a.eql(a.sqr(u), c), w = a.cmov(l, u, y);
    return Al(a, w, c), w;
  };
}
function Kh(e) {
  if (e < Hh)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ge, n = 0;
  for (; t % rr === Xe; )
    t /= rr, n++;
  let r = rr;
  const i = Qi(e);
  for (; mu(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Mh;
  let o = i.pow(r, t);
  const s = (t + Ge) / rr;
  return function(c, l) {
    if (c.is0(l))
      return l;
    if (mu(c, l) !== 1)
      throw new Error("Cannot find square root");
    let u = n, d = c.mul(c.ONE, o), f = c.pow(l, t), p = c.pow(l, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, y = c.sqr(f);
      for (; !c.eql(y, c.ONE); )
        if (h++, y = c.sqr(y), h === u)
          throw new Error("Cannot find square root");
      const w = Ge << BigInt(u - h - 1), g = c.pow(d, w);
      u = h, d = c.sqr(g), f = c.mul(f, d), p = c.mul(p, g);
    }
    return p;
  };
}
function c1(e) {
  return e % Nh === Hh ? Mh : e % Dh === Uh ? s1 : e % zh === o1 ? a1(e) : Kh(e);
}
const l1 = [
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
function d1(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = l1.reduce((r, i) => (r[i] = "function", r), t);
  return El(e, n), e;
}
function u1(e, t, n) {
  if (n < Xe)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Xe)
    return e.ONE;
  if (n === Ge)
    return t;
  let r = e.ONE, i = t;
  for (; n > Xe; )
    n & Ge && (r = e.mul(r, i)), i = e.sqr(i), n >>= Ge;
  return r;
}
function Fh(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function mu(e, t) {
  const n = (e.ORDER - Ge) / rr, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function jh(e, t) {
  t !== void 0 && Ac(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Qi(e, t, n = !1, r = {}) {
  if (e <= Xe)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: l } = jh(e, i);
  if (l > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let u;
  const d = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: l,
    MASK: Ji(c),
    ZERO: Xe,
    ONE: Ge,
    allowedLengths: a,
    create: (f) => ct(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return Xe <= f && f < e;
    },
    is0: (f) => f === Xe,
    // is valid and invertible
    isValidNot0: (f) => !d.is0(f) && d.isValid(f),
    isOdd: (f) => (f & Ge) === Ge,
    neg: (f) => ct(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => ct(f * f, e),
    add: (f, p) => ct(f + p, e),
    sub: (f, p) => ct(f - p, e),
    mul: (f, p) => ct(f * p, e),
    pow: (f, p) => u1(d, f, p),
    div: (f, p) => ct(f * gu(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => gu(f, e),
    sqrt: o || ((f) => (u || (u = c1(e)), u(d, f))),
    toBytes: (f) => n ? Rh(f, l) : kl(f, l),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > l)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const y = new Uint8Array(l);
        y.set(f, n ? 0 : y.length - f.length), f = y;
      }
      if (f.length !== l)
        throw new Error("Field.fromBytes: expected " + l + " bytes, got " + f.length);
      let h = n ? Ch(f) : ia(f);
      if (s && (h = ct(h, e)), !p && !d.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Fh(d, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(d);
}
function Vh(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function qh(e) {
  const t = Vh(e);
  return t + Math.ceil(t / 2);
}
function f1(e, t, n = !1) {
  const r = e.length, i = Vh(t), o = qh(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Ch(e) : ia(e), a = ct(s, t - Ge) + Ge;
  return n ? Rh(a, i) : kl(a, i);
}
function p1(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, l = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + l, a, r);
}
function h1(e, t, n) {
  return e & t ^ ~e & n;
}
function w1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Sl = class extends Ph {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Mr(this.buffer);
  }
  update(t) {
    us(this), t = bl(t), et(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Mr(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    us(this), Qv(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, jn(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let d = s; d < i; d++)
      n[d] = 0;
    p1(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Mr(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const l = c / 4, u = this.get();
    if (l > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let d = 0; d < l; d++)
      a.setUint32(4 * d, u[d], o);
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
const En = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Ne = /* @__PURE__ */ Uint32Array.from([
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
]), bo = /* @__PURE__ */ BigInt(2 ** 32 - 1), bu = /* @__PURE__ */ BigInt(32);
function y1(e, t = !1) {
  return t ? { h: Number(e & bo), l: Number(e >> bu & bo) } : { h: Number(e >> bu & bo) | 0, l: Number(e & bo) | 0 };
}
function g1(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = y1(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const vu = (e, t, n) => e >>> n, xu = (e, t, n) => e << 32 - n | t >>> n, Ir = (e, t, n) => e >>> n | t << 32 - n, Tr = (e, t, n) => e << 32 - n | t >>> n, vo = (e, t, n) => e << 64 - n | t >>> n - 32, xo = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Zt(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const m1 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), b1 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, v1 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), x1 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, k1 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), E1 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, A1 = /* @__PURE__ */ Uint32Array.from([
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
]), An = /* @__PURE__ */ new Uint32Array(64);
let S1 = class extends Sl {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = En[0] | 0, this.B = En[1] | 0, this.C = En[2] | 0, this.D = En[3] | 0, this.E = En[4] | 0, this.F = En[5] | 0, this.G = En[6] | 0, this.H = En[7] | 0;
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
    for (let d = 0; d < 16; d++, n += 4)
      An[d] = t.getUint32(n, !1);
    for (let d = 16; d < 64; d++) {
      const f = An[d - 15], p = An[d - 2], h = Bt(f, 7) ^ Bt(f, 18) ^ f >>> 3, y = Bt(p, 17) ^ Bt(p, 19) ^ p >>> 10;
      An[d] = y + An[d - 7] + h + An[d - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: l, H: u } = this;
    for (let d = 0; d < 64; d++) {
      const f = Bt(a, 6) ^ Bt(a, 11) ^ Bt(a, 25), p = u + f + h1(a, c, l) + A1[d] + An[d] | 0, y = (Bt(r, 2) ^ Bt(r, 13) ^ Bt(r, 22)) + w1(r, i, o) | 0;
      u = l, l = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, l = l + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, l, u);
  }
  roundClean() {
    jn(An);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), jn(this.buffer);
  }
};
const Wh = g1([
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
].map((e) => BigInt(e))), _1 = Wh[0], I1 = Wh[1], Sn = /* @__PURE__ */ new Uint32Array(80), _n = /* @__PURE__ */ new Uint32Array(80);
let T1 = class extends Sl {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = Ne[0] | 0, this.Al = Ne[1] | 0, this.Bh = Ne[2] | 0, this.Bl = Ne[3] | 0, this.Ch = Ne[4] | 0, this.Cl = Ne[5] | 0, this.Dh = Ne[6] | 0, this.Dl = Ne[7] | 0, this.Eh = Ne[8] | 0, this.El = Ne[9] | 0, this.Fh = Ne[10] | 0, this.Fl = Ne[11] | 0, this.Gh = Ne[12] | 0, this.Gl = Ne[13] | 0, this.Hh = Ne[14] | 0, this.Hl = Ne[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: l, El: u, Fh: d, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = l | 0, this.El = u | 0, this.Fh = d | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let b = 0; b < 16; b++, n += 4)
      Sn[b] = t.getUint32(n), _n[b] = t.getUint32(n += 4);
    for (let b = 16; b < 80; b++) {
      const C = Sn[b - 15] | 0, B = _n[b - 15] | 0, R = Ir(C, B, 1) ^ Ir(C, B, 8) ^ vu(C, B, 7), H = Tr(C, B, 1) ^ Tr(C, B, 8) ^ xu(C, B, 7), L = Sn[b - 2] | 0, I = _n[b - 2] | 0, D = Ir(L, I, 19) ^ vo(L, I, 61) ^ vu(L, I, 6), U = Tr(L, I, 19) ^ xo(L, I, 61) ^ xu(L, I, 6), E = v1(H, U, _n[b - 7], _n[b - 16]), v = x1(E, R, D, Sn[b - 7], Sn[b - 16]);
      Sn[b] = v | 0, _n[b] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: l, Dl: u, Eh: d, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: g, Hl: m } = this;
    for (let b = 0; b < 80; b++) {
      const C = Ir(d, f, 14) ^ Ir(d, f, 18) ^ vo(d, f, 41), B = Tr(d, f, 14) ^ Tr(d, f, 18) ^ xo(d, f, 41), R = d & p ^ ~d & y, H = f & h ^ ~f & w, L = k1(m, B, H, I1[b], _n[b]), I = E1(L, g, C, R, _1[b], Sn[b]), D = L | 0, U = Ir(r, i, 28) ^ vo(r, i, 34) ^ vo(r, i, 39), E = Tr(r, i, 28) ^ xo(r, i, 34) ^ xo(r, i, 39), v = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      g = y | 0, m = w | 0, y = p | 0, w = h | 0, p = d | 0, h = f | 0, { h: d, l: f } = Zt(l | 0, u | 0, I | 0, D | 0), l = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const x = m1(D, E, k);
      r = b1(x, I, U, v), i = x | 0;
    }
    ({ h: r, l: i } = Zt(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Zt(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Zt(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: l, l: u } = Zt(this.Dh | 0, this.Dl | 0, l | 0, u | 0), { h: d, l: f } = Zt(this.Eh | 0, this.El | 0, d | 0, f | 0), { h: p, l: h } = Zt(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = Zt(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: g, l: m } = Zt(this.Hh | 0, this.Hl | 0, g | 0, m | 0), this.set(r, i, o, s, a, c, l, u, d, f, p, h, y, w, g, m);
  }
  roundClean() {
    jn(Sn, _n);
  }
  destroy() {
    jn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const _l = /* @__PURE__ */ vl(() => new S1()), ku = /* @__PURE__ */ vl(() => new T1());
let Gh = class extends Ph {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Ih(t);
    const r = bl(n);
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
    this.oHash.update(o), jn(o);
  }
  update(t) {
    return us(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    us(this), et(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ps = (e, t, n) => new Gh(e, t).update(n).digest();
ps.create = (e, t) => new Gh(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Zr = BigInt(0), ir = BigInt(1);
function hs(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Da(e, t) {
  const n = Fh(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Zh(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function za(e, t) {
  Zh(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Ji(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Eu(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ir);
  const l = t * r, u = l + Math.abs(a) - 1, d = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: u, isZero: d, isNeg: f, isNegF: p, offsetF: l };
}
function B1(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function P1(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Ma = /* @__PURE__ */ new WeakMap(), Yh = /* @__PURE__ */ new WeakMap();
function Ka(e) {
  return Yh.get(e) || 1;
}
function Au(e) {
  if (e !== Zr)
    throw new Error("invalid wNAF");
}
class $1 {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Zr; )
      n & ir && (r = r.add(i)), i = i.double(), n >>= ir;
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
    const { windows: r, windowSize: i } = za(n, this.bits), o = [];
    let s = t, a = s;
    for (let c = 0; c < r; c++) {
      a = s, o.push(a);
      for (let l = 1; l < i; l++)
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
    const s = za(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: l, isZero: u, isNeg: d, isNegF: f, offsetF: p } = Eu(r, a, s);
      r = c, u ? o = o.add(hs(f, n[p])) : i = i.add(hs(d, n[l]));
    }
    return Au(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = za(t, this.bits);
    for (let s = 0; s < o.windows && r !== Zr; s++) {
      const { nextN: a, offset: c, isZero: l, isNeg: u } = Eu(r, s, o);
      if (r = a, !l) {
        const d = n[c];
        i = i.add(u ? d.negate() : d);
      }
    }
    return Au(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Ma.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Ma.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Ka(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Ka(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Zh(n, this.bits), Yh.set(t, n), Ma.delete(t);
  }
  hasCache(t) {
    return Ka(t) !== 1;
  }
}
function O1(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > Zr || r > Zr; )
    n & ir && (o = o.add(i)), r & ir && (s = s.add(i)), i = i.double(), n >>= ir, r >>= ir;
  return { p1: o, p2: s };
}
function C1(e, t, n, r) {
  B1(n, e), P1(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = Lh(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const l = Ji(c), u = new Array(Number(l) + 1).fill(s), d = Math.floor((t.BITS - 1) / c) * c;
  let f = s;
  for (let p = d; p >= 0; p -= c) {
    u.fill(s);
    for (let y = 0; y < o; y++) {
      const w = r[y], g = Number(w >> BigInt(p) & l);
      u[g] = u[g].add(n[y]);
    }
    let h = s;
    for (let y = u.length - 1, w = s; y > 0; y--)
      w = w.add(u[y]), h = h.add(w);
    if (f = f.add(h), p !== 0)
      for (let y = 0; y < c; y++)
        f = f.double();
  }
  return f;
}
function Su(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return d1(t), t;
  } else
    return Qi(e, { isLE: n });
}
function R1(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const l = t[c];
    if (!(typeof l == "bigint" && l > Zr))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Su(t.p, n.Fp, r), o = Su(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const _u = (e, t) => (e + (e >= 0 ? t : -t) / Xh) / t;
function L1(e, t, n) {
  const [[r, i], [o, s]] = t, a = _u(s * e, n), c = _u(-i * e, n);
  let l = e - a * r - c * o, u = -a * i - c * s;
  const d = l < nn, f = u < nn;
  d && (l = -l), f && (u = -u);
  const p = Ji(Math.ceil(Lh(n) / 2)) + Kr;
  if (l < nn || l >= p || u < nn || u >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: d, k1: l, k2neg: f, k2: u };
}
function _c(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Fa(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return fs(n.lowS, "lowS"), fs(n.prehash, "prehash"), n.format !== void 0 && _c(n.format), n;
}
class H1 extends Error {
  constructor(t = "") {
    super(t);
  }
}
const en = {
  // asn.1 DER encoding utils
  Err: H1,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = en;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = mo(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? mo(i.length / 2 | 128) : "";
      return mo(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = en;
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
        const l = t.subarray(r, r + c);
        if (l.length !== c)
          throw new n("tlv.decode: length bytes not complete");
        if (l[0] === 0)
          throw new n("tlv.decode(long): zero leftmost byte");
        for (const u of l)
          s = s << 8 | u;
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
      const { Err: t } = en;
      if (e < nn)
        throw new t("integer: negative integers are not allowed");
      let n = mo(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = en;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return ia(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = en, i = Ye("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: l, l: u } = r.decode(2, c);
    if (u.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(l) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = en, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, nn = BigInt(0), Kr = BigInt(1), Xh = BigInt(2), ko = BigInt(3), N1 = BigInt(4);
function Hr(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = Ye("private key", t);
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
function U1(e, t = {}) {
  const n = R1("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  El(t, {}, {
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
  const l = Qh(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function d(E, v, k) {
    const { x, y: _ } = v.toAffine(), $ = r.toBytes(x);
    if (fs(k, "isCompressed"), k) {
      u();
      const A = !r.isOdd(_);
      return lt(Jh(A), $);
    } else
      return lt(Uint8Array.of(4), $, r.toBytes(_));
  }
  function f(E) {
    nr(E, void 0, "Point");
    const { publicKey: v, publicKeyUncompressed: k } = l, x = E.length, _ = E[0], $ = E.subarray(1);
    if (x === v && (_ === 2 || _ === 3)) {
      const A = r.fromBytes($);
      if (!r.isValid(A))
        throw new Error("bad point: is not on curve, wrong x");
      const T = y(A);
      let P;
      try {
        P = r.sqrt(T);
      } catch (M) {
        const z = M instanceof Error ? ": " + M.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      u();
      const O = r.isOdd(P);
      return (_ & 1) === 1 !== O && (P = r.neg(P)), { x: A, y: P };
    } else if (x === k && _ === 4) {
      const A = r.BYTES, T = r.fromBytes($.subarray(0, A)), P = r.fromBytes($.subarray(A, A * 2));
      if (!w(T, P))
        throw new Error("bad point: is not on curve");
      return { x: T, y: P };
    } else
      throw new Error(`bad point: got length ${x}, expected compressed=${v} or uncompressed=${k}`);
  }
  const p = t.toBytes || d, h = t.fromBytes || f;
  function y(E) {
    const v = r.sqr(E), k = r.mul(v, E);
    return r.add(r.add(k, r.mul(E, o.a)), o.b);
  }
  function w(E, v) {
    const k = r.sqr(v), x = y(E);
    return r.eql(k, x);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const g = r.mul(r.pow(o.a, ko), N1), m = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(g, m)))
    throw new Error("bad curve params: a or b");
  function b(E, v, k = !1) {
    if (!r.isValid(v) || k && r.is0(v))
      throw new Error(`bad point coordinate ${E}`);
    return v;
  }
  function C(E) {
    if (!(E instanceof I))
      throw new Error("ProjectivePoint expected");
  }
  function B(E) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return L1(E, c.basises, i.ORDER);
  }
  const R = yu((E, v) => {
    const { X: k, Y: x, Z: _ } = E;
    if (r.eql(_, r.ONE))
      return { x: k, y: x };
    const $ = E.is0();
    v == null && (v = $ ? r.ONE : r.inv(_));
    const A = r.mul(k, v), T = r.mul(x, v), P = r.mul(_, v);
    if ($)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(P, r.ONE))
      throw new Error("invZ was invalid");
    return { x: A, y: T };
  }), H = yu((E) => {
    if (E.is0()) {
      if (t.allowInfinityPoint && !r.is0(E.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: v, y: k } = E.toAffine();
    if (!r.isValid(v) || !r.isValid(k))
      throw new Error("bad point: x or y not field elements");
    if (!w(v, k))
      throw new Error("bad point: equation left != right");
    if (!E.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(E, v, k, x, _) {
    return k = new I(r.mul(k.X, E), k.Y, k.Z), v = hs(x, v), k = hs(_, k), v.add(k);
  }
  class I {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(v, k, x) {
      this.X = b("x", v), this.Y = b("y", k, !0), this.Z = b("z", x), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(v) {
      const { x: k, y: x } = v || {};
      if (!v || !r.isValid(k) || !r.isValid(x))
        throw new Error("invalid affine point");
      if (v instanceof I)
        throw new Error("projective point not allowed");
      return r.is0(k) && r.is0(x) ? I.ZERO : new I(k, x, r.ONE);
    }
    static fromBytes(v) {
      const k = I.fromAffine(h(nr(v, void 0, "point")));
      return k.assertValidity(), k;
    }
    static fromHex(v) {
      return I.fromBytes(Ye("pointHex", v));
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
    precompute(v = 8, k = !0) {
      return U.createCache(this, v), k || this.multiply(ko), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      H(this);
    }
    hasEvenY() {
      const { y: v } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(v);
    }
    /** Compare one point to another. */
    equals(v) {
      C(v);
      const { X: k, Y: x, Z: _ } = this, { X: $, Y: A, Z: T } = v, P = r.eql(r.mul(k, T), r.mul($, _)), O = r.eql(r.mul(x, T), r.mul(A, _));
      return P && O;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new I(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: v, b: k } = o, x = r.mul(k, ko), { X: _, Y: $, Z: A } = this;
      let T = r.ZERO, P = r.ZERO, O = r.ZERO, N = r.mul(_, _), M = r.mul($, $), z = r.mul(A, A), K = r.mul(_, $);
      return K = r.add(K, K), O = r.mul(_, A), O = r.add(O, O), T = r.mul(v, O), P = r.mul(x, z), P = r.add(T, P), T = r.sub(M, P), P = r.add(M, P), P = r.mul(T, P), T = r.mul(K, T), O = r.mul(x, O), z = r.mul(v, z), K = r.sub(N, z), K = r.mul(v, K), K = r.add(K, O), O = r.add(N, N), N = r.add(O, N), N = r.add(N, z), N = r.mul(N, K), P = r.add(P, N), z = r.mul($, A), z = r.add(z, z), N = r.mul(z, K), T = r.sub(T, N), O = r.mul(z, M), O = r.add(O, O), O = r.add(O, O), new I(T, P, O);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(v) {
      C(v);
      const { X: k, Y: x, Z: _ } = this, { X: $, Y: A, Z: T } = v;
      let P = r.ZERO, O = r.ZERO, N = r.ZERO;
      const M = o.a, z = r.mul(o.b, ko);
      let K = r.mul(k, $), F = r.mul(x, A), q = r.mul(_, T), j = r.add(k, x), G = r.add($, A);
      j = r.mul(j, G), G = r.add(K, F), j = r.sub(j, G), G = r.add(k, _);
      let J = r.add($, T);
      return G = r.mul(G, J), J = r.add(K, q), G = r.sub(G, J), J = r.add(x, _), P = r.add(A, T), J = r.mul(J, P), P = r.add(F, q), J = r.sub(J, P), N = r.mul(M, G), P = r.mul(z, q), N = r.add(P, N), P = r.sub(F, N), N = r.add(F, N), O = r.mul(P, N), F = r.add(K, K), F = r.add(F, K), q = r.mul(M, q), G = r.mul(z, G), F = r.add(F, q), q = r.sub(K, q), q = r.mul(M, q), G = r.add(G, q), K = r.mul(F, G), O = r.add(O, K), K = r.mul(J, G), P = r.mul(j, P), P = r.sub(P, K), K = r.mul(j, F), N = r.mul(J, N), N = r.add(N, K), new I(P, O, N);
    }
    subtract(v) {
      return this.add(v.negate());
    }
    is0() {
      return this.equals(I.ZERO);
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
    multiply(v) {
      const { endo: k } = t;
      if (!i.isValidNot0(v))
        throw new Error("invalid scalar: out of range");
      let x, _;
      const $ = (A) => U.cached(this, A, (T) => Da(I, T));
      if (k) {
        const { k1neg: A, k1: T, k2neg: P, k2: O } = B(v), { p: N, f: M } = $(T), { p: z, f: K } = $(O);
        _ = M.add(K), x = L(k.beta, N, z, A, P);
      } else {
        const { p: A, f: T } = $(v);
        x = A, _ = T;
      }
      return Da(I, [x, _])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(v) {
      const { endo: k } = t, x = this;
      if (!i.isValid(v))
        throw new Error("invalid scalar: out of range");
      if (v === nn || x.is0())
        return I.ZERO;
      if (v === Kr)
        return x;
      if (U.hasCache(this))
        return this.multiply(v);
      if (k) {
        const { k1neg: _, k1: $, k2neg: A, k2: T } = B(v), { p1: P, p2: O } = O1(I, x, $, T);
        return L(k.beta, P, O, _, A);
      } else
        return U.unsafe(x, v);
    }
    multiplyAndAddUnsafe(v, k, x) {
      const _ = this.multiplyUnsafe(k).add(v.multiplyUnsafe(x));
      return _.is0() ? void 0 : _;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(v) {
      return R(this, v);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: v } = t;
      return s === Kr ? !0 : v ? v(I, this) : U.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: v } = t;
      return s === Kr ? this : v ? v(I, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(v = !0) {
      return fs(v, "isCompressed"), this.assertValidity(), p(I, this, v);
    }
    toHex(v = !0) {
      return lr(this.toBytes(v));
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
    toRawBytes(v = !0) {
      return this.toBytes(v);
    }
    _setWindowSize(v) {
      this.precompute(v);
    }
    static normalizeZ(v) {
      return Da(I, v);
    }
    static msm(v, k) {
      return C1(I, i, v, k);
    }
    static fromPrivateKey(v) {
      return I.BASE.multiply(Hr(i, v));
    }
  }
  I.BASE = new I(o.Gx, o.Gy, r.ONE), I.ZERO = new I(r.ZERO, r.ONE, r.ZERO), I.Fp = r, I.Fn = i;
  const D = i.BITS, U = new $1(I, t.endo ? Math.ceil(D / 2) : D);
  return I.BASE.precompute(8), I;
}
function Jh(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Qh(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function D1(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || $h, i = Object.assign(Qh(e.Fp, n), { seed: qh(n.ORDER) });
  function o(p) {
    try {
      return !!Hr(n, p);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: y, publicKeyUncompressed: w } = i;
    try {
      const g = p.length;
      return h === !0 && g !== y || h === !1 && g !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p = r(i.seed)) {
    return f1(nr(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Hr(n, p)).toBytes(h);
  }
  function l(p) {
    const h = a(p);
    return { secretKey: h, publicKey: c(h) };
  }
  function u(p) {
    if (typeof p == "bigint")
      return !1;
    if (p instanceof e)
      return !0;
    const { secretKey: h, publicKey: y, publicKeyUncompressed: w } = i;
    if (n.allowedLengths || h === y)
      return;
    const g = Ye("key", p).length;
    return g === y || g === w;
  }
  function d(p, h, y = !0) {
    if (u(p) === !0)
      throw new Error("first arg must be private key");
    if (u(h) === !1)
      throw new Error("second arg must be public key");
    const w = Hr(n, p);
    return e.fromHex(h).multiply(w).toBytes(y);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: d, keygen: l, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Hr(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function z1(e, t, n = {}) {
  Ih(t), El(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || $h, i = n.hmac || ((k, ...x) => ps(t, k, lt(...x))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: l, getPublicKey: u, getSharedSecret: d, utils: f, lengths: p } = D1(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, y = "compact";
  function w(k) {
    const x = a >> Kr;
    return k > x;
  }
  function g(k, x) {
    if (!s.isValidNot0(x))
      throw new Error(`invalid signature ${k}: out of range 1..Point.Fn.ORDER`);
    return x;
  }
  function m(k, x) {
    _c(x);
    const _ = p.signature, $ = x === "compact" ? _ : x === "recovered" ? _ + 1 : void 0;
    return nr(k, $, `${x} signature`);
  }
  class b {
    constructor(x, _, $) {
      this.r = g("r", x), this.s = g("s", _), $ != null && (this.recovery = $), Object.freeze(this);
    }
    static fromBytes(x, _ = y) {
      m(x, _);
      let $;
      if (_ === "der") {
        const { r: O, s: N } = en.toSig(nr(x));
        return new b(O, N);
      }
      _ === "recovered" && ($ = x[0], _ = "compact", x = x.subarray(1));
      const A = s.BYTES, T = x.subarray(0, A), P = x.subarray(A, A * 2);
      return new b(s.fromBytes(T), s.fromBytes(P), $);
    }
    static fromHex(x, _) {
      return this.fromBytes(Li(x), _);
    }
    addRecoveryBit(x) {
      return new b(this.r, this.s, x);
    }
    recoverPublicKey(x) {
      const _ = o.ORDER, { r: $, s: A, recovery: T } = this;
      if (T == null || ![0, 1, 2, 3].includes(T))
        throw new Error("recovery id invalid");
      if (a * Xh < _ && T > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const O = T === 2 || T === 3 ? $ + a : $;
      if (!o.isValid(O))
        throw new Error("recovery id 2 or 3 invalid");
      const N = o.toBytes(O), M = e.fromBytes(lt(Jh((T & 1) === 0), N)), z = s.inv(O), K = B(Ye("msgHash", x)), F = s.create(-K * z), q = s.create(A * z), j = e.BASE.multiplyUnsafe(F).add(M.multiplyUnsafe(q));
      if (j.is0())
        throw new Error("point at infinify");
      return j.assertValidity(), j;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(x = y) {
      if (_c(x), x === "der")
        return Li(en.hexFromSig(this));
      const _ = s.toBytes(this.r), $ = s.toBytes(this.s);
      if (x === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return lt(Uint8Array.of(this.recovery), _, $);
      }
      return lt(_, $);
    }
    toHex(x) {
      return lr(this.toBytes(x));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(x) {
      return b.fromBytes(Ye("sig", x), "compact");
    }
    static fromDER(x) {
      return b.fromBytes(Ye("sig", x), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new b(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return lr(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return lr(this.toBytes("compact"));
    }
  }
  const C = n.bits2int || function(x) {
    if (x.length > 8192)
      throw new Error("input is too large");
    const _ = ia(x), $ = x.length * 8 - c;
    return $ > 0 ? _ >> BigInt($) : _;
  }, B = n.bits2int_modN || function(x) {
    return s.create(C(x));
  }, R = Ji(c);
  function H(k) {
    return n1("num < 2^" + c, k, nn, R), s.toBytes(k);
  }
  function L(k, x) {
    return nr(k, void 0, "message"), x ? nr(t(k), void 0, "prehashed message") : k;
  }
  function I(k, x, _) {
    if (["recovered", "canonical"].some((F) => F in _))
      throw new Error("sign() legacy options not supported");
    const { lowS: $, prehash: A, extraEntropy: T } = Fa(_, h);
    k = L(k, A);
    const P = B(k), O = Hr(s, x), N = [H(O), H(P)];
    if (T != null && T !== !1) {
      const F = T === !0 ? r(p.secretKey) : T;
      N.push(Ye("extraEntropy", F));
    }
    const M = lt(...N), z = P;
    function K(F) {
      const q = C(F);
      if (!s.isValidNot0(q))
        return;
      const j = s.inv(q), G = e.BASE.multiply(q).toAffine(), J = s.create(G.x);
      if (J === nn)
        return;
      const we = s.create(j * s.create(z + J * O));
      if (we === nn)
        return;
      let se = (G.x === J ? 0 : 2) | Number(G.y & Kr), xe = we;
      return $ && w(we) && (xe = s.neg(we), se ^= 1), new b(J, xe, se);
    }
    return { seed: M, k2sig: K };
  }
  function D(k, x, _ = {}) {
    k = Ye("message", k);
    const { seed: $, k2sig: A } = I(k, x, _);
    return r1(t.outputLen, s.BYTES, i)($, A);
  }
  function U(k) {
    let x;
    const _ = typeof k == "string" || ra(k), $ = !_ && k !== null && typeof k == "object" && typeof k.r == "bigint" && typeof k.s == "bigint";
    if (!_ && !$)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if ($)
      x = new b(k.r, k.s);
    else if (_) {
      try {
        x = b.fromBytes(Ye("sig", k), "der");
      } catch (A) {
        if (!(A instanceof en.Err))
          throw A;
      }
      if (!x)
        try {
          x = b.fromBytes(Ye("sig", k), "compact");
        } catch {
          return !1;
        }
    }
    return x || !1;
  }
  function E(k, x, _, $ = {}) {
    const { lowS: A, prehash: T, format: P } = Fa($, h);
    if (_ = Ye("publicKey", _), x = L(Ye("message", x), T), "strict" in $)
      throw new Error("options.strict was renamed to lowS");
    const O = P === void 0 ? U(k) : b.fromBytes(Ye("sig", k), P);
    if (O === !1)
      return !1;
    try {
      const N = e.fromBytes(_);
      if (A && O.hasHighS())
        return !1;
      const { r: M, s: z } = O, K = B(x), F = s.inv(z), q = s.create(K * F), j = s.create(M * F), G = e.BASE.multiplyUnsafe(q).add(N.multiplyUnsafe(j));
      return G.is0() ? !1 : s.create(G.x) === M;
    } catch {
      return !1;
    }
  }
  function v(k, x, _ = {}) {
    const { prehash: $ } = Fa(_, h);
    return x = L(x, $), b.fromBytes(k, "recovered").recoverPublicKey(x).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: d,
    utils: f,
    lengths: p,
    Point: e,
    sign: D,
    verify: E,
    recoverPublicKey: v,
    Signature: b,
    hash: t
  });
}
function M1(e) {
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
  const i = Qi(t.n, {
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
function K1(e) {
  const { CURVE: t, curveOpts: n } = M1(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function F1(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, jh(n.Fn.ORDER, n.Fn.BITS))
  });
}
function j1(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = K1(e), o = U1(t, n), s = z1(o, r, i);
  return F1(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function V1(e, t) {
  const n = (r) => j1({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Il = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, q1 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, Iu = /* @__PURE__ */ BigInt(2);
function W1(e) {
  const t = Il.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), l = e * e * e % t, u = l * l * e % t, d = ot(u, n, t) * u % t, f = ot(d, n, t) * u % t, p = ot(f, Iu, t) * l % t, h = ot(p, i, t) * p % t, y = ot(h, o, t) * h % t, w = ot(y, a, t) * y % t, g = ot(w, c, t) * w % t, m = ot(g, a, t) * y % t, b = ot(m, n, t) * u % t, C = ot(b, s, t) * h % t, B = ot(C, r, t) * l % t, R = ot(B, Iu, t);
  if (!Ic.eql(Ic.sqr(R), e))
    throw new Error("Cannot find square root");
  return R;
}
const Ic = Qi(Il.p, { sqrt: W1 }), Jt = V1({ ...Il, Fp: Ic, lowS: !0, endo: q1 }, _l), G1 = /* @__PURE__ */ Uint8Array.from([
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
]), ew = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), Z1 = ew.map((e) => (9 * e + 5) % 16), tw = /* @__PURE__ */ (() => {
  const n = [[ew], [Z1]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => G1[o]));
  return n;
})(), nw = tw[0], rw = tw[1], iw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Y1 = /* @__PURE__ */ nw.map((e, t) => e.map((n) => iw[t][n])), X1 = /* @__PURE__ */ rw.map((e, t) => e.map((n) => iw[t][n])), J1 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Q1 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Tu(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Eo = /* @__PURE__ */ new Uint32Array(16);
class ex extends Sl {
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
      Eo[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, l = this.h3 | 0, u = l, d = this.h4 | 0, f = d;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = J1[p], w = Q1[p], g = nw[p], m = rw[p], b = Y1[p], C = X1[p];
      for (let B = 0; B < 16; B++) {
        const R = go(r + Tu(p, o, a, l) + Eo[g[B]] + y, b[B]) + d | 0;
        r = d, d = l, l = go(a, 10) | 0, a = o, o = R;
      }
      for (let B = 0; B < 16; B++) {
        const R = go(i + Tu(h, s, c, u) + Eo[m[B]] + w, C[B]) + f | 0;
        i = f, f = u, u = go(c, 10) | 0, c = s, s = R;
      }
    }
    this.set(this.h1 + a + u | 0, this.h2 + l + f | 0, this.h3 + d + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    jn(Eo);
  }
  destroy() {
    this.destroyed = !0, jn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const tx = /* @__PURE__ */ vl(() => new ex());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Hi(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ow(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function sw(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Yr(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function oi(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function ws(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function ys(e, t) {
  if (!ow(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Tl(e, t) {
  if (!ow(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function oa(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Bl(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  ys("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (ws(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (ws(i), i.map((o) => {
      Yr("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Pl(e = "") {
  return Yr("join", e), {
    encode: (t) => (ys("join.decode", t), t.join(e)),
    decode: (t) => (Yr("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function nx(e, t = "=") {
  return oi(e), Yr("padding", t), {
    encode(n) {
      for (ys("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      ys("padding.decode", n);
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
function Tc(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (ws(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (oi(a), a < 0 || a >= t)
      throw new Error(`invalid integer: ${a}`);
    return a;
  }), s = o.length;
  for (; ; ) {
    let a = 0, c = !0;
    for (let l = r; l < s; l++) {
      const u = o[l], d = t * a, f = d + u;
      if (!Number.isSafeInteger(f) || d / t !== a || f - u !== d)
        throw new Error("convertRadix: carry overflow");
      const p = f / n;
      a = f % n;
      const h = Math.floor(p);
      if (o[l] = h, !Number.isSafeInteger(h) || h * n + a !== f)
        throw new Error("convertRadix: carry overflow");
      if (c)
        h ? c = !1 : r = l;
      else continue;
    }
    if (i.push(a), c)
      break;
  }
  for (let a = 0; a < e.length - 1 && e[a] === 0; a++)
    i.push(0);
  return i.reverse();
}
const aw = (e, t) => t === 0 ? e : aw(t, e % t), gs = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - aw(e, t)), Go = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function ms(e, t, n, r) {
  if (ws(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ gs(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ gs(t, n)}`);
  let i = 0, o = 0;
  const s = Go[t], a = Go[n] - 1, c = [];
  for (const l of e) {
    if (oi(l), l >= s)
      throw new Error(`convertRadix2: invalid data word=${l} from=${t}`);
    if (i = i << t | l, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const u = Go[o];
    if (u === void 0)
      throw new Error("invalid carry");
    i &= u - 1;
  }
  if (i = i << n - o & a, !r && o >= t)
    throw new Error("Excess padding");
  if (!r && i > 0)
    throw new Error(`Non-zero padding: ${i}`);
  return r && o > 0 && c.push(i >>> 0), c;
}
// @__NO_SIDE_EFFECTS__
function cw(e) {
  oi(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!Hi(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Tc(Array.from(n), t, e);
    },
    decode: (n) => (Tl("radix.decode", n), Uint8Array.from(Tc(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function lw(e, t = !1) {
  if (oi(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ gs(8, e) > 32 || /* @__PURE__ */ gs(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!Hi(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return ms(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Tl("radix2.decode", n), Uint8Array.from(ms(n, e, 8, t)))
  };
}
function Bu(e) {
  return sw(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function dw(e, t) {
  return oi(e), sw(t), {
    encode(n) {
      if (!Hi(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!Hi(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Ao = {
  alphabet: Bl,
  chain: oa,
  checksum: dw,
  convertRadix: Tc,
  convertRadix2: ms,
  radix: cw,
  radix2: lw,
  join: Pl,
  padding: nx
}, rx = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ oa(/* @__PURE__ */ cw(58), /* @__PURE__ */ Bl(e), /* @__PURE__ */ Pl("")), uw = /* @__PURE__ */ rx("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), fw = (e) => /* @__PURE__ */ oa(dw(4, (t) => e(e(t))), uw), ix = fw, Bc = /* @__PURE__ */ oa(/* @__PURE__ */ Bl("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Pl("")), Pu = [996825010, 642813549, 513874426, 1027748829, 705979059];
function wi(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Pu.length; r++)
    (t >> r & 1) === 1 && (n ^= Pu[r]);
  return n;
}
function $u(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = wi(i) ^ s >> 5;
  }
  i = wi(i);
  for (let o = 0; o < r; o++)
    i = wi(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = wi(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = wi(i);
  return i ^= n, Bc.encode(ms([i % Go[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function pw(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ lw(5), r = n.decode, i = n.encode, o = Bu(r);
  function s(d, f, p = 90) {
    Yr("bech32.encode prefix", d), Hi(f) && (f = Array.from(f)), Tl("bech32.encode", f);
    const h = d.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const y = h + 7 + f.length;
    if (p !== !1 && y > p)
      throw new TypeError(`Length ${y} exceeds limit ${p}`);
    const w = d.toLowerCase(), g = $u(w, f, t);
    return `${w}1${Bc.encode(f)}${g}`;
  }
  function a(d, f = 90) {
    Yr("bech32.decode input", d);
    const p = d.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${d}). Expected (8..${f})`);
    const h = d.toLowerCase();
    if (d !== h && d !== d.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const y = h.lastIndexOf("1");
    if (y === 0 || y === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const w = h.slice(0, y), g = h.slice(y + 1);
    if (g.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const m = Bc.decode(g).slice(0, -6), b = $u(w, m, t);
    if (!g.endsWith(b))
      throw new Error(`Invalid checksum in ${d}: expected "${b}"`);
    return { prefix: w, words: m };
  }
  const c = Bu(a);
  function l(d) {
    const { prefix: f, words: p } = a(d, !1);
    return { prefix: f, words: p, bytes: r(p) };
  }
  function u(d, f) {
    return s(d, i(f));
  }
  return {
    encode: s,
    decode: a,
    encodeFromBytes: u,
    decodeToBytes: l,
    decodeUnsafe: c,
    fromWords: r,
    fromWordsUnsafe: o,
    toWords: i
  };
}
const Ou = /* @__PURE__ */ pw("bech32"), Cu = /* @__PURE__ */ pw("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const So = Jt.ProjectivePoint, ja = fw(_l);
function Ru(e) {
  et(e);
  const t = e.length === 0 ? "0" : lr(e);
  return BigInt("0x" + t);
}
function ox(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return Li(e.toString(16).padStart(64, "0"));
}
const sx = Bh("Bitcoin seed"), Va = { private: 76066276, public: 76067358 }, qa = 2147483648, ax = (e) => tx(_l(e)), cx = (e) => Mr(e).getUint32(0, !1), _o = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return Mr(t).setUint32(0, e, !1), t;
};
class Ln {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return cx(this.pubHash);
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
    return ja.encode(this.serialize(this.versions.private, lt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return ja.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Va) {
    if (et(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = ps(ku, sx, t);
    return new Ln({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Va) {
    const r = ja.decode(t), i = Mr(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Ln({ ...s, privateKey: a.slice(1) }) : new Ln({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Ln.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Va, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!Jt.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Ru(t.privateKey), this.privKeyBytes = ox(this.privKey), this.pubKey = Jt.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = So.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = ax(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= qa)
        throw new Error("Invalid index");
      o[2] === "'" && (a += qa), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = _o(t);
    if (t >= qa) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = lt(new Uint8Array([0]), a, n);
    } else
      n = lt(this.pubKey, n);
    const r = ps(ku, this.chainCode, n), i = Ru(r.slice(0, 32)), o = r.slice(32);
    if (!Jt.utils.isValidPrivateKey(i))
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
        const a = ct(this.privKey + i, Jt.CURVE.n);
        if (!Jt.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = So.fromHex(this.pubKey).add(So.fromPrivateKey(i));
        if (a.equals(So.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Ln(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return et(t, 32), Jt.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (et(t, 32), et(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = Jt.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return Jt.verify(r, t, this.publicKey);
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
    return et(n, 33), lt(_o(t), new Uint8Array([this.depth]), _o(this.parentFingerprint), _o(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function lx(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Oi(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function si(e, ...t) {
  if (!lx(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function hw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Oi(e.outputLen), Oi(e.blockLen);
}
function bs(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function dx(e, t) {
  si(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function fr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Zo(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Pt(e, t) {
  return e << 32 - t | e >>> t;
}
function ww(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function $l(e) {
  return typeof e == "string" && (e = ww(e)), si(e), e;
}
function Lu(e) {
  return typeof e == "string" && (e = ww(e)), si(e), e;
}
function ux(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let yw = class {
};
function gw(e) {
  const t = (r) => e().update($l(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class mw extends yw {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, hw(t);
    const r = $l(n);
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
    this.oHash.update(o), fr(o);
  }
  update(t) {
    return bs(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    bs(this), si(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const bw = (e, t, n) => new mw(e, t).update(n).digest();
bw.create = (e, t) => new mw(e, t);
function fx(e, t, n, r) {
  hw(e);
  const i = ux({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Oi(o), Oi(s), Oi(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Lu(t), l = Lu(n), u = new Uint8Array(s), d = bw.create(e, c), f = d._cloneInto().update(l);
  return { c: o, dkLen: s, asyncTick: a, DK: u, PRF: d, PRFSalt: f };
}
function px(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), fr(i), n;
}
function hx(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = fx(e, t, n, r);
  let l;
  const u = new Uint8Array(4), d = Zo(u), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const y = s.subarray(h, h + a.outputLen);
    d.setInt32(0, p, !1), (l = c._cloneInto(l)).update(u).digestInto(f), y.set(f.subarray(0, y.length));
    for (let w = 1; w < i; w++) {
      a._cloneInto(l).update(f).digestInto(f);
      for (let g = 0; g < y.length; g++)
        y[g] ^= f[g];
    }
  }
  return px(a, c, s, l, f);
}
function wx(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, l = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + l, a, r);
}
function yx(e, t, n) {
  return e & t ^ ~e & n;
}
function gx(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let vw = class extends yw {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Zo(this.buffer);
  }
  update(t) {
    bs(this), t = $l(t), si(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Zo(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    bs(this), dx(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, fr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let d = s; d < i; d++)
      n[d] = 0;
    wx(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Zo(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const l = c / 4, u = this.get();
    if (l > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let d = 0; d < l; d++)
      a.setUint32(4 * d, u[d], o);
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
const In = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Ue = /* @__PURE__ */ Uint32Array.from([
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
]), Io = /* @__PURE__ */ BigInt(2 ** 32 - 1), Hu = /* @__PURE__ */ BigInt(32);
function mx(e, t = !1) {
  return t ? { h: Number(e & Io), l: Number(e >> Hu & Io) } : { h: Number(e >> Hu & Io) | 0, l: Number(e & Io) | 0 };
}
function bx(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = mx(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Nu = (e, t, n) => e >>> n, Uu = (e, t, n) => e << 32 - n | t >>> n, Br = (e, t, n) => e >>> n | t << 32 - n, Pr = (e, t, n) => e << 32 - n | t >>> n, To = (e, t, n) => e << 64 - n | t >>> n - 32, Bo = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Yt(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const vx = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), xx = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, kx = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Ex = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Ax = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Sx = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, _x = /* @__PURE__ */ Uint32Array.from([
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
]), Tn = /* @__PURE__ */ new Uint32Array(64);
let Ix = class extends vw {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = In[0] | 0, this.B = In[1] | 0, this.C = In[2] | 0, this.D = In[3] | 0, this.E = In[4] | 0, this.F = In[5] | 0, this.G = In[6] | 0, this.H = In[7] | 0;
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
    for (let d = 0; d < 16; d++, n += 4)
      Tn[d] = t.getUint32(n, !1);
    for (let d = 16; d < 64; d++) {
      const f = Tn[d - 15], p = Tn[d - 2], h = Pt(f, 7) ^ Pt(f, 18) ^ f >>> 3, y = Pt(p, 17) ^ Pt(p, 19) ^ p >>> 10;
      Tn[d] = y + Tn[d - 7] + h + Tn[d - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: l, H: u } = this;
    for (let d = 0; d < 64; d++) {
      const f = Pt(a, 6) ^ Pt(a, 11) ^ Pt(a, 25), p = u + f + yx(a, c, l) + _x[d] + Tn[d] | 0, y = (Pt(r, 2) ^ Pt(r, 13) ^ Pt(r, 22)) + gx(r, i, o) | 0;
      u = l, l = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, l = l + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, l, u);
  }
  roundClean() {
    fr(Tn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), fr(this.buffer);
  }
};
const xw = bx([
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
].map((e) => BigInt(e))), Tx = xw[0], Bx = xw[1], Bn = /* @__PURE__ */ new Uint32Array(80), Pn = /* @__PURE__ */ new Uint32Array(80);
class Px extends vw {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = Ue[0] | 0, this.Al = Ue[1] | 0, this.Bh = Ue[2] | 0, this.Bl = Ue[3] | 0, this.Ch = Ue[4] | 0, this.Cl = Ue[5] | 0, this.Dh = Ue[6] | 0, this.Dl = Ue[7] | 0, this.Eh = Ue[8] | 0, this.El = Ue[9] | 0, this.Fh = Ue[10] | 0, this.Fl = Ue[11] | 0, this.Gh = Ue[12] | 0, this.Gl = Ue[13] | 0, this.Hh = Ue[14] | 0, this.Hl = Ue[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: l, El: u, Fh: d, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, l, u, d, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = l | 0, this.El = u | 0, this.Fh = d | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let b = 0; b < 16; b++, n += 4)
      Bn[b] = t.getUint32(n), Pn[b] = t.getUint32(n += 4);
    for (let b = 16; b < 80; b++) {
      const C = Bn[b - 15] | 0, B = Pn[b - 15] | 0, R = Br(C, B, 1) ^ Br(C, B, 8) ^ Nu(C, B, 7), H = Pr(C, B, 1) ^ Pr(C, B, 8) ^ Uu(C, B, 7), L = Bn[b - 2] | 0, I = Pn[b - 2] | 0, D = Br(L, I, 19) ^ To(L, I, 61) ^ Nu(L, I, 6), U = Pr(L, I, 19) ^ Bo(L, I, 61) ^ Uu(L, I, 6), E = kx(H, U, Pn[b - 7], Pn[b - 16]), v = Ex(E, R, D, Bn[b - 7], Bn[b - 16]);
      Bn[b] = v | 0, Pn[b] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: l, Dl: u, Eh: d, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: g, Hl: m } = this;
    for (let b = 0; b < 80; b++) {
      const C = Br(d, f, 14) ^ Br(d, f, 18) ^ To(d, f, 41), B = Pr(d, f, 14) ^ Pr(d, f, 18) ^ Bo(d, f, 41), R = d & p ^ ~d & y, H = f & h ^ ~f & w, L = Ax(m, B, H, Bx[b], Pn[b]), I = Sx(L, g, C, R, Tx[b], Bn[b]), D = L | 0, U = Br(r, i, 28) ^ To(r, i, 34) ^ To(r, i, 39), E = Pr(r, i, 28) ^ Bo(r, i, 34) ^ Bo(r, i, 39), v = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      g = y | 0, m = w | 0, y = p | 0, w = h | 0, p = d | 0, h = f | 0, { h: d, l: f } = Yt(l | 0, u | 0, I | 0, D | 0), l = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const x = vx(D, E, k);
      r = xx(x, I, U, v), i = x | 0;
    }
    ({ h: r, l: i } = Yt(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Yt(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Yt(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: l, l: u } = Yt(this.Dh | 0, this.Dl | 0, l | 0, u | 0), { h: d, l: f } = Yt(this.Eh | 0, this.El | 0, d | 0, f | 0), { h: p, l: h } = Yt(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = Yt(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: g, l: m } = Yt(this.Hh | 0, this.Hl | 0, g | 0, m | 0), this.set(r, i, o, s, a, c, l, u, d, f, p, h, y, w, g, m);
  }
  roundClean() {
    fr(Bn, Pn);
  }
  destroy() {
    fr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const $x = /* @__PURE__ */ gw(() => new Ix()), Ox = /* @__PURE__ */ gw(() => new Px());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Cx = (e) => e[0] === "あいこくしん";
function kw(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Ew(e) {
  const t = kw(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Aw(e) {
  si(e, 16, 20, 24, 28, 32);
}
const Rx = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([$x(e)[0] >> t << t]);
};
function Sw(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Ao.chain(Ao.checksum(1, Rx), Ao.radix2(11, !0), Ao.alphabet(e));
}
function _w(e, t) {
  const { words: n } = Ew(e), r = Sw(t).decode(n);
  return Aw(r), r;
}
function Lx(e, t) {
  return Aw(e), Sw(t).encode(e).join(Cx(t) ? "　" : " ");
}
function Hx(e, t) {
  try {
    _w(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const Nx = (e) => kw("mnemonic" + e);
function Ux(e, t = "") {
  return hx(Ox, Ew(e).nfkd, Nx(t), { c: 2048, dkLen: 64 });
}
const ai = `abandon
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
`), vs = "bitcoin-address-types-v1", Ol = 20, Iw = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Tw = [16, 20, 24, 28, 32], Dx = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function Et(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Ut(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function Cl(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= Ol) throw new Error("invalid protected HD account");
  return e;
}
function Bw(e) {
  const t = Et(e), n = Cl(t.account);
  if (t.chain === "bitcoin") {
    if (Ut(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Ut(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function xs(e, t, n = "p2tr") {
  if (Cl(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function tn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = We(e);
  if (t ? !kt.utils.isValidPublicKey(n, !1) : !fe.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function sa(e) {
  const t = Et(e);
  if (Ut(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== vs || !Array.isArray(t.accounts) || t.accounts.length !== Ol) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: vs, accounts: t.accounts.map((n, r) => {
    const i = Et(n);
    if (Ut(i, Dx), Cl(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: tn(i.evm), bitcoin: tn(i.bitcoin), solana: tn(i.solana, !0), bitcoin_p2pkh: tn(i.bitcoin_p2pkh), bitcoin_p2wpkh: tn(i.bitcoin_p2wpkh) };
  }) };
}
function zx(e) {
  if (!Tw.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Iw), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Pw(e) {
  const t = e[29];
  if (!Tw.includes(t) || e.length !== 95 + t || Iw.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function ks(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function $w(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function Mx(e) {
  return Lx(e, ai);
}
function Ow(e, t) {
  const n = $w(e), r = _w(n, ai);
  try {
    return { entropy: r, seed: Ux(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Cw(e, t) {
  let n = xc(gc, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = xc(gc, n.subarray(32), i);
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
function Kx(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Ln.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Du(e, t, n) {
  const r = Bw(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return Kx(e, xs(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Cw(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function Pc(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Ln.fromMasterSeed(e);
  try {
    return Array.from({ length: Ol }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return Z(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = Cw(e, r);
      try {
        return { account: r, evm: i(xs("evm", r)), bitcoin: i(xs("bitcoin", r)), solana: Z(kt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function Rl(e) {
  const t = We(tn(e.evm)), n = Z(ds(fe.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = Z(ds(new TextEncoder().encode(n))), i = (l) => gl(ue(We(tn(l)))), o = We(tn(e.bitcoin)).slice(1), s = BigInt(`0x${Z(Cn.utils.taggedHash("TapTweak", o))}`);
  if (s >= fe.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = fe.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(fe.Point.BASE.multiply(s));
  if (c.equals(fe.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((l, u) => parseInt(r[u], 16) >= 8 ? l.toUpperCase() : l).join(""),
    btc_legacy: ix(ue).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Ou.encode("bc", [0, ...Ou.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Cu.encode("bc", [1, ...Cu.toWords(c.toBytes(!0).slice(1))]),
    solana: uw.encode(We(tn(e.solana, !0)))
  };
}
function Rw(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return Z(ue(new TextEncoder().encode(t)));
}
function Es(e) {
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
  return r(t, 1), Et(t);
}
function or(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function Fx(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  or(e.nonce, [12]), or(e.ciphertext, [127, 131, 135, 139, 143]), or(t.dek_nonce, [12]), or(t.wrapped_dek, [48]);
}
const zu = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function jx(e) {
  if (typeof e != "string") return !1;
  let t = 0;
  const n = () => {
    for (; t < e.length && /[\x20\t\r\n]/.test(e[t]); ) t += 1;
  }, r = (a) => {
    if (e[t++] !== '"') return !1;
    let c = 0, l = a !== void 0;
    for (; t < e.length; ) {
      let u = e.charCodeAt(t++);
      if (u === 34) return l && c === a.length;
      if (u === 92) {
        if (t >= e.length) return !1;
        const d = e[t++];
        if (d === "u") {
          const f = e.slice(t, t + 4);
          if (f.length !== 4 || !/^[0-9a-fA-F]{4}$/.test(f)) return !1;
          u = Number.parseInt(f, 16), t += 4;
        } else {
          if (!Object.hasOwn(zu, d)) return !1;
          u = zu[d];
        }
      }
      (a === void 0 || c >= a.length || u !== a.charCodeAt(c)) && (l = !1), c += 1;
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
const Vx = "hpke-x25519-hkdfsha256-aes256gcm-v1", qx = "avault:blind-box:v1", Wx = "avault:blind-box:aad:v1", As = "machine-aesgcm-v1", aa = 1, ca = "ecdsa-secp256k1-recoverable", Ni = "ed25519", Ss = "ecdsa-secp256k1-der", Ll = "schnorr-secp256k1-bip340", Ui = "schnorr-secp256k1-bip341-keypath", Ae = 32, _s = 12, la = 32, Gx = "avault:protected-vmk:kek-passkey:v1", Zx = /^[A-Za-z_][A-Za-z0-9_]*$/, Yx = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Xx = "avault:protected-root-meta:v1", Jx = new TextEncoder(), Qx = new TextDecoder();
function Hl(e) {
  switch (e) {
    case Ni:
    case ca:
    case Ss:
    case Ll:
    case Ui:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function ci(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function Nl(e) {
  if (Hl(e), e === Ni) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function Se(e, t = "bytes") {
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
function rt(e) {
  const t = Se(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function Ve(e) {
  return Jx.encode(e);
}
function Is(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Is).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Is(t[n])}`).join(",")}}`;
}
function dr(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function ce(e) {
  const t = Se(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function ve(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function ft(e) {
  return We(e.startsWith("0x") ? e.slice(2) : e);
}
function Mu(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? ft(e) : ve(e);
}
function e2(e) {
  return Z(Se(e));
}
function Lw(e, t = "bytes") {
  return Se(e, t);
}
function Re(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function vt(e) {
  e && new Uint8Array(e).fill(0);
}
async function Ts(e, t, n, r) {
  let i, o, s, a;
  try {
    i = rt(e), o = rt(t), s = rt(n), a = r ? rt(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["encrypt"]), l = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...a ? { additionalData: a } : {}
      },
      c,
      s
    );
    return new Uint8Array(l);
  } finally {
    vt(i), vt(o), vt(s), vt(a);
  }
}
async function da(e, t, n, r) {
  let i, o, s, a;
  try {
    i = rt(e), o = rt(t), s = rt(n), a = r ? rt(r) : void 0;
    const c = await crypto.subtle.importKey("raw", i, "AES-GCM", !1, ["decrypt"]), l = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: o,
        ...a ? { additionalData: a } : {}
      },
      c,
      s
    );
    return new Uint8Array(l);
  } finally {
    vt(i), vt(o), vt(s), vt(a);
  }
}
async function t2(e, t, n, r) {
  let i, o, s;
  try {
    i = rt(e), o = rt(t), s = rt(n);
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
    vt(i), vt(o), vt(s);
  }
}
async function Hw(e, t) {
  const n = Se(e, "passkey PRF output");
  try {
    const r = Se(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return Re(r, la, "passkey PRF salt"), await t2(n, r, Ve(Gx), Ae);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function n2() {
  return dr(Ae);
}
function r2() {
  return dr(la);
}
function i2(e) {
  const t = Se(e, "passkey PRF salt");
  try {
    return Re(t, la, "passkey PRF salt"), { prf: { eval: { first: rt(t) } } };
  } finally {
    t.fill(0);
  }
}
function _t(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== aa || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function o2(e, t) {
  const n = Se(e, "VMK"), r = dr(_s);
  let i, o;
  try {
    Re(n, Ae, "VMK"), o = Se(t.prfSalt, "passkey PRF salt"), Re(o, la, "passkey PRF salt"), i = await Hw(t.prfOutput, o);
    const s = await Ts(i, r, n);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: ce(o),
      nonce: ce(r),
      wrapped: ce(s),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), n.fill(0);
  }
}
async function s2(e, t) {
  const n = Se(e, "VMK");
  try {
    if (Re(n, Ae, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await o2(n, i));
    return JSON.stringify({ v: aa, copies: r });
  } finally {
    n.fill(0);
  }
}
async function a2(e, t) {
  const n = ve(e.prf_salt);
  if (t.prfSalt && ce(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = await Hw(t.prfOutput, n);
  try {
    return await da(r, ve(e.nonce), ve(e.wrapped));
  } finally {
    r.fill(0), n.fill(0);
  }
}
async function Nw(e, t) {
  const n = _t(e);
  for (const r of n.copies)
    try {
      if (r.kind === "passkey") {
        const i = await a2(r, t);
        try {
          return Re(i, Ae, "VMK"), i;
        } catch (o) {
          throw i.fill(0), o;
        }
      }
    } catch {
    }
  throw new Error("no protected VMK copy could be unwrapped");
}
function ua(e) {
  return _t(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: ve(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function c2(e, t) {
  const n = _t(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Uw(e) {
  const t = _t(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function Ul(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return sa(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = ci(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && Vl(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function l2(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return sa(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return Ul({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function fa(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: sa(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function Dl(e) {
  return Ve(
    Is({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Kw(e.name) : Xr(e.name),
      scheme: e.scheme ?? As,
      version: e.version ?? aa,
      record: Ul(e) ?? null
    })
  );
}
async function zl(e, t, n) {
  const r = Se(t, "VMK"), i = dr(Ae);
  let o;
  try {
    Re(r, Ae, "VMK"), o = Se(e, "value");
    const s = Dl(n), a = dr(_s), c = await Ts(i, a, o, s), l = dr(_s), u = await Ts(r, l, i, s);
    return {
      ciphertext: ce(c),
      nonce: ce(a),
      dek_nonce: ce(l),
      wrapped_dek: ce(u)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function Dw(e, t, n) {
  const r = Se(t, "VMK");
  try {
    Re(r, Ae, "VMK");
    const i = await da(
      r,
      ve(e.dek_nonce),
      ve(e.wrapped_dek),
      Dl(n)
    );
    try {
      return Re(i, Ae, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function li(e, t, n) {
  const r = await Dw(e, t, n);
  try {
    return await da(
      r,
      ve(e.nonce),
      ve(e.ciphertext),
      Dl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Ml(e, t, n) {
  const r = _t(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== As)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? Ul(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: As,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Vn(e) {
  const t = jx(e.wrap_meta), n = _t(t ? Es(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : Es(e.wrap_meta);
    Fx(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = l2(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function zw(e) {
  const t = { ..._t(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, Ve(Is({ domain: Xx, vault: t }));
}
async function d2(e, t, n) {
  const r = dr(_s), i = Ve(JSON.stringify(t));
  try {
    const o = await Ts(e, r, i, zw(n));
    return { v: 1, nonce: ce(r), ciphertext: ce(o) };
  } finally {
    i.fill(0);
  }
}
async function Bs(e, t) {
  const n = _t(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await da(t, ve(n.nonce), ve(n.ciphertext), zw(e));
  try {
    const i = JSON.parse(Qx.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function u2(e, t) {
  const n = _t(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function f2() {
  return new d0({
    kem: new v0(),
    kdf: new u0(),
    aead: new qb()
  });
}
function Kl(e) {
  return ve(typeof e == "string" ? e : e.public_key);
}
async function Mw(e) {
  const t = await crypto.subtle.digest("SHA-256", rt(e));
  return Z(new Uint8Array(t));
}
async function p2(e) {
  return Mw(Kl(e));
}
function h2(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function w2(e) {
  const t = h2(e), n = Kl(t);
  if (Re(n, Ae, "avault public key"), await Mw(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function y2(e, t, n) {
  const r = f2(), i = Kl(t);
  if (Re(i, Ae, "avault public key"), typeof t != "string" && t.fingerprint && await p2(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? Ve(e) : Se(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: Ve(qx) },
      s,
      A2(n)
    );
    return {
      scheme: Vx,
      enc: ce(new Uint8Array(a.enc)),
      ct: ce(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
function Kw(e) {
  if (typeof e != "string" || !Zx.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function Xr(e) {
  if (typeof e != "string" || !Yx.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Ku(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function Fl(e) {
  const t = typeof e == "string" ? ft(e) : Se(e, "digest");
  return Re(t, Ae, "digest"), t;
}
function g2(e) {
  const t = typeof e == "string" ? ft(e) : Se(e, "private key");
  try {
    if (Re(t, Ae, "private key"), !fe.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Ps(e, t) {
  return typeof e == "string" ? ft(e) : Se(e, t);
}
function $s(e) {
  const t = Ps(e, "operation hash");
  return Re(t, Ae, "operation hash"), t;
}
function Os(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Fw(e, t) {
  const n = Os(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function m2(e) {
  return Fw(e, "approval expiry");
}
function Fu(e) {
  const t = Se(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: Os(e.expiresAtUnix, "approval expiry") };
}
function at(e, t) {
  const n = Se(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function b2(e) {
  switch (e.purpose) {
    case "seal":
      return v2(e.name);
    case "agent-deliver": {
      const t = Fu({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: Xr(e.name),
        grantId: Ku(e.grantId, "grant id"),
        ttlSecs: Os(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: $s(e.operationHash)
      };
    }
    case "agent-sign": {
      Nl(e.signScheme);
      const t = Fu({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Kw(e.name),
        grantId: Ku(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: Fl(e.digest),
        ttlSecs: Os(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: $s(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function v2(e) {
  return { purpose: "seal", name: Xr(e) };
}
async function x2(e) {
  const t = $s(e.operationHash), n = await E2(e.name, e.ttlSecs);
  if (Z(t) !== Z(n))
    throw new Error("operation hash does not match release operation fields");
}
async function k2(e) {
  const t = [];
  for (const n of e)
    at(t, typeof n == "string" ? Ve(n) : Se(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function E2(e, t) {
  return k2(["agent-deliver", Xr(e), Fw(t, "ttl seconds")]);
}
function A2(e) {
  const t = b2(e), n = [...Ve(Wx)];
  return at(n, Ve(t.purpose)), at(n, Ve(t.name)), at(n, Ve(As)), at(n, new Uint8Array([aa])), at(n, t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? Ve(t.grantId) : new Uint8Array()), at(n, new Uint8Array()), at(n, t.purpose === "agent-sign" ? Ve(t.signScheme) : new Uint8Array()), at(n, t.purpose === "agent-sign" ? Fl(t.digest) : new Uint8Array()), at(n, t.purpose === "seal" ? new Uint8Array() : Se(t.approvalNonce, "approval nonce")), at(n, t.purpose === "seal" ? new Uint8Array() : m2(t.approvalExpiresAtUnix)), at(n, t.purpose === "seal" ? new Uint8Array() : $s(t.operationHash)), new Uint8Array(n);
}
async function S2(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (Xr(r.name) !== Xr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await x2(i);
  const o = await w2(n), s = await Dw(e, t, r);
  try {
    return await y2(s, o, i);
  } finally {
    s.fill(0);
  }
}
function _2(e = "secp256k1") {
  if (ci(e) === "ed25519") {
    const n = kt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: Z(kt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = fe.utils.randomSecretKey();
  return { privateKey: t, publicKey: Z(fe.getPublicKey(t, !0)) };
}
function ju(e) {
  return ft(e.toString(16).padStart(Ae * 2, "0"));
}
function jl(e, t, n, r = {}) {
  if (Nl(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = g2(e);
  let o;
  try {
    const s = Fl(t);
    if (n === ca) {
      const a = fe.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: Z(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === Ss)
      return {
        scheme: n,
        signature: Z(fe.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === Ll) {
      o = r.schnorrAuxRand !== void 0 ? Ps(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), Re(o, Ae, "schnorr aux randomness");
      const a = Cn.sign(s, i, o);
      if (!Cn.verify(a, s, Cn.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: Z(a), recovery_id: null };
    }
    if (n === Ui) {
      const a = fe.getPublicKey(i, !0), c = ql(a.slice(1));
      let l = BigInt(`0x${Z(i)}`);
      a[0] === 3 && (l = Ai - l);
      const u = BigInt(`0x${Z(Cn.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (u >= Ai) throw new Error("invalid taproot tweak");
      let d = (l + u) % Ai;
      if (d === 0n) throw new Error("invalid taproot signing key");
      let f = ju(d);
      try {
        c.toBytes(!0)[0] === 3 && (d = Ai - d, f.fill(0), f = ju(d)), o = r.schnorrAuxRand !== void 0 ? Ps(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(Ae)), Re(o, Ae, "schnorr aux randomness");
        const p = Cn.sign(s, f, o);
        if (!Cn.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: Z(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function I2(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (Nl(i), ci(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await li(e, t, n);
  try {
    if (Z(fe.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return jl(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function jw(e, t) {
  const n = ml(t), r = Ps(e, "Ed25519 seed");
  try {
    Re(r, Ae, "Ed25519 seed");
    const i = kt.sign(n, r);
    if (!kt.verify(i, n, kt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Ni, signature: Z(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Vl(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = ft(e);
  if (!kt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function T2(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = ml(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Vl(n.publicKey);
  const o = await li(e, t, n);
  try {
    if (Re(o, Ae, "Ed25519 seed"), Z(kt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return jw(o, i);
  } finally {
    o.fill(0);
  }
}
function B2(e) {
  return Ww(Vl(e));
}
function P2(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return kt.verify(Mu(e.signature), Ve(e.message), Mu(t.publicKey));
}
function Vw(e) {
  const t = ft(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && fe.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && fe.utils.isValidPublicKey(t))
    return fe.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const $2 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", O2 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", C2 = 1, R2 = 734539939, Ai = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function L2(e) {
  return gl(ue(e));
}
function qw(e) {
  const t = ue(ue(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Ww(n);
}
function Ww(e) {
  let t = BigInt(`0x${Z(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = $2[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function H2(e) {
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
function N2(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function U2(e, t, n) {
  const r = N2(e).concat(t), i = H2(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function D2(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function $c(e, t, n) {
  const r = t === 0 ? C2 : R2, i = [t].concat(D2(n, 8, 5));
  return `${e}1${i.concat(U2(e, i, r)).map((o) => O2[o]).join("")}`;
}
function Gw(e) {
  const t = e.toLowerCase(), n = Z(ds(Ve(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function ql(e) {
  const t = BigInt(`0x${Z(Cn.utils.taggedHash("TapTweak", e))}`);
  if (t >= Ai) throw new Error("invalid taproot tweak");
  const n = fe.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(fe.Point.BASE.multiply(t));
  if (r.equals(fe.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Zw(e) {
  return ql(Vw(e).slice(1)).toBytes(!0).slice(1);
}
function pa(e) {
  const t = Vw(e), n = fe.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = ds(r), o = L2(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = ql(a);
  return {
    eth: `0x${Gw(Z(i.slice(-20)))}`,
    btc_legacy: qw(s),
    btc_segwit: $c("bc", 0, o),
    btc_taproot: $c("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const Wl = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Oc = { ...Wl };
function z2(e) {
  return e === 300 || e === 600 || e === 1800 ? e : Wl.windowSeconds;
}
function M2(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new S("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Gl(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new S("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new S("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new S("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: M2(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function K2(e) {
  if (typeof e != "object" || e === null) return { ...Wl };
  const t = e;
  return {
    windowSeconds: z2(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function Zl(e) {
  return Oc = K2(e), Oc;
}
function Le() {
  return { ...Oc };
}
const F2 = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let sn = null, Jr = null, ur = null, Di = null, Cc = null, ln = 0;
const Cs = /* @__PURE__ */ new Set();
let Nr = 0, Yw = null;
function j2(e) {
  Yw = e;
}
function Vu() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function Xw(e) {
  Yw?.({
    state: Vu(),
    ...sn !== null && Vu() === "unlocked" ? { expiresAt: sn } : {},
    reason: e
  });
}
function Yl() {
  ur !== null && (clearTimeout(ur), ur = null);
}
function zi() {
  Di?.close(), Di = null, Cc = null;
}
function Jw(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function V2(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Qw(e) {
  const t = _t(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Jw(t.vault_user_handle) : `wrap-${V2(e)}`;
}
function q2(e) {
  return Jw(e);
}
function Xl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    zi();
    return;
  }
  const t = `${F2}${e}`;
  Cc !== t && (zi(), Cc = t, Di = new BroadcastChannel(t), Di.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && ht({ broadcast: !1, reason: "manual-lock" });
  });
}
function W2() {
  V.scopeId && (Xl(V.scopeId), Di?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function Lt() {
  return new Error("vault-operation-aborted");
}
function ey(e = {}) {
  ln += 1;
  for (const t of Cs)
    t.abort(Lt());
  Cs.clear();
  for (const [t, n] of nt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Lt()), nt.delete(t));
}
function tt(e) {
  const t = { ..._t(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function rn(e, t) {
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
const nt = /* @__PURE__ */ new Map();
function ty(e) {
  if (nt.size === 0) return;
  const t = tt(e);
  for (const [n, r] of nt)
    rn(r.root, t) || n.abort(Lt());
}
function ha(e, t = {}) {
  Rs();
  const n = tt(e);
  if (V.wrapMeta && !rn(tt(V.wrapMeta), n) || (pt(e), !V.wrapMeta || !rn(tt(V.wrapMeta), n))) throw Lt();
  for (const l of nt.keys()) l.abort(Lt());
  nt.clear();
  const r = ++Nr, i = ln, o = t.surviveAutoLock === !0, s = o ? qu() : Rc(), a = qu(), c = new AbortController();
  return nt.set(c, { root: n, surviveAutoLock: o }), Xl(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (Rs(), c.signal.aborted || r !== Nr || !o && i !== ln || !o && s !== Rc() || !V.wrapMeta || !rn(tt(V.wrapMeta), n)) throw Lt();
    },
    lockIfCurrent: (l = {}) => c.signal.aborted || r !== Nr ? !1 : ny(i, n, l),
    release: (l = {}) => {
      const u = !l.completed && !c.signal.aborted && r === Nr && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && rn(tt(V.wrapMeta), n);
      nt.delete(c), c.abort(Lt()), u && ry(), !V.vmk && nt.size === 0 && zi();
    }
  };
}
function ny(e, t, n = {}) {
  return e !== ln || !V.vmk || !V.wrapMeta || !rn(tt(V.wrapMeta), t) ? !1 : (ht(n), !0);
}
function ry() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function G2(e = {}) {
  V.vmk?.fill(0), V.vmk = null, sn = null, Jr = null, Yl(), e.preserveLockChannel || zi(), V.freshSetup && !e.preserveFreshSetupRoot && ry();
}
function Z2() {
  return sn !== null && Date.now() >= sn;
}
function Rs() {
  return V.vmk && Z2() ? (ht({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function iy(e) {
  const t = setTimeout(() => {
    ur !== t || Jr !== e || e.epoch !== ln || !V.vmk || (ur = null, ht({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  ur = t;
}
function oy(e, t = Le()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return sn = Date.now() + n, Jr = { epoch: ln, expiresAt: sn, pendingCommits: 0 }, Yl(), iy(Jr), Xw(e), sn;
}
function Y2() {
  const e = Jr;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Yl();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Jr !== e || e.epoch !== ln || !V.vmk || e.pendingCommits !== 0 || ur !== null))) {
      if (e.expiresAt <= Date.now()) {
        ht({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      iy(e);
    }
  };
}
function X2(e) {
  if (e instanceof S && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function J2(e) {
  if (e.signal.aborted || e.epoch !== ln || !V.vmk)
    throw Lt();
}
async function wa(e, t = {}) {
  if (!Rs() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : tt(t.expectedWrapMeta);
  if (r !== void 0 && !rn(tt(n), r)) throw Lt();
  const i = new Uint8Array(V.vmk), o = ln, s = Nr, a = new AbortController();
  Cs.add(a), r !== void 0 && nt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => J2(c)
  };
  let l = null;
  try {
    c.assertCurrent();
    const u = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && oy("renew"), c.assertCurrent(), t.beforeSuccess && (l = Y2(), await t.beforeSuccess(), c.assertCurrent(), l(), l = null), u;
  } catch (u) {
    throw X2(u) || (r !== void 0 ? !a.signal.aborted && s === Nr && ny(o, r, { broadcast: !0, reason: "manual-lock" }) : ht({ broadcast: !0, reason: "manual-lock" })), u;
  } finally {
    l?.(), Cs.delete(a), nt.delete(a), i.fill(0);
  }
}
function Rc() {
  return V.vmk !== null && V.freshSetup;
}
function qu() {
  return V.freshSetup && V.wrapMeta !== null;
}
function sy(e) {
  ey(), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, Xl(e.scopeId);
  const t = { state: "unlocked", expiresAt: oy("unlock", e.policy) };
  if (e.onCommitted) {
    const n = ha(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function ht(e = {}) {
  e.broadcast && W2();
  const t = e.reason === "auto-lock", n = t && V.freshSetup && [...nt.values()].some((r) => r.surviveAutoLock);
  return ey({ preserveAutoLockOperations: t }), G2({
    preserveFreshSetupRoot: n,
    preserveLockChannel: t && nt.size > 0
  }), Xw(e.reason ?? "manual-lock"), { state: "locked" };
}
function pt(e) {
  Rs();
  const t = e ? Uw(e) : void 0;
  if (t && ty(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: sn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && rn(tt(V.wrapMeta), tt(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = Qw(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Jl(e) {
  const t = Uw(e), n = Qw(t), r = V.wrapMeta !== null && rn(tt(V.wrapMeta), tt(t));
  return ty(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && ht({ broadcast: !1, reason: "manual-lock" }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function Q2() {
  ht({ broadcast: !1, reason: "unload" }), zi();
}
const Po = "Avibe Vault", Wu = "avibe-vault";
function pr(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Dn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function ay() {
  return Dn(crypto.getRandomValues(new Uint8Array(32)));
}
function cy(e) {
  try {
    return ve(e);
  } catch {
    return null;
  }
}
function ya(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return Dn(Lw(e));
  if (typeof e == "string") {
    const n = cy(e);
    return Dn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return Dn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Wa(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function ek(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = cy(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = ce(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return Dn(n);
}
function tk(e) {
  const t = ya(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Ls(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = pr(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: ya(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Gu(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = pr(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Zu(e) {
  return {
    ...pr(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Yu(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function nk(e) {
  const t = pr(e) ?? {};
  return { ...t, prf: pr(t.prf) ?? {} };
}
function Ft() {
  return window.location.hostname;
}
function rk(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Wa(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Wa(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = pr(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: Po, id: e.rpId },
        user: {
          id: tk(e.vaultUserHandle),
          name: e.vaultUserHandle || Wu,
          displayName: e.displayName || Po
        },
        challenge: ay(),
        pubKeyCredParams: Gu(void 0),
        authenticatorSelection: Zu(void 0),
        extensions: { prf: {} }
      }
    };
  const s = Wa(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : Po,
        id: e.rpId
      },
      user: {
        id: ek(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || Wu,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || Po
      },
      challenge: ya(n.challenge),
      pubKeyCredParams: Gu(n.pubKeyCredParams),
      authenticatorSelection: Zu(n.authenticatorSelection),
      extensions: nk(n.extensions),
      ...Ls(n.excludeCredentials) ? { excludeCredentials: Ls(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Yu(n.attestation) ? { attestation: Yu(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function ik(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function ok(e, t) {
  const n = ik(e), r = {
    challenge: ay(),
    rpId: t,
    userVerification: "required",
    extensions: i2(n.prfSalt)
  };
  return n.credentialId && (r.allowCredentials = [
    {
      type: "public-key",
      id: Dn(ve(n.credentialId))
    }
  ]), r;
}
function sk(e, t, n) {
  const r = {
    challenge: Dn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: Dn(ve(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function ak(e, t = Ft()) {
  const n = pr(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: ya(n.challenge),
    rpId: t,
    userVerification: "required",
    ...Ls(n.allowCredentials) ? { allowCredentials: Ls(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function ly(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function dy(e) {
  return {
    id: e.id,
    rawId: ce(e.rawId),
    type: e.type
  };
}
function ck(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...dy(e),
    response: {
      clientDataJSON: ce(t.clientDataJSON),
      attestationObject: ce(t.attestationObject),
      transports: n
    }
  };
}
function uy(e) {
  const t = e.response;
  return {
    ...dy(e),
    response: {
      clientDataJSON: ce(t.clientDataJSON),
      authenticatorData: ce(t.authenticatorData),
      signature: ce(t.signature),
      userHandle: t.userHandle ? ce(t.userHandle) : null
    }
  };
}
function lk(e) {
  const n = e?.getClientExtensionResults()?.prf?.results?.first;
  if (!n) throw new Error("passkey-prf-unavailable");
  const r = Lw(n, "passkey PRF output");
  if (r.byteLength === 0) throw new Error("passkey-prf-unavailable");
  return r;
}
async function ga(e, t, n) {
  const r = await navigator.credentials.get(
    ly(ok(e, t), n)
  );
  if (!r) throw new Error("passkey-cancelled");
  const i = lk(r), o = ce(r.rawId), s = e.find((a) => a.credentialId === o);
  return { prfOutput: i, prfSalt: s?.prfSalt ?? e[0].prfSalt, credentialId: o };
}
async function dk(e, t, n, r) {
  if (!await navigator.credentials.get(
    ly(sk(e, t, n), r)
  )) throw new Error("passkey-cancelled");
}
async function uk(e) {
  const t = await navigator.credentials.get({
    publicKey: ak(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return uy(t);
}
const fk = /ancestor|not the same as its|cross-?origin|different origin/i;
function fy(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function pk(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function py(e) {
  const t = fy(e);
  return t === "SecurityError" || t === "NotSupportedError" || fk.test(pk(e));
}
function hy(e) {
  return fy(e) === "NotAllowedError" && !py(e);
}
function Ql(e) {
  const { options: t, challengeId: n } = rk(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = ce(i.rawId), s = ck(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
const Lc = {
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
let Hs = "en";
function hk(e) {
  return e === "zh" ? "zh" : "en";
}
function wk(e) {
  const t = hk(e);
  return t === Hs ? !1 : (Hs = t, !0);
}
function yk() {
  return Hs;
}
function gk(e) {
  return typeof e == "string" && Object.hasOwn(Lc.en, e);
}
function W(e, t = {}) {
  const n = Lc[Hs], r = Lc.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function mk(e) {
  return JSON.stringify(e ?? {});
}
function Xu(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function be(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = mk(n), e.textContent = W(t, n);
}
function ze(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function bk(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = W(n, Xu(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = W(n, Xu(t.dataset.i18nPlaceholderParams)));
  });
}
function wy(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Ht(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function st(e, t, n = "mono") {
  const r = Ht("div", "review-field"), i = Ht("span", "review-label");
  be(i, e);
  const o = Ht("div", "review-value"), s = Ht("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? ze(s, t) : be(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function $o(e, t) {
  const n = Ht("p", t);
  return be(n, e), n;
}
function vk(e, t) {
  ze(e, "");
  const { target: n } = t, r = Ht("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? $o("policyDowngrade.standardWarning", "review-warning") : $o("policyDowngrade.protectedNotice", "review-info"));
  const i = Ht("div", "review-summary");
  i.append(
    st("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    st("policyDowngrade.key", n.name),
    st("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    st("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    st("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, $o("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Ht("details", "review-details"), s = Ht("summary", "review-details-toggle");
  be(s, "policyDowngrade.details");
  const a = Ht("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append($o("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [l, u] of c) {
    const d = n.addresses[l];
    d !== null ? a.append(st(u, d)) : n.signerKind === "hd-seed" && a.append(st(u, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    st("policyDowngrade.recordId", n.secretId),
    st("policyDowngrade.identity", n.identitySha256),
    st("policyDowngrade.revision", t.change.revision),
    st("policyDowngrade.expires", t.expiresAt),
    st("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const yy = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, ed = /^(?:0|[1-9][0-9]*)$/;
function gy(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Ju(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = yy[t];
  if (!ed.test(e) || n === "base") return `${e} ${i}`;
  const s = `${gy(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const xk = 253402300799n;
function kk(e) {
  if (!ed.test(e) || e.length > 12 || BigInt(e) > xk) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Ns = 8, Us = 6, Qu = 28;
function ef(e, t) {
  if (!t || e.length <= Ns + Us + 2) {
    const r = ie("span", "review-mono");
    return ze(r, e), r;
  }
  const n = ie("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, ze(n, `${e.slice(0, Ns)}…${e.slice(-Us)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), ze(n, e));
  }), n;
}
function ie(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const Ek = "http://www.w3.org/2000/svg";
function Oo(e, t) {
  const n = document.createElementNS(Ek, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function tf() {
  const e = Oo("svg", {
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
    Oo("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    Oo("path", { d: "M12 9v4.5" }),
    Oo("path", { d: "M12 17h.01" })
  ), e;
}
function Ak(e) {
  if (!e.notes?.length) return null;
  const t = ie("span", "review-notes");
  for (const n of e.notes) {
    const r = ie("span", "review-note");
    typeof n == "string" ? be(r, n) : be(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Ga(e, t = "review-label") {
  const n = ie(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return be(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function Sk(e, t) {
  const n = ie("button", "review-copy");
  return n.type = "button", be(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), be(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => be(n, "review.copied"), r);
  }), n;
}
function Co(e, t = !1) {
  if (e.heading) return Ga(e, "review-subheading");
  const n = ie("div", e.raw ? "review-field review-field-raw" : "review-field"), r = Ak(e);
  if (e.raw) {
    const c = ie("div", "review-raw-head"), l = ie("pre", "review-raw");
    return ze(l, e.value), c.append(Ga(e)), r && c.append(r), c.append(Sk(l, e.value)), n.append(c, l), n;
  }
  const i = ie("div", "review-value"), o = e.decimals !== void 0 && ed.test(e.value) ? gy(e.value, e.decimals) : null, s = e.time ? kk(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Ju(e.value, e.native, e.unit).length : o !== null || e.time ? Qu + 1 : t && e.elide && e.value.length > Ns + Us + 2 ? Ns + Us + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= Qu && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = ie("span", "review-word");
    be(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = ie("span", "review-mono");
    ze(c, Ju(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = ie("span", "review-mono");
    ze(c, o);
    const l = ie("span", "review-exact");
    be(l, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, l);
  } else if (e.time) {
    const c = ie("span", "review-mono");
    ze(c, s ?? e.value);
    const l = ie("span", "review-exact");
    s === null ? be(l, "review.time.noDate") : be(l, "review.time.raw", { value: e.value }), i.append(c, l);
  } else
    i.append(ef(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = ie("span", "review-mono review-secondary");
    ze(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = ie("span", "review-arrow");
    ze(c, "→"), i.append(c, ef(e.to, t));
  }
  return r && i.append(r), n.append(Ga(e), i), n;
}
function nf(e, t, n) {
  const r = ie("section", "review-group"), i = ie("h2", "review-group-title");
  return be(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function _k(e, t, n = {}) {
  ze(e, "");
  const r = ie("div", "review"), i = ie("div", "review-heading"), o = ie("p", "review-kind");
  if (be(o, t.kind), i.append(o), n.session) {
    const u = ie("p", "review-session"), d = ie("span", "review-session-label");
    be(d, "context.session");
    const f = ie("span", "review-session-value");
    ze(f, n.session), u.append(d, f), i.append(u);
  }
  r.append(i);
  for (const u of t.warnings ?? []) {
    const d = ie("p", "review-warning"), f = ie("span", "review-warning-text");
    be(f, u), d.append(tf(), f), r.append(d);
  }
  if (t.undecoded) {
    const u = ie("p", "review-notice"), d = ie("span", "review-notice-text");
    be(d, "sign.blindNotice"), u.append(tf(), d), r.append(u);
  }
  const s = ie("div", "review-summary");
  s.append(...t.summary.map((u) => Co(u, !0)), Co(t.signer, !0)), r.append(s);
  const a = ie("details", "review-details"), c = ie("summary", "review-details-toggle");
  be(c, "review.details");
  const l = ie("div", "review-details-body");
  t.details.forEach((u, d) => {
    const f = u.fields.map((p) => Co(p));
    l.append(nf(u.title, u.index, d === 0 ? [Co(t.signer), ...f] : f));
  }), n.rows && l.append(nf("review.group.request", void 0, [n.rows])), a.append(c, l), r.append(a), e.append(r);
}
function Be(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Ds(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Be(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Be(`${n}.${i} is not a review field`);
  return r;
}
function sr(e, t, n) {
  return (!gk(e) || !e.startsWith(`${t}.`)) && Be(`${n} must be a ${t} translation key`), e;
}
function Hc(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Be(`${t} must be a non-negative integer`), e;
}
function Si(e, t) {
  return Array.isArray(e) || Be(`${t} must be a list`), e;
}
const Ik = 4096, Tk = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Za(e, t) {
  const n = Ds(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Hc(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > Ik : !Tk.test(n.name))) && Be(`${t}.name is not a valid field name`), typeof n.value != "string" && Be(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(yy, n.native) && Be(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Be(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Be(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Be(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Be(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Be(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Be(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : sr(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Be(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Be(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Be(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Si(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return sr(s, "review.note", c);
    const l = Ds(s, ["key", "count"], c), u = Hc(l.count, `${c}.count`);
    return u === void 0 && Be(`${c}.count is required`), { key: sr(l.key, "review.note", `${c}.key`), count: u };
  });
  return {
    label: sr(n.label, "review.field", `${t}.label`),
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
function my(e) {
  const t = Ds(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Be("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Si(t.warnings, "review.warnings").map((r, i) => sr(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: sr(t.kind, "review.kind", "review.kind"),
    signer: Za(t.signer, "review.signer"),
    summary: Si(t.summary, "review.summary").map((r, i) => Za(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Si(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = Ds(r, ["title", "index", "fields"], o), a = Hc(s.index, `${o}.index`);
      return {
        title: sr(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: Si(s.fields, `${o}.fields`).map((c, l) => Za(c, `${o}.fields[${l}]`))
      };
    })
  };
}
let td = null, nd = 0;
function Bk(e) {
  td = e;
}
function by() {
  return Date.now() < nd;
}
function Pk() {
  nd = Date.now() + 150, td?.("ui.show");
}
function $k() {
  nd = 0, td?.("ui.hide");
}
function Ok() {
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
function vy(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function me(e) {
  return { text: e };
}
function $e(e, t) {
  return { key: e, params: t };
}
function X(e, t) {
  if (typeof t == "string") {
    be(e, t);
    return;
  }
  if ("text" in t) {
    ze(e, t.text);
    return;
  }
  be(e, t.key, t.params);
}
function eo(e, t, n) {
  const r = Ok();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), Pk(), r.card.classList.remove("confirm-card"), X(r.title, e), X(r.subtitle, t), n ? X(r.body, n) : ze(r.body, ""), vy(r.card), r;
}
function ma() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), vy(e)), $k();
}
function te(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function rf(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function Ck(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, X(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", X(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function xy(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", X(i, n.label), r.append(i, Ck(n)), t.append(r);
  }
  return t;
}
function Rk(e, t, n) {
  if (ze(e, ""), e.append(xy(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", X(r, n), e.append(r);
  }
}
function dt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", X(t, e), t;
}
function zs(e = me("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", X(t, e), t;
}
let Ro = null;
function ky() {
  return new Error("operation-superseded");
}
function Lk(e) {
  const t = e.reason;
  return t instanceof Error ? t : ky();
}
function dn(e) {
  Ro?.abort(ky());
  const t = new AbortController();
  return Ro = t, Promise.resolve().then(() => e(t.signal)).finally(() => {
    Ro === t && (Ro = null);
  });
}
function Qr(e, t, n, r) {
  const i = eo(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.policyDowngrade ? vk(i.body, e.policyDowngrade) : e.review ? _k(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && xy(e.details)
  }) : e.details && Rk(i.body, e.details, e.body);
  const o = dt(e.confirmLabel), s = dt("common.cancel");
  return s.classList.add("secondary"), rf(i.card, s), rf(i.card, o), o.disabled = !0, new Promise((a, c) => {
    let l = !1, u;
    const d = setTimeout(() => {
      try {
        u = n?.(i.card);
      } catch (y) {
        p(() => c(y));
        return;
      }
      (u?.ready ?? Promise.resolve()).then(
        () => {
          !l && !t.aborted && (o.disabled = !1);
        },
        (y) => p(() => c(y))
      );
    }, 500), f = () => {
      p(() => c(Lk(t)));
    }, p = (h) => {
      l || (l = !0, clearTimeout(d), u?.dispose(), t.removeEventListener("abort", f), ma(), h());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, s.disabled = !0;
      let h;
      try {
        u?.assertCurrent(), h = r ? r() : Promise.resolve();
      } catch (y) {
        p(() => c(y));
        return;
      }
      h.then(
        () => p(a),
        (y) => p(() => c(y))
      );
    }), s.addEventListener(
      "click",
      () => {
        p(() => c(new Error("operation-cancelled")));
      },
      { once: !0 }
    );
  });
}
function Ms(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Hk(e) {
  return new Promise((t, n) => {
    const r = () => n(Ms(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function of(e) {
  if (e?.aborted) throw Ms(e);
}
async function Ey(e) {
  const t = Jl(e.wrapMeta), n = ua(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      ga(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Ms(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Ms(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [Hk(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Ay({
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
async function Ay(e) {
  const t = Jl(e.wrapMeta);
  let n;
  try {
    of(e.abortSignal), n = await Nw(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt
    }), of(e.abortSignal);
    const r = sy({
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
function Nk(e) {
  if (typeof e != "object" || e === null)
    throw new S("invalid_payload", "request payload must be an object");
  return e;
}
function Uk(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new S("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function sf(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new S("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Dk(e) {
  const t = Nk(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new S("invalid_payload", "kind must be static or keypair");
  const r = sf(t.name, "name");
  if (t.rootMetadata !== void 0) throw new S("invalid_payload", "seal cannot set vault root metadata");
  const i = Uk(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new S("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new S("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: sf(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new S("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new S("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = ci(t.curve);
  } catch {
    throw new S("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
function gr(e) {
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
const zk = 512, Sy = "avibe-vault-signed-context-replay:v2", Mk = "avibe-vault-signed-context-replay:v2", Kk = "avibe-vault-signed-context-replay:v2", xt = /* @__PURE__ */ new Map();
let af = !1, _i = null;
function gt(e) {
  return typeof e == "object" && e !== null;
}
function Qt(e, t) {
  if (typeof e != "string" || e.length === 0) throw new S("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function yi(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new S("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ya(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new S("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function Fk(e, t) {
  if (e !== "static" && e !== "keypair") throw new S("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function jk(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new S("invalid_payload", "context purpose is invalid");
  return e;
}
function Nc(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new S("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function Vk(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new S("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function rd(e, t) {
  if (!gt(e)) throw new S(t, "agent delivery context.release must be an object");
  return {
    name: Qt(e.name, "context.release.name"),
    ttlSecs: Nc(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: Vk(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Nc(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: Qt(e.operationHash, "context.release.operationHash")
  };
}
function ye(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ye).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ye(t[n])}`).join(",")}}`;
}
function id(e) {
  const t = gt(e) ? e : null;
  if (!t) throw new S("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new S("invalid_payload", "context version must be 2");
  const n = jk(t.purpose);
  Qt(t.requestId, "context.requestId"), t.grantId !== void 0 && yi(t.grantId, "context.grantId");
  const r = gt(t.display) ? t.display : null;
  if (!r) throw new S("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new S("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, l) => {
    if (!gt(c)) throw new S("invalid_payload", `context.display.secrets[${l}] must be an object`);
    Qt(c.name, `context.display.secrets[${l}].name`), Fk(c.kind, `context.display.secrets[${l}].kind`);
  }), r.sessionLabel !== void 0 && yi(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && yi(r.command, "context.display.command"), r.egress !== void 0 && yi(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!gt(i)) throw new S("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Ya(i.env, "context.display.source.env"), i.tags !== void 0 && Ya(i.tags, "context.display.source.tags"), i.skills !== void 0 && Ya(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Nc(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = gt(t.signature) ? t.signature : null;
  if (!o) throw new S("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new S("invalid_payload", "context signature alg must be ed25519");
  Qt(o.keyId, "context.signature.keyId"), Qt(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!gt(s)) throw new S("invalid_payload", "context.agent must be an object");
    const c = gt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new S("invalid_payload", "context.agent.publicKey must be an object");
    Qt(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && yi(c.fingerprint, "context.agent.publicKey.fingerprint"), Qt(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = rd(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new S("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new S("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !gt(a))
    throw new S("invalid_payload", "context.release must be an object");
  return Qt(t.expiresAt, "context.expiresAt"), t;
}
function ba(e) {
  const { signature: t, ...n } = e;
  return ye(n);
}
function od(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new S("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new S("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Ks(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new S("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new S("context_expired", "signed context is expired", !0);
  if (!P2({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: ba(e.context)
  })) throw new S("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && rd(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new S("context_expired", "signed release approval is expired", !0);
}
function sd(e) {
  for (const [t, n] of xt)
    n <= e && xt.delete(t);
}
function qk() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function ei() {
  return typeof window < "u";
}
function ad() {
  return new S("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function _y(e) {
  const t = qk();
  if (!t && e && ei()) throw ad();
  return t;
}
function Iy(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!gt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function cd(e = Date.now(), t = !1) {
  sd(e);
  const n = _y(t);
  if (n)
    try {
      n.setItem(Sy, JSON.stringify({ version: 2, entries: [...xt] }));
    } catch {
      if (t && ei()) throw ad();
    }
}
function Ty(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && xt.set(r, Math.max(xt.get(r) ?? 0, i));
  n && cd(t);
}
function ld() {
  if (!(_i || typeof BroadcastChannel > "u"))
    try {
      _i = new BroadcastChannel(Mk), _i.addEventListener("message", (e) => {
        const t = gt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Ty(Iy({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      _i = null;
    }
}
function Wk(e = Date.now()) {
  af || (ld(), By(e, ei()), af = !0);
}
function By(e = Date.now(), t = !1) {
  ld();
  const n = _y(t);
  if (n)
    try {
      Ty(Iy(JSON.parse(n.getItem(Sy) ?? "null"), e), e, !1), sd(e);
    } catch {
      if (t && ei()) throw ad();
      cd(e);
    }
}
function Gk(e) {
  ld();
  try {
    _i?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function Zk() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function Yk(e) {
  const t = Zk();
  if (t) return await t.request(Kk, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new S("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Py(e, t) {
  Wk(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new S("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  sd(t);
  for (const r of n.keys())
    if (xt.has(r))
      throw new S("context_replayed", "signed context requestId was already used", !0);
  if (xt.size + n.size > zk)
    throw new S("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function ti(e, t = Date.now()) {
  Py(e, t);
}
async function Mi(e, t = Date.now()) {
  const n = [...e];
  await Yk(() => {
    By(t, ei());
    const r = Py(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, xt.get(o));
    for (const [o, s] of r) xt.set(o, s);
    try {
      cd(t, ei());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? xt.delete(s) : xt.set(s, a);
      throw o;
    }
    Gk([...r]);
  });
}
async function Xk(e, t) {
  if (e.purpose !== "agent-deliver") throw new S("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new S("invalid_context", "agent delivery context is missing grantId");
  const n = rd(e.release, "invalid_context");
  if (n.name !== t) throw new S("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new S("invalid_context", "signed release TTL does not match display TTL");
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
function Jk(e) {
  if (!e.agent) throw new S("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new S("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function Qk(e) {
  const t = e.map((n) => ba(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ye(t))));
}
function cf(e) {
  return ye(e.display);
}
const eE = "1.2.3";
let wt = class Uc extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof Uc ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof Uc && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${eE}`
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
function un(e, t) {
  return e.exec(t)?.groups;
}
const $y = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Oy = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, Cy = /^\(.+?\).*?$/, lf = /^tuple(?<array>(\[(\d*)\])*)$/;
function Dc(e) {
  let t = e.type;
  if (lf.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += Dc(o), i < n - 1 && (t += ", ");
    }
    const r = un(lf, e.type);
    return t += `)${r?.array || ""}`, Dc({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function gi(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += Dc(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function tE(e) {
  return e.type === "function" ? `function ${e.name}(${gi(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${gi(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${gi(e.inputs)})` : e.type === "error" ? `error ${e.name}(${gi(e.inputs)})` : e.type === "constructor" ? `constructor(${gi(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const Ry = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function nE(e) {
  return Ry.test(e);
}
function rE(e) {
  return un(Ry, e);
}
const Ly = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function iE(e) {
  return Ly.test(e);
}
function oE(e) {
  return un(Ly, e);
}
const Hy = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function sE(e) {
  return Hy.test(e);
}
function aE(e) {
  return un(Hy, e);
}
const Ny = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function Uy(e) {
  return Ny.test(e);
}
function cE(e) {
  return un(Ny, e);
}
const Dy = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function lE(e) {
  return Dy.test(e);
}
function dE(e) {
  return un(Dy, e);
}
const zy = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function uE(e) {
  return zy.test(e);
}
function fE(e) {
  return un(zy, e);
}
const pE = /^receive\(\) external payable$/;
function hE(e) {
  return pE.test(e);
}
const wE = /* @__PURE__ */ new Set(["indexed"]), zc = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class yE extends wt {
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
class gE extends wt {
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
class mE extends wt {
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
class bE extends wt {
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
class vE extends wt {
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
class xE extends wt {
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
class kE extends wt {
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
class di extends wt {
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
class EE extends wt {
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
class AE extends wt {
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
class SE extends wt {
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
class _E extends wt {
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
function IE(e, t, n) {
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
const Xa = /* @__PURE__ */ new Map([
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
function TE(e, t = {}) {
  if (sE(e))
    return BE(e, t);
  if (iE(e))
    return PE(e, t);
  if (nE(e))
    return $E(e, t);
  if (lE(e))
    return OE(e, t);
  if (uE(e))
    return CE(e);
  if (hE(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new EE({ signature: e });
}
function BE(e, t = {}) {
  const n = aE(e);
  if (!n)
    throw new di({ signature: e, type: "function" });
  const r = bt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(hr(r[a], {
      modifiers: zc,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = bt(n.returns), c = a.length;
    for (let l = 0; l < c; l++)
      s.push(hr(a[l], {
        modifiers: zc,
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
function PE(e, t = {}) {
  const n = oE(e);
  if (!n)
    throw new di({ signature: e, type: "event" });
  const r = bt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(hr(r[s], {
      modifiers: wE,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function $E(e, t = {}) {
  const n = rE(e);
  if (!n)
    throw new di({ signature: e, type: "error" });
  const r = bt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(hr(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function OE(e, t = {}) {
  const n = dE(e);
  if (!n)
    throw new di({ signature: e, type: "constructor" });
  const r = bt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(hr(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function CE(e) {
  const t = fE(e);
  if (!t)
    throw new di({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const RE = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, LE = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, HE = /^u?int$/;
function hr(e, t) {
  const n = IE(e, t?.type, t?.structs);
  if (Xa.has(n))
    return Xa.get(n);
  const r = Cy.test(e), i = un(r ? LE : RE, e);
  if (!i)
    throw new mE({ param: e });
  if (i.name && UE(i.name))
    throw new bE({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, l = {};
  if (r) {
    c = "tuple";
    const d = bt(i.type), f = [], p = d.length;
    for (let h = 0; h < p; h++)
      f.push(hr(d[h], { structs: a }));
    l = { components: f };
  } else if (i.type in a)
    c = "tuple", l = { components: a[i.type] };
  else if (HE.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !My(c))
    throw new gE({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new vE({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (zc.has(i.modifier) && !DE(c, !!i.array))
      throw new xE({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
  }
  const u = {
    type: `${c}${i.array ?? ""}`,
    ...o,
    ...s,
    ...l
  };
  return Xa.set(n, u), u;
}
function bt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? bt(a, [...t, n.trim()]) : bt(a, t, `${n}${s}`, r);
      case "(":
        return bt(a, t, `${n}${s}`, r + 1);
      case ")":
        return bt(a, t, `${n}${s}`, r - 1);
      default:
        return bt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new _E({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function My(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || $y.test(e) || Oy.test(e);
}
const NE = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function UE(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || $y.test(e) || Oy.test(e) || NE.test(e);
}
function DE(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function zE(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!Uy(a))
      continue;
    const c = cE(a);
    if (!c)
      throw new di({ signature: a, type: "struct" });
    const l = c.properties.split(";"), u = [], d = l.length;
    for (let f = 0; f < d; f++) {
      const h = l[f].trim();
      if (!h)
        continue;
      const y = hr(h, {
        type: "struct"
      });
      u.push(y);
    }
    if (!u.length)
      throw new AE({ signature: a });
    t[c.name] = u;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = Ky(c, t);
  }
  return r;
}
const ME = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function Ky(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (Cy.test(s.type))
      r.push(s);
    else {
      const c = un(ME, s.type);
      if (!c?.type)
        throw new kE({ abiParameter: s });
      const { array: l, type: u } = c;
      if (u in t) {
        if (n.has(u))
          throw new SE({ type: u });
        r.push({
          ...s,
          type: `tuple${l ?? ""}`,
          components: Ky(t[u], t, /* @__PURE__ */ new Set([...n, u]))
        });
      } else if (My(u))
        r.push(s);
      else
        throw new yE({ type: u });
    }
  }
  return r;
}
function KE(e) {
  const t = zE(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    Uy(o) || n.push(TE(o, t));
  }
  return n;
}
function Fy(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => FE(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function FE(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${Fy(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function to(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Te(e) {
  return to(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const jy = "2.54.6";
let Ja = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${jy}`
};
class ee extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ee ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ee && n.cause.docsPath || n.docsPath, o = Ja.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Ja.version ? [`Version: ${Ja.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = jy;
  }
  walk(t) {
    return Vy(this, t);
  }
}
function Vy(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? Vy(e.cause, t) : t ? null : e;
}
class jE extends ee {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${Fy(n, { includeName: !0 })})`,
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
class VE extends ee {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class qE extends ee {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class WE extends ee {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Te(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class GE extends ee {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class ZE extends ee {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class YE extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class XE extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class JE extends ee {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class qy extends ee {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class Wy extends ee {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function ui(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? zn(e, { dir: t, size: n }) : QE(e, { dir: t, size: n });
}
function zn(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new Wy({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function QE(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new Wy({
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
class dd extends ee {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class eA extends ee {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class tA extends ee {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function Ki(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function jt(e, { size: t }) {
  if (Te(e) > t)
    throw new tA({
      givenSize: Te(e),
      maxSize: t
    });
}
function Gy(e, t = {}) {
  const { signed: n } = t;
  t.size && jt(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function ud(e, t = {}) {
  const n = Gy(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new dd({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const nA = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Fi(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? Q(e, t) : typeof e == "string" ? Yy(e, t) : typeof e == "boolean" ? Zy(e, t) : Je(e, t);
}
function Zy(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (jt(n, { size: t.size }), ui(n, { size: t.size })) : n;
}
function Je(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += nA[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (jt(r, { size: t.size }), ui(r, { dir: "right", size: t.size })) : r;
}
function Q(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new dd({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? ui(a, { size: r }) : a;
}
const rA = /* @__PURE__ */ new TextEncoder();
function Yy(e, t = {}) {
  const n = rA.encode(e);
  return Je(n, t);
}
const iA = /* @__PURE__ */ new TextEncoder();
function fd(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? sA(e, t) : typeof e == "boolean" ? oA(e, t) : to(e) ? qn(e, t) : Xy(e, t);
}
function oA(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (jt(n, { size: t.size }), ui(n, { size: t.size })) : n;
}
const Xt = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function df(e) {
  if (e >= Xt.zero && e <= Xt.nine)
    return e - Xt.zero;
  if (e >= Xt.A && e <= Xt.F)
    return e - (Xt.A - 10);
  if (e >= Xt.a && e <= Xt.f)
    return e - (Xt.a - 10);
}
function qn(e, t = {}) {
  let n = e;
  t.size && (jt(n, { size: t.size }), n = ui(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = df(r.charCodeAt(a++)), l = df(r.charCodeAt(a++));
    if (c === void 0 || l === void 0)
      throw new ee(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + l;
  }
  return o;
}
function sA(e, t) {
  const n = Q(e, t);
  return qn(n);
}
function Xy(e, t = {}) {
  const n = iA.encode(e);
  return typeof t.size == "number" ? (jt(n, { size: t.size }), ui(n, { dir: "right", size: t.size })) : n;
}
const Lo = /* @__PURE__ */ BigInt(2 ** 32 - 1), uf = /* @__PURE__ */ BigInt(32);
function aA(e, t = !1) {
  return t ? { h: Number(e & Lo), l: Number(e >> uf & Lo) } : { h: Number(e >> uf & Lo) | 0, l: Number(e & Lo) | 0 };
}
function cA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = aA(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const lA = (e, t, n) => e << n | t >>> 32 - n, dA = (e, t, n) => t << n | e >>> 32 - n, uA = (e, t, n) => t << n - 32 | e >>> 64 - n, fA = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function pA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ff(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ji(e, ...t) {
  if (!pA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Fs(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Jy(e, t) {
  ji(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function hA(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Vi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Qa(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function $t(e, t) {
  return e << 32 - t | e >>> t;
}
const wA = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function yA(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function gA(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = yA(e[t]);
  return e;
}
const pf = wA ? (e) => e : gA;
function mA(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function pd(e) {
  return typeof e == "string" && (e = mA(e)), ji(e), e;
}
class Qy {
}
function eg(e) {
  const t = (r) => e().update(pd(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const bA = BigInt(0), mi = BigInt(1), vA = BigInt(2), xA = BigInt(7), kA = BigInt(256), EA = BigInt(113), tg = [], ng = [], rg = [];
for (let e = 0, t = mi, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], tg.push(2 * (5 * r + n)), ng.push((e + 1) * (e + 2) / 2 % 64);
  let i = bA;
  for (let o = 0; o < 7; o++)
    t = (t << mi ^ (t >> xA) * EA) % kA, t & vA && (i ^= mi << (mi << /* @__PURE__ */ BigInt(o)) - mi);
  rg.push(i);
}
const ig = cA(rg, !0), AA = ig[0], SA = ig[1], hf = (e, t, n) => n > 32 ? uA(e, t, n) : lA(e, t, n), wf = (e, t, n) => n > 32 ? fA(e, t, n) : dA(e, t, n);
function _A(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, l = n[c], u = n[c + 1], d = hf(l, u, 1) ^ n[a], f = wf(l, u, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= d, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = ng[s], c = hf(i, o, a), l = wf(i, o, a), u = tg[s];
      i = e[u], o = e[u + 1], e[u] = c, e[u + 1] = l;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= AA[r], e[1] ^= SA[r];
  }
  Vi(n);
}
class hd extends Qy {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, ff(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = hA(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    pf(this.state32), _A(this.state32, this.rounds), pf(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Fs(this), t = pd(t), ji(t);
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
    Fs(this, !1), ji(t), this.finish();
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
    return ff(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Jy(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Vi(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new hd(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const IA = (e, t, n) => eg(() => new hd(t, e, n)), TA = IA(1, 136, 256 / 8);
function Nt(e, t) {
  const n = t || "hex", r = TA(to(e, { strict: !1 }) ? fd(e) : e);
  return n === "bytes" ? r : Fi(r);
}
const BA = (e) => Nt(fd(e));
function PA(e) {
  return BA(e);
}
function $A(e) {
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
    throw new ee("Unable to normalize signature.");
  return i;
}
const OA = (e) => {
  const t = typeof e == "string" ? e : tE(e);
  return $A(t);
};
function CA(e) {
  return PA(OA(e));
}
class mr extends ee {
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
class og extends Map {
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
const ec = /* @__PURE__ */ new og(8192);
function sg(e, t) {
  if (ec.has(`${e}.${t}`))
    return ec.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Nt(Xy(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return ec.set(`${e}.${t}`, o), o;
}
const RA = /^0x[a-fA-F0-9]{40}$/, tc = /* @__PURE__ */ new og(8192);
function br(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (tc.has(r))
    return tc.get(r);
  const i = RA.test(e) ? e.toLowerCase() === e ? !0 : n ? sg(e) === e : !0 : !1;
  return tc.set(r, i), i;
}
function LA(e) {
  return typeof e[0] == "string" ? At(e) : HA(e);
}
function HA(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function At(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function wd(e, t, n, { strict: r } = {}) {
  return to(e, { strict: !1 }) ? dg(e, t, n, {
    strict: r
  }) : lg(e, t, n, {
    strict: r
  });
}
function ag(e, t) {
  if (typeof t == "number" && t > 0 && t > Te(e) - 1)
    throw new qy({
      offset: t,
      position: "start",
      size: Te(e)
    });
}
function cg(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Te(e) !== n - t)
    throw new qy({
      offset: n,
      position: "end",
      size: Te(e)
    });
}
function lg(e, t, n, { strict: r } = {}) {
  ag(e, t);
  const i = e.slice(t, n);
  return r && cg(i, t, n), i;
}
function dg(e, t, n, { strict: r } = {}) {
  ag(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && cg(i, t, n), i;
}
const NA = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, ug = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function yd(e, t) {
  if (e.length !== t.length)
    throw new GE({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = UA({
    params: e,
    values: t
  });
  return md(n);
}
function UA({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(gd({ param: e[r], value: t[r] }));
  return n;
}
function gd({ param: e, value: t }) {
  const n = va(e.type);
  if (n) {
    const [r, i] = n;
    return zA(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return VA(t, {
      param: e
    });
  if (e.type === "address")
    return DA(t);
  if (e.type === "bool")
    return KA(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = ug.exec(e.type) ?? [];
    return FA(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return MA(t, { param: e });
  if (e.type === "string")
    return jA(t);
  throw new YE(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function md(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += Te(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(Q(t + i, { size: 32 })), r.push(a), i += Te(a)) : n.push(a);
  }
  return At([...n, ...r]);
}
function DA(e) {
  if (!br(e))
    throw new mr({ address: e });
  return { dynamic: !1, encoded: zn(e.toLowerCase()) };
}
function zA(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new JE(e);
  if (!r && e.length !== t)
    throw new qE({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && Mc(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = gd({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = md(o);
    if (r) {
      const a = Q(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: At([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: At(o.map(({ encoded: s }) => s))
  };
}
function MA(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Te(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = zn(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: At([
        zn(Q(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new WE({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: zn(e, { dir: "right" }) };
}
function KA(e) {
  if (typeof e != "boolean")
    throw new ee(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: zn(Zy(e)) };
}
function FA(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new dd({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: Q(e, {
      size: 32,
      signed: t
    })
  };
}
function jA(e) {
  const t = Yy(e), n = Math.ceil(Te(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(zn(wd(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: At([
      zn(Q(Te(t), { size: 32 })),
      ...r
    ])
  };
}
function VA(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = gd({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? md(r) : At(r.map(({ encoded: i }) => i))
  };
}
function va(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function Mc(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(Mc);
  const n = va(t);
  return n ? Mc({ ...e, type: n[1] }) : !1;
}
const qA = (e) => wd(CA(e), 0, 4);
class yf extends ee {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class WA extends ee {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class GA extends ee {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const ZA = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new GA({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new WA({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new yf({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new yf({ offset: e });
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
function bd(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(ZA);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function YA(e, t = {}) {
  typeof t.size < "u" && jt(e, { size: t.size });
  const n = Je(e, t);
  return Gy(n, t);
}
function XA(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (jt(n, { size: t.size }), n = Ki(n)), n.length > 1 || n[0] > 1)
    throw new eA(n);
  return !!n[0];
}
function an(e, t = {}) {
  typeof t.size < "u" && jt(e, { size: t.size });
  const n = Je(e, t);
  return ud(n, t);
}
function JA(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (jt(n, { size: t.size }), n = Ki(n, { dir: "right" })), new TextDecoder().decode(n);
}
function QA(e, t) {
  const n = typeof t == "string" ? qn(t) : t, r = bd(n);
  if (Te(n) === 0 && e.length > 0)
    throw new VE();
  if (Te(t) && Te(t) < 32)
    throw new jE({
      data: typeof t == "string" ? t : Je(t),
      params: e,
      size: Te(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, l] = Fr(r, a, {
      staticPosition: 0
    });
    i += l, o.push(c);
  }
  return o;
}
function Fr(e, t, { staticPosition: n }) {
  const r = va(t.type);
  if (r) {
    const [i, o] = r;
    return tS(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return oS(e, t, { staticPosition: n });
  if (t.type === "address")
    return eS(e);
  if (t.type === "bool")
    return nS(e);
  if (t.type.startsWith("bytes"))
    return rS(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return iS(e, t);
  if (t.type === "string")
    return sS(e, { staticPosition: n });
  throw new XE(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const gf = 32, Kc = 32;
function eS(e) {
  const t = e.readBytes(32);
  return [sg(Je(lg(t, -20))), 32];
}
function tS(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = an(e.readBytes(Kc)), a = r + s, c = a + gf;
    e.setPosition(a);
    const l = an(e.readBytes(gf)), u = qi(t);
    let d = 0;
    const f = [];
    for (let p = 0; p < l; ++p) {
      e.setPosition(c + (u ? p * 32 : d));
      const [h, y] = Fr(e, t, {
        staticPosition: c
      });
      d += y, f.push(h), y === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (qi(t)) {
    const s = an(e.readBytes(Kc)), a = r + s, c = [];
    for (let l = 0; l < n; ++l) {
      e.setPosition(a + l * 32);
      const [u] = Fr(e, t, {
        staticPosition: a
      });
      c.push(u);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = Fr(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function nS(e) {
  return [XA(e.readBytes(32), { size: 32 }), 32];
}
function rS(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = an(e.readBytes(32));
    e.setPosition(n + s);
    const a = an(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [Je(c), 32];
  }
  return [Je(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function iS(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? YA(i, { signed: n }) : an(i, { signed: n }),
    32
  ];
}
function oS(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (qi(t)) {
    const s = an(e.readBytes(Kc)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const l = t.components[c];
      e.setPosition(a + o);
      const [u, d] = Fr(e, l, {
        staticPosition: a
      });
      o += d, i[r ? c : l?.name] = u;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, l] = Fr(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += l;
  }
  return [i, o];
}
function sS(e, { staticPosition: t }) {
  const n = an(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = an(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = JA(Ki(o));
  return e.setPosition(t + 32), [s, 32];
}
function qi(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(qi);
  const n = va(e.type);
  return !!(n && qi({ ...e, type: n[1] }));
}
const aS = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), cS = {
  ether: -9,
  wei: 9
};
function lS(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function Fc(e, t = "wei") {
  return lS(e, cS[t]);
}
function dS(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class uS extends ee {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        dS(t),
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
class fS extends ee {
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
class pS extends ee {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function ni(e, t = "hex") {
  const n = fg(e), r = bd(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Je(r.bytes) : r.bytes;
}
function fg(e) {
  return Array.isArray(e) ? hS(e.map((t) => fg(t))) : wS(e);
}
function hS(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = pg(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function wS(e) {
  const t = typeof e == "string" ? qn(e) : e, n = pg(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function pg(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ee("Length is too large.");
}
class xa extends ee {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${Fc(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(xa, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class hg extends ee {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${Fc(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${Fc(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(hg, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const vd = 2n ** 256n - 1n;
function wg(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => qn(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Je(o));
}
function yg(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => qn(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => qn(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => Je(s));
}
function yS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, l = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + l, a, r);
}
function gS(e, t, n) {
  return e & t ^ ~e & n;
}
function mS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class bS extends Qy {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Qa(this.buffer);
  }
  update(t) {
    Fs(this), t = pd(t), ji(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Qa(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Fs(this), Jy(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Vi(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let d = s; d < i; d++)
      n[d] = 0;
    yS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Qa(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const l = c / 4, u = this.get();
    if (l > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let d = 0; d < l; d++)
      a.setUint32(4 * d, u[d], o);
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
const $n = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), vS = /* @__PURE__ */ Uint32Array.from([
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
]), On = /* @__PURE__ */ new Uint32Array(64);
class xS extends bS {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = $n[0] | 0, this.B = $n[1] | 0, this.C = $n[2] | 0, this.D = $n[3] | 0, this.E = $n[4] | 0, this.F = $n[5] | 0, this.G = $n[6] | 0, this.H = $n[7] | 0;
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
    for (let d = 0; d < 16; d++, n += 4)
      On[d] = t.getUint32(n, !1);
    for (let d = 16; d < 64; d++) {
      const f = On[d - 15], p = On[d - 2], h = $t(f, 7) ^ $t(f, 18) ^ f >>> 3, y = $t(p, 17) ^ $t(p, 19) ^ p >>> 10;
      On[d] = y + On[d - 7] + h + On[d - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: l, H: u } = this;
    for (let d = 0; d < 64; d++) {
      const f = $t(a, 6) ^ $t(a, 11) ^ $t(a, 25), p = u + f + gS(a, c, l) + vS[d] + On[d] | 0, y = ($t(r, 2) ^ $t(r, 13) ^ $t(r, 22)) + mS(r, i, o) | 0;
      u = l, l = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, l = l + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, l, u);
  }
  roundClean() {
    Vi(On);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Vi(this.buffer);
  }
}
const kS = /* @__PURE__ */ eg(() => new xS()), ES = kS;
function AS(e, t) {
  return ES(to(e, { strict: !1 }) ? fd(e) : e);
}
function SS(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = AS(t);
  return i.set([n], 0), r === "bytes" ? i : Je(i);
}
function _S(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(SS({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const mf = 6, gg = 32, xd = 4096, mg = gg * xd, bf = mg * mf - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * xd * mf, bg = 1;
class IS extends ee {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class vg extends ee {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class TS extends ee {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class BS extends ee {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${bg}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function PS(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? qn(e.data) : e.data, r = Te(n);
  if (!r)
    throw new vg();
  if (r > bf)
    throw new IS({
      maxSize: bf,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = bd(new Uint8Array(mg));
    let c = 0;
    for (; c < xd; ) {
      const l = n.slice(s, s + (gg - 1));
      if (a.pushByte(0), a.pushBytes(l), l.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => Je(a.bytes));
}
function $S(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? PS({ data: t, to: r }), o = e.commitments ?? wg({ blobs: i, kzg: n, to: r }), s = e.proofs ?? yg({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function OS(e) {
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
  throw new uS({ transaction: e });
}
class ka extends ee {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function CS(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!br(i))
        throw new mr({ address: i });
      if (r < 0)
        throw new ka({ chainId: r });
    }
  kd(e);
}
function RS(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new vg();
    for (const n of t) {
      const r = Te(n), i = ud(wd(n, 0, 1));
      if (r !== 32)
        throw new TS({ hash: n, size: r });
      if (i !== bg)
        throw new BS({
          hash: n,
          version: i
        });
    }
  }
  kd(e);
}
function kd(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new ka({ chainId: t });
  if (i && !br(i))
    throw new mr({ address: i });
  if (r && r > vd)
    throw new xa({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new hg({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function LS(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new ka({ chainId: t });
  if (o && !br(o))
    throw new mr({ address: o });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > vd)
    throw new xa({ maxFeePerGas: r });
}
function HS(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !br(o))
    throw new mr({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new ka({ chainId: t });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > vd)
    throw new xa({ maxFeePerGas: r });
}
function Ea(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new pS({ storageKey: i[o] });
    if (!br(r, { strict: !1 }))
      throw new mr({ address: r });
    t.push([r, i]);
  }
  return t;
}
function NS(e, t) {
  const n = OS(e);
  return n === "eip1559" ? zS(e, t) : n === "eip2930" ? MS(e, t) : n === "eip4844" ? DS(e, t) : n === "eip7702" ? US(e, t) : KS(e);
}
function US(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: l, accessList: u, data: d } = e;
  CS(e);
  const f = Ea(u), p = FS(n);
  return At([
    "0x04",
    ni([
      Q(r),
      o ? Q(o) : "0x",
      l ? Q(l) : "0x",
      c ? Q(c) : "0x",
      i ? Q(i) : "0x",
      s ?? "0x",
      a ? Q(a) : "0x",
      d ?? "0x",
      f,
      p,
      ...no(e, t)
    ])
  ]);
}
function DS(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: l, accessList: u, data: d } = e;
  RS(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const b = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((R) => Je(R)), C = e.kzg, B = wg({
      blobs: b,
      kzg: C
    });
    if (typeof f > "u" && (f = _S({
      commitments: B
    })), typeof p > "u") {
      const R = yg({ blobs: b, commitments: B, kzg: C });
      p = $S({ blobs: b, commitments: B, proofs: R });
    }
  }
  const h = Ea(u), y = [
    Q(n),
    i ? Q(i) : "0x",
    l ? Q(l) : "0x",
    c ? Q(c) : "0x",
    r ? Q(r) : "0x",
    o ?? "0x",
    s ? Q(s) : "0x",
    d ?? "0x",
    h,
    a ? Q(a) : "0x",
    f ?? [],
    ...no(e, t)
  ], w = [], g = [], m = [];
  if (p)
    for (let b = 0; b < p.length; b++) {
      const { blob: C, commitment: B, proof: R } = p[b];
      w.push(C), g.push(B), m.push(R);
    }
  return At([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    ni(p ? [y, w, g, m] : y)
  ]);
}
function zS(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: l, data: u } = e;
  kd(e);
  const d = Ea(l), f = [
    Q(n),
    i ? Q(i) : "0x",
    c ? Q(c) : "0x",
    a ? Q(a) : "0x",
    r ? Q(r) : "0x",
    o ?? "0x",
    s ? Q(s) : "0x",
    u ?? "0x",
    d,
    ...no(e, t)
  ];
  return At([
    "0x02",
    ni(f)
  ]);
}
function MS(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: l } = e;
  LS(e);
  const u = Ea(c), d = [
    Q(n),
    o ? Q(o) : "0x",
    l ? Q(l) : "0x",
    r ? Q(r) : "0x",
    s ?? "0x",
    a ? Q(a) : "0x",
    i ?? "0x",
    u,
    ...no(e, t)
  ];
  return At([
    "0x01",
    ni(d)
  ]);
}
function KS(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  HS(e);
  let l = [
    o ? Q(o) : "0x",
    c ? Q(c) : "0x",
    r ? Q(r) : "0x",
    s ?? "0x",
    a ? Q(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (l = [
    ...l,
    Q(n),
    "0x",
    "0x"
  ]), ni(l);
}
function no(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = Ki(n.r), s = Ki(n.s);
  return [typeof i == "number" ? i ? Q(1) : "0x" : r === 0n ? "0x" : r === 1n ? Q(1) : r === 27n ? "0x" : Q(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function FS(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? Fi(r) : "0x",
      s,
      i ? Fi(i) : "0x",
      ...no({}, o)
    ]);
  }
  return t;
}
class jS extends ee {
  constructor({ domain: t }) {
    super(`Invalid domain "${aS(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class VS extends ee {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class qS extends ee {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function WS(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: l, type: u } = c, d = a[l], f = u.match(ug);
      if (f && (typeof d == "number" || typeof d == "bigint")) {
        const [y, w, g] = f;
        Q(d, {
          signed: w === "int",
          size: Number.parseInt(g, 10) / 8
        });
      }
      if (u === "address" && typeof d == "string" && !br(d))
        throw new mr({ address: d });
      const p = u.match(NA);
      if (p) {
        const [y, w] = p;
        if (w && Te(d) !== Number.parseInt(w, 10))
          throw new ZE({
            expectedSize: Number.parseInt(w, 10),
            givenSize: Te(d)
          });
      }
      const h = i[u];
      h && (GS(u), o(h, d));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new jS({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new VS({ primaryType: r, types: i });
}
function xg({ domain: e }) {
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
function GS(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new qS({ type: e });
}
function ZS(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: xg({ domain: t }),
    ...e.types
  };
  WS({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(YS({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(kg({
    data: n,
    primaryType: r,
    types: i
  })), Nt(LA(o));
}
function YS({ domain: e, types: t }) {
  return kg({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function kg({ data: e, primaryType: t, types: n }) {
  const r = Eg({
    data: e,
    primaryType: t,
    types: n
  });
  return Nt(r);
}
function Eg({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [XS({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = Sg({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return yd(r, i);
}
function XS({ primaryType: e, types: t }) {
  const n = Fi(JS({ primaryType: e, types: t }));
  return Nt(n);
}
function JS({ primaryType: e, types: t }) {
  let n = "";
  const r = Ag({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function Ag({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    Ag({ primaryType: o.type, types: t }, n);
  return n;
}
function Sg({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Nt(Eg({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Nt(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Nt(Fi(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => Sg({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      Nt(yd(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function QS(e) {
  const t = dg(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && ud(t) >= 192)
    return "legacy";
  throw new fS({ serializedType: t });
}
const vf = "bitcoin-taproot-keypath-v1", xf = "bip341-sighash-default-keypath", _g = ["bitcoin", "testnet", "signet", "regtest"], ri = 21000000n * 100000000n, Ig = 137, Tg = /^[0-9a-f]+$/, e_ = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", t_ = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", n_ = 734539939, r_ = 1;
function re(e) {
  throw new S("invalid_payload", e);
}
function kf(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && re(`${t} must be an object`), e;
}
function Ef(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && re(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && re(`${n} is missing required fields: ${i.join(", ")}`);
}
function Yo(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !Tg.test(e)) && re(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function i_(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && re(`${t} must be an integer in ${n}..${r}`), e;
}
function he(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function $r(e, t, n, r) {
  return t + n > e.length && re(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Ho(e, t, n) {
  t >= e.length && re(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && re(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function nc(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function o_(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Fe(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function js(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function Bg(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  re("transaction output uses an unsupported script template");
}
function Pg(e) {
  (e.length === 0 || e.length % 2 || e.length > Ig * 2 || !Tg.test(e)) && re("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && re("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Ho(t, n, "input count");
  n = i, r !== 1 && re("transaction must contain exactly one input");
  const [o, s] = $r(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && re("outpoint hash must not be null");
  const [a, c] = $r(t, n, 4, "outpoint index");
  n = c;
  const l = nc(a), [u, d] = Ho(t, n, "scriptSig length");
  n = d, u !== 0 && re("scriptSig must be empty");
  const [f, p] = $r(t, n, 4, "sequence");
  n = p;
  const h = nc(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && re("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [y, w] = Ho(t, n, "output count");
  n = w, y !== 1 && y !== 2 && re("transaction must contain one or two outputs");
  const g = [], m = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < y; H += 1) {
    const [L, I] = $r(t, n, 8, `output ${H} amount`);
    n = I;
    const D = o_(L);
    (D < 1n || D > ri) && re(`output ${H} amount is outside the Bitcoin money range`);
    const [U, E] = Ho(t, n, `output ${H} script length`);
    n = E;
    const [v, k] = $r(t, n, U, `output ${H} script`);
    n = k;
    const x = Bg(v);
    U !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[x] && re(`output ${H} script length is not canonical for ${x}`), D < m[x] && re(`output ${H} is below the V1 ${x} dust floor`), g.push({ amountSats: D, scriptPubKey: v, kind: x });
  }
  const [b, C] = $r(t, n, 4, "locktime");
  n = C;
  const B = nc(b);
  B !== 0 && re("locktime must be exactly zero"), n !== t.length && re("transaction has trailing bytes");
  const R = g.reduce((H, L) => H + L.amountSats, 0n);
  return (R < 1n || R > ri) && re("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: l, sequence: h, outputs: g, locktime: B };
}
function s_(e, t) {
  const n = ue(new TextEncoder().encode(e));
  return ue(he(n, n, t));
}
function a_(e, t, n) {
  const r = he(e.prevoutHashLe, Fe(e.prevoutIndex)), i = he(new Uint8Array([n.length]), n), o = e.outputs.map((a) => he(js(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = he(
    new Uint8Array([0, 0]),
    Fe(2),
    Fe(e.locktime),
    ue(r),
    ue(js(t)),
    ue(i),
    ue(Fe(e.sequence)),
    ue(he(...o)),
    new Uint8Array([0]),
    Fe(0)
  );
  return s_("TapSighash", s);
}
function c_(e) {
  return BigInt(`0x${Z(e)}`);
}
function jc(e) {
  return gl(ue(e));
}
function Af(e, t) {
  const n = he(new Uint8Array([e]), t), r = ue(ue(n)).slice(0, 4), i = he(n, r);
  let o = c_(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = e_[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function l_(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function d_(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function rc(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...l_(n, 8, 5)], o = [...r].map((l) => l.charCodeAt(0) >> 5).concat([0], [...r].map((l) => l.charCodeAt(0) & 31)), s = t === 0 ? r_ : n_, a = d_(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (l, u) => a >>> 5 * (5 - u) & 31);
  return `${r}1${i.concat(c).map((l) => t_[l]).join("")}`;
}
function Wi(e, t) {
  const n = Bg(t), r = e === "bitcoin";
  return n === "p2pkh" ? Af(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? Af(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? rc(e, 0, t.slice(2)) : rc(e, 1, t.slice(2));
}
function u_(e) {
  const t = jc(e), n = he(new Uint8Array([0, 20]), t);
  return [
    he(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    he(new Uint8Array([169, 20]), jc(n), new Uint8Array([135]))
  ];
}
function jr(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function No(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function $g(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function Og(e) {
  return Z(ue(ue(e.raw)).slice().reverse());
}
function f_(e, t) {
  const n = t.transaction, r = W("bitcoin.network", { network: e.network }), i = [
    W("bitcoin.title"),
    ...t.highFeeWarning ? [W("bitcoin.highFeeWarning"), ""] : [],
    r,
    W("bitcoin.networkWarning"),
    W("bitcoin.input", { txid: Z(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    W("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: No(BigInt(e.prevout.amountSats)) }),
    W("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(W("bitcoin.output", {
      index: s + 1,
      address: Wi(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: No(o.amountSats),
      role: W(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    W("bitcoin.fee", { sats: t.feeSats.toString(), btc: No(t.feeSats), rate: $g(t.feeSats, t.signedVsize) }),
    W("bitcoin.vsize", { vsize: t.signedVsize }),
    W(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    W("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: No(t.netLeavingSats) }),
    W("bitcoin.unsignedTxid", { txid: Og(n) }),
    W("bitcoin.outputKey", { key: Z(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function p_(e, t) {
  const n = kf(e, "signingContext");
  Ef(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== vf && re("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !_g.includes(n.network)) && re("bitcoin signing_context network is invalid");
  const r = Yo(n.unsignedTransaction, "unsignedTransaction");
  r.length > Ig * 2 && re("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = kf(n.prevout, "signingContext.prevout");
  Ef(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = i_(i.amountSats, "prevout.amountSats", 1, Number(ri)), s = Yo(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || re("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== xf && re("unsupported Bitcoin digest algorithm");
  const a = Yo(n.digest, "signingContext.digest", 64);
  return a !== t && re("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: vf,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: xf,
    digest: a
  };
}
function Cg(e, t, n) {
  const r = p_(e, t), i = Pg(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (g) => Number.parseInt(g, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const g = Yo(n, "signing public key", 66);
    a = Uint8Array.from(g.match(/../g), (b) => Number.parseInt(b, 16)), a[0] !== 2 && a[0] !== 3 && re("signing public key must be compressed secp256k1");
    const m = Zw(g);
    jr(s, m) || re("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const g of i.outputs)
      u_(a).some((m) => jr(m, g.scriptPubKey)) && re("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((g, m) => jr(g.scriptPubKey, o) ? [m] : []);
  c.length > 1 && re("transaction may contain at most one same-key P2TR return output");
  const l = i.outputs.reduce((g, m) => g + m.amountSats, 0n), u = BigInt(r.prevout.amountSats) - l;
  u <= 0n && re("transaction fee must be positive");
  const d = i.raw.length * 4 + 68, f = Math.ceil(d / 4);
  u > 10000n * BigInt(f) && re("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = Z(a_(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && re("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((g, m) => g + i.outputs[m].amountSats, 0n), y = u > 100n * BigInt(f) || u * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: f_(r, {
      transaction: i,
      outputKeyXOnly: s,
      feeSats: u,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: y,
      netLeavingSats: w
    }),
    facts: {
      network: r.network,
      spendingAddress: Wi(r.network, o),
      inputTxid: Z(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((g, m) => ({
        address: Wi(r.network, g.scriptPubKey),
        amountSats: g.amountSats,
        sameKey: c.includes(m)
      })),
      feeSats: u,
      feeRate: $g(u, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: y,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: Og(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: Z(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const Sf = `avault-agent-operation:v1
`;
function Or(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function _f(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function ic(e, t) {
  const n = _f(e), r = _f(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Xo(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Vr(e);
}
function Vr(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Vr).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Vr(t[n])}`).join(",")}}`;
}
const h_ = KE([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), w_ = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, y_ = new Map(
  h_.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [qA(e), { call: t, item: e }];
  })
);
function g_(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function m_(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const b_ = /* @__PURE__ */ new Set([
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
]), v_ = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function oc(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Rg(e) {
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
function x_(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function k_(e) {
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
function E_(e) {
  if (e.length < 10) return null;
  const t = y_.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = QA(t.item.inputs, `0x${e.slice(10)}`), yd(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: g_(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Xo(n[i])
    }))
  };
}
function A_(e, t, n) {
  const r = Rg(e), i = m_(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : E_(i);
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
function S_(e) {
  const t = [W("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(W("sign.blindNotice")), t.push(
    W("evm.type", { type: e.type }),
    e.to === null ? W("evm.contractCreation") : W("evm.to", { to: e.to }),
    W("evm.value", { value: e.value }),
    W("evm.nonce", { value: e.nonce }),
    W("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(W("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(W("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(W("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(W("evm.call", { call: `${w_[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? W("evm.selectorNone") : W("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? W("evm.calldataNone") : W("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function __(e) {
  gr(e);
  const t = Or(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (oc(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Or(e.unsignedTransaction);
      oc(i, b_, "EVM transaction"), x_(e, i), Rg(i);
      const o = k_(i), s = NS(o), a = ic(e.digest, Nt(s)), c = A_(i, o, s);
      if (QS(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: ft(a),
        display: S_(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Or(e.typedData);
      oc(i, v_, "EIP-712 typed data");
      const o = Or(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = ic(e.digest, ZS(i));
      return {
        digest: s,
        challenge: ft(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Xo(o.chainId)}`,
          `domain.verifyingContract: ${Xo(o.verifyingContract)}`,
          `domain: ${Vr(o)}`,
          `types: ${Vr(Or(i.types))}`,
          `primaryType: ${Xo(i.primaryType)}`,
          `message: ${Vr(Or(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Sf) || e.canonicalPreimage.slice(Sf.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = ic(e.digest, e2(ue(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: ft(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = Cg(e, e.digest);
      return {
        digest: i.digest,
        challenge: ft(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Jo(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      _h(t);
    } catch {
      throw new S("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Aa(e) {
  if (Jo(e), gr(e), !e || typeof e != "object" || Array.isArray(e)) throw new S("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new S("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function I_(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = ci(n.curve);
  if (e === Ni || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Ni || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new S("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Aa(t);
  }
}
const ro = 1048576, T_ = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function qe(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new S("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new S("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const If = 524288, B_ = 4718592, P_ = 2162688;
function ke(e) {
  throw new S("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function le(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Vs(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function $_(e) {
  return T_.includes(le(e, "kind")) || Vs(le(e, "prevout"), "parentTransaction");
}
function Lg(e, t) {
  if (!e || typeof e != "object") return;
  const n = le(e, "prevout");
  Vs(n, "parentTransaction") && (qe(le(n, "parentTransaction"), ro, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = le(e, "unsignedTransaction");
  r !== void 0 && qe(r, 137, "unsignedTransaction");
  const i = le(e, "digest");
  i !== void 0 && qe(i, 32, "digest", 32);
  const o = le(n, "txid");
  o !== void 0 && qe(o, 32, "parent txid", 32);
  const s = le(n, "scriptPubKey");
  s !== void 0 && qe(s, 25, "prevout script");
}
function Ed(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const l = /* @__PURE__ */ new Set();
  function u(p, h = !1) {
    i += p, h || (o += p), (i > n || o > If) && ke("canonical byte budget exceeded");
  }
  function d(p, h = !1) {
    p.length > (h ? ro * 2 : If) && ke("string size exceeded"), u(2);
    for (let y = 0; y < p.length; y++) {
      const w = p.charCodeAt(y);
      let g;
      if (w === 34 || w === 92 || w === 8 || w === 9 || w === 10 || w === 12 || w === 13) g = 2;
      else if (w < 32) g = 6;
      else if (w < 128) g = 1;
      else if (w < 2048) g = 2;
      else if (w >= 55296 && w <= 56319) {
        const m = p.charCodeAt(++y);
        m >= 56320 && m <= 57343 || ke("unpaired Unicode surrogate"), g = 4;
      } else
        w >= 56320 && w <= 57343 && ke("unpaired Unicode surrogate"), g = 3;
      u(g, h);
    }
  }
  const f = [{ value: e, depth: 0 }];
  for (; f.length; ) {
    const p = f.pop();
    if ("exit" in p) {
      l.delete(p.exit);
      continue;
    }
    (++s > 4096 || p.depth > 16) && ke("node/depth budget exceeded");
    const h = p.value;
    if (h === null) {
      u(4);
      continue;
    }
    if (typeof h == "boolean") {
      u(h ? 4 : 5);
      continue;
    }
    if (typeof h == "number") {
      Number.isSafeInteger(h) || ke("numbers must be safe integers"), u(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && ke("proof-copy budget exceeded"), d(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && ke("only JSON values are permitted"), l.has(h) && ke("cyclic structure");
    const y = Array.isArray(h);
    !y && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && ke("only plain JSON objects are permitted"), y && h.length > 2048 && ke("array size/shape exceeded"), l.add(h), f.push({ exit: h });
    const w = Reflect.ownKeys(h);
    if (y) {
      w.length !== h.length + 1 && ke("array size/shape exceeded"), u(2 + Math.max(0, h.length - 1));
      for (let g = h.length - 1; g >= 0; g--) {
        const m = Object.getOwnPropertyDescriptor(h, String(g));
        (!m || !("value" in m) || !m.enumerable) && ke("array accessors/holes are not JSON"), f.push({ value: m.value, depth: p.depth + 1 });
      }
    } else {
      w.length > 128 && ke("object field budget exceeded");
      const g = [];
      for (const m of w) {
        typeof m != "string" && ke("symbol fields are not JSON");
        const b = Object.getOwnPropertyDescriptor(h, m);
        (!("value" in b) || !b.enumerable) && ke("accessor/nonenumerable fields are not JSON"), g.push([m, b.value]);
      }
      u(2 + Math.max(0, g.length - 1));
      for (const [m, b] of g) {
        d(m), u(1), m === "parentTransaction" && t.get(h) !== m && ke("additional embedded proof copy");
        const C = t.get(h) === m;
        C && typeof b != "string" && ke("proof must be a string"), f.push({ value: b, depth: p.depth + 1, proof: C });
      }
    }
  }
}
function Hg(e) {
  const t = /* @__PURE__ */ new Map();
  Lg(e, t), Ed(e, t, le(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : P_);
}
function O_(e) {
  const t = le(le(e, "context"), "release"), n = le(e, "delivery"), r = le(le(n, "operation_context"), "release"), i = [le(e, "signingContext"), le(e, "signing_context"), le(t, "signingContext"), le(n, "signing_context"), le(r, "signingContext")];
  if (!i.some($_)) return;
  Vs(e, "signingContext") && Vs(e, "signing_context") && ke("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) Lg(a, o);
  const s = le(le(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && ke("material envelope field budget exceeded");
    for (const c of a) {
      const l = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof l == "string" && l.length > 262144 && ke("material envelope string exceeded");
    }
  }
  Ed(e, o, B_);
  for (const a of i) a !== void 0 && Hg(a);
}
const C_ = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], R_ = 2621440;
function Ng(e) {
  const t = le(e, "review");
  if (!C_.includes(le(t, "kind"))) return;
  const n = le(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = le(le(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = le(o, String(s));
          le(a, "label") === "review.field.parentTransaction" && (qe(le(a, "value"), ro, "parentTransaction"), r.set(a, "value"));
        }
    }
  Ed(e, r, R_, 1);
}
function Wn(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function ae(e) {
  throw new S("invalid_payload", e);
}
function Tf(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ae(`${t} must be an object`), e;
}
function Bf(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && ae(`${n} has unsupported or missing fields`);
}
function Pf(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && ae(`${r} is outside its integer range`), e;
}
function Ur(e) {
  return ue(ue(e));
}
function Vc(e) {
  return Z(Ur(e).reverse());
}
function Ad(e) {
  qe(e, 33, "selected public key", 33), /^(02|03)/.test(e) || ae("selected public key must be compressed secp256k1");
  const t = We(e);
  try {
    fe.Point.fromBytes(t).assertValidity();
  } catch {
    ae("selected public key is not a secp256k1 point");
  }
  return t;
}
function Uo(e) {
  const t = jc(Ad(e));
  return {
    p2pkh: he(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: he(new Uint8Array([0, 20]), t),
    p2tr: he(new Uint8Array([81, 32]), Zw(e))
  };
}
function L_(e) {
  const t = qe(e, ro, "parentTransaction"), n = We(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && ae("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let h = 0n;
    for (let y = 0; y < f; y++) h |= BigInt(p[y]) << BigInt(y * 8);
    return h;
  }
  function s(f, p) {
    const h = i(1)[0], y = h < 253 ? BigInt(h) : o(h === 253 ? 2 : h === 254 ? 4 : 8);
    return (h === 253 && y < 253n || h === 254 && y < 65536n || h === 255 && y < 4294967296n) && ae(`funding ${p} has a nonminimal CompactSize`), (y > BigInt(Number.MAX_SAFE_INTEGER) || y > BigInt(f)) && ae(`funding ${p} exceeds its bound`), Number(y);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && ae("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && ae("funding transaction must have 1..128 outputs");
  const l = [];
  let u = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    u += p, (p > ri || u > ri) && ae("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    l.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && ae("funding transaction has trailing bytes or witnesses");
  const d = Ur(n);
  return { raw: n, outputs: l, hash: d, txid: Z(d.slice().reverse()) };
}
function H_(e, t) {
  Hg(e);
  const n = Tf(e, "Bitcoin signingContext"), r = Tf(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && qe(r.parentTransaction, ro, "parentTransaction"), Bf(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && ae("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), _g.includes(n.network) || ae("Bitcoin network is invalid"), qe(n.unsignedTransaction, 137, "unsignedTransaction"), qe(n.digest, 32, "digest", 32), n.digest !== t && ae("Bitcoin context digest differs from request digest"), Bf(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Pf(r.amountSats, 1, Number(ri), "prevout amount"), qe(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (qe(r.txid, 32, "parent txid", 32), Pf(r.vout, 0, 4294967295, "prevout vout")), n;
}
function N_(e) {
  return he(...e.outputs.map((t) => he(js(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function U_(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && ae("unsupported ECDSA Bitcoin type");
  const i = he(e.prevoutHashLe, Fe(e.prevoutIndex)), o = he(new Uint8Array([r.length]), r), s = N_(e), a = t === "p2pkh" ? he(Fe(2), new Uint8Array([1]), i, o, Fe(e.sequence), new Uint8Array([e.outputs.length]), s, Fe(e.locktime), Fe(1)) : he(Fe(2), Ur(i), Ur(Fe(e.sequence)), i, o, js(n), Fe(e.sequence), Ur(s), Fe(e.locktime), Fe(1));
  return Z(Ur(a));
}
function D_(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function Ug(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function Dg(e, t, n) {
  return e <= 0n && ae("transaction fee must be positive"), e > 10000n * BigInt(n) && ae("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function zg(e, t, n, r) {
  const i = H_(e, t), o = Pg(i.unsignedTransaction), s = Uo(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const m = i.prevout;
    c = L_(m.parentTransaction), (!jr(o.prevoutHashLe, c.hash) || m.txid !== c.txid || m.vout !== o.prevoutIndex || m.vout >= c.outputs.length) && ae("Legacy parent txid/outpoint/vout mismatch");
    const b = c.outputs[m.vout];
    (b.amountSats <= 0n || b.amountSats !== BigInt(m.amountSats) || Z(b.scriptPubKey) !== m.scriptPubKey) && ae("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== Z(a) && ae("prevout script does not match the selected key/type");
  const l = U_(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  l !== i.digest && ae("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const u = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  u[i.addressType] !== n && ae("selected BTC purpose point differs from selected key");
  const d = r ? [Uo(u.p2pkh).p2pkh, Uo(u.p2wpkh).p2wpkh, Uo(u.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((m, b) => d.some((C) => jr(C, m.scriptPubKey)) ? [b] : []);
  f.length > 1 && ae("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((m, b) => m + b.amountSats, 0n), y = D_(i.addressType, o.raw.length), w = Dg(h, p, y.min), g = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: l,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Wi(i.network, a),
      inputTxid: Z(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: Z(s.p2pkh),
      serializedScriptCode: `19${Z(s.p2pkh)}`,
      outputs: o.outputs.map((m, b) => ({ index: b, address: Wi(i.network, m.scriptPubKey), kind: m.kind, amountSats: m.amountSats, scriptPubKey: Z(m.scriptPubKey), returned: f.includes(b) })),
      feeSats: h,
      vsize: y,
      rate: Ug(h, y.min, y.max),
      highFeeWarning: w,
      returnedSats: g,
      netLeavingSats: p - g,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Vc(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function z_(e, t, n) {
  const r = qe(e, 71, "DER signature");
  r.length < 16 && ae("DER signature must be 8..71 bytes"), qe(t, 32, "digest", 32);
  const i = Ad(n), o = We(r);
  try {
    const s = fe.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !jr(s.toBytes("der"), o) || !fe.verify(o, We(t), i, { prehash: !1, lowS: !0, format: "der" })) && ae("invalid strict low-S DER signature for selected point/digest");
  } catch {
    ae("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function M_(e, t, n, r, i) {
  const o = zg(e, t, n, i), s = z_(r, o.digest, n), a = o.transaction, c = Ad(n), l = he(s, new Uint8Array([1]));
  let u, d;
  if (o.context.addressType === "p2pkh") {
    const h = he(new Uint8Array([l.length]), l, new Uint8Array([33]), c);
    u = he(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), d = 4 * u.length, u.length !== a.raw.length + s.length + 36 && ae("Legacy signed size closure failed");
  } else {
    const h = he(new Uint8Array([2, l.length]), l, new Uint8Array([33]), c);
    u = he(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), d = 3 * a.raw.length + u.length, d !== 4 * a.raw.length + s.length + 39 && ae("Native signed weight closure failed");
  }
  const f = Math.ceil(d / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && ae("signed vsize is outside its conservative range");
  const p = Dg(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: Z(s),
    signedTransaction: Z(u),
    weight: d,
    vsize: f,
    txid: Vc(o.context.addressType === "p2wpkh" ? a.raw : u),
    wtxid: Vc(u),
    feeSats: o.facts.feeSats,
    rate: Ug(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Qo = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function K_(e = Qo) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const Mg = "11111111111111111111111111111111", Kg = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", F_ = "SysvarRecentB1ockHashes11111111111111111111", j_ = 2, V_ = 4, q_ = 3, W_ = 12;
function cn(e) {
  return { decoded: null, undecodedReason: e };
}
function Fg(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function Sd(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function G_(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === j_ && t.length === 12 ? Z_(e, t) : n === V_ && t.length === 4 ? Y_(e) : cn("unsupported_instruction");
}
function Z_(e, t) {
  if (e.length !== 2) return cn("unsupported_instruction");
  const n = Sd(e);
  if (!n) return cn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: Fg(t, 4) }, undecodedReason: null };
}
function Y_(e) {
  if (e.length !== 3) return cn("unsupported_instruction");
  const t = Sd(e);
  if (!t) return cn("unresolved_account");
  const [n, r, i] = t;
  return r !== F_ ? cn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function X_(e, t) {
  const n = t.length === 9 && t[0] === q_ && e.length === 3, r = t.length === 10 && t[0] === W_ && e.length === 4;
  if (!n && !r) return cn("unsupported_instruction");
  const i = Sd(e);
  if (!i) return cn("unresolved_account");
  const o = Fg(t, 1);
  if (n) {
    const [u, d, f] = i;
    return { decoded: { kind: "spl-transfer", sourceTokenAccount: u, destinationTokenAccount: d, authority: f, amount: o }, undecodedReason: null };
  }
  const [s, a, c, l] = i;
  return {
    decoded: { kind: "spl-transfer-checked", sourceTokenAccount: s, mint: a, destinationTokenAccount: c, authority: l, amount: o, decimals: t[9] },
    undecodedReason: null
  };
}
function J_(e, t, n) {
  return e === Mg ? G_(t, n) : e === Kg ? X_(t, n) : cn("unsupported_program");
}
const Q_ = 32, sc = 512, bi = 256, $f = 8, jg = 3, Vg = /* @__PURE__ */ new Map([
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
]), qg = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Wg(e) {
  return Vg.has(e) ? [] : ["review.note.unknownChain"];
}
function Gg(e) {
  const t = Vg.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function qs(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Zg(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Mn(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Zg(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Of extends Error {
}
function Ws(e, t, n, r, i, o) {
  if (i > Q_) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new Of(r);
    const a = Object(n), c = new Set(s.map((l) => l.name));
    for (const l of s) Ws(e, l.type, a[l.name], r ? `${r}.${l.name}` : l.name, i + 1, o);
    if (typeof n == "object")
      for (const l of Object.keys(n)) c.has(l) || o.uncovered.push(r ? `${r}.${l}` : l);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Of(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, l) => Ws(e, a, c, `${r}[${l}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Mn(t, n) });
}
function e3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const Yg = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Xg = [["token", "address"], ["amount", "uint256"]], t3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, n3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Yg } }, r3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Yg } }, i3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Xg }
}, o3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Xg }
};
function vi(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = e3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, l) => c.name === a[l][0] && c.type === a[l][1]);
  });
}
const Cf = (1n << 256n) - 1n, s3 = (1n << 160n) - 1n;
function ac(e, t, n, r, i) {
  const o = Zg(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Mn("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function Yn(e) {
  return typeof e == "string" ? e : Mn("string", e);
}
function cc(e, t, n) {
  return { label: e, value: Mn("uint256", t), time: "unix-seconds", notes: [n] };
}
function Rf(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, jg - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Lf(e, t, n, r) {
  return t.maxima <= jg ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function a3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (vi(e, t, t3)) {
    const s = ac("review.field.permitAmount", n.value, Cf, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: Yn(n.spender), elide: !0 },
        s.field,
        cc("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: Yn(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Mn("uint256", n.nonce) }
      ]
    };
  }
  const i = vi(e, t, n3);
  if (i || vi(e, t, r3)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = Rf(s.map((c, l) => {
      const u = qs(c) ? c : {}, d = ac("review.field.permitTokenAmount", u.amount, s3, "review.value.unlimited", l + 1);
      return {
        isMax: d.isMax,
        rows: () => [
          d.field,
          { label: "review.field.permitToken", index: l + 1, value: Yn(u.token), elide: !0 },
          { label: "review.field.permitExpiration", index: l + 1, value: Mn("uint48", u.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Lf(
        { label: "review.field.spender", value: Yn(n.spender), elide: !0 },
        a,
        s.length,
        cc("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = vi(e, t, i3);
  if (o || vi(e, t, o3)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = Rf(s.map((c, l) => {
      const u = qs(c) ? c : {}, d = ac("review.field.permitTokenAmount", u.amount, Cf, "review.value.maximumOneTime", l + 1);
      return {
        isMax: d.isMax,
        rows: () => [d.field, { label: "review.field.permitToken", index: l + 1, value: Yn(u.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Lf(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: Yn(n.spender), elide: !0 },
        a,
        s.length,
        cc("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Mn("uint256", n.nonce) }]
    };
  }
  return null;
}
function Jg(e) {
  return e.length <= sc ? { name: e } : { name: `${e.slice(0, sc / 2)} … ${e.slice(-sc / 4)}`, notes: ["review.note.pathShortened"] };
}
function lc(e) {
  const { name: t, notes: n } = Jg(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function c3(e, t) {
  const n = e, r = qs(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: xg({ domain: r }),
    ...i
  }, s = pa(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Ws(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, l = a.uncovered, u = new Set(o.EIP712Domain.map((H) => H.name)), d = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const I = u.has(H), D = o.EIP712Domain.find((E) => E.name === H), U = I && D ? Mn(D.type, r[H]) : Yn(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? Gg(U) : U,
      notes: [...H === "chainId" ? Wg(U) : [], ...I ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = qs(n.message) ? n.message : {}, h = { covered: [], uncovered: l, omitted: 0 };
  f ? Ws(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && l.push("message");
  const y = h.covered, w = a.omitted + h.omitted;
  let g = null;
  try {
    g = f ? a3(o, n.primaryType, p) : null;
  } catch {
    g = null;
  }
  const m = y.slice(0, $f).map((H) => H.type === "address" ? { ...lc(H), elide: !0 } : lc(H)), b = Math.max(0, y.length - $f) + w;
  b > 0 && m.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: b }] });
  const C = (H, L = 0) => {
    const I = Math.max(0, H.length - bi) + L;
    return [
      ...H.slice(0, bi).map(lc),
      ...I > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: I }] }] : []
    ];
  }, B = JSON.stringify(n, null, 2), R = [
    { title: "review.group.typedDomain", fields: C(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: C(y, h.omitted) }] : [],
    ...l.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...l.slice(0, bi).map((H) => {
          const L = Jg(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...l.length > bi ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: l.length - bi }] }] : []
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
        { label: "review.field.typedData", value: B, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(B).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: g?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: s, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...g ? g.summary : m,
      ...l.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: l.length }] }] : [],
      ...d("chainId", "review.field.chainId"),
      ...d("name", "review.field.domainName"),
      ...d("verifyingContract", "review.field.verifyingContract").map((H) => ({ ...H, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...g ? g.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...g ? { warnings: g.warnings } : {},
    details: R
  };
}
const Hf = 3, Nf = 3, l3 = 3;
function Qg(e) {
  return e === Mg ? ["review.note.systemProgram"] : e === Kg ? ["review.note.tokenProgram"] : [];
}
function io(e) {
  return e.length / 2;
}
function em(e) {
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
function d3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Uf(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: io(e.dataHex) }, "review.note.notDecoded"]
  };
}
function u3(e, t) {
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
function Df(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function f3(e) {
  const t = em(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Gs = (e) => e.kind !== "system-advance-nonce";
function p3(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Gs(s.decoded) ? f3(s.decoded) : Df(1) : [{ ...Uf(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Gs(a) ? (t += 1, t <= Hf ? u3(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= Nf ? [{ ...Uf(s), elide: !0 }] : []);
  }), o = (s, a, c, l) => c > l ? [{ label: s, value: "", notes: [{ key: a, count: c - l }] }] : [];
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Hf),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Nf),
    ...Df(n)
  ];
}
function h3(e) {
  return Gs(e) ? [
    { label: "review.field.instruction", value: d3(e) },
    ...em(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function w3(e) {
  return e.map((t) => t.index).join(", ");
}
function y3(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: io(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Qg(e.programId) },
      ...t ? h3(t) : [],
      { label: "review.field.accountIndexes", value: w3(e.accounts) },
      n
    ]
  };
}
function g3(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Gs(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: p3(e),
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
            ...Qg(n.address)
          ]
        }))
      },
      ...e.instructions.map(y3),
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
function qc(e) {
  return qg.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function tm(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function nm(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function m3(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = nm(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= l3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const zf = ((1n << 256n) - 1n).toString();
function b3(e) {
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
    const i = r.value === zf;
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
    const i = r.value === zf;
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
function v3(e) {
  const t = { label: "review.field.chainId", value: Gg(e.chainId), notes: Wg(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [qg.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = b3(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, qc(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...tm(e), elide: !0 }, qc(e), ...m3(e), t] };
}
function x3(e, t) {
  const n = pa(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = v3(e);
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
          tm(e),
          qc(e),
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
          ...nm(e)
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
            notes: [{ key: "review.note.bytes", count: io(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function rm(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function k3(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = rm(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: io(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Mf = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function E3(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", l = rm(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), u = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), d = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
  return {
    kind: i ? "review.kind.bitcoinLegacyTransfer" : "review.kind.bitcoinNativeTransfer",
    signer: { label: "review.field.signingAddress", value: e.spendingAddress, elide: !0 },
    summary: [
      ...l,
      { label: "review.field.fee", value: n(e.feeSats), native: "btc", unit: "base", secondary: o },
      { label: a, value: n(e.netLeavingSats), native: "btc", unit: "symbol" },
      // Which shared receiving index "this wallet account" is, on the first screen,
      // in the same "#i · path" form as the other protected seed-wallet reviews.
      ...t.boundary.kind === "account" ? [{ label: "review.field.walletAccount", value: `#${t.boundary.index} · ${t.boundary.path}` }] : [],
      ...u,
      { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }
    ],
    // Every byte, including the Legacy funding transaction, is parsed by the bounded verifier.
    undecoded: !1,
    ...e.highFeeWarning ? { warnings: ["review.warning.highFee"] } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.addressType", value: e.addressType, notes: [Mf[e.addressType]] },
          { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
          ...t.boundary.kind === "account" ? [
            { label: "review.field.walletAccount", value: `#${t.boundary.index}` },
            { label: "review.field.derivationPath", value: t.boundary.path }
          ] : [],
          { label: "review.field.scheme", value: t.scheme },
          { label: "review.field.network", value: e.network, notes: ["review.note.networkNotChainProof"] },
          { label: "review.field.input", value: `${e.inputTxid}:${e.inputVout}` },
          { label: "review.field.inputAmount", value: n(e.inputAmountSats), native: "btc", notes: d },
          ...e.outputs.flatMap((f) => [
            {
              label: "review.field.outputIndexed",
              index: f.index + 1,
              value: f.address,
              notes: [Mf[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: io(e.unsignedTransaction) }],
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
function _d(e, t) {
  try {
    const n = Bw(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const l = c;
    if (Object.keys(l).length !== 3 || typeof l.secret_id != "string" || l.secret_id.length === 0 || l.public_key !== o || e.context.release?.publicKey !== o || typeof l.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(l.envelope_sha256) || l.envelope_sha256 !== Rw(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: xs(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new S("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function Id(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await li(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Pw(n), Du(r.seed, e.identity.selection, (i) => {
      const o = Z(e.identity.selection.chain === "solana" ? kt.getPublicKey(i) : fe.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new S("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new S("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && Du(r.seed, { chain: "bitcoin", account: s.account, address_type: c }, (l) => {
            if (Z(fe.getPublicKey(l, !0)) !== a[c]) throw new S("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), ks(r);
  }
}
async function A3(e) {
  return Id(e, (t) => e.payload.kind === "message" ? jw(t, e.payload.messageHex) : jl(t, e.payload.digest, e.request.scheme));
}
const S3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Ii(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = S3[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class im extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Do = 1232, Kf = 64, xi = 32, _3 = 32, Ff = 128, jf = 256;
function Pe(e, t) {
  throw new im(e, t);
}
function Vf(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function I3(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function T3(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Pe("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Pe("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Pe("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Pe("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class B3 {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && Pe("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && Pe("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = T3(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function om(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) om(t);
    Object.freeze(e);
  }
  return e;
}
function P3(e, t) {
  e instanceof Uint8Array || Pe("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== xi) && Pe("invalid_input", "expected public key must be 32 bytes"), e.length > Do - 1 - Kf && Pe("packet_too_large", `message of ${e.length} bytes cannot fit a ${Do}-byte transaction`);
  const n = new Uint8Array(e), r = Ii(new Uint8Array(t)), i = new B3(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & Ff) !== 0) {
    const I = o & ~Ff;
    I !== 0 && Pe("unsupported_version", `Solana message version ${I} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), l = i.u8("read-only unsigned account count"), u = i.compactU16("account key count"), d = i.take(u * xi, "account keys"), f = Array.from({ length: u }, (I, D) => Ii(d.subarray(D * xi, (D + 1) * xi))), p = Ii(i.take(_3, "recent blockhash")), h = [];
  for (let I = i.compactU16("instruction count"); I > 0; I -= 1) {
    const D = i.u8("instruction program id index"), U = i.take(i.compactU16("instruction account count"), "instruction account indexes"), E = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: D, accountIndexes: U, data: E });
  }
  const y = [];
  if (s === "v0")
    for (let I = i.compactU16("address table lookup count"); I > 0; I -= 1) {
      const D = i.take(xi, "address table key"), U = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), E = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      y.push({ accountKey: D, writableIndexes: U, readonlyIndexes: E });
    }
  i.remaining !== 0 && Pe("trailing_bytes", `${i.remaining} bytes follow the message`), a + l > u && Pe("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Pe("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, g = 0;
  for (const I of y)
    I.writableIndexes.length + I.readonlyIndexes.length === 0 && Pe("invalid_address_table_lookup", "an address table lookup loads no account"), w += I.writableIndexes.length, g += I.readonlyIndexes.length;
  const m = u + w + g;
  m > jf && Pe("invalid_address_table_lookup", `message addresses ${m} accounts; the limit is ${jf}`);
  for (const I of h) {
    (I.programIdIndex === 0 || I.programIdIndex >= u) && Pe("invalid_program_id_index", `instruction program id index ${I.programIdIndex} is not a static non-payer key`);
    for (const D of I.accountIndexes)
      D >= m && Pe("invalid_account_index", `instruction account index ${D} is outside the message's ${m} accounts`);
  }
  const b = I3(a) + a * Kf + n.length;
  b > Do && Pe("packet_too_large", `signed transaction would be ${b} bytes; the limit is ${Do}`);
  const C = f.indexOf(r);
  (C === -1 || C >= a) && Pe("signer_not_required", "the expected key is not a required signer of this message");
  const B = f.map((I, D) => ({
    index: D,
    address: I,
    signer: D < a,
    writable: D < a ? D < a - c : D < u - l
  })), R = y.map((I) => ({
    accountKey: Ii(I.accountKey),
    writableIndexes: Array.from(I.writableIndexes),
    readonlyIndexes: Array.from(I.readonlyIndexes)
  })), H = (I) => {
    if (I < u) return { source: "static", ...B[I] };
    const D = I - u < w;
    let U = I - u - (D ? 0 : w);
    for (const [E, v] of R.entries()) {
      const k = D ? v.writableIndexes : v.readonlyIndexes;
      if (U < k.length)
        return { source: "lookup", index: I, lookupIndex: E, accountKey: v.accountKey, tableIndex: k[U], writable: D };
      U -= k.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((I, D) => {
    const U = f[I.programIdIndex], E = Array.from(I.accountIndexes, H);
    return {
      index: D,
      programIdIndex: I.programIdIndex,
      programId: U,
      accounts: E,
      dataHex: Vf(I.data),
      ...J_(U, E, I.data)
    };
  });
  return om({
    version: s,
    messageHex: Vf(n),
    messageLength: n.length,
    transactionLength: b,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: l },
    feePayer: f[0],
    expectedSigner: { index: C, address: r, isFeePayer: C === 0 },
    staticAccountKeys: B,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: R,
    hasUndecodedContent: R.length > 0 || L.some((I) => I.decoded === null)
  });
}
function Rn(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new S("invalid_payload", `${t} must be an object`);
  return e;
}
function zo(e, t) {
  if (typeof e != "string" || e.length === 0) throw new S("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ar(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new S("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function Td(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) Td(t);
    Object.freeze(e);
  }
  return e;
}
function Bd(e, t) {
  if (Jo(e), t && typeof t == "object") {
    const n = t.release;
    Jo(n), n && typeof n == "object" && Jo(n.signingContext);
  }
}
function sm(e) {
  const t = Rn(e, "sign request");
  O_(t), Bd(t.signingContext, t.context), gr(t);
  const n = Rn(structuredClone(t), "sign request");
  ar(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Rn(n.material, "material");
  ar(r, ["name", "envelope"], "material");
  const i = Rn(r.envelope, "envelope");
  ar(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = id(n.context);
  ar(Rn(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = Hl(n.scheme);
  } catch {
    throw new S("invalid_payload", "unsupported signing scheme");
  }
  const a = Rn(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Aa(a), Td({
    material: {
      name: zo(r.name, "material.name"),
      envelope: {
        ciphertext: zo(i.ciphertext, "envelope.ciphertext"),
        nonce: zo(i.nonce, "envelope.nonce"),
        wrap_meta: zo(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function De() {
  throw new S("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function Wc(e, t, n) {
  Bd(e.signingContext, e.context), od({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && De();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && De();
  const o = Vn(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? _d(e, o) : void 0;
  s && s.publicKey !== n && De();
  const a = Wn(e.signingContext);
  if (ar(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Wn(e.signingContext)) {
    const c = s ? Qo.hdInputTypes : Qo.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Qo.ecdsaReturnTypes.includes(f)) || De();
    const l = Rn(r.signingKey, "sign context.release.signingKey");
    ar(l, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const u = Rn(r.sandboxCohort, "sign context.release.sandboxCohort");
    ar(u, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(l).length !== 3 || typeof l.secret_id != "string" || l.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || l.public_key !== n || r.publicKey !== n || l.envelope_sha256 !== Rw(e.material.envelope) || Object.keys(u).length !== 2 || u.buildHash !== pe.buildHash || typeof u.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(u.manifestHash)) && De();
    const d = u.manifestHash.slice(7);
    ce(ve(d)) !== d && De(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && De();
  }
  if (i) {
    const c = Aa(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && De();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && De();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || ye(r.signingContext) !== ye(e.signingContext)) && De();
}
function $3(e) {
  return Bd(e.signingContext, e.context), ue(new TextEncoder().encode(ba(e.context)));
}
function qf(e, t) {
  if (Hl(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === Ll ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === Ui ? W("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === ca ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function O3(e, t) {
  const n = Aa(e.signingContext);
  Wc(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = P3(ml(n.messageHex), ft(t));
  } catch (i) {
    throw i instanceof im ? new S("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && De(), { payload: { kind: "message", messageHex: r.messageHex }, review: g3(r) };
}
function C3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && De(), Wn(r)) {
    if (e.scheme !== Ss) throw new S("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = zg(r, r.digest, t, n?.bitcoinReturnKeys);
    return Wc(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: qf(e.scheme, t),
      review: E3(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = __(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== Ui)
      throw new S("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === Ui)
      throw new S("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== ca && e.scheme !== Ss)
      throw new S("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = Cg(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return Wc(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${qf(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: x3(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: k3(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...R3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function R3(e, t) {
  if (e === void 0) return {};
  try {
    const n = c3(e, t);
    return my(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function am(e) {
  const t = Vn(e.material.envelope), n = fa(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? _d(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  I_(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? O3(e, o) : C3(e, o, r);
  if (r && !Wn(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = pa(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && De(), s.display = `${W("review.field.walletAccount")}: ${a}
${W("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function L3(e) {
  const t = sm(e), { unpacked: n, recordContext: r, content: i } = am(t), o = $3(t);
  return Td({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: _d(t, n.recordMetadata) } : {} });
}
async function cm(e, t, n, r = !0) {
  const i = sm(e.request), o = am(i);
  (!e.verified || ye(e.verified.payload) !== ye(o.content.payload)) && De();
  const s = await Bs(n, t);
  return Ks({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), ti([i.context]), r && (o.hd ? await Id({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Wn(i.signingContext) && await lm(o, t, () => {
  })), { request: i, ...o };
}
async function Wf(e, t, n) {
  return (await cm(e, t, n)).content;
}
async function lm(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && De();
  const i = await li(e.unpacked.sealed, t, r);
  try {
    return Z(fe.getPublicKey(i, !0)) !== r.publicKey && De(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Gf(e, t, n, r) {
  const i = await cm(e, t, n, !Wn(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: l } = i;
  if (Wn(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new S("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const u = l?.publicKey ?? c.publicKey, d = s.payload.digest, f = (p) => {
      r(), ti([o.context]);
      const h = jl(p, d, o.scheme);
      return M_(o.signingContext, d, u, h.signature, l?.bitcoinReturnKeys), r(), h;
    };
    return l ? Id({ sealed: a.sealed, vmk: t, context: c, identity: l }, f) : lm(i, t, f);
  }
  return l ? A3({ request: o, sealed: a.sealed, vmk: t, context: c, identity: l, payload: s.payload }) : s.payload.kind === "message" ? T2(a.sealed, t, c, s.payload.messageHex) : I2(a.sealed, t, c, s.payload.digest, o.scheme);
}
function dm(e, t = e.label) {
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
function H3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: ce(t) } : {}
  };
}
function Gc(e, t) {
  if (typeof e != "object" || e === null) throw new S("invalid_payload", `${t} must be an object`);
  return e;
}
function cr(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new S("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return me(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new S("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new S("invalid_payload", `${t} must be a text spec`);
}
function N3(e) {
  const t = Gc(e, "details");
  if (!Array.isArray(t.rows)) throw new S("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = Gc(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new S("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = cr(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new S("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new S("invalid_payload", `details.rows[${r}].tone is invalid`);
      const l = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((u, d) => cr(u, `details.rows[${r}].values[${d}]`)),
        variant: "chips",
        ...l !== void 0 ? { tone: l } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: cr(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function U3(e) {
  try {
    return my(e);
  } catch (t) {
    throw new S("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function D3(e) {
  const t = Gc(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new S("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new S("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : ve(t.challenge);
  return {
    title: cr(t.title, "prompt.title"),
    subtitle: cr(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: cr(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: N3(t.details) } : {},
    ...t.review !== void 0 ? { review: U3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: cr(t.label, "prompt.label")
  };
}
const Zf = 320, Yf = 220, z3 = 6e4, M3 = 1e3;
function K3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Zf || e.frameHeight < Yf)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > z3 && n.push("parent frame visibility is stale"), (r.frameWidth < Zf || r.frameHeight < Yf) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Xf(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Xn(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Cr(e) {
  const t = Xn(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function dc(e) {
  return typeof e == "boolean" ? e : void 0;
}
function F3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function j3(e) {
  if (!e) return;
  const t = Xf(e.value);
  if (!t) return;
  const n = Xf(t.frame) ?? t, r = Xn(n.frameWidth) ?? Xn(n.width), i = Xn(n.frameHeight) ?? Xn(n.height), o = Xn(n.intersectionRatio), s = dc(n.visibleByIntersectionObserver) ?? dc(n.isVisible) ?? dc(n.visible), a = Xn(n.opacity), c = F3(n.pointerEvents), l = Cr(t.sampledAt) ?? Cr(t.measuredAt) ?? Cr(t.timestamp) ?? Cr(n.sampledAt) ?? Cr(n.measuredAt) ?? Cr(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || l === void 0)
    return;
  const u = Date.now();
  if (!(l > u + M3))
    return {
      frameWidth: r,
      frameHeight: i,
      intersectionRatio: o,
      visibleByIntersectionObserver: s,
      opacity: a,
      pointerEvents: c,
      ageMs: Math.max(0, u - l)
    };
}
function um(e) {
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
    parent: j3(e.parentSurface?.())
  }), c = (h) => {
    const y = a(), w = K3(y, { requireFocus: h });
    if (!w.ok) throw new S(w.code, w.detail, !0);
    if (e.requireParentSurface && y.embedded && (w.warnings?.length ?? 0) > 0)
      throw new S("sandbox_not_visible", w.warnings[0], !0);
    for (const g of w.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${g}`);
  }, l = () => c(!0), u = new Promise((h, y) => {
    o = h, s = y;
  }), d = () => {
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
      const y = h[0], w = y?.isVisible;
      n = y ? {
        ratio: y.intersectionRatio,
        visible: w === void 0 ? y.intersectionRatio >= 0.99 : w === !0
      } : { ratio: 0, visible: !1 }, d();
    },
    {
      threshold: [0, 0.99, 1],
      trackVisibility: !0,
      delay: 100
    }
  );
  f?.observe(t);
  const p = setTimeout(d, 250);
  return {
    ready: u,
    assertCurrent: l,
    dispose: () => {
      r || (r = !0, clearTimeout(p), f?.disconnect());
    }
  };
}
function fm(e) {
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
async function V3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await zl(t, e.vmk, n);
    return { envelope: Ml(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function q3(e) {
  const t = ci(e.curve), n = _2(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await zl(r, e.vmk, i);
    return {
      envelope: Ml(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: B2(n.publicKey) } : pa(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function Pd(e) {
  return (e?.kind ?? "static") === "static";
}
function W3(e, t) {
  if (typeof e != "object" || e === null) throw new S("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: id(n.context)
  };
}
function pm(e) {
  const t = e[0]?.context.display;
  if (!t) throw new S("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new S("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = cf(e[0].context), r = Jf(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new S("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (cf(s.context) !== n)
      throw new S("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Jf(s.context) !== r)
      throw new S("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = Vn(s.material.envelope), c = a?.kind ?? "static";
    if (!i.has(`${s.material.name}:${c}`))
      throw new S("invalid_context", "signed display block does not cover every release item");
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
function Jf(e) {
  if (!e.grantId) throw new S("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new S("invalid_context", "agent delivery context is missing agent key");
  return ye({ agent: e.agent, grantId: e.grantId });
}
async function G3(e) {
  if (e.items.length === 0) throw new S("invalid_payload", "approveRelease requires at least one item");
  const t = pm(e.items), n = await Bs(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    Ks({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  ti(r, e.now);
  const i = await Qk(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    Ks({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), ti(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: l } = Vn(a.material.envelope);
    if (!Pd(l)) throw new S("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await S2(
        c,
        e.vmk,
        Jk(a.context),
        fa(a.material.name, l),
        await Xk(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await Mi(r, o), { blindBoxes: s };
}
const Qf = "vault-signing-policy-downgrade", Z3 = `avibe:vault:signing-policy-downgrade:v1
`, Dr = 65536, Y3 = /^[A-Za-z0-9_-]{1,80}$/, ep = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function ne(e) {
  throw new S("policy_context_invalid", e);
}
function Hn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ne(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && ne(`${n} has missing or unknown fields`), r;
}
function Zc(e, t) {
  return (typeof e != "string" || e.length === 0) && ne(`${t} must be a nonempty string`), e;
}
function uc(e, t) {
  return (typeof e != "string" || !Y3.test(e)) && ne(`${t} is not a valid ID`), e;
}
function Nn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && ne("noncanonical policy base64");
  const r = ve(e);
  return (r.length < t || r.length > n || ce(r) !== e) && ne("policy base64 length or padding is invalid"), r;
}
const X3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function J3(e) {
  let t = 0n;
  for (const i of e) {
    const o = X3.indexOf(i);
    o < 0 && ne("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const tp = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function np(e, t, n) {
  (!e.startsWith(`bc1${tp[t]}`) || e.length !== (n === 20 ? 42 : 62)) && ne("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const l = tp.indexOf(c);
    return l < 0 && ne("invalid Bech32 address character"), l;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && ne("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return $c("bc", t, a) !== e && ne("invalid witness address checksum"), a;
}
function Q3(e, t) {
  if (e === null) return null;
  const n = Zc(e, `addresses.${t}`);
  if (n.length > 128 && ne("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Gw(n.slice(2))}` !== n) && ne("noncanonical EIP-55 address");
  else if (t === "btc_segwit") np(n, 0, 20);
  else if (t === "btc_taproot") np(n, 1, 32);
  else {
    const r = J3(n);
    t === "solana" ? (r.length !== 32 || Ii(r) !== n) && ne("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || qw(r.slice(0, 21)) !== n) && ne("invalid mainnet P2PKH address");
  }
  return n;
}
function e5(e) {
  return Z3 + ye(e);
}
function hm(e) {
  return ue(new TextEncoder().encode(e5(e)));
}
function Kn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || ne("invalid policy expiry"), n <= 0) throw new S("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new S("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function wm(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Dr) && ne("policy context exceeds its size bound"), gr(e);
    const o = Hn(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Qf) && ne("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && ne("policy origin or RP does not match this sandbox");
    const s = Zc(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && ne("policy expiry must be an exact UTC millisecond date"), Nn(o.nonce, 32, 32);
    const c = Hn(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && ne("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && ne("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && ne("invalid identity digest");
    const l = Hn(c.addresses, ep, "addresses"), u = Object.fromEntries(ep.map((w) => [w, Q3(l[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && ne("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && ne("invalid HD account name"), (u.eth === null || u.btc_taproot === null || u.solana === null || u.btc_legacy !== null || u.btc_segwit !== null) && ne("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && ne("ordinary keys cannot carry an HD account");
      const w = u.eth !== null && u.btc_legacy !== null && u.btc_segwit !== null && u.btc_taproot !== null && u.solana === null, g = u.solana !== null && u.eth === null && u.btc_legacy === null && u.btc_segwit === null && u.btc_taproot === null;
      !w && !g && ne("invalid ordinary key address set"), w && c.protection === "protected" && !K_(r) && ne("this sandbox build does not support every protected Bitcoin address type");
    }
    const d = Hn(o.change, ["field", "from", "to", "revision"], "change");
    (d.field !== "always_ask" || d.from !== !0 || d.to !== !1 || typeof d.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(d.revision)) && ne("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && ne("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((w) => {
      const g = Hn(w, ["factorId", "credentialId"], "factor"), m = uc(g.factorId, "factorId");
      Nn(g.credentialId, 1, 1023);
      const b = g.credentialId;
      return (m <= p || f.has(b)) && ne("policy factors must have unique credentials and sorted unique IDs"), p = m, f.add(b), { factorId: m, credentialId: b };
    }), y = {
      v: 1,
      purpose: Qf,
      challengeId: uc(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: uc(c.secretId, "secretId"),
        name: Zc(c.name, "name"),
        protection: c.protection,
        signerKind: c.signerKind,
        account: c.account,
        accountName: c.accountName,
        addresses: u,
        identitySha256: c.identitySha256
      },
      change: { field: "always_ask", from: !0, to: !1, revision: d.revision },
      factors: h
    };
    return new TextEncoder().encode(ye(y)).length > Dr && ne("policy context exceeds its UTF-8 size bound"), Kn(y, n), y;
  } catch (i) {
    if (i instanceof S) throw i;
    ne("policy context is not canonical JSON");
  }
}
function t5(e, t) {
  return wm(Hn(e, ["context"], "payload").context, t);
}
function n5(e) {
  const t = Kn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new S("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(hm(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array(Nn(r.credentialId, 1, 1023)).buffer }))
  };
}
function rp(e) {
  return ce(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Yc(e, t) {
  try {
    const n = Hn(e, ["id", "rawId", "type", "response"], "assertion"), r = Nn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== rp(r) || !t.factors.some((l) => l.credentialId === n.rawId)) && ne("assertion does not identify a frozen factor");
    const i = Hn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Nn(i.clientDataJSON, 1, Dr), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== rp(hm(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && ne("assertion client data does not bind this policy context");
    const a = Nn(i.authenticatorData, 37, Dr), c = ue(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((l, u) => l === c[u])) && ne("assertion RP or UP/UV flags are invalid"), Nn(i.signature, 1, Dr), i.userHandle !== null && Nn(i.userHandle, 0, Dr), Kn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof S && n.code !== "policy_context_invalid" ? n : new S("authorization_result_invalid", "invalid policy assertion");
  }
}
async function r5(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: n5(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Yc(uy(n), e);
}
function es(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new S("invalid_payload", "reveal material must be an object");
  return e;
}
function Mo(e) {
  if (typeof e != "string" || e.length === 0) throw new S("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Zs(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Zs), Object.freeze(e)), e;
}
function i5(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return gr(t), Z(ue(new TextEncoder().encode(ye(t))));
}
function ym(e) {
  od({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new S("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== i5(e.material.envelope))
    throw new S("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
function o5(e) {
  gr(e);
  const t = es(structuredClone(e)), n = es(t.material), r = es(n.envelope);
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new S("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Zs({
    material: { name: Mo(n.name), envelope: {
      ciphertext: Mo(r.ciphertext),
      nonce: Mo(r.nonce),
      wrap_meta: Mo(r.wrap_meta)
    } },
    context: id(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return ym(o), o;
}
const Xc = 128, s5 = /^[A-Za-z_][A-Za-z0-9_]*$/, gm = /^[a-z][a-z0-9_]{0,63}$/;
function a5(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!s5.test(n) || r !== null && !gm.test(r))
    throw new S("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function c5(e) {
  gr(e);
  const t = es(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new S("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > Xc)
    throw new S("invalid_payload", `reveal items must hold 1 to ${Xc} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !gm.test(i)))
    throw new S("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const l = o5(c), u = a5(l.material.name);
    if (s !== void 0 && u.secret !== s) throw new S("invalid_payload", "reveal items must belong to one secret");
    if (o.has(l.material.name)) throw new S("invalid_payload", "reveal items must be distinct fields");
    return s = u.secret, o.add(l.material.name), Zs({ ...l, field: u.field });
  });
  return Zs({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const ip = 30, op = 6, sp = 300, l5 = 512, d5 = 4096, u5 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function f5(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function ap(e) {
  let t = "", n = !1;
  for (let a = 0; a < e.length; a += 1) {
    const c = e[a];
    if (!(c === " " || c === "-" || c === "	" || c === "\r" || c === `
`)) {
      if (c === "=") {
        n = !0;
        continue;
      }
      if (n) throw new Error("invalid Base32 padding");
      t += c.toUpperCase();
    }
  }
  if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
  const r = new Uint8Array(Math.floor(t.length * 5 / 8));
  let i = 0, o = 0, s = 0;
  for (let a = 0; a < t.length; a += 1) {
    const c = u5.indexOf(t[a]);
    if (c < 0)
      throw r.fill(0), new Error("invalid Base32 character in TOTP secret");
    if (o = o << 5 | c, s += 5, s >= 8) {
      if (s -= 8, i >= l5)
        throw r.fill(0), new Error("TOTP secret exceeds maximum length");
      r[i++] = o >>> s & 255;
    }
  }
  if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
  return r.subarray(0, i);
}
function p5(e) {
  if (e.length > d5) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const l = a.get("algorithm"), u = l && l.trim() ? f5(l) : "SHA-1", d = a.get("digits");
    let f = op;
    if (d !== null && d.trim() !== "") {
      const y = Number(d.trim());
      if (y !== 6 && y !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = y;
    }
    const p = a.get("period");
    let h = ip;
    if (p !== null && p.trim() !== "") {
      const y = Number(p.trim());
      if (!Number.isInteger(y) || y < 1 || y > sp)
        throw new Error(`TOTP period must be between 1 and ${sp} seconds`);
      h = y;
    }
    return {
      secret: ap(c),
      algorithm: u,
      digits: f,
      period: h
    };
  }
  return {
    secret: ap(t),
    algorithm: "SHA-1",
    digits: op,
    period: ip
  };
}
function h5(e) {
  e?.secret.fill(0);
}
function w5(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function cp(e, t) {
  const n = BigInt(Math.floor(t / e.period)), r = new ArrayBuffer(8);
  new DataView(r).setBigUint64(0, n, !1);
  const i = new Uint8Array(e.secret.byteLength);
  i.set(e.secret);
  let o;
  try {
    const s = await crypto.subtle.importKey(
      "raw",
      i,
      { name: "HMAC", hash: { name: e.algorithm } },
      !1,
      ["sign"]
    ), a = await crypto.subtle.sign("HMAC", s, r);
    o = new Uint8Array(a);
    const c = o[o.length - 1] & 15, l = (o[c] & 127) << 24 | (o[c + 1] & 255) << 16 | (o[c + 2] & 255) << 8 | o[c + 3] & 255, u = 10 ** e.digits, d = String((l >>> 0) % u).padStart(e.digits, "0"), f = e.period - Math.floor(t) % e.period;
    return {
      code: d,
      period: e.period,
      remainingSeconds: f,
      expiresAtUnix: Math.floor(t) + f
    };
  } finally {
    i.fill(0), o?.fill(0);
  }
}
const y5 = "••••••••";
function Ko(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function g5(e) {
  return dn(async (t) => {
    const n = [], r = [];
    try {
      if (t.aborted) throw Ko(t);
      if (e.abortSignal?.aborted) throw Ko(e.abortSignal);
      const i = e.rows.length === 1, o = e.rows.length > 0 && e.rows.every((g) => g.fieldType === "totp"), s = eo(
        o ? "plaintext.totpTitle" : "plaintext.title",
        me(e.name),
        o ? "plaintext.totpBody" : "plaintext.body"
      ), a = document.createElement("div");
      a.className = "secret-rows";
      const c = zs();
      c.classList.add("secret-status"), c.setAttribute("role", "status");
      const l = (g) => {
        if (g === null) {
          c.textContent = "";
          return;
        }
        X(c, g);
      }, u = e.clipboard ?? ((g) => navigator.clipboard.writeText(g)), d = [];
      let f = !1, p = !1;
      const h = /* @__PURE__ */ new Set(), y = (g) => new TextDecoder().decode(g.value);
      for (const g of e.rows) {
        const m = document.createElement("div");
        m.className = "secret-row";
        const b = g.label ?? W("plaintext.valueLabel"), C = document.createElement("span");
        C.className = "secret-row-label", C.textContent = b;
        const B = document.createElement("div");
        if (B.className = "secret-row-actions", g.fieldType === "totp") {
          const U = document.createElement("div");
          U.className = "secret-row-totp";
          let E = null;
          try {
            E = p5(y(g)), n.push(E);
          } catch {
            E = null;
          } finally {
            g.value.fill(0);
          }
          const v = dt("plaintext.copy");
          if (v.classList.add("secondary", "secret-row-button"), v.setAttribute("aria-label", W("plaintext.copyRow", { label: b })), E) {
            const k = E, x = document.createElement("span");
            x.className = "secret-row-totp-code";
            const _ = document.createElement("span");
            _.className = "secret-row-totp-timer", U.append(x, _);
            let $ = "", A = -1;
            const T = () => {
              if (f) return Promise.resolve();
              const O = Math.floor(Date.now() / 1e3);
              return cp(k, O).then((N) => {
                f || (N.code !== $ && ($ = N.code, x.textContent = w5(N.code)), N.remainingSeconds !== A && (A = N.remainingSeconds, _.textContent = W("plaintext.totpCountdown", { seconds: N.remainingSeconds }), N.remainingSeconds <= 5 ? _.classList.add("secret-row-totp-timer-urgent") : _.classList.remove("secret-row-totp-timer-urgent")));
              }, () => {
                f || (x.textContent = "", _.textContent = W("plaintext.totpInvalid"));
              });
            };
            T(), r.push(setInterval(() => {
              T();
            }, 500));
            let P = !g.prepareCopy;
            d.push({ node: v, reset: () => {
              X(v, "plaintext.copy"), v.setAttribute("aria-label", W("plaintext.copyRow", { label: b }));
            } }), v.addEventListener("click", () => {
              if (f || p) return;
              p = !0, v.disabled = !0;
              const O = new AbortController();
              h.add(O), (g.prepareCopy && !P ? g.prepareCopy(O.signal).then(() => {
                O.signal.aborted || f || (P = !0, l(i ? "plaintext.copyReady" : $e("plaintext.copyReadyRow", { label: b })));
              }) : cp(k, Math.floor(Date.now() / 1e3)).then((M) => {
                if (!(O.signal.aborted || f))
                  return u(M.code);
              }).then(() => {
                if (!(O.signal.aborted || f)) {
                  g.prepareCopy && (P = !1);
                  for (const M of d) M.reset();
                  X(v, "plaintext.copied"), v.setAttribute("aria-label", W("plaintext.copiedRow", { label: b })), l(null);
                }
              })).then(
                () => {
                },
                () => {
                  !O.signal.aborted && !f && l("plaintext.copyFailed");
                }
              ).finally(() => {
                h.delete(O), p = !1, f || (v.disabled = !1);
              });
            });
          } else {
            const k = document.createElement("span");
            k.className = "secret-row-totp-invalid", k.textContent = W("plaintext.totpInvalid"), U.append(k), v.disabled = !0;
          }
          B.append(v), m.append(C, U, B), a.append(m);
          continue;
        }
        const R = document.createElement("pre");
        R.className = "secret-row-value plaintext";
        let H = i;
        const L = () => {
          if (R.textContent = "", H) {
            R.textContent = y(g), R.classList.remove("secret-row-hidden");
            return;
          }
          const U = document.createElement("span");
          U.setAttribute("aria-hidden", "true"), U.textContent = y5;
          const E = document.createElement("span");
          E.className = "secret-row-spoken", E.textContent = W("plaintext.hiddenValue"), R.append(U, E), R.classList.add("secret-row-hidden");
        };
        if (L(), !i) {
          const U = dt("plaintext.show");
          U.classList.add("secondary", "secret-row-button"), U.setAttribute("aria-label", W("plaintext.showRow", { label: b })), U.addEventListener("click", () => {
            f || (H = !H, L(), X(U, H ? "plaintext.hide" : "plaintext.show"), U.setAttribute("aria-label", W(H ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), B.append(U);
        }
        const I = dt("plaintext.copy");
        I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", W("plaintext.copyRow", { label: b }));
        let D = !g.prepareCopy;
        d.push({ node: I, reset: () => {
          X(I, "plaintext.copy"), I.setAttribute("aria-label", W("plaintext.copyRow", { label: b }));
        } }), I.addEventListener("click", () => {
          if (f || p) return;
          p = !0, I.disabled = !0;
          const U = new AbortController();
          h.add(U), (g.prepareCopy && !D ? g.prepareCopy(U.signal).then(() => {
            U.signal.aborted || f || (D = !0, l(i ? "plaintext.copyReady" : $e("plaintext.copyReadyRow", { label: b })));
          }) : u(y(g)).then(() => {
            if (!(U.signal.aborted || f)) {
              g.prepareCopy && (D = !1);
              for (const v of d) v.reset();
              X(I, "plaintext.copied"), I.setAttribute("aria-label", W("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !U.signal.aborted && !f && l("plaintext.copyFailed");
            }
          ).finally(() => {
            h.delete(U), p = !1, f || (I.disabled = !1);
          });
        }), B.append(I), m.append(C, R, B), a.append(m);
      }
      const w = dt("common.done");
      te(s.card, a), te(s.card, c), te(s.card, w), await new Promise((g, m) => {
        const b = (R) => {
          if (!f) {
            f = !0;
            for (const H of h) H.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", C), e.abortSignal?.removeEventListener("abort", B), R();
          }
        }, C = () => b(() => m(Ko(t))), B = () => b(() => m(Ko(e.abortSignal)));
        t.addEventListener("abort", C, { once: !0 }), e.abortSignal?.addEventListener("abort", B, { once: !0 }), w.addEventListener("click", () => b(g), { once: !0 });
      });
    } finally {
      for (const i of r) clearInterval(i);
      for (const i of n) h5(i);
      for (const i of e.rows) i.value.fill(0);
      ma();
    }
  });
}
function mm(e) {
  const t = Es(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = Et(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    or(r.prf_salt, [32]), or(r.nonce, [12]), or(r.wrapped, [48]);
  }
  return e;
}
function lp(e) {
  const t = Es(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return ye(t);
}
function bm(e, t, n) {
  const r = Et(e);
  Ut(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = Et(r.envelope);
  if (Ut(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = Vn(o);
  if (s.recordMetadata?.kind !== "hd-seed" || lp(o.wrap_meta) !== lp(n)) throw new Error("protected HD result root mismatch");
  const a = sa({ kind: "hd-seed", profile: vs, accounts: r.accounts });
  if (ye(a) !== ye(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = Et(r.expectedAccount0);
  Ut(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const l = Rl(a.accounts[0]);
  if (ye(c) !== ye(l)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: l };
}
async function m5(e) {
  e.assertCurrent(), mm(e.wrapMeta);
  const t = Ow(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = Pc(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: vs, accounts: o }, a = fa(e.name, s);
    n = zx(t);
    const c = await zl(n, e.vmk, a);
    e.assertCurrent();
    const u = { envelope: Ml(c, e.wrapMeta, a), accounts: o, expectedAccount0: Rl(o[0]) };
    r = await li(c, e.vmk, a), e.assertCurrent(), i = Pw(r);
    const d = (p, h) => p.length === h.length && p.every((y, w) => y === h[w]);
    if (!d(i.entropy, t.entropy) || !d(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || ye(Pc(i.seed)) !== ye(o)) throw new Error("protected HD creation reopen mismatch");
    const f = bm(u, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), ks(i), ks(t);
  }
}
const vm = 21e5;
function xm(e) {
  try {
    const t = Et(e);
    if (Ut(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: mm(t.wrapMeta) };
  } catch {
    throw new S("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function wr(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > vm) throw new S("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function b5(e) {
  const t = Et(e);
  if (Ut(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new S("invalid_payload", "invalid protected HD window request");
  const r = { ...xm({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return wr(r), Object.freeze(r);
}
function Ys(e, t) {
  try {
    const n = Et(e);
    if (Ut(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return wr(t), { kind: "sealed-hd-wallet", ...bm({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof S ? n : new S("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function v5(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new S("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    wr(e);
  };
  let a, c;
  const l = (u) => c ? Promise.reject(new S("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let d, f, p, h = [];
    try {
      s(), h = ua(e.wrapMeta);
      const y = await ga(h, Ft(), r.signal);
      d = y.prfOutput, f = y.prfSalt, s(), p = await Nw(e.wrapMeta, { kind: "passkey", prfOutput: d, prfSalt: f }), s();
      const w = await m5({ name: e.name, words: u.words, passphrase: u.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), ye(w.accounts) !== ye(u.reviewedAccounts)) throw new S("authorization_result_invalid", "protected HD reviewed account table changed");
      a = Ys({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      d?.fill(0), f?.fill(0), p?.fill(0), h.forEach((y) => y.prfSalt.fill(0)), u.words = "", u.passphrase = "", u.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, l), c && await c, s(), !a) throw new S("authorization_result_invalid", "protected HD wallet was not sealed");
    return Ys(a, e);
  } catch (u) {
    throw r.abort(u), c && await c.catch(() => {
    }), u;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const x5 = [12, 15, 18, 21, 24];
function Jc(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const k5 = new Set(ai);
function E5(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = ai.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function dp(e) {
  const t = Jc(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !k5.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: E5(t[n]) } : x5.includes(t.length) ? Hx(t.join(" "), ai) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function A5(e, t = Math.random) {
  const n = /* @__PURE__ */ new Set();
  for (; n.size < 3; ) n.add(1 + Math.floor(t() * e.length));
  const r = [...n].sort((c, l) => c - l), i = new Set(r.map((c) => e[c - 1])), o = new Set(i), s = (c) => {
    const l = c.filter((d) => !o.has(d));
    if (l.length === 0) return null;
    const u = l[Math.floor(t() * l.length)];
    return o.add(u), u;
  }, a = [...new Set(e)];
  return r.map((c) => {
    const l = e[c - 1], u = [];
    for (; u.length < 2; ) u.push(s(a) ?? s(ai));
    const d = [l, ...u];
    for (let f = d.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [d[f], d[p]] = [d[p], d[f]];
    }
    return { position: c, options: d, answer: l };
  });
}
const up = (e, t) => e.every((n) => t[n.position] === n.answer);
async function S5(e, t) {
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
function _5() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function I5(e, t = _5) {
  return A5(e, t);
}
function Y(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && X(r, n), r;
}
function km(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Xs = "http://www.w3.org/2000/svg", T5 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], B5 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function P5(e) {
  const t = document.createElementNS(Xs, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? B5 : T5) {
    const i = document.createElementNS(Xs, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function $5(e) {
  const t = document.createElementNS(Xs, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Xs, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let O5 = 0;
function fc(e) {
  const t = Y("div", "hd-field"), n = `hd-passphrase-${++O5}`, r = Y("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = Y("div", "hd-secret-row"), o = km("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = Y("span", "hd-reveal-label"), c = (l) => {
    o.type = l ? "text" : "password", s.setAttribute("aria-pressed", String(l)), X(a, l ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(P5(l), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function C5(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Rr(e, ...t) {
  const n = Y("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(Y("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function pc(e) {
  const t = Y("ol", "hd-stepper");
  return Em(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", X(a, n), o.append(s, a), t.append(o);
  }), t;
}
function Em(e, t) {
  const n = document.createElement("span");
  X(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function fp(e, t, n) {
  const r = Y("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = Y("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = Y("span", "hd-fold-title", e), a = Y("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = Y("div", "hd-fold-body"), l = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append($5(n)), c.hidden = !n, a.hidden = n, X(a, n ? me("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, l();
  }), l(), r.append(i, c), { wrap: r, body: c, refresh: l };
}
function pp(e, t = {}) {
  const n = Y("ol", "hd-words");
  return Em(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? X(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function R5(e) {
  const t = Rl(e), n = Y("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const s = document.createElement("div");
    s.className = "hd-address";
    const a = document.createElement("span");
    a.className = "hd-address-label", X(a, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, s.append(a, c), n.append(s);
  }
  return n;
}
function hp(e, t) {
  const n = Ow(e, t);
  try {
    return Pc(n.seed);
  } finally {
    ks(n);
  }
}
const L5 = 250, H5 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", l = "", u = [], d = {}, f = [], p = !1, h = !1, y = 0;
  const w = () => {
    for (const A of o.splice(0)) A();
  }, g = (A, T) => (w(), y += 1, eo(A, T)), m = (A) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", b), w(), s = [], a = "", c = "", l = "";
      for (const T of u)
        T.answer = "", T.options.fill("");
      u = [], d = {}, f = [], ma(), A();
    }
  }, b = () => m(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    b();
    return;
  }
  t.addEventListener("abort", b, { once: !0 });
  const C = "hd.title", B = me(e.name), R = (A, T, P = !1, O = !1) => {
    const N = y;
    A.addEventListener("click", () => {
      if (!(p || N !== y || h && !O))
        try {
          T();
        } catch (M) {
          m(() => i(M));
        }
    }, { once: P });
  }, H = (A, T, P = "input") => {
    const O = y;
    A.addEventListener(P, (N) => {
      if (!(p || O !== y || h))
        try {
          T(N);
        } catch (M) {
          m(() => i(M));
        }
    });
  }, L = (A) => {
    const T = dt(A);
    return T.classList.add("secondary"), T;
  }, I = () => {
    const A = L("common.cancel");
    return R(A, () => m(() => i(new Error("operation-cancelled"))), !0, !0), A;
  }, D = (A) => {
    o.push(() => {
      A.value = "";
    });
  }, U = (A) => {
    o.push(() => {
      A.textContent = "";
    });
  }, E = (A, T, P, O) => {
    if (h) return;
    h = !0;
    for (const M of ["input", "textarea", "button"])
      A.querySelectorAll(M).forEach((z) => {
        z !== T && (z.disabled = !0);
      });
    X(P, "hd.working"), n(O).then(() => m(r), (M) => m(() => i(M)));
  }, v = () => {
    const A = () => !!(a || c);
    let T = !1;
    const P = () => C5(a, c, T), O = () => {
      const j = P();
      return j === "mismatch" ? "hd.passphraseMismatch" : j === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, N = fp("hd.passphraseTitle", () => a !== c ? O() : A() ? "hd.passphraseSet" : "hd.passphraseFolded", A()), M = fc("hd.passphraseLabel"), z = fc("hd.passphraseAgain");
    M.input.value = a, z.input.value = c;
    for (const j of [M, z])
      D(j.input), o.push(j.hide);
    const K = Y("p", "hd-hint"), F = () => {
      c === "" && (T = !1);
      const j = P() === "mismatch";
      K.className = `hd-hint dynamic${j ? " hd-error" : P() === "match" ? " hd-ok" : ""}`, K.setAttribute("role", j ? "alert" : "status"), z.input.setAttribute("aria-invalid", String(j)), X(K, O());
    }, q = () => {
      T = !0, F();
    };
    return H(z.input, q, "blur"), H(z.input, (j) => {
      j.key === "Enter" && q();
    }, "keydown"), R(z.toggle, q), H(z.input, () => {
      T = !1, F();
    }, "focus"), N.body.append(Y("p", "hd-hint", "hd.passphraseBody"), M.wrap, z.wrap, K), { wrap: N.wrap, fields: [M, z], refresh: F };
  }, k = () => {
    const A = g(C, B);
    te(A.card, pc(1)), te(A.card, Y("p", "hd-hint", "hd.generateHint"));
    const T = v(), P = dt("hd.generateCta"), O = () => {
      a = T.fields[0].input.value, c = T.fields[1].input.value, T.refresh(), P.disabled = a !== c;
    };
    T.fields.forEach((N) => H(N.input, O)), T.refresh(), P.disabled = a !== c, R(P, () => {
      if (a === c) {
        if (s.length === 0) {
          const N = new Uint8Array(16);
          try {
            crypto.getRandomValues(N), s = Mx(N).split(" ");
          } finally {
            N.fill(0);
          }
        }
        u.length === 0 && (u = I5(s)), x();
      }
    }), te(A.card, T.wrap), te(A.card, P), te(A.card, I());
  }, x = () => {
    const A = g(C, B);
    te(A.card, pc(2)), te(A.card, Y("p", "hd-step-title", $e("hd.backupTitle", { count: s.length }))), te(A.card, Y("p", "hd-hint", "hd.backupBody"));
    const T = Y("div", "hd-backup");
    U(T);
    let P = !1;
    const O = (z) => {
      T.textContent = "";
      const K = Y("div", "hd-words-frame");
      if (K.append(pp(s, { hidden: z })), z) {
        const J = Y("div", "hd-reveal-overlay"), we = L($e("hd.backupShow", { count: s.length }));
        we.classList.add("hd-inline"), R(we, () => O(!1)), J.append(we, Y("span", "hd-reveal-note", "hd.backupScreen")), K.append(J), T.append(K);
        return;
      }
      const F = Y("div", "hd-word-tools"), q = L(P ? "hd.backupCopied" : "hd.backupCopy");
      q.classList.add("hd-inline");
      const j = y;
      R(q, () => {
        S5(s.join(" "), () => !p && j === y).then((J) => {
          !J || p || j !== y || (P = !0, X(q, "hd.backupCopied"));
        }, () => {
        });
      });
      const G = L("hd.backupHide");
      G.classList.add("hd-inline"), R(G, () => O(!0)), F.append(q, G, Y("span", "hd-hint", "hd.backupClipboard")), T.append(K, F);
    };
    O(!0), te(A.card, T), a && te(A.card, Rr("warning", "hd.passphraseBackupReminder")), te(A.card, Rr("note", "hd.backupAgentNote"));
    const N = L("hd.back");
    R(N, () => {
      d = {}, k();
    }, !0);
    const M = dt("hd.backupDone");
    R(M, () => _(), !0), te(A.card, M), te(A.card, N), te(A.card, I());
  }, _ = () => {
    const A = g(C, B);
    f = hp(s.join(" "), a), te(A.card, pc(3)), te(A.card, Y("p", "hd-step-title", "hd.checkTitle")), te(A.card, Y("p", "hd-hint", "hd.checkBody"));
    const T = Y("div", "hd-problem"), P = dt("hd.createCta");
    P.classList.add("hd-gated");
    const O = () => {
      const K = u.find((F) => d[F.position] && d[F.position] !== F.answer);
      T.textContent = "", K && T.append(Rr("error", $e("hd.checkWrong", { position: K.position }), $e("hd.checkWrongHint", { position: K.position }))), P.disabled = h || !up(u, d);
    };
    for (const K of u) {
      const F = Y("div", "hd-quiz");
      F.setAttribute("role", "radiogroup");
      const q = Y("span", "hd-field-label", $e("hd.checkWord", { position: K.position }));
      q.id = `hd-quiz-${K.position}`, F.setAttribute("aria-labelledby", q.id), F.append(q);
      const j = K.options.map((G) => {
        const J = document.createElement("button");
        return J.type = "button", J.className = "hd-option", J.setAttribute("role", "radio"), J.setAttribute("aria-checked", "false"), J.textContent = G, R(J, () => {
          d = { ...d, [K.position]: G }, j.forEach((we) => {
            const se = we === J;
            we.setAttribute("aria-checked", String(se)), we.classList.remove("selected", "wrong"), se && we.classList.add(G === K.answer ? "selected" : "wrong");
          }), O();
        }), J;
      });
      F.append(...j), U(F), te(A.card, F);
    }
    O();
    const N = zs(), M = L("hd.checkAgain"), z = I();
    R(M, () => {
      d = {}, f = [], x();
    }, !0), R(P, () => {
      P.disabled || !up(u, d) || E(A.card, z, N, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), te(A.card, T), te(A.card, Y("p", "hd-hint", "hd.passkeyNote")), te(A.card, N), te(A.card, P), te(A.card, M), te(A.card, z);
  }, $ = () => {
    const A = g(C, B);
    te(A.card, Y("p", "hd-hint", "hd.importHint"));
    const T = Y("label", "hd-field"), P = Y("span", "hd-field-label", "hd.importLabel"), O = km("textarea");
    O.rows = 3;
    const N = document.createElement("span");
    X(N, "hd.importPlaceholder"), O.placeholder = N.textContent ?? "", O.value = l, D(O), T.append(P, O);
    const M = Y("div", "hd-import-words"), z = Y("div", "hd-import-verdict"), K = Y("div", "hd-import-passphrase"), F = Y("div", "hd-preview");
    for (const _e of [M, z, F]) U(_e);
    const q = fp("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), j = fc("hd.passphraseLabel");
    j.input.value = a, D(j.input), o.push(j.hide), q.body.append(j.wrap, Y("p", "hd-hint", "hd.importPassphraseHint")), K.append(q.wrap);
    const G = zs(), J = dt("hd.importCta"), we = I();
    J.classList.add("hd-gated");
    let se = dp(l), xe = null, Ze, fn = 0;
    o.push(() => {
      Ze !== void 0 && clearTimeout(Ze), Ze = void 0, fn += 1, xe = null;
    });
    const xr = () => se.ok ? { words: $w(se.words.join(" ")), passphrase: a } : null, Um = () => {
      z.textContent = "";
      const _e = Jc(l);
      if (M.textContent = "", _e.length > 0 ? M.append(pp(_e, { bad: !se.ok && se.reason === "unknown-word" ? se.position - 1 : void 0 })) : M.append(Y("p", "hd-hint", "hd.importLocal")), se.ok)
        z.append(Y("p", "hd-hint hd-ok", $e("hd.importOk", { count: se.words.length })));
      else if (se.reason === "unknown-word") {
        const pn = Rr(
          "error",
          $e("hd.importUnknown", { position: se.position, word: se.word }),
          ...se.suggestions[0] ? [$e("hd.importDidYouMean", { word: se.suggestions[0] })] : []
        );
        if (se.suggestions.length > 0) {
          const hn = Y("div", "hd-suggestions"), fi = se.position;
          for (const Ld of se.suggestions) {
            const Pa = L($e("hd.importUse", { word: Ld }));
            Pa.classList.add("hd-inline"), R(Pa, () => {
              l = Jc(l).map((Dm, zm) => zm === fi - 1 ? Ld : Dm).join(" "), O.value = l, Ba();
            }), hn.append(Pa);
          }
          pn.append(hn);
        }
        z.append(pn);
      } else se.reason === "checksum" ? z.append(Rr("error", $e("hd.importChecksum", { count: _e.length }), "hd.importChecksumHint")) : se.reason === "count" && z.append(Rr("error", $e("hd.importCount", { count: se.count })));
      K.hidden = !se.ok;
    }, Cd = () => {
      F.textContent = "";
      const _e = xr();
      if (J.disabled = h || !xe || !_e || xe.words !== _e.words || xe.passphrase !== _e.passphrase, !xe || J.disabled) return;
      const pn = Y("div", "hd-preview-box"), hn = Y("p", "hd-preview-title");
      hn.append(Y("span", "hd-account-index", $e("hd.accountIndex", { account: 0 })), Y("span", "", "hd.importPreviewTitle")), pn.append(hn, R5(xe.accounts[0]), Y("p", "hd-hint", "hd.btcTaprootInfo"), Y("p", "hd-hint", "hd.importPreviewHint")), F.append(pn);
    }, Rd = () => {
      Ze !== void 0 && clearTimeout(Ze), Ze = void 0, xe = null, fn += 1, Cd();
      const _e = xr();
      if (!_e) return;
      const pn = fn, hn = y;
      Ze = setTimeout(() => {
        if (Ze = void 0, !(p || hn !== y || pn !== fn))
          try {
            const fi = hp(_e.words, _e.passphrase);
            if (p || hn !== y || pn !== fn) return;
            xe = { ..._e, accounts: fi }, Cd();
          } catch (fi) {
            m(() => i(fi));
          }
      }, L5);
    }, Ba = () => {
      se = dp(l), Um(), Rd();
    };
    H(O, () => {
      l = O.value, Ba();
    }), H(j.input, () => {
      a = j.input.value, Rd();
    }), R(J, () => {
      const _e = xr();
      J.disabled || !_e || !xe || xe.words !== _e.words || xe.passphrase !== _e.passphrase || E(A.card, we, G, { words: _e.words, passphrase: _e.passphrase, reviewedAccounts: xe.accounts });
    }), Ba(), te(A.card, T), te(A.card, M), te(A.card, z), te(A.card, K), te(A.card, F), te(A.card, Y("p", "hd-hint", "hd.passkeyNote")), te(A.card, G), te(A.card, J), te(A.card, we);
  };
  try {
    e.mode === "create" ? k() : $();
  } catch (A) {
    m(() => i(A));
  }
}), Am = `avibe-vault-setup:v1:${pe.buildHash}:`, N5 = `avibe-vault-setup-result:${pe.buildHash}:`, U5 = `avibe-vault-setup-error:${pe.buildHash}:`, D5 = 300 * 1e3, Sm = 300 * 1e3, wp = 30 * 1e3, z5 = 8 * 1e3, M5 = 5 * 1e3, K5 = 1500, Ke = new jm();
let yp = !1;
function F5(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function _m(e) {
  if (!F5(e))
    throw new S("invalid_payload", "appearance must include locale and theme");
  return e;
}
function j5(e) {
  return e == null ? null : _m(e);
}
function Sa(e) {
  const t = wk(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && bk();
}
function Im() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: yk(), theme: e };
}
function Kt(e) {
  if (typeof e != "object" || e === null)
    throw new S("invalid_payload", "request payload must be an object");
  return e;
}
function Tm(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new S("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ce(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new S("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function $d(e, t) {
  if (typeof e != "object" || e === null) throw new S("invalid_payload", `${t} must be an object`);
  return e;
}
function V5(e) {
  const t = $d(e, "envelope");
  return {
    ciphertext: Ce(t.ciphertext, "envelope.ciphertext"),
    nonce: Ce(t.nonce, "envelope.nonce"),
    wrap_meta: Ce(t.wrap_meta, "envelope.wrap_meta")
  };
}
function q5(e) {
  const t = $d(e, "material");
  return { name: Ce(t.name, "material.name"), envelope: V5(t.envelope) };
}
function W5(e) {
  const t = e == null ? {} : Kt(e);
  return { wrapMeta: Tm(t.wrapMeta, "wrapMeta") };
}
function Bm(e) {
  const t = Kt(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new S("invalid_payload", "vault root metadata cannot be replaced during setup");
  return {
    vaultUserHandle: Ce(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Ce(t.displayName, "displayName"),
    existingProtectedVault: n,
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Gl(t.policy) } : {}
  };
}
function G5(e) {
  const t = Kt(e);
  return {
    wrapMeta: Ce(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Gl(t.policy) } : {}
  };
}
function Z5(e) {
  const t = Kt(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new S("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => W3(n, q5)) };
}
function Y5(e) {
  const t = Kt(e);
  if (t.operation !== "delete_secret") throw new S("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Ce(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Ce(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Pm() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function gp(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function X5(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(vr(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function J5(e) {
  for (const t of e)
    if (t.aborted) return vr(t);
  return new Error("operation-superseded");
}
function Gi(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(vr(i));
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
async function mp(e) {
  const t = Gi(e.abortSignals);
  try {
    await Promise.race([
      dk(ua(e.wrapMeta), Ft(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? J5(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => X5(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function _a(e) {
  await dn(async (t) => {
    const n = async (o, s) => {
      const a = Gi([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Zi(
          {
            prompt: bp(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Ay({
            wrapMeta: e.wrapMeta,
            currentRpId: Ft(),
            assertion: {
              prfOutput: ve(c.prfOutput),
              prfSalt: ve(c.prfSalt)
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
        if (!$m(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Qr(dm(bp(e), "common.continue"), t, void 0, n);
  });
}
function bp(e) {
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
function Q5(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: ce(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = H3(e.prompt);
  return Ng(t), { ...e, prompt: t };
}
function e6(e) {
  const t = Kt(e);
  if (!t) throw new S("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return b5(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new S("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > Xc)
      throw new S("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new S("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Ce(t.name, "name"),
      wrapMeta: Ce(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = $d(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new S("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new S("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new S("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: Ce(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: ve(Ce(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new S("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: wm(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind !== void 0) throw new S("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new S("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new S("invalid_payload", "authorization keepOpen is invalid");
  return Ng(t.prompt), {
    prompt: D3(t.prompt),
    wrapMeta: Ce(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function t6(e) {
  return Ep("authorize", e, Im());
}
function n6(e, t) {
  const n = Kt(e);
  if (!n) throw new S("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Ys(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new S("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind !== "signing-policy-downgrade")
      throw new S("authorization_result_invalid", "authorization request kind is invalid");
    if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion"))
      throw new S("authorization_result_invalid", "policy authorization result kind is invalid");
    return { kind: "assertion", assertion: n.assertion };
  }
  if (n.kind === "confirmed") return { kind: "confirmed" };
  if (n.kind === "unlock")
    return {
      kind: "unlock",
      prfOutput: Ce(n.prfOutput, "result.prfOutput"),
      prfSalt: Ce(n.prfSalt, "result.prfSalt")
    };
  throw new S("authorization_result_invalid", "authorization result kind is invalid");
}
function Zi(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  Ti(t);
  const a = !!i && !("kind" in e), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0;
  c && wr(c);
  const l = n ?? Pm(), u = `avibe-vault-authorization-${l}`;
  return new Promise((d, f) => {
    let p = null, h = !1, y = null, w = null, g = null, m = null;
    const b = () => L(() => f(vr(t))), C = () => L(() => f(new S("authorization_cancelled", "requesting sandbox was unloaded", !0))), B = () => new S("authorization_window_closed", "authorization window was closed", !0), R = (I) => {
      p = I, w = setInterval(() => {
        !I.closed || g || (g = setTimeout(() => L(() => f(B())), 2500));
      }, 500);
    }, H = (I) => {
      if (I.origin !== window.location.origin) return;
      const D = I.data;
      if (!(!D || D.id !== l || !Lr(D.build)) && (!p && n && D.type === "authorization-ready" && I.source && (m && clearTimeout(m), m = null, R(I.source)), I.source === p))
        if (D.type === "authorization-ready") {
          m && clearTimeout(m), m = null;
          try {
            p?.postMessage(
              {
                type: "authorization-request",
                build: pe,
                id: l,
                request: Q5(a && !("kind" in e) ? { ...e, keepOpen: !0 } : e)
              },
              window.location.origin
            ), s?.();
          } catch (U) {
            L(() => f(U));
          }
        } else if (D.type === "authorization-approved")
          try {
            const U = n6(D.result, e);
            if (a && i) {
              const E = p, v = {
                id: l,
                target: E,
                isOpen: () => !E.closed,
                dismiss: () => {
                  try {
                    E.closed || E.postMessage({ type: "authorization-dismiss", build: pe, id: l }, window.location.origin);
                  } catch {
                  }
                }
              };
              L(() => {
                i(v), d(U);
              }, !0);
            } else L(() => d(U));
          } catch (U) {
            L(() => f(U));
          }
        else D.type === "authorization-error" && L(() => f(new S(D.code, D.message, !!D.retryable)));
    }, L = (I, D = !1) => {
      if (!h) {
        h = !0, y && clearTimeout(y), w && clearInterval(w), g && clearTimeout(g), m && clearTimeout(m), window.removeEventListener("message", H), window.removeEventListener("pagehide", C), t?.removeEventListener("abort", b);
        try {
          !D && p && !p.closed && p.close();
        } catch {
        }
        I();
      }
    };
    if (window.addEventListener("message", H), window.addEventListener("pagehide", C, { once: !0 }), n && o) {
      if (o.closed) {
        L(() => f(B()));
        return;
      }
      R(o), m = setTimeout(() => L(() => f(B())), wp);
    } else if (n)
      m = setTimeout(() => L(() => f(B())), wp);
    else {
      const I = window.open(t6(l), u, "popup,width=520,height=760");
      if (!I) {
        L(() => f(new S("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      I.focus(), R(I);
    }
    if (y = setTimeout(
      () => L(() => f(new S("authorization_window_timeout", "authorization window timed out", !0))),
      c ? wr(c) : Sm
    ), t) {
      if (t.aborted) {
        b();
        return;
      }
      t.addEventListener("abort", b, { once: !0 });
    }
  });
}
function r6(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? $e("context.minutes", { count: e / 60 }) : $e("context.seconds", { count: e });
}
function Yi(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: me(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: me(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: me(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => me(`${W(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => me(`${W("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => me(`${W("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: me(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: me(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: r6(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => me(`${o.name} · ${W(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function $m(e) {
  return e instanceof S && e.code === "authorization_window_closed";
}
async function i6(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof S && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await dn(async (c) => {
    const l = Gi([c, n]);
    try {
      return await Zi(e, l.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (u) {
      if (s(u)) return !0;
      if (i || !$m(u)) throw u;
      return !1;
    } finally {
      l.cleanup();
    }
  })))
    try {
      await dn(async (a) => {
        const c = Gi([a, n]);
        try {
          await Qr(
            { title: "reveal.openWindowTitle", subtitle: me(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Zi(e, c.signal, void 0, { onPosted: o });
              } catch (l) {
                if (!s(l)) throw l;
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
function o6(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function s6(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Om(e, t) {
  return o6(e) ? !0 : s6(e) && pt(t).state === "locked";
}
async function a6(e, t = Le(), n) {
  await Ey({ wrapMeta: e, currentRpId: Ft(), policy: t, abortSignal: n });
}
async function c6(e, t = Le()) {
  await dn((n) => a6(e, t, n));
}
async function Od(e) {
  let t;
  try {
    await _a({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : pt(e.wrapMeta).state === "unlocked" && ht({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function l6(e, t) {
  if (pt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await c6(e);
  }
  return await wa(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Cm(e) {
  const t = pt(e.bindRoot ? void 0 : e.wrapMeta).state, n = Le(), r = fm({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? ha(e.wrapMeta) : void 0;
    try {
      await Od({
        ...e.lockedPrompt,
        wrapMeta: e.wrapMeta,
        policy: n,
        ...c ? { abortSignal: c.signal, onUnlocked: (l) => {
          o = l;
        } } : {},
        ...e.keepOpen ? { keepOpen: e.keepOpen } : {},
        parentSurface: e.parentSurface,
        authorizationWindow: e.authorizationWindow
      }), i = !0;
    } finally {
      c?.release();
    }
  }, a = async (c, l = !1) => {
    let u = !1;
    try {
      o?.assertCurrent();
      const d = await wa(
        async (f, p, h) => {
          const y = await e.buildPrompt(f, p, h);
          return r.confirm && !l && (await _a({
            ...y,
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
      return u = !0, d;
    } catch (d) {
      throw !e.bindRoot && i && !u && pt().state === "unlocked" && ht({ broadcast: !0, reason: "manual-lock" }), d;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && Om(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function it(e, t) {
  if (e instanceof S) return e;
  if (hy(e)) return new S("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new S("passkey_cancelled", n, !0);
    case "passkey-prf-unavailable":
      return new S("passkey_prf_unavailable", n);
    case "passkey-not-configured":
      return new S("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new S("passkey_multiple_not_supported", n);
    case "vault-operation-aborted":
      return new S("vault_operation_aborted", n, !0);
    default:
      return new S(t, n);
  }
}
function d6(e) {
  return ce(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function u6(e) {
  return Bm(JSON.parse(new TextDecoder().decode(ve(e))));
}
function f6(e, t) {
  return Ep("setup", e, Im(), { req: d6(t) });
}
function hc(e) {
  const t = Kt(e);
  return {
    credentialId: Ce(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Ia(e) {
  return `${N5}${e}`;
}
function Ta(e) {
  return `${U5}${e}`;
}
function vp(e) {
  try {
    localStorage.removeItem(Ia(e)), localStorage.removeItem(Ta(e));
  } catch {
  }
}
function p6(e, t) {
  try {
    localStorage.setItem(Ia(e), JSON.stringify({ build: pe, result: t })), localStorage.removeItem(Ta(e));
  } catch {
  }
}
function h6(e, t) {
  try {
    localStorage.setItem(
      Ta(e),
      JSON.stringify({ build: pe, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Ia(e));
  } catch {
  }
}
function Rm(e) {
  if (window.self === window.top)
    return Ql({
      rpId: Ft(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Pm(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Am}${t}`);
  let r = null;
  return vp(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, l = null;
    const u = () => d(() => o(new S("setup_window_closed", "requesting sandbox was unloaded", !0))), d = (y) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), l && clearTimeout(l), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", u), n?.close(), vp(t);
        try {
          r?.close();
        } catch {
        }
        y();
      }
    }, f = () => {
      let y = null, w = null;
      try {
        y = localStorage.getItem(Ia(t)), w = localStorage.getItem(Ta(t));
      } catch {
        return !1;
      }
      if (y) {
        try {
          const g = Kt(JSON.parse(y));
          if (!Lr(g.build)) throw new S("sandbox_build_mismatch");
          const m = hc(g.result);
          d(() => i(m));
        } catch (g) {
          const m = g instanceof Error ? g.message : "stored setup result is invalid";
          d(() => o(new S("setup_storage_invalid", m)));
        }
        return !0;
      }
      if (w) {
        try {
          const g = Kt(JSON.parse(w));
          if (!Lr(g.build)) throw new S("sandbox_build_mismatch");
          d(
            () => o(new S(Ce(g.code, "code"), Tm(g.message, "message"), !!g.retryable))
          );
        } catch (g) {
          const m = g instanceof Error ? g.message : "stored setup error is invalid";
          d(() => o(new S("setup_storage_invalid", m)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (y) => {
      if (y.origin !== window.location.origin || y.source !== r) return;
      const w = y.data;
      !w || w.id !== t || !Lr(w.build) || (w.type === "setup-created" ? d(() => i(hc(w.result))) : w.type === "setup-error" && d(() => o(new S(w.code, w.message, !!w.retryable))));
    };
    if (a = setTimeout(() => {
      f() || d(() => o(new S("setup_window_timeout", "setup window timed out", !0)));
    }, D5), c = setInterval(() => {
      !r?.closed || l || f() || (l = setTimeout(() => {
        f() || d(() => o(new S("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (y) => {
      const w = y.data;
      !w || w.id !== t || !Lr(w.build) || (w.type === "setup-created" ? d(() => i(hc(w.result))) : w.type === "setup-error" && d(() => o(new S(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", u, { once: !0 }), r = window.open(f6(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      d(() => o(new S("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function vr(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Ti(e) {
  if (e?.aborted) throw vr(e);
}
function w6() {
  const e = window.navigator;
  return /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1;
}
function xp(e) {
  return w6() && py(e);
}
async function Lm(e, t, n, r, i = Le()) {
  const o = r2();
  let s, a;
  try {
    Ti(r), s = (await ga([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Ti(r), a = n2();
    const l = await s2(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    Ti(r);
    let u = c2(l, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (u = u2(u, await d2(a, e.rootMetadata, u)), Ti(r));
    const d = sy({
      vmk: a,
      wrapMeta: u,
      freshSetup: !e.existingProtectedVault,
      scopeId: q2(e.vaultUserHandle),
      policy: i
    });
    return a = void 0, {
      wrapMeta: u,
      rpId: t,
      credentialId: n.credentialId,
      state: d.state,
      expiresAt: d.expiresAt,
      ...n.authzRegistration ? { authzRegistration: n.authzRegistration } : {}
    };
  } finally {
    s?.fill(0), o.fill(0), a?.fill(0);
  }
}
function y6(e, t, n) {
  return dn((r) => {
    const i = eo(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = dt("setup.createPasskey"), s = zs("setup.ready");
    return te(i.card, o), te(i.card, s), new Promise((a, c) => {
      let l = !1, u = "create", d = null, f = !1;
      const p = (B) => {
        l || (l = !0, r.removeEventListener("abort", w), ma(), B());
      }, h = (B) => {
        p(() => c(B));
      }, y = (B) => {
        l || (u = "create", d = null, X(o, "setup.createPasskey"), o.disabled = !1, X(s, B));
      }, w = () => {
        h(vr(r));
      }, g = (B) => {
        if (B instanceof S && B.code === "setup_popup_blocked") {
          y("setup.popupBlocked");
          return;
        }
        h(B);
      }, m = () => {
        f = !0, o.disabled = !0, X(s, "setup.popupPrompt");
        let B;
        try {
          B = Rm(e);
        } catch (R) {
          g(R);
          return;
        }
        B.then(
          (R) => {
            l || (d = R, u = "finish", X(o, "setup.finish"), o.disabled = !1, X(s, "setup.createdFinish"));
          },
          (R) => {
            g(R);
          }
        );
      }, b = (B) => {
        o.disabled = !0, X(s, "setup.passkeyPrompt"), Lm(e, t, B, r, n).then(
          (R) => p(() => a(R)),
          (R) => h(R)
        );
      }, C = () => {
        o.disabled = !0, X(s, "setup.passkeyPrompt");
        let B;
        try {
          B = Ql({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (R) {
          if (xp(R)) {
            m();
            return;
          }
          h(R);
          return;
        }
        B.then(
          (R) => b(R),
          (R) => {
            if (xp(R)) {
              m();
              return;
            }
            h(R);
          }
        );
      };
      if (r.aborted) {
        w();
        return;
      }
      r.addEventListener("abort", w, { once: !0 }), o.addEventListener("click", () => {
        if (!(l || o.disabled)) {
          if (u === "finish" && d) {
            b(d);
            return;
          }
          if (f) {
            m();
            return;
          }
          C();
        }
      });
    });
  });
}
async function g6(e) {
  const t = Bm(e);
  try {
    const n = Ft(), r = t.policy ?? Le(), i = window.self !== window.top ? await y6(t, n, r) : await Lm(t, n, await Rm(t), void 0, r), o = t.policy ? Zl(r) : Le();
    return { ...i, policy: o };
  } catch (n) {
    throw it(n, "setup_failed");
  }
}
async function m6(e) {
  const t = G5(e);
  try {
    const n = Ft(), r = t.policy ?? Le(), i = await dn(async (s) => {
      let a;
      if (await Qr(
        {
          title: "unlock.sessionTitle",
          subtitle: $e("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await Ey({ wrapMeta: t.wrapMeta, currentRpId: n, abortSignal: s, policy: r });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? Zl(r) : Le();
    return { ...i, policy: o };
  } catch (n) {
    throw it(n, "unlock_failed");
  }
}
async function b6(e) {
  const t = Dk(e);
  t.wrapMeta && Jl(t.wrapMeta);
  try {
    if (t.kind === "static" && !Le().parentValueSealAllowed)
      throw new S("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await l6(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await V3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await q3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Rc() }));
  } catch (n) {
    throw it(n, "seal_failed");
  }
}
async function v6(e, t) {
  try {
    const n = xm(e), r = t.takeAuthorizationWindow();
    if (!r) throw new S("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = ha(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + vm };
    try {
      const a = await dn(async (c) => {
        const l = Gi([c, i.signal]);
        try {
          i.assertCurrent();
          const u = await Zi(s, l.signal, r);
          i.assertCurrent();
          const d = Ys(u, s);
          return i.assertCurrent(), { envelope: d.envelope, accounts: d.accounts, expectedAccount0: d.expectedAccount0, establishingVmk: i.freshSetup };
        } finally {
          l.cleanup();
        }
      });
      return o = !0, a;
    } finally {
      i.release({ completed: o });
    }
  } catch (n) {
    throw it(n, "seal_hd_failed");
  }
}
async function x6(e, t) {
  const n = c5(e);
  let r, i = !1;
  try {
    const o = n.items.map((d) => {
      const f = Vn(d.material.envelope);
      if (!Pd(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return od({ context: d.context, expectedPurpose: "reveal", secret: { name: d.material.name, kind: "static" } }), { item: d, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((d) => d.vmkWrapMeta !== s)) throw new S("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((d) => d.context), c = (d) => {
      const { secrets: f, ...p } = d.display;
      return ye(p);
    };
    if (a.some((d) => c(d) !== c(a[0])))
      throw new S("invalid_payload", "reveal items must share one request display");
    const l = { ...a[0].display, secrets: a.flatMap((d) => d.display.secrets) }, u = (d) => {
      for (const f of n.items)
        Ks({ context: f.context, rootMetadata: d, expectedPurpose: "reveal" }), ym(f);
    };
    return await Cm({
      tier: "R2",
      wrapMeta: s,
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (d) => {
        r?.dismiss(), r = d;
      },
      lockedPrompt: {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: me(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Yi(l),
        label: "common.continue"
      },
      buildPrompt: async (d, f) => (u(await Bs(f, d)), ti(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: me(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Yi(l),
        challenge: await gp(a.map((p) => ba(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (d, f, p) => {
        const h = await Bs(f, d);
        p.assertCurrent(), u(h), ti(a);
        const y = [];
        try {
          for (const C of o)
            y.push(await li(C.sealed, d, fa(C.item.material.name, C.recordMetadata))), p.assertCurrent();
          u(h), await Mi(a), p.assertCurrent(), u(h);
          const w = r;
          r = void 0;
          const g = Le().strictApprovals, m = [];
          for (const [C, B] of o.entries()) {
            const R = B.item.field ?? n.defaultFieldLabel;
            m.push({
              ...R !== void 0 ? { label: R } : {},
              value: new TextDecoder().decode(y[C]),
              ...B.item.fieldType !== void 0 ? { fieldType: B.item.fieldType } : {},
              ...g ? { copyChallenge: await gp(`reveal-copy:${B.item.context.requestId}:${B.item.material.name}`) } : {}
            });
          }
          const b = pt().expiresAt;
          await i6({ kind: "protected-display", name: n.secret, rows: m, wrapMeta: f, ...b !== void 0 ? { notAfter: b } : {} }, w, p.signal, () => {
            i = !0;
          });
        } finally {
          for (const w of y) w.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (o) {
    if (i && o instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(o.message)) return { completed: !0 };
    throw it(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function k6(e, t) {
  try {
    const n = L3(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new S("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: me(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: me(s.display ?? "") },
        details: Yi(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Wn(r.signingContext)) {
      const s = !Le().strictApprovals;
      let a, c;
      try {
        if (pt().state !== "unlocked") {
          const l = ha(i);
          try {
            await Od({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: me(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: Le(),
              abortSignal: l.signal,
              onUnlocked: (u) => {
                a = u;
              },
              ...s ? { keepOpen: (u) => {
                c = u;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
          } finally {
            l.release();
          }
        }
        return a?.assertCurrent(), await wa(async (l, u, d) => {
          const f = await Wf(n, l, u);
          d.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await _a({
            ...o(f),
            wrapMeta: u,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: d.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), d.assertCurrent(), Gf(n, l, u, d.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => Mi([r.context]) });
      } catch (l) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await Cm({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Wf(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Gf(n, s, a),
      beforeSuccess: () => Mi([r.context])
    });
  } catch (n) {
    throw it(n, "sign_failed");
  }
}
async function E6(e, t) {
  const n = Z5(e);
  try {
    const i = Vn(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = Vn(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new S("invalid_payload", "approveRelease items must share one VMK context");
      if (!Pd(p.recordMetadata)) throw new S("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = pm(n.items), s = pt(i).state, a = Le(), c = fm({ tier: "R2", vaultState: s, policy: a });
    let l = !1;
    const u = async () => {
      await Od({
        title: "release.title",
        subtitle: $e("release.subtitle", { count: n.items.length }),
        details: Yi(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), l = !0;
    }, d = async (f, p = !1) => {
      let h = !1, y;
      try {
        const w = await wa(
          async (g, m, b) => {
            const C = await G3({
              items: n.items,
              vmk: g,
              wrapMeta: m,
              consumeReplayIds: !1,
              onApprovalAccepted: (B) => {
                y = B;
              },
              confirm: (B) => !c.confirm || p ? Promise.resolve() : _a({
                title: "release.title",
                subtitle: $e("release.subtitle", { count: n.items.length }),
                details: Yi(B.display, B.recipient),
                challenge: B.challenge,
                label: "release.confirm",
                wrapMeta: m,
                passkey: f,
                abortSignal: b.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return b.assertCurrent(), C;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => Mi(n.items.map((g) => g.context), y)
          }
        );
        return h = !0, w;
      } catch (w) {
        throw l && !h && pt().state === "unlocked" && ht({ broadcast: !0, reason: "manual-lock" }), w;
      }
    };
    try {
      return c.passkey === "unlock" ? (await u(), await d("none", !0)) : await d(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && Om(f, i))
        return await u(), await d("none", !0);
      throw f;
    }
  } catch (r) {
    throw it(r, "approve_release_failed");
  }
}
async function A6(e, t) {
  let n;
  if (await dn(async (r) => {
    Kn(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      Kn(e);
      const l = await Zi(i, r, c);
      if (l.kind !== "assertion") throw new S("authorization_result_invalid", "policy assertion is missing");
      n = Yc(l.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    Kn(e);
    const a = wy(e);
    await Qr(
      a,
      r,
      (c) => um({
        uiShowPending: by,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new S("authorization_result_invalid", "policy assertion is missing");
  return Yc(n, e);
}
async function S6(e, t) {
  try {
    const n = t5(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await A6(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw it(n, "policy_authorization_failed");
  }
}
async function _6(e) {
  const t = Y5(e);
  try {
    const n = await uk(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw it(n, "delete_authz_failed");
  }
}
function I6() {
  const e = Qc();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Sa({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), X(s, "setup.title"), X(a, "setup.subtitle"), X(c, "setup.topLevelBody");
  const l = document.createElement("button");
  l.type = "button", l.className = "action", X(l, "setup.createPasskey");
  const u = document.createElement("p");
  u.className = "setup-status", X(u, "setup.readyOnOrigin"), o.append(l, u);
  const d = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!d) {
    l.disabled = !0, X(u, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = u6(d);
  } catch {
    l.disabled = !0, X(u, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${Am}${r}`), h = (y) => {
    const w = it(y, "setup_create_failed"), g = {
      type: "setup-error",
      build: pe,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    h6(r, w), p?.postMessage(g);
    try {
      window.opener?.postMessage(g, window.location.origin);
    } catch {
    }
    l.disabled = !1, X(u, me(w.message));
  };
  l.addEventListener("click", () => {
    l.disabled = !0, X(u, "setup.passkeyPrompt");
    let y;
    try {
      y = Ql({
        rpId: Ft(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (w) {
      h(w);
      return;
    }
    y.then((w) => {
      const g = { type: "setup-created", build: pe, id: r, result: w };
      p6(r, w), p?.postMessage(g);
      try {
        window.opener?.postMessage(g, window.location.origin);
      } catch {
      }
      X(u, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function T6() {
  const e = Qc();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Sa({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), X(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const m = window.opener;
    if (!m) return [];
    const b = [m];
    try {
      for (let C = 0; C < m.frames.length; C += 1) b.push(m.frames[C]);
    } catch {
    }
    return b;
  };
  let c = null;
  const l = (m) => {
    try {
      c?.postMessage(m, window.location.origin);
    } catch {
    }
  };
  let u = !1, d = !1, f = null, p = null;
  const h = setTimeout(() => X(s, "authorize.waitingLong"), z5), y = () => {
    if (!u)
      for (const m of d ? c ? [c] : [] : a())
        try {
          m.postMessage({ type: "authorization-ready", build: pe, id: r }, window.location.origin);
        } catch {
        }
  }, w = (m) => {
    if (u) return;
    u = !0, p && clearInterval(p), f && clearTimeout(f), clearTimeout(h), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const b = new AbortController(), C = d;
    if (!(!C || ("kind" in m ? m.kind === "protected-display" : m.passkey === "none" && !m.keepOpen))) {
      l({ type: "authorization-error", build: pe, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const R = !C && !("kind" in m) && m.keepOpen === !0;
    R || window.removeEventListener("message", g);
    const H = (E) => {
      const v = it(E, E instanceof Error && E.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      l({
        type: "authorization-error",
        build: pe,
        id: r,
        code: v.code,
        message: v.message,
        retryable: v.retryable
      }), setTimeout(() => window.close(), 250);
    }, L = (E, v) => {
      E.then(
        () => {
          try {
            l({ type: "authorization-approved", build: pe, id: r, result: v() }), R ? I() : setTimeout(() => window.close(), 250);
          } catch (k) {
            H(k);
          }
        },
        H
      );
    }, I = () => {
      d = !0, u = !1;
      const E = eo("authorize.continuingTitle", "kind" in m ? me("") : m.prompt.subtitle);
      E.body.classList.add("waiting"), X(E.body, "authorize.continuing"), f = setTimeout(() => {
        u = !0, p && clearInterval(p), window.removeEventListener("message", g), E.body.classList.remove("waiting"), X(E.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), K5);
      }, M5), y(), p = setInterval(y, 500);
    };
    if ("kind" in m && m.kind === "protected-display") {
      const E = Math.min(Date.now() + Sm, m.notAfter ?? Number.POSITIVE_INFINITY);
      if (E <= Date.now()) {
        H(new S("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const v = () => b.abort(new S("authorization_window_timeout", "secure window display expired", !0)), k = () => {
        Date.now() >= E && v();
      }, x = () => b.abort(new S("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(v, Math.max(0, E - Date.now()));
      window.addEventListener("pagehide", x, { once: !0 });
      for (const A of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(A, k);
      const $ = g5({
        name: m.name,
        abortSignal: b.signal,
        rows: m.rows.map((A) => {
          const T = A.copyChallenge;
          return {
            label: A.label,
            value: new TextEncoder().encode(A.value),
            ...A.fieldType !== void 0 ? { fieldType: A.fieldType } : {},
            ...T ? {
              prepareCopy: async (P) => {
                await mp({ wrapMeta: m.wrapMeta, challenge: T, abortSignals: [P, b.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", x);
        for (const A of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(A, k);
      });
      L($, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in m) {
      if (m.kind === "protected-hd-wallet") {
        let k;
        const x = () => b.abort(new S("authorization_cancelled", "protected HD window closed", !0)), _ = setTimeout(() => b.abort(new S("authorization_window_timeout", "protected HD window expired", !0)), wr(m));
        window.addEventListener("pagehide", x, { once: !0 });
        const $ = v5(m, b.signal, H5).then((A) => {
          k = A;
        }).catch((A) => {
          throw hy(A) || A instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(A.message) ? new S("authorization_cancelled", "protected HD operation cancelled", !0) : A;
        }).finally(() => {
          clearTimeout(_), window.removeEventListener("pagehide", x);
        });
        L($, () => {
          if (b.signal.aborted) throw vr(b.signal);
          if (wr(m), !k) throw new S("authorization_result_invalid", "protected HD result is missing");
          return k;
        });
        return;
      }
      if (m.kind !== "signing-policy-downgrade") {
        H(new S("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        Kn(m.context);
      } catch (k) {
        H(k);
        return;
      }
      let E;
      const v = wy(m.context);
      L(
        Qr(
          v,
          b.signal,
          (k) => um({
            uiShowPending: by,
            visibilityTarget: k,
            requireParentSurface: !0
          }),
          async () => {
            Kn(m.context), E = await r5(m.context, b.signal);
          }
        ),
        () => {
          if (!E) throw new S("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: E };
        }
      );
      return;
    }
    let D = { kind: "confirmed" };
    const U = async () => {
      if (m.passkey === "none") return;
      if (m.passkey === "uv") {
        if (!m.prompt.challenge) throw new S("invalid_payload", "authorization challenge is missing");
        await mp({
          wrapMeta: m.wrapMeta,
          challenge: m.prompt.challenge,
          abortSignals: [b.signal]
        });
        return;
      }
      const E = await ga(ua(m.wrapMeta), Ft(), b.signal);
      D = {
        kind: "unlock",
        prfOutput: ce(E.prfOutput),
        prfSalt: ce(E.prfSalt)
      }, E.prfOutput.fill(0);
    };
    L(Qr(dm(m.prompt), b.signal, void 0, U), () => D);
  }, g = (m) => {
    if (m.origin !== window.location.origin) return;
    const b = m.data;
    if (!b || b.id !== r || !Lr(b.build)) return;
    if (b.type === "authorization-dismiss") {
      d && !u && m.source === c && window.close();
      return;
    }
    if (b.type !== "authorization-request" || u) return;
    const C = d ? m.source === c ? c : void 0 : a().find((B) => B === m.source);
    if (C) {
      c = C;
      try {
        w(e6(b.request));
      } catch (B) {
        const R = it(B, "authorization_request_invalid");
        l({
          type: "authorization-error",
          build: pe,
          id: r,
          code: R.code,
          message: R.message,
          retryable: R.retryable
        });
      }
    }
  };
  window.addEventListener("message", g), y(), p = setInterval(y, 500);
}
function B6() {
  if (window.self !== window.top || Qc().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && X(e, "sandbox.intro");
}
Ke.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new S("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== pe.buildHash)
    throw new S("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = j5(t.appearance);
  r && Sa(r);
  const i = yp ? Le() : Zl(t.policy === void 0 ? void 0 : Gl(t.policy));
  return yp = !0, {
    accepted: !0,
    channel: Jn,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: pe,
    policy: i
  };
});
Ke.register("set-appearance", (e) => (Sa(_m(e)), { accepted: !0 }));
Ke.register("status", (e) => {
  const t = W5(e);
  try {
    t.wrapMeta && pt(t.wrapMeta);
    const n = pt(), r = Le();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw it(n, "invalid_wrap_meta");
  }
});
Ke.register("setup", g6);
Ke.register("unlock", m6);
Ke.register("lock", () => ({ ...ht({ broadcast: !0, reason: "manual-lock" }), policy: Le() }));
Ke.register("seal", b6);
Ke.register("sealHdWallet", v6);
Ke.register("reveal", x6);
Ke.register("sign", k6);
Ke.register("approveRelease", E6);
Ke.register("deleteAuthzAssertion", _6);
Ke.register("authorizeSigningPolicyDowngrade", S6);
j2((e) => Ke.emit("vault.state", e));
Bk((e) => Ke.emit(e));
await Vm();
Ke.start();
window.addEventListener("pagehide", Q2);
I6();
T6();
B6();
window.self !== window.top && document.body.classList.add("embedded");
const Hm = globalThis.crypto, P6 = { webcrypto: Hm }, Nm = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: P6,
  webcrypto: Hm
}, Symbol.toStringTag, { value: "Module" }));
