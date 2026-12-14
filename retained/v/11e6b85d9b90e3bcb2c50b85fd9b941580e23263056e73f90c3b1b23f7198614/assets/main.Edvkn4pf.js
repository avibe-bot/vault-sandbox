const ur = "avibe.vault.crypto";
const ye = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "11e6b85d9b90e3bcb2c50b85fd9b941580e23263056e73f90c3b1b23f7198614"
};
class m extends Error {
  code;
  retryable;
  constructor(t, n, r = !1) {
    super(n ?? t), this.code = t, this.retryable = r;
  }
}
function bu(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Hb(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === ur && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Ub = /^[A-Za-z0-9_-]{16,128}$/;
function sh(e) {
  return typeof e == "object" && e !== null;
}
function Nb(e) {
  return sh(e) ? e.channel === ur && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class Db {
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
        channel: ur,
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
      channel: ur,
      version: 2,
      build: ye,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !bu(t.origin)) return;
    if (Nb(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Hb(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Ub.test(n.authorizationWindow))) {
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
        channel: ur,
        version: 2,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof m ? c.code : "internal_error", l = c instanceof m ? c.retryable : !1, u = c instanceof m ? c.message : void 0;
      this.reply(t.source, this.fail(n.id, d, u, l)), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !sh(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !bu(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: ur, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Cd() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function ah(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return ye.buildHash !== "dev" && (i.pathname = `/v/${ye.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Zr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === ye.buildHash && t.sandboxVersion === ye.sandboxVersion;
}
async function zb() {
  if (ye.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${ye.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${ye.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (d) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
class Pt extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class Dt extends Pt {
}
class gs extends Pt {
}
class Ro extends Pt {
}
class Mb extends Pt {
}
class Kb extends Pt {
}
class Fb extends Pt {
}
class jb extends Pt {
}
class Vb extends Pt {
}
class qb extends Pt {
}
class Wb extends Pt {
}
class Ld extends Pt {
}
const Gb = {}, ch = Zb(globalThis, Gb);
function Zb(e, t) {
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
async function Yb() {
  if (ch !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ob);
    return e.subtle;
  } catch (e) {
    throw new Ld(e);
  }
}
class Hd {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await Yb());
  }
}
const Tn = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, vu = {
  DhkemX25519HkdfSha256: 32
}, dh = {
  HkdfSha256: 1
}, Ud = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Ps = 8192, Xb = 268435456, xu = 32, Ye = /* @__PURE__ */ new Uint8Array(0), zt = 0n, Hr = 1n, Co = 2n, Jb = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), ku = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function ms(e) {
  return new Uint8Array(pe(e));
}
function pe(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class Qb extends Hd {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: dh.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ye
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
    return r.set(ku, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(ku, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : pe(t);
    if (r.byteLength !== this.hashSize)
      throw new Dt("The salt length must be the same as the hashSize");
    const i = pe(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = pe(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = Ye;
    const d = ms(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = pe(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: pe(t),
      info: pe(r)
    }, s, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === Ye)
      throw new Error("Not initialized. Call init()");
  }
}
class lh extends Qb {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: dh.HkdfSha256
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
const Oi = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Gi(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function Lo(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Eu(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function e0() {
  if (typeof ch < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ob);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function t0(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const n0 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), r0 = /* @__PURE__ */ new Uint8Array([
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
function i0(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class o0 {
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
    const i = new Uint8Array(Jb);
    i.set(Gi(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(pe(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(pe(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = pe(t);
    if (n.byteLength > Ps)
      throw new Dt("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Oi(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Oi(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = Lo(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = Lo(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Oi(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = i0(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Mb(o);
    }
  }
  async decap(t) {
    const n = pe(t.enc), r = await this._prim.deserializePublicKey(n), i = Oi(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Oi(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = Lo(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = Lo(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Kb(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(n0, t), i = this._kdf.buildLabeledInfo(r0, n, this.secretSize);
    return await this._kdf.extractAndExpand(Ye, r, i, this.secretSize);
  }
}
const Ho = ["deriveBits"], s0 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), a0 = /* @__PURE__ */ new Uint8Array([115, 107]);
class Ur {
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
class c0 {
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
      return Promise.reject(new gs(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(pe(t), !0);
    } catch (n) {
      throw new Ro(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new gs(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(pe(t), !1);
    } catch (n) {
      throw new Ro(n);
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
      throw new Ro(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Ur(this._algName, t, "private", Ho);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Ld(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = pe(t), r = await this._hkdf.labeledExtract(Ye.buffer, s0, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, a0, Ye, this._nSk), o = new Ur(this._algName, new Uint8Array(i), "private", Ho);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Wb(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Ur(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Ro(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new gs(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Ur(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Ho));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Ur(this._algName, Eu(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Ur(this._algName, Eu(t.d), "private", Ho)));
    });
  }
}
const d0 = ["encrypt", "decrypt"];
function l0(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function to(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function hn(e, t, n = "") {
  const r = l0(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function $s(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function u0(e, t) {
  hn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function f0(e) {
  if (typeof e == "bigint") {
    if (!bs(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    to(e);
  return e;
}
function Os(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const p0 = /* @__PURE__ */ new Uint32Array([287454020]), h0 = /* @__PURE__ */ new Uint8Array(p0.buffer);
h0[0];
function ic(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ct(e, t) {
  return e << 32 - t | e >>> t;
}
const uh = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", w0 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), y0 = [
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
function g0(e) {
  if (hn(e), uh)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += w0[e[n]];
  return t;
}
const tn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Wc(e) {
  if (e >= tn._0 && e <= tn._9)
    return e - tn._0;
  if (e >= tn.A && e <= tn.F)
    return e - (tn.A - 10);
  if (e >= tn.a && e <= tn.f)
    return e - (tn.a - 10);
}
function m0(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (uh)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Wc(e.charCodeAt(o)), a = Wc(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function b0(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = zt;
  for (let n = 0; n < e.length; n++) {
    const r = Wc(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | y0[r];
  }
  return t;
}
function v0(e) {
  to(e, "numberToBigint");
  let t = e, n = zt, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Su(e) {
  return b0(g0(Gc(hn(e)).reverse()));
}
function x0(e, t) {
  to(t), e = f0(e);
  const n = m0(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function k0(e, t) {
  return x0(e, t).reverse();
}
function Gc(e) {
  return Uint8Array.from(e);
}
function bs(e) {
  return typeof e == "bigint" && zt <= e;
}
function E0(e, t, n) {
  return bs(e) && bs(t) && bs(n) && t <= e && e < n;
}
function Au(e, t, n, r) {
  if (!E0(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function S0(e, t = {}, n = {}) {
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
async function A0(e = 32) {
  const t = await e0(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function _0(e) {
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
function I0(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  to(e.outputLen), to(e.blockLen);
}
function T0(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let fh = class {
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
    }), I0(t), hn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Os(i);
  }
  update(t) {
    return $s(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    $s(this), hn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ph = (e, t, n) => new fh(e, t).update(n).digest();
ph.create = (e, t) => new fh(e, t);
function B0(e, t, n) {
  return e & t ^ ~e & n;
}
function P0(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let $0 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ic(this.buffer);
  }
  update(t) {
    $s(this), hn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ic(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    $s(this), u0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Os(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, v0(this.length * 8), o), this.process(r, 0);
    const a = ic(t), c = this.outputLen;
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
const Bn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), O0 = /* @__PURE__ */ Uint32Array.from([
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
]), Pn = /* @__PURE__ */ new Uint32Array(64);
let R0 = class extends $0 {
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
      Pn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Pn[u - 15], p = Pn[u - 2], h = Ct(f, 7) ^ Ct(f, 18) ^ f >>> 3, y = Ct(p, 17) ^ Ct(p, 19) ^ p >>> 10;
      Pn[u] = y + Pn[u - 7] + h + Pn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ct(a, 6) ^ Ct(a, 11) ^ Ct(a, 25), p = l + f + B0(a, c, d) + O0[u] + Pn[u] | 0, y = (Ct(r, 2) ^ Ct(r, 13) ^ Ct(r, 22)) + P0(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Os(Pn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Os(this.buffer);
  }
}, C0 = class extends R0 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Bn[7] | 0
    });
  }
};
const L0 = /* @__PURE__ */ T0(
  () => new C0(),
  /* @__PURE__ */ _0(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function hh(e, t) {
  const n = e % t;
  return n >= zt ? n : t + n;
}
function bt(e, t, n) {
  let r = e;
  for (; t-- > zt; )
    r *= r, r %= n;
  return r;
}
function H0(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function U0(e) {
  return S0(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function N0(e) {
  const t = U0(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || A0, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? Co ** 254n : Co ** 447n, h = a ? 8n * Co ** 251n - Hr : 4n * Co ** 445n - Hr, y = p + h + Hr, w = (k) => hh(k, n), b = g(u);
  function g(k) {
    return k0(w(k), l);
  }
  function x(k) {
    const v = Gc(hn(k, l, "uCoordinate"));
    return a && (v[31] &= 127), w(Su(v));
  }
  function O(k) {
    return Su(i(Gc(hn(k, l, "scalar"))));
  }
  function T(k, v) {
    const _ = U(x(v), O(k));
    if (_ === zt)
      throw new Error("invalid private or public key received");
    return g(_);
  }
  function C(k) {
    return T(k, b);
  }
  const H = C, L = T;
  function P(k, v, _) {
    const B = w(k * (v - _));
    return v = w(v - B), _ = w(_ + B), { x_2: v, x_3: _ };
  }
  function U(k, v) {
    Au("u", k, zt, n), Au("scalar", v, p, y);
    const _ = v, B = k;
    let A = Hr, I = zt, $ = k, R = Hr, N = zt;
    for (let z = d - 1n; z >= zt; z--) {
      const K = _ >> z & Hr;
      N ^= K, { x_2: A, x_3: $ } = P(N, A, $), { x_2: I, x_3: R } = P(N, I, R), N = K;
      const j = A + I, q = w(j * j), M = A - I, W = w(M * M), G = q - W, ie = $ + R, re = $ - R, Se = w(re * j), tt = w(ie * M), An = Se + tt, Lr = Se - tt;
      $ = w(An * An), R = w(B * w(Lr * Lr)), A = w(q * W), I = w(G * (q + w(f * G)));
    }
    ({ x_2: A, x_3: $ } = P(N, A, $)), { x_2: I, x_3: R } = P(N, I, R);
    const F = o(I);
    return w(A * F);
  }
  const D = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, E = async (k) => (k === void 0 && (k = await c(l)), hn(k, D.seed, "seed"), k), S = { randomSecretKey: E };
  return Object.freeze({
    keygen: H0(E, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: T,
    scalarMultBase: C,
    utils: S,
    GuBytes: b.slice(),
    lengths: D
  });
}
class D0 extends Hd {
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
    }), this._rawKey = pe(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: pe(t),
      additionalData: pe(r)
    };
    return await this._api.encrypt(i, this._key, pe(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: pe(t),
      additionalData: pe(r)
    };
    return await this._api.decrypt(i, this._key, pe(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, d0);
  }
}
class z0 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ud.Aes128Gcm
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
    return new D0(t);
  }
}
class M0 extends z0 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ud.Aes256Gcm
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
function _u() {
  return new Promise((e, t) => {
    t(new Ld("Not supported"));
  });
}
const K0 = new Uint8Array([115, 101, 99]);
class Nd {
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
    return await _u();
  }
  async open(t, n) {
    return await _u();
  }
  async export(t, n) {
    const r = pe(t);
    if (r.byteLength > Ps)
      throw new Dt("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, K0, new Uint8Array(r), n);
    } catch (i) {
      throw new Fb(i);
    }
  }
}
class F0 extends Nd {
}
class j0 extends Nd {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class wh extends Nd {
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
    const n = Gi(t.seq, t.baseNonce.byteLength);
    return t0(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new qb("Message limit reached");
    t.seq += 1;
  }
}
var V0 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, q0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, vs;
class yh {
  constructor() {
    vs.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = V0(this, vs, "f");
    return q0(this, vs, n, "f"), await r, t;
  }
}
vs = /* @__PURE__ */ new WeakMap();
var Iu = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, W0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Mi;
class G0 extends wh {
  constructor() {
    super(...arguments), Mi.set(this, void 0);
  }
  async open(t, n = Ye.buffer) {
    W0(this, Mi, Iu(this, Mi, "f") ?? new yh(), "f");
    const r = await Iu(this, Mi, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), pe(t), pe(n));
    } catch (o) {
      throw new Vb(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Mi = /* @__PURE__ */ new WeakMap();
var Tu = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, Z0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ki;
class Y0 extends wh {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Ki.set(this, void 0), this.enc = i;
  }
  async seal(t, n = Ye.buffer) {
    Z0(this, Ki, Tu(this, Ki, "f") ?? new yh(), "f");
    const r = await Tu(this, Ki, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), pe(t), pe(n));
    } catch (o) {
      throw new jb(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ki = /* @__PURE__ */ new WeakMap();
const X0 = new Uint8Array([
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
]), J0 = new Uint8Array([101, 120, 112]), Q0 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), ev = new Uint8Array([107, 101, 121]), tv = new Uint8Array([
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
]), nv = new Uint8Array([115, 101, 99, 114, 101, 116]), rv = new Uint8Array([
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
class iv extends Hd {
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
      throw new Dt("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Dt("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Dt("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(rv), this._suiteId.set(Gi(this._kem.id, 2), 4), this._suiteId.set(Gi(this._kdf.id, 2), 6), this._suiteId.set(Gi(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Tn.AuthPsk : Tn.Psk : r = t.senderKey !== void 0 ? Tn.Auth : Tn.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Tn.AuthPsk : Tn.Psk : r = t.senderPublicKey !== void 0 ? Tn.Auth : Tn.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = Ye.buffer) {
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
  async open(t, n, r = Ye.buffer) {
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
    const i = r.psk === void 0 ? Ye : ms(r.psk.id), o = await this._kdf.labeledExtract(Ye, tv, i), s = r.info === void 0 ? Ye : ms(r.info), a = await this._kdf.labeledExtract(Ye, Q0, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? Ye : ms(r.psk.key), l = this._kdf.buildLabeledIkm(nv, d), u = this._kdf.buildLabeledInfo(J0, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Ud.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(ev, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), y = this._kdf.buildLabeledInfo(X0, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, y, this._aead.nonceSize);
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
    return o.key === void 0 ? new j0(this._api, this._kdf, o.exporterSecret, r) : new Y0(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new F0(this._api, this._kdf, i.exporterSecret) : new G0(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > Xb)
      throw new Dt("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < xu)
        throw new Dt(`PSK must have at least ${xu} bytes`);
      if (t.psk.key.byteLength > Ps)
        throw new Dt("Too long psk.key");
      if (t.psk.id.byteLength > Ps)
        throw new Dt("Too long psk.id");
    }
  }
}
class ov extends iv {
}
let sv = class extends lh {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const av = 1n, Bu = 2n, cv = 3n, dv = 5n, gh = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function lv(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = gh, a = e * e % o * e % o, c = bt(a, Bu, o) * a % o, d = bt(c, av, o) * e % o, l = bt(d, dv, o) * d % o, u = bt(l, t, o) * l % o, f = bt(u, n, o) * u % o, p = bt(f, r, o) * f % o, h = bt(p, i, o) * p % o, y = bt(h, i, o) * p % o, w = bt(y, t, o) * l % o;
  return { pow_p_5_8: bt(w, Bu, o) * e % o, b2: a };
}
function uv(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const fv = /* @__PURE__ */ (() => {
  const e = gh;
  return N0({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = lv(t);
      return hh(bt(n, cv, e) * r, e);
    },
    adjustScalarBytes: uv
  });
})();
class pv extends lh {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : pe(t), i = pe(n);
    if (r.byteLength !== this.hashSize)
      return ph(L0, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class hv extends c0 {
  constructor(t) {
    super("X25519", 32, fv, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new gs(r));
    }
  }
}
class wv extends o0 {
  constructor() {
    const t = new pv();
    super(vu.DhkemX25519HkdfSha256, new hv(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: vu.DhkemX25519HkdfSha256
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
function mh(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Yt(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Xt(e, t, n = "") {
  const r = mh(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function bh(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Yt(e.outputLen), Yt(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function fi(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Dd(e, t) {
  Xt(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function yv(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Jt(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function oc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Lt(e, t) {
  return e << 32 - t | e >>> t;
}
function Uo(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const gv = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function mv(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function bv(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = mv(e[t]);
  return e;
}
const Pu = gv ? (e) => e : bv, vh = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", vv = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function zd(e) {
  if (Xt(e), vh)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += vv[e[n]];
  return t;
}
const nn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function $u(e) {
  if (e >= nn._0 && e <= nn._9)
    return e - nn._0;
  if (e >= nn.A && e <= nn.F)
    return e - (nn.A - 10);
  if (e >= nn.a && e <= nn.f)
    return e - (nn.a - 10);
}
function Md(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (vh)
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
    const s = $u(e.charCodeAt(o)), a = $u(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function xv(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Xt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function Ia(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Kd(e = 32) {
  Yt(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const xh = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function kv(e, t, n) {
  return e & t ^ ~e & n;
}
function Ev(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Fd = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = oc(this.buffer);
  }
  update(t) {
    fi(this), Xt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = oc(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    fi(this), Dd(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Jt(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = oc(t), c = this.outputLen;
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
const $n = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), je = /* @__PURE__ */ Uint32Array.from([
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
]), No = /* @__PURE__ */ BigInt(2 ** 32 - 1), Ou = /* @__PURE__ */ BigInt(32);
function Sv(e, t = !1) {
  return t ? { h: Number(e & No), l: Number(e >> Ou & No) } : { h: Number(e >> Ou & No) | 0, l: Number(e & No) | 0 };
}
function kh(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = Sv(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Ru = (e, t, n) => e >>> n, Cu = (e, t, n) => e << 32 - n | t >>> n, Nr = (e, t, n) => e >>> n | t << 32 - n, Dr = (e, t, n) => e << 32 - n | t >>> n, Do = (e, t, n) => e << 64 - n | t >>> n - 32, zo = (e, t, n) => e >>> n - 32 | t << 64 - n, Av = (e, t, n) => e << n | t >>> 32 - n, _v = (e, t, n) => t << n | e >>> 32 - n, Iv = (e, t, n) => t << n - 32 | e >>> 64 - n, Tv = (e, t, n) => e << n - 32 | t >>> 64 - n;
function rn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const Bv = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), Pv = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, $v = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Ov = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Rv = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Cv = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, Lv = /* @__PURE__ */ Uint32Array.from([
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
class Hv extends Fd {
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
      On[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = On[u - 15], p = On[u - 2], h = Lt(f, 7) ^ Lt(f, 18) ^ f >>> 3, y = Lt(p, 17) ^ Lt(p, 19) ^ p >>> 10;
      On[u] = y + On[u - 7] + h + On[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Lt(a, 6) ^ Lt(a, 11) ^ Lt(a, 25), p = l + f + kv(a, c, d) + Lv[u] + On[u] | 0, y = (Lt(r, 2) ^ Lt(r, 13) ^ Lt(r, 22)) + Ev(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Jt(On);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Jt(this.buffer);
  }
}
class Uv extends Hv {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = $n[0] | 0;
  B = $n[1] | 0;
  C = $n[2] | 0;
  D = $n[3] | 0;
  E = $n[4] | 0;
  F = $n[5] | 0;
  G = $n[6] | 0;
  H = $n[7] | 0;
  constructor() {
    super(32);
  }
}
const Eh = kh([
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
].map((e) => BigInt(e))), Nv = Eh[0], Dv = Eh[1], Rn = /* @__PURE__ */ new Uint32Array(80), Cn = /* @__PURE__ */ new Uint32Array(80);
class zv extends Fd {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Rn[x] = t.getUint32(n), Cn[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const O = Rn[x - 15] | 0, T = Cn[x - 15] | 0, C = Nr(O, T, 1) ^ Nr(O, T, 8) ^ Ru(O, T, 7), H = Dr(O, T, 1) ^ Dr(O, T, 8) ^ Cu(O, T, 7), L = Rn[x - 2] | 0, P = Cn[x - 2] | 0, U = Nr(L, P, 19) ^ Do(L, P, 61) ^ Ru(L, P, 6), D = Dr(L, P, 19) ^ zo(L, P, 61) ^ Cu(L, P, 6), E = $v(H, D, Cn[x - 7], Cn[x - 16]), S = Ov(E, C, U, Rn[x - 7], Rn[x - 16]);
      Rn[x] = S | 0, Cn[x] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let x = 0; x < 80; x++) {
      const O = Nr(u, f, 14) ^ Nr(u, f, 18) ^ Do(u, f, 41), T = Dr(u, f, 14) ^ Dr(u, f, 18) ^ zo(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = Rv(g, T, H, Dv[x], Cn[x]), P = Cv(L, b, O, C, Nv[x], Rn[x]), U = L | 0, D = Nr(r, i, 28) ^ Do(r, i, 34) ^ Do(r, i, 39), E = Dr(r, i, 28) ^ zo(r, i, 34) ^ zo(r, i, 39), S = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = rn(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = Bv(U, E, k);
      r = Pv(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = rn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = rn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = rn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = rn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = rn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = rn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = rn(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = rn(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    Jt(Rn, Cn);
  }
  destroy() {
    this.destroyed = !0, Jt(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class Mv extends zv {
  Ah = je[0] | 0;
  Al = je[1] | 0;
  Bh = je[2] | 0;
  Bl = je[3] | 0;
  Ch = je[4] | 0;
  Cl = je[5] | 0;
  Dh = je[6] | 0;
  Dl = je[7] | 0;
  Eh = je[8] | 0;
  El = je[9] | 0;
  Fh = je[10] | 0;
  Fl = je[11] | 0;
  Gh = je[12] | 0;
  Gl = je[13] | 0;
  Hh = je[14] | 0;
  Hl = je[15] | 0;
  constructor() {
    super(64);
  }
}
const de = /* @__PURE__ */ Ia(
  () => new Uv(),
  /* @__PURE__ */ xh(1)
), Zc = /* @__PURE__ */ Ia(
  () => new Mv(),
  /* @__PURE__ */ xh(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ce = (e, t, n) => Xt(e, t, n), Sh = Yt, Y = zd, wt = (...e) => xv(...e), Qe = (e) => Md(e), jd = mh, Vd = (e) => Kd(e), Rs = /* @__PURE__ */ BigInt(0), Yc = /* @__PURE__ */ BigInt(1);
function nr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function qd(e) {
  if (typeof e == "bigint") {
    if (!xs(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Sh(e);
  return e;
}
function Cs(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Mo(e) {
  const t = qd(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Ah(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Rs : BigInt("0x" + e);
}
function bo(e) {
  return Ah(zd(e));
}
function pi(e) {
  return Ah(zd(Xc(Xt(e)).reverse()));
}
function Wd(e, t) {
  if (Yt(t), t === 0)
    throw new RangeError("zero length");
  e = qd(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Md(n.padStart(t * 2, "0"));
}
function _h(e, t) {
  return Wd(e, t).reverse();
}
function Kv(e, t) {
  if (e = ce(e), t = ce(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Xc(e) {
  return Uint8Array.from(ce(e));
}
function Fv(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const xs = (e) => typeof e == "bigint" && Rs <= e;
function jv(e, t, n) {
  return xs(e) && xs(t) && xs(n) && t <= e && e < n;
}
function Ls(e, t, n, r) {
  if (!jv(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Gd(e) {
  if (e < Rs)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Rs; e >>= Yc, t += 1)
    ;
  return t;
}
const Zd = (e) => (Yc << BigInt(e)) - Yc;
function Vv(e, t, n) {
  if (Yt(e, "hashLen"), Yt(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (w) => new Uint8Array(w), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...w) => n(d, wt(c, ...w)), p = (w = i) => {
    d = f(o, w), c = f(), w.length !== 0 && (d = f(s, w), c = f());
  }, h = () => {
    if (l++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let w = 0;
    const b = [];
    for (; w < t; ) {
      c = f();
      const g = c.slice();
      b.push(g), w += c.length;
    }
    return wt(...b);
  };
  return (w, b) => {
    u(), p(w);
    let g;
    for (; (g = b(h())) === void 0; )
      p();
    return u(), g;
  };
}
function Si(e, t = {}, n = {}) {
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
const Lu = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ge = /* @__PURE__ */ BigInt(0), Te = /* @__PURE__ */ BigInt(1), fr = /* @__PURE__ */ BigInt(2), Ih = /* @__PURE__ */ BigInt(3), Th = /* @__PURE__ */ BigInt(4), Bh = /* @__PURE__ */ BigInt(5), qv = /* @__PURE__ */ BigInt(7), Ph = /* @__PURE__ */ BigInt(8), Wv = /* @__PURE__ */ BigInt(9), $h = /* @__PURE__ */ BigInt(16);
function $e(e, t) {
  if (t <= Ge)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= Ge ? n : t + n;
}
function xe(e, t, n) {
  if (t < Ge)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > Ge; )
    r *= r, r %= n;
  return r;
}
function Hu(e, t) {
  if (e === Ge)
    throw new Error("invert: expected non-zero number");
  if (t <= Ge)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = $e(e, t), r = t, i = Ge, o = Te;
  for (; n !== Ge; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Te)
    throw new Error("invert: does not exist");
  return $e(i, t);
}
function Yd(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Oh(e, t) {
  const n = e, r = (n.ORDER + Te) / Th, i = n.pow(t, r);
  return Yd(n, i, t), i;
}
function Gv(e, t) {
  const n = e, r = (n.ORDER - Bh) / Ph, i = n.mul(t, fr), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, fr), o), c = n.mul(s, n.sub(a, n.ONE));
  return Yd(n, c, t), c;
}
function Zv(e) {
  const t = Ta(e), n = Rh(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + qv) / $h;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), y = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, y);
    const w = d.eql(d.sqr(u), c), b = d.cmov(l, u, w);
    return Yd(d, b, c), b;
  });
}
function Rh(e) {
  if (e < Ih)
    throw new Error("sqrt is not defined for small field");
  let t = e - Te, n = 0;
  for (; t % fr === Ge; )
    t /= fr, n++;
  let r = fr;
  const i = Ta(e);
  for (; Uu(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Oh;
  let o = i.pow(r, t);
  const s = (t + Te) / fr;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Uu(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, s);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let y = 1, w = l.sqr(p);
      for (; !l.eql(w, l.ONE); )
        if (y++, w = l.sqr(w), y === u)
          throw new Error("Cannot find square root");
      const b = Te << BigInt(u - y - 1), g = l.pow(f, b);
      u = y, f = l.sqr(g), p = l.mul(p, f), h = l.mul(h, g);
    }
    return h;
  };
}
function Yv(e) {
  return e % Th === Ih ? Oh : e % Ph === Bh ? Gv : e % $h === Wv ? Zv(e) : Rh(e);
}
const ar = (e, t) => ($e(e, t) & Te) === Te, Xv = [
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
function Jv(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = Xv.reduce((r, i) => (r[i] = "function", r), t);
  if (Si(e, n), Cs(e.BYTES, "BYTES"), Cs(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Te)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function Qv(e, t, n) {
  const r = e;
  if (n < Ge)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === Ge)
    return r.ONE;
  if (n === Te)
    return t;
  let i = r.ONE, o = t;
  for (; n > Ge; )
    n & Te && (i = r.mul(i, o)), o = r.sqr(o), n >>= Te;
  return i;
}
function Ch(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Uu(e, t) {
  const n = e, r = (n.ORDER - Te) / fr, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function e1(e, t) {
  if (t !== void 0 && Sh(t), e <= Ge)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Gd(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Nu = /* @__PURE__ */ new WeakMap();
class Lh {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = Ge;
  ONE = Te;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Te)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = e1(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return $e(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return Ge <= t && t < this.ORDER;
  }
  is0(t) {
    return t === Ge;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Te) === Te;
  }
  neg(t) {
    return $e(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return $e(t * t, this.ORDER);
  }
  add(t, n) {
    return $e(t + n, this.ORDER);
  }
  sub(t, n) {
    return $e(t - n, this.ORDER);
  }
  mul(t, n) {
    return $e(t * n, this.ORDER);
  }
  pow(t, n) {
    return Qv(this, t, n);
  }
  div(t, n) {
    return $e(t * Hu(n, this.ORDER), this.ORDER);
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
    return Hu(t, this.ORDER);
  }
  sqrt(t) {
    let n = Nu.get(this);
    return n || Nu.set(this, n = Yv(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? _h(t, this.BYTES) : Wd(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    ce(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? pi(t) : bo(t);
    if (a && (c = $e(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Ch(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return nr(r, "condition"), r ? n : t;
  }
}
Object.freeze(Lh.prototype);
function Ta(e, t = {}) {
  return new Lh(e, t);
}
function Hh(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Te)
    throw new Error("field order must be greater than 1");
  const t = Gd(e - Te);
  return Math.ceil(t / 8);
}
function Uh(e) {
  const t = Hh(e);
  return t + Math.ceil(t / 2);
}
function Nh(e, t, n = !1) {
  ce(e);
  const r = e.length, i = Hh(t), o = Math.max(Uh(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? pi(e) : bo(e), a = $e(s, t - Te) + Te;
  return n ? _h(a, i) : Wd(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const hi = /* @__PURE__ */ BigInt(0), pr = /* @__PURE__ */ BigInt(1);
function Hs(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Zi(e, t) {
  const n = Ch(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Dh(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function sc(e, t) {
  Dh(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Zd(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Du(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += pr);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const ac = /* @__PURE__ */ new WeakMap(), zh = /* @__PURE__ */ new WeakMap();
function cc(e) {
  return zh.get(e) || 1;
}
function zu(e) {
  if (e !== hi)
    throw new Error("invalid wNAF");
}
let Mh = class {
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
    for (; n > hi; )
      n & pr && (r = r.add(i)), i = i.double(), n >>= pr;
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
    const { windows: r, windowSize: i } = sc(n, this.bits), o = [];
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
    const s = sc(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Du(r, a, s);
      r = c, l ? o = o.add(Hs(f, n[p])) : i = i.add(Hs(u, n[d]));
    }
    return zu(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = sc(t, this.bits);
    for (let s = 0; s < o.windows && r !== hi; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Du(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return zu(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = ac.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), ac.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = cc(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = cc(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Dh(n, this.bits), zh.set(t, n), ac.delete(t);
  }
  hasCache(t) {
    return cc(t) !== 1;
  }
};
function t1(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > hi || r > hi; )
    n & pr && (o = o.add(i)), r & pr && (s = s.add(i)), i = i.double(), n >>= pr, r >>= pr;
  return { p1: o, p2: s };
}
function Mu(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return Jv(t), t;
  } else
    return Ta(e, { isLE: n });
}
function Kh(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > hi))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Mu(t.p, n.Fp, r), o = Mu(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Xd(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ln = /* @__PURE__ */ BigInt(0), De = /* @__PURE__ */ BigInt(1), dc = /* @__PURE__ */ BigInt(2), n1 = /* @__PURE__ */ BigInt(8);
function r1(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function i1(e, t = {}) {
  const n = t, r = Kh("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Si(n, {}, { uvRatio: "function" });
  const c = dc << BigInt(o.BYTES * 8) - De, d = (y) => i.create(y), l = n.uvRatio === void 0 ? (y, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(y, w)) };
    } catch {
      return { isValid: !1, value: Ln };
    }
  } : n.uvRatio;
  if (!r1(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(y, w, b = !1) {
    const g = b ? De : Ln;
    return Ls("coordinate " + y, w, g, c), w;
  }
  function f(y) {
    if (!(y instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, De, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Ln, De, De, Ln);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(w, b, g, x) {
      this.X = u("x", w), this.Y = u("y", b), this.Z = u("z", g, !0), this.T = u("t", x), Object.freeze(this);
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
      const { x: b, y: g } = w || {};
      return u("x", b), u("y", g), new p(b, g, De, d(b * g));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, b = !1) {
      const g = i.BYTES, { a: x, d: O } = s;
      w = Xc(ce(w, g, "point")), nr(b, "zip215");
      const T = Xc(w), C = w[g - 1];
      T[g - 1] = C & -129;
      const H = pi(T), L = b ? c : i.ORDER;
      Ls("point.y", H, Ln, L);
      const P = d(H * H), U = d(P - De), D = d(O * P - x);
      let { isValid: E, value: S } = l(U, D);
      if (!E)
        throw new Error("bad point: invalid y coordinate");
      const k = (S & De) === De, v = (C & 128) !== 0;
      if (!b && S === Ln && v)
        throw new Error("bad point: x=0 and x_0=1");
      return v !== k && (S = d(-S)), p.fromAffine({ x: S, y: H });
    }
    static fromHex(w, b = !1) {
      return p.fromBytes(Qe(w), b);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, b = !0) {
      return h.createCache(this, w), b || this.multiply(dc), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: b, d: g } = s;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: O, Z: T, T: C } = w, H = d(x * x), L = d(O * O), P = d(T * T), U = d(P * P), D = d(H * b), E = d(P * d(D + L)), S = d(U + d(g * d(H * L)));
      if (E !== S)
        throw new Error("bad point: equation left != right (1)");
      const k = d(x * O), v = d(T * C);
      if (k !== v)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: b, Y: g, Z: x } = this, { X: O, Y: T, Z: C } = w, H = d(b * C), L = d(O * x), P = d(g * C), U = d(T * x);
      return H === L && P === U;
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
      const { a: w } = s, { X: b, Y: g, Z: x } = this, O = d(b * b), T = d(g * g), C = d(dc * d(x * x)), H = d(w * O), L = b + g, P = d(d(L * L) - O - T), U = H + T, D = U - C, E = H - T, S = d(P * D), k = d(U * E), v = d(P * E), _ = d(D * U);
      return new p(S, k, _, v);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: b, d: g } = s, { X: x, Y: O, Z: T, T: C } = this, { X: H, Y: L, Z: P, T: U } = w, D = d(x * H), E = d(O * L), S = d(C * g * U), k = d(T * P), v = d((x + O) * (H + L) - D - E), _ = k - S, B = k + S, A = d(E - b * D), I = d(v * _), $ = d(B * A), R = d(v * A), N = d(_ * B);
      return new p(I, $, N, R);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: b, f: g } = h.cached(this, w, (x) => Zi(p, x));
      return Zi(p, [b, g])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Ln ? p.ZERO : this.is0() || w === De ? this : h.unsafe(this, w, (b) => Zi(p, b));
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
      const b = this;
      let g = w;
      const { X: x, Y: O, Z: T } = b, C = b.is0();
      g == null && (g = C ? n1 : i.inv(T));
      const H = d(x * g), L = d(O * g), P = i.mul(T, g);
      if (C)
        return { x: Ln, y: De };
      if (P !== De)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === De ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: w, y: b } = this.toAffine(), g = i.toBytes(b);
      return g[g.length - 1] |= w & De ? 128 : 0, g;
    }
    toHex() {
      return Y(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new Mh(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class o1 {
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
    Lu();
  }
  static fromHex(t) {
    Lu();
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
    return Y(this.toBytes());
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
function s1(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  Si(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (Cs(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Vd : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (E) => E : i.adjustScalarBytes, p = i.domain === void 0 ? (E, S, k) => {
    if (nr(k, "phflag"), S.length || k)
      throw new Error("Contexts/pre-hash are not supported");
    return E;
  } : i.domain;
  function h(E) {
    return c.create(pi(E));
  }
  function y(E) {
    const S = H.secretKey;
    ce(E, H.secretKey, "secretKey");
    const k = ce(r(E), 2 * S, "hashedSecretKey"), v = f(k.slice(0, S)), _ = k.slice(S, 2 * S), B = h(v);
    return { head: v, prefix: _, scalar: B };
  }
  function w(E) {
    const { head: S, prefix: k, scalar: v } = y(E), _ = s.multiply(v), B = _.toBytes();
    return { head: S, prefix: k, scalar: v, point: _, pointBytes: B };
  }
  function b(E) {
    return w(E).pointBytes;
  }
  function g(E = Uint8Array.of(), ...S) {
    const k = wt(...S);
    return h(r(p(k, ce(E, void 0, "context"), !!o)));
  }
  function x(E, S, k = {}) {
    E = ce(E, void 0, "message"), o && (E = o(E));
    const { prefix: v, scalar: _, pointBytes: B } = w(S), A = g(k.context, v, E), I = s.multiply(A).toBytes(), $ = g(k.context, I, B, E), R = c.create(A + $ * _);
    if (!c.isValid(R))
      throw new Error("sign failed: invalid s");
    const N = wt(I, c.toBytes(R));
    return ce(N, H.signature, "result");
  }
  const O = {
    zip215: i.zip215
  };
  function T(E, S, k, v = O) {
    const { context: _ } = v, B = v.zip215 === void 0 ? !!O.zip215 : v.zip215, A = H.signature;
    E = ce(E, A, "signature"), S = ce(S, void 0, "message"), k = ce(k, H.publicKey, "publicKey"), B !== void 0 && nr(B, "zip215"), o && (S = o(S));
    const I = A / 2, $ = E.subarray(0, I), R = pi(E.subarray(I, A));
    let N, F, z;
    try {
      N = e.fromBytes(k, B), F = e.fromBytes($, B), z = s.multiplyUnsafe(R);
    } catch {
      return !1;
    }
    if (!B && N.isSmallOrder())
      return !1;
    const K = g(_, $, k, S);
    return F.add(N.multiplyUnsafe(K)).subtract(z).clearCofactor().is0();
  }
  const C = a.BYTES, H = {
    secretKey: C,
    publicKey: C,
    signature: 2 * C,
    seed: C
  };
  function L(E) {
    return E = E === void 0 ? u(H.seed) : E, ce(E, H.seed, "seed");
  }
  function P(E) {
    return jd(E) && E.length === H.secretKey;
  }
  function U(E, S) {
    try {
      return !!e.fromBytes(E, S === void 0 ? O.zip215 : S);
    } catch {
      return !1;
    }
  }
  const D = {
    getExtendedPublicKey: w,
    randomSecretKey: L,
    isValidSecretKey: P,
    isValidPublicKey: U,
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
      const { y: S } = e.fromBytes(E), k = H.publicKey, v = k === 32;
      if (!v && k !== 57)
        throw new Error("only defined for 25519 and 448");
      const _ = v ? a.div(De + S, De - S) : a.div(S - De, S + De);
      return a.toBytes(_);
    },
    toMontgomerySecret(E) {
      const S = H.secretKey;
      ce(E, S);
      const k = r(E.subarray(0, S));
      return f(k).subarray(0, S);
    }
  };
  return Object.freeze(H), Object.freeze(D), Object.freeze({
    keygen: Xd(L, b),
    getPublicKey: b,
    sign: x,
    verify: T,
    utils: D,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const a1 = /* @__PURE__ */ BigInt(0), Yi = /* @__PURE__ */ BigInt(1), Ku = /* @__PURE__ */ BigInt(2), c1 = /* @__PURE__ */ BigInt(5), d1 = /* @__PURE__ */ BigInt(8), no = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Fh = {
  p: no,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: d1,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function l1(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = no, a = e * e % o * e % o, c = xe(a, Ku, o) * a % o, d = xe(c, Yi, o) * e % o, l = xe(d, c1, o) * d % o, u = xe(l, t, o) * l % o, f = xe(u, n, o) * u % o, p = xe(f, r, o) * f % o, h = xe(p, i, o) * p % o, y = xe(h, i, o) * p % o, w = xe(y, t, o) * l % o;
  return { pow_p_5_8: xe(w, Ku, o) * e % o, b2: a };
}
function u1(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Jc = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function jh(e, t) {
  const n = no, r = $e(t * t * t, n), i = $e(r * r * t, n), o = l1(e * i).pow_p_5_8;
  let s = $e(e * r * o, n);
  const a = $e(t * s * s, n), c = s, d = $e(s * Jc, n), l = a === e, u = a === $e(-e, n), f = a === $e(-e * Jc, n);
  return l && (s = c), (u || f) && (s = d), ar(s, n) && (s = $e(-s, n)), { isValid: l || u, value: s };
}
const hr = /* @__PURE__ */ i1(Fh, { uvRatio: jh }), cr = hr.Fp, f1 = hr.Fn;
function p1(e) {
  return s1(hr, Zc, Object.assign({ adjustScalarBytes: u1, zip215: !0 }, e));
}
const At = /* @__PURE__ */ p1({}), Fu = Jc, h1 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), ju = (e) => jh(Yi, e), w1 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), y1 = (e) => cr.create(pi(e) & w1);
class ot extends o1 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new ot(hr.BASE);
  // prettier-ignore
  static ZERO = new ot(hr.ZERO);
  // prettier-ignore
  static Fp = cr;
  // prettier-ignore
  static Fn = f1;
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
    return new ot(hr.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof ot))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new ot(t);
  }
  static fromBytes(t) {
    Xt(t, 32);
    const { a: n, d: r } = Fh, i = no, o = (O) => cr.create(O), s = y1(t);
    if (!Kv(cr.toBytes(s), t) || ar(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(Yi + n * a), d = o(Yi - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = ju(o(f * u)), y = o(h * d), w = o(h * y * f);
    let b = o((s + s) * y);
    ar(b, i) && (b = o(-b));
    const g = o(c * w), x = o(b * g);
    if (!p || ar(x, i) || g === a1)
      throw new Error("invalid ristretto255 encoding 2");
    return new ot(new hr(b, g, Yi, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return ot.fromBytes(Md(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = no, s = (w) => cr.create(w), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = ju(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (ar(i * p, o)) {
      let w = s(n * Fu), b = s(t * Fu);
      t = w, n = b, h = s(u * h1);
    } else
      h = f;
    ar(t * p, o) && (n = s(-n));
    let y = s((r - n) * h);
    return ar(y, o) && (y = s(-y)), cr.toBytes(y);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => cr.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(ot.ZERO);
  }
}
Object.freeze(ot.BASE);
Object.freeze(ot.ZERO);
Object.freeze(ot.prototype);
Object.freeze(ot);
class Vu {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (bh(t), Xt(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Jt(i);
  }
  update(t) {
    return fi(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    fi(this), Dd(t, this), this.finished = !0;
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
const Qc = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Vu(t, n).update(r).digest());
  return e.create = (t, n) => new Vu(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const qu = (e, t) => (e + (e >= 0 ? t : -t) / Vh) / t;
function g1(e, t, n) {
  Ls("scalar", e, Mt, n);
  const [[r, i], [o, s]] = t, a = qu(s * e, n), c = qu(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Mt, f = l < Mt;
  u && (d = -d), f && (l = -l);
  const p = Zd(Math.ceil(Gd(n) / 2)) + Jn;
  if (d < Mt || d >= p || l < Mt || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function ed(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function lc(e, t) {
  Si(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return nr(n.lowS, "lowS"), nr(n.prehash, "prehash"), n.format !== void 0 && ed(n.format), n;
}
let m1 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const xt = {
  // asn.1 DER encoding utils
  Err: m1,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = xt;
      if (Cs(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Mo(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Mo(i.length / 2 | 128) : "";
      return Mo(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = xt;
      t = ce(t, void 0, "DER data");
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
      const { Err: t } = xt;
      if (qd(e), e < Mt)
        throw new t("integer: negative integers are not allowed");
      let n = Mo(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = xt;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return bo(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = xt, i = ce(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = xt, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(xt._tlv);
Object.freeze(xt._int);
Object.freeze(xt);
const Mt = /* @__PURE__ */ BigInt(0), Jn = /* @__PURE__ */ BigInt(1), Vh = /* @__PURE__ */ BigInt(2), Ko = /* @__PURE__ */ BigInt(3), b1 = /* @__PURE__ */ BigInt(4);
function v1(e, t = {}) {
  const n = Kh("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Si(t, {}, {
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
  const l = Wh(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(D, E, S) {
    if (d && E.is0())
      return Uint8Array.of(0);
    const { x: k, y: v } = E.toAffine(), _ = r.toBytes(k);
    if (nr(S, "isCompressed"), S) {
      u();
      const B = !r.isOdd(v);
      return wt(qh(B), _);
    } else
      return wt(Uint8Array.of(4), _, r.toBytes(v));
  }
  function p(D) {
    ce(D, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: S } = l, k = D.length, v = D[0], _ = D.subarray(1);
    if (d && k === 1 && v === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (k === E && (v === 2 || v === 3)) {
      const B = r.fromBytes(_);
      if (!r.isValid(B))
        throw new Error("bad point: is not on curve, wrong x");
      const A = w(B);
      let I;
      try {
        I = r.sqrt(A);
      } catch (N) {
        const F = N instanceof Error ? ": " + N.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + F);
      }
      u();
      const $ = r.isOdd(I);
      return (v & 1) === 1 !== $ && (I = r.neg(I)), { x: B, y: I };
    } else if (k === S && v === 4) {
      const B = r.BYTES, A = r.fromBytes(_.subarray(0, B)), I = r.fromBytes(_.subarray(B, B * 2));
      if (!b(A, I))
        throw new Error("bad point: is not on curve");
      return { x: A, y: I };
    } else
      throw new Error(`bad point: got length ${k}, expected compressed=${E} or uncompressed=${S}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, y = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(D) {
    const E = r.sqr(D), S = r.mul(E, D);
    return r.add(r.add(S, r.mul(D, o.a)), o.b);
  }
  function b(D, E) {
    const S = r.sqr(E), k = w(D);
    return r.eql(S, k);
  }
  if (!b(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const g = r.mul(r.pow(o.a, Ko), b1), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(g, x)))
    throw new Error("bad curve params: a or b");
  function O(D, E, S = !1) {
    if (!r.isValid(E) || S && r.is0(E))
      throw new Error(`bad point coordinate ${D}`);
    return E;
  }
  function T(D) {
    if (!(D instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function C(D) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return g1(D, c.basises, i.ORDER);
  }
  function H(D, E, S, k, v) {
    return S = new L(r.mul(S.X, D), S.Y, S.Z), E = Hs(k, E), S = Hs(v, S), E.add(S);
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
    constructor(E, S, k) {
      this.X = O("x", E), this.Y = O("y", S, !0), this.Z = O("z", k), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: S, y: k } = E || {};
      if (!E || !r.isValid(S) || !r.isValid(k))
        throw new Error("invalid affine point");
      if (E instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(S) && r.is0(k) ? L.ZERO : new L(S, k, r.ONE);
    }
    static fromBytes(E) {
      const S = L.fromAffine(y(ce(E, void 0, "point")));
      return S.assertValidity(), S;
    }
    static fromHex(E) {
      return L.fromBytes(Qe(E));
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
    precompute(E = 8, S = !0) {
      return U.createCache(this, E), S || this.multiply(Ko), this;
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
      const { x: S, y: k } = E.toAffine();
      if (!r.isValid(S) || !r.isValid(k))
        throw new Error("bad point: x or y not field elements");
      if (!b(S, k))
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
      T(E);
      const { X: S, Y: k, Z: v } = this, { X: _, Y: B, Z: A } = E, I = r.eql(r.mul(S, A), r.mul(_, v)), $ = r.eql(r.mul(k, A), r.mul(B, v));
      return I && $;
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
      const { a: E, b: S } = o, k = r.mul(S, Ko), { X: v, Y: _, Z: B } = this;
      let A = r.ZERO, I = r.ZERO, $ = r.ZERO, R = r.mul(v, v), N = r.mul(_, _), F = r.mul(B, B), z = r.mul(v, _);
      return z = r.add(z, z), $ = r.mul(v, B), $ = r.add($, $), A = r.mul(E, $), I = r.mul(k, F), I = r.add(A, I), A = r.sub(N, I), I = r.add(N, I), I = r.mul(A, I), A = r.mul(z, A), $ = r.mul(k, $), F = r.mul(E, F), z = r.sub(R, F), z = r.mul(E, z), z = r.add(z, $), $ = r.add(R, R), R = r.add($, R), R = r.add(R, F), R = r.mul(R, z), I = r.add(I, R), F = r.mul(_, B), F = r.add(F, F), R = r.mul(F, z), A = r.sub(A, R), $ = r.mul(F, N), $ = r.add($, $), $ = r.add($, $), new L(A, I, $);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      T(E);
      const { X: S, Y: k, Z: v } = this, { X: _, Y: B, Z: A } = E;
      let I = r.ZERO, $ = r.ZERO, R = r.ZERO;
      const N = o.a, F = r.mul(o.b, Ko);
      let z = r.mul(S, _), K = r.mul(k, B), j = r.mul(v, A), q = r.add(S, k), M = r.add(_, B);
      q = r.mul(q, M), M = r.add(z, K), q = r.sub(q, M), M = r.add(S, v);
      let W = r.add(_, A);
      return M = r.mul(M, W), W = r.add(z, j), M = r.sub(M, W), W = r.add(k, v), I = r.add(B, A), W = r.mul(W, I), I = r.add(K, j), W = r.sub(W, I), R = r.mul(N, M), I = r.mul(F, j), R = r.add(I, R), I = r.sub(K, R), R = r.add(K, R), $ = r.mul(I, R), K = r.add(z, z), K = r.add(K, z), j = r.mul(N, j), M = r.mul(F, M), K = r.add(K, j), j = r.sub(z, j), j = r.mul(N, j), M = r.add(M, j), z = r.mul(K, M), $ = r.add($, z), z = r.mul(W, M), I = r.mul(q, I), I = r.sub(I, z), z = r.mul(q, K), R = r.mul(W, R), R = r.add(R, z), new L(I, $, R);
    }
    subtract(E) {
      return T(E), this.add(E.negate());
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
      const { endo: S } = t;
      if (!i.isValidNot0(E))
        throw new RangeError("invalid scalar: out of range");
      let k, v;
      const _ = (B) => U.cached(this, B, (A) => Zi(L, A));
      if (S) {
        const { k1neg: B, k1: A, k2neg: I, k2: $ } = C(E), { p: R, f: N } = _(A), { p: F, f: z } = _($);
        v = N.add(z), k = H(S.beta, R, F, B, I);
      } else {
        const { p: B, f: A } = _(E);
        k = B, v = A;
      }
      return Zi(L, [k, v])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: S } = t, k = this, v = E;
      if (!i.isValid(v))
        throw new RangeError("invalid scalar: out of range");
      if (v === Mt || k.is0())
        return L.ZERO;
      if (v === Jn)
        return k;
      if (U.hasCache(this))
        return this.multiply(v);
      if (S) {
        const { k1neg: _, k1: B, k2neg: A, k2: I } = C(v), { p1: $, p2: R } = t1(L, k, B, I);
        return H(S.beta, $, R, _, A);
      } else
        return U.unsafe(k, v);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      const S = this;
      let k = E;
      const { X: v, Y: _, Z: B } = S;
      if (r.eql(B, r.ONE))
        return { x: v, y: _ };
      const A = S.is0();
      k == null && (k = A ? r.ONE : r.inv(B));
      const I = r.mul(v, k), $ = r.mul(_, k), R = r.mul(B, k);
      if (A)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(R, r.ONE))
        throw new Error("invZ was invalid");
      return { x: I, y: $ };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return s === Jn ? !0 : E ? E(L, this) : U.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return s === Jn ? this : E ? E(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Jn ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(E = !0) {
      return nr(E, "isCompressed"), this.assertValidity(), h(L, this, E);
    }
    toHex(E = !0) {
      return Y(this.toBytes(E));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const P = i.BITS, U = new Mh(L, t.endo ? Math.ceil(P / 2) : P);
  return P >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function qh(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Wh(e, t) {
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
function x1(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Vd : t.randomBytes, i = Object.assign(Wh(e.Fp, n), {
    seed: Math.max(Uh(n.ORDER), 16)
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
      const b = p.length;
      return h === !0 && b !== y || h === !1 && b !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p) {
    return p = p === void 0 ? r(i.seed) : p, Nh(ce(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: y, publicKeyUncompressed: w } = i, b = n._lengths;
    if (!jd(p))
      return;
    const g = ce(p, void 0, "key").length, x = g === y || g === w, O = g === h || !!b?.includes(g);
    if (!(x && O))
      return x;
  }
  function l(p, h, y = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(h) === !1)
      throw new Error("second arg must be public key");
    const w = n.fromBytes(p);
    return e.fromBytes(h).multiply(w).toBytes(y);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a
  }, f = Xd(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function k1(e, t, n = {}) {
  const r = t;
  bh(r), Si(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Vd : n.randomBytes, o = n.hmac === void 0 ? (v, _) => Qc(r, v, _) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = x1(e, n), y = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * Vh + Jn < s.ORDER;
  function b(v) {
    const _ = c >> Jn;
    return v > _;
  }
  function g(v, _) {
    if (!a.isValidNot0(_))
      throw new Error(`invalid signature ${v}: out of range 1..Point.Fn.ORDER`);
    return _;
  }
  function x() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function O(v, _) {
    ed(_);
    const B = h.signature, A = _ === "compact" ? B : _ === "recovered" ? B + 1 : void 0;
    return ce(v, A);
  }
  class T {
    r;
    s;
    recovery;
    constructor(_, B, A) {
      if (this.r = g("r", _), this.s = g("s", B), A != null) {
        if (x(), ![0, 1, 2, 3].includes(A))
          throw new Error("invalid recovery id");
        this.recovery = A;
      }
      Object.freeze(this);
    }
    static fromBytes(_, B = y.format) {
      O(_, B);
      let A;
      if (B === "der") {
        const { r: N, s: F } = xt.toSig(ce(_));
        return new T(N, F);
      }
      B === "recovered" && (A = _[0], B = "compact", _ = _.subarray(1));
      const I = h.signature / 2, $ = _.subarray(0, I), R = _.subarray(I, I * 2);
      return new T(a.fromBytes($), a.fromBytes(R), A);
    }
    static fromHex(_, B) {
      return this.fromBytes(Qe(_), B);
    }
    assertRecovery() {
      const { recovery: _ } = this;
      if (_ == null)
        throw new Error("invalid recovery id: must be present");
      return _;
    }
    addRecoveryBit(_) {
      return new T(this.r, this.s, _);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(_) {
      const { r: B, s: A } = this, I = this.assertRecovery(), $ = I === 2 || I === 3 ? B + c : B;
      if (!s.isValid($))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const R = s.toBytes($), N = e.fromBytes(wt(qh((I & 1) === 0), R)), F = a.inv($), z = H(ce(_, void 0, "msgHash")), K = a.create(-z * F), j = a.create(A * F), q = e.BASE.multiplyUnsafe(K).add(N.multiplyUnsafe(j));
      if (q.is0())
        throw new Error("invalid recovery: point at infinify");
      return q.assertValidity(), q;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return b(this.s);
    }
    toBytes(_ = y.format) {
      if (ed(_), _ === "der")
        return Qe(xt.hexFromSig(this));
      const { r: B, s: A } = this, I = a.toBytes(B), $ = a.toBytes(A);
      return _ === "recovered" ? (x(), wt(Uint8Array.of(this.assertRecovery()), I, $)) : wt(I, $);
    }
    toHex(_) {
      return Y(this.toBytes(_));
    }
  }
  Object.freeze(T.prototype), Object.freeze(T);
  const C = n.bits2int === void 0 ? function(_) {
    if (_.length > 8192)
      throw new Error("input is too large");
    const B = bo(_), A = _.length * 8 - d;
    return A > 0 ? B >> BigInt(A) : B;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(_) {
    return a.create(C(_));
  } : n.bits2int_modN, L = Zd(d);
  function P(v) {
    return Ls("num < 2^" + d, v, Mt, L), a.toBytes(v);
  }
  function U(v, _) {
    return ce(v, void 0, "message"), _ ? ce(r(v), void 0, "prehashed message") : v;
  }
  function D(v, _, B) {
    const { lowS: A, prehash: I, extraEntropy: $ } = lc(B, y);
    v = U(v, I);
    const R = H(v), N = a.fromBytes(_);
    if (!a.isValidNot0(N))
      throw new Error("invalid private key");
    const F = [P(N), P(R)];
    if ($ != null && $ !== !1) {
      const q = $ === !0 ? i(h.secretKey) : $;
      F.push(ce(q, void 0, "extraEntropy"));
    }
    const z = wt(...F), K = R;
    function j(q) {
      const M = C(q);
      if (!a.isValidNot0(M))
        return;
      const W = a.inv(M), G = e.BASE.multiply(M).toAffine(), ie = a.create(G.x);
      if (ie === Mt)
        return;
      const re = a.create(W * a.create(K + ie * N));
      if (re === Mt)
        return;
      let Se = (G.x === ie ? 0 : 2) | Number(G.y & Jn), tt = re;
      return A && b(re) && (tt = a.neg(re), Se ^= 1), new T(ie, tt, w ? void 0 : Se);
    }
    return { seed: z, k2sig: j };
  }
  function E(v, _, B = {}) {
    const { seed: A, k2sig: I } = D(v, _, B);
    return Vv(r.outputLen, a.BYTES, o)(A, I).toBytes(B.format);
  }
  function S(v, _, B, A = {}) {
    const { lowS: I, prehash: $, format: R } = lc(A, y);
    if (B = ce(B, void 0, "publicKey"), _ = U(_, $), !jd(v)) {
      const N = v instanceof T ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + N);
    }
    O(v, R);
    try {
      const N = T.fromBytes(v, R), F = e.fromBytes(B);
      if (I && N.hasHighS())
        return !1;
      const { r: z, s: K } = N, j = H(_), q = a.inv(K), M = a.create(j * q), W = a.create(z * q), G = e.BASE.multiplyUnsafe(M).add(F.multiplyUnsafe(W));
      return G.is0() ? !1 : a.create(G.x) === z;
    } catch {
      return !1;
    }
  }
  function k(v, _, B = {}) {
    const { prehash: A } = lc(B, y);
    return _ = U(_, A), T.fromBytes(v, "recovered").recoverPublicKey(_).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: E,
    verify: S,
    recoverPublicKey: k,
    Signature: T,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ba = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, E1 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, S1 = /* @__PURE__ */ BigInt(0), td = /* @__PURE__ */ BigInt(2);
function A1(e) {
  const t = Ba.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = xe(l, n, t) * l % t, f = xe(u, n, t) * l % t, p = xe(f, td, t) * d % t, h = xe(p, i, t) * p % t, y = xe(h, o, t) * h % t, w = xe(y, a, t) * y % t, b = xe(w, c, t) * w % t, g = xe(b, a, t) * y % t, x = xe(g, n, t) * l % t, O = xe(x, s, t) * h % t, T = xe(O, r, t) * d % t, C = xe(T, td, t);
  if (!Us.eql(Us.sqr(C), e))
    throw new Error("Cannot find square root");
  return C;
}
const Us = Ta(Ba.p, { sqrt: A1 }), $r = /* @__PURE__ */ v1(Ba, {
  Fp: Us,
  endo: E1
}), we = /* @__PURE__ */ k1($r, de), Wu = {};
function Ns(e, ...t) {
  let n = Wu[e];
  if (n === void 0) {
    const r = de(Fv(e));
    n = wt(r, r), Wu[e] = n;
  }
  return de(wt(n, ...t));
}
const Pa = (e) => e.toBytes(!0).slice(1), $a = (e) => e % td === S1;
function Gh(e) {
  const { Fn: t, BASE: n } = $r, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: $a(i.y) ? r : t.neg(r), bytes: Pa(i) };
}
function Zh(e) {
  const t = Us;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  $a(i) || (i = t.neg(i));
  const o = $r.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const ni = bo;
function Yh(...e) {
  return $r.Fn.create(ni(Ns("BIP0340/challenge", ...e)));
}
function Gu(e) {
  return Gh(e).bytes;
}
function _1(e, t, n = Kd(32)) {
  const { Fn: r, BASE: i } = $r, o = ce(e, void 0, "message"), { bytes: s, scalar: a } = Gh(t), c = ce(n, 32, "auxRand"), d = r.toBytes(a ^ ni(Ns("BIP0340/aux", c))), l = Ns("BIP0340/nonce", d, s, o), u = r.create(ni(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = $a(f.y) ? u : r.neg(u), h = Pa(f), y = Yh(h, s, o), w = new Uint8Array(64);
  if (w.set(h, 0), w.set(r.toBytes(r.create(p + y * a)), 32), !Xh(w, o, s))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function Xh(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = $r, s = ce(e, 64, "signature"), a = ce(t, void 0, "message"), c = ce(n, 32, "publicKey");
  try {
    const d = Zh(ni(c)), l = ni(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = ni(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Yh(i.toBytes(l), Pa(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y } = p.toAffine();
    return !(p.is0() || !$a(y) || h !== l);
  } catch {
    return !1;
  }
}
const qn = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Kd(48) : r, Nh(r, Ba.n));
  return Object.freeze({
    keygen: Xd(n, Gu),
    getPublicKey: Gu,
    sign: _1,
    verify: Xh,
    Point: $r,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: Ns,
      lift_x: Zh,
      pointToBytes: Pa
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), I1 = /* @__PURE__ */ Uint8Array.from([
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
]), Jh = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), T1 = Jh.map((e) => (9 * e + 5) % 16), Qh = /* @__PURE__ */ (() => {
  const n = [[Jh], [T1]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => I1[o]));
  return n;
})(), ew = Qh[0], tw = Qh[1], nw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), B1 = /* @__PURE__ */ ew.map((e, t) => e.map((n) => nw[t][n])), P1 = /* @__PURE__ */ tw.map((e, t) => e.map((n) => nw[t][n])), $1 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), O1 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Zu(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Fo = /* @__PURE__ */ new Uint32Array(16);
class R1 extends Fd {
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
      Fo[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = $1[p], w = O1[p], b = ew[p], g = tw[p], x = B1[p], O = P1[p];
      for (let T = 0; T < 16; T++) {
        const C = Uo(r + Zu(p, o, a, d) + Fo[b[T]] + y, x[T]) + u | 0;
        r = u, u = d, d = Uo(a, 10) | 0, a = o, o = C;
      }
      for (let T = 0; T < 16; T++) {
        const C = Uo(i + Zu(h, s, c, l) + Fo[g[T]] + w, O[T]) + f | 0;
        i = f, f = l, l = Uo(c, 10) | 0, c = s, s = C;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Jt(Fo);
  }
  destroy() {
    this.destroyed = !0, Jt(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Jd = /* @__PURE__ */ Ia(() => new R1()), C1 = BigInt(0), Ri = BigInt(1), L1 = BigInt(2), H1 = BigInt(7), U1 = BigInt(256), N1 = BigInt(113), rw = [], iw = [], ow = [];
for (let e = 0, t = Ri, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], rw.push(2 * (5 * r + n)), iw.push((e + 1) * (e + 2) / 2 % 64);
  let i = C1;
  for (let o = 0; o < 7; o++)
    t = (t << Ri ^ (t >> H1) * N1) % U1, t & L1 && (i ^= Ri << (Ri << BigInt(o)) - Ri);
  ow.push(i);
}
const sw = kh(ow, !0), D1 = sw[0], z1 = sw[1], Yu = (e, t, n) => n > 32 ? Iv(e, t, n) : Av(e, t, n), Xu = (e, t, n) => n > 32 ? Tv(e, t, n) : _v(e, t, n);
function M1(e, t = 24) {
  if (Yt(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Yu(d, l, 1) ^ n[a], f = Xu(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = iw[s], c = Yu(i, o, a), d = Xu(i, o, a), l = rw[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= D1[r], e[1] ^= z1[r];
  }
  Jt(n);
}
let K1 = class aw {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Yt(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = yv(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Pu(this.state32), M1(this.state32, this.rounds), Pu(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    fi(this), Xt(t);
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
    fi(this, !1), Xt(t), this.finish();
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
    return Yt(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Dd(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Jt(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new aw(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const F1 = (e, t, n, r = {}) => Ia(() => new K1(t, e, n), r), Ds = /* @__PURE__ */ F1(1, 136, 32), j1 = 1024 * 1024, cw = Object.getPrototypeOf(Uint8Array.prototype), V1 = Object.getOwnPropertyDescriptor(cw, Symbol.toStringTag).get, q1 = Object.getOwnPropertyDescriptor(cw, "byteLength").get, W1 = Uint8Array.prototype.set;
function dw(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > j1) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function lw(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  dw(Math.ceil((e.length - t) / 2));
}
function Qd(e) {
  if (typeof e == "string")
    return lw(e), Qe(e.startsWith("0x") ? e.slice(2) : e);
  if (V1.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = q1.call(e);
  dw(t);
  const n = new Uint8Array(t);
  return W1.call(n, e), n;
}
const zr = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Oa(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function nd(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function st(e, ...t) {
  if (!Oa(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function uw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  nd(e.outputLen), nd(e.blockLen);
}
function zs(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function G1(e, t) {
  st(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function rr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ri(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ht(e, t) {
  return e << 32 - t | e >>> t;
}
function jo(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const fw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Z1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function kr(e) {
  if (st(e), fw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Z1[e[n]];
  return t;
}
const on = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ju(e) {
  if (e >= on._0 && e <= on._9)
    return e - on._0;
  if (e >= on.A && e <= on.F)
    return e - (on.A - 10);
  if (e >= on.a && e <= on.f)
    return e - (on.a - 10);
}
function ro(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (fw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Ju(e.charCodeAt(o)), a = Ju(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function pw(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function el(e) {
  return typeof e == "string" && (e = pw(e)), st(e), e;
}
function pt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    st(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let hw = class {
};
function tl(e) {
  const t = (r) => e().update(el(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function ww(e = 32) {
  if (zr && typeof zr.getRandomValues == "function")
    return zr.getRandomValues(new Uint8Array(e));
  if (zr && typeof zr.randomBytes == "function")
    return Uint8Array.from(zr.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const nl = /* @__PURE__ */ BigInt(0), rd = /* @__PURE__ */ BigInt(1);
function Ms(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function wr(e, t, n = "") {
  const r = Oa(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function Vo(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function yw(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? nl : BigInt("0x" + e);
}
function Ra(e) {
  return yw(kr(e));
}
function gw(e) {
  return st(e), yw(kr(Uint8Array.from(e).reverse()));
}
function rl(e, t) {
  return ro(e.toString(16).padStart(t * 2, "0"));
}
function mw(e, t) {
  return rl(e, t).reverse();
}
function nt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = ro(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Oa(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const uc = (e) => typeof e == "bigint" && nl <= e;
function Y1(e, t, n) {
  return uc(e) && uc(t) && uc(n) && t <= e && e < n;
}
function X1(e, t, n, r) {
  if (!Y1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function bw(e) {
  let t;
  for (t = 0; e > nl; e >>= rd, t += 1)
    ;
  return t;
}
const vo = (e) => (rd << BigInt(e)) - rd;
function J1(e, t, n) {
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
      const y = o.slice();
      h.push(y), p += o.length;
    }
    return pt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let y;
    for (; !(y = h(u())); )
      l();
    return c(), y;
  };
}
function il(e, t, n = {}) {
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
function Qu(e) {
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
const rt = BigInt(0), et = BigInt(1), yr = /* @__PURE__ */ BigInt(2), vw = /* @__PURE__ */ BigInt(3), xw = /* @__PURE__ */ BigInt(4), kw = /* @__PURE__ */ BigInt(5), Q1 = /* @__PURE__ */ BigInt(7), Ew = /* @__PURE__ */ BigInt(8), ex = /* @__PURE__ */ BigInt(9), Sw = /* @__PURE__ */ BigInt(16);
function ft(e, t) {
  const n = e % t;
  return n >= rt ? n : t + n;
}
function dt(e, t, n) {
  let r = e;
  for (; t-- > rt; )
    r *= r, r %= n;
  return r;
}
function ef(e, t) {
  if (e === rt)
    throw new Error("invert: expected non-zero number");
  if (t <= rt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = ft(e, t), r = t, i = rt, o = et;
  for (; n !== rt; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== et)
    throw new Error("invert: does not exist");
  return ft(i, t);
}
function ol(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Aw(e, t) {
  const n = (e.ORDER + et) / xw, r = e.pow(t, n);
  return ol(e, r, t), r;
}
function tx(e, t) {
  const n = (e.ORDER - kw) / Ew, r = e.mul(t, yr), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, yr), i), a = e.mul(o, e.sub(s, e.ONE));
  return ol(e, a, t), a;
}
function nx(e) {
  const t = xo(e), n = _w(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Q1) / Sw;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const y = a.eql(a.sqr(l), c), w = a.cmov(d, l, y);
    return ol(a, w, c), w;
  };
}
function _w(e) {
  if (e < vw)
    throw new Error("sqrt is not defined for small field");
  let t = e - et, n = 0;
  for (; t % yr === rt; )
    t /= yr, n++;
  let r = yr;
  const i = xo(e);
  for (; tf(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Aw;
  let o = i.pow(r, t);
  const s = (t + et) / yr;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (tf(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, y = c.sqr(f);
      for (; !c.eql(y, c.ONE); )
        if (h++, y = c.sqr(y), h === l)
          throw new Error("Cannot find square root");
      const w = et << BigInt(l - h - 1), b = c.pow(u, w);
      l = h, u = c.sqr(b), f = c.mul(f, u), p = c.mul(p, b);
    }
    return p;
  };
}
function rx(e) {
  return e % xw === vw ? Aw : e % Ew === kw ? tx : e % Sw === ex ? nx(e) : _w(e);
}
const ix = [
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
function ox(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = ix.reduce((r, i) => (r[i] = "function", r), t);
  return il(e, n), e;
}
function sx(e, t, n) {
  if (n < rt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === rt)
    return e.ONE;
  if (n === et)
    return t;
  let r = e.ONE, i = t;
  for (; n > rt; )
    n & et && (r = e.mul(r, i)), i = e.sqr(i), n >>= et;
  return r;
}
function Iw(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function tf(e, t) {
  const n = (e.ORDER - et) / yr, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Tw(e, t) {
  t !== void 0 && nd(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function xo(e, t, n = !1, r = {}) {
  if (e <= rt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Tw(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: vo(c),
    ZERO: rt,
    ONE: et,
    allowedLengths: a,
    create: (f) => ft(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return rt <= f && f < e;
    },
    is0: (f) => f === rt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & et) === et,
    neg: (f) => ft(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => ft(f * f, e),
    add: (f, p) => ft(f + p, e),
    sub: (f, p) => ft(f - p, e),
    mul: (f, p) => ft(f * p, e),
    pow: (f, p) => sx(u, f, p),
    div: (f, p) => ft(f * ef(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => ef(f, e),
    sqrt: o || ((f) => (l || (l = rx(e)), l(u, f))),
    toBytes: (f) => n ? mw(f, d) : rl(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const y = new Uint8Array(d);
        y.set(f, n ? 0 : y.length - f.length), f = y;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? gw(f) : Ra(f);
      if (s && (h = ft(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Iw(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function Bw(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Pw(e) {
  const t = Bw(e);
  return t + Math.ceil(t / 2);
}
function ax(e, t, n = !1) {
  const r = e.length, i = Bw(t), o = Pw(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? gw(e) : Ra(e), a = ft(s, t - et) + et;
  return n ? mw(a, i) : rl(a, i);
}
function cx(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function dx(e, t, n) {
  return e & t ^ ~e & n;
}
function lx(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let sl = class extends hw {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ri(this.buffer);
  }
  update(t) {
    zs(this), t = el(t), st(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ri(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    zs(this), G1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, rr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    cx(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ri(t), c = this.outputLen;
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
const Hn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Ve = /* @__PURE__ */ Uint32Array.from([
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
]), qo = /* @__PURE__ */ BigInt(2 ** 32 - 1), nf = /* @__PURE__ */ BigInt(32);
function ux(e, t = !1) {
  return t ? { h: Number(e & qo), l: Number(e >> nf & qo) } : { h: Number(e >> nf & qo) | 0, l: Number(e & qo) | 0 };
}
function fx(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = ux(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const rf = (e, t, n) => e >>> n, of = (e, t, n) => e << 32 - n | t >>> n, Mr = (e, t, n) => e >>> n | t << 32 - n, Kr = (e, t, n) => e << 32 - n | t >>> n, Wo = (e, t, n) => e << 64 - n | t >>> n - 32, Go = (e, t, n) => e >>> n - 32 | t << 64 - n;
function sn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const px = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), hx = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, wx = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), yx = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, gx = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), mx = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, bx = /* @__PURE__ */ Uint32Array.from([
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
]), Un = /* @__PURE__ */ new Uint32Array(64);
let vx = class extends sl {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Hn[0] | 0, this.B = Hn[1] | 0, this.C = Hn[2] | 0, this.D = Hn[3] | 0, this.E = Hn[4] | 0, this.F = Hn[5] | 0, this.G = Hn[6] | 0, this.H = Hn[7] | 0;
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
      Un[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Un[u - 15], p = Un[u - 2], h = Ht(f, 7) ^ Ht(f, 18) ^ f >>> 3, y = Ht(p, 17) ^ Ht(p, 19) ^ p >>> 10;
      Un[u] = y + Un[u - 7] + h + Un[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ht(a, 6) ^ Ht(a, 11) ^ Ht(a, 25), p = l + f + dx(a, c, d) + bx[u] + Un[u] | 0, y = (Ht(r, 2) ^ Ht(r, 13) ^ Ht(r, 22)) + lx(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    rr(Un);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), rr(this.buffer);
  }
};
const $w = fx([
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
].map((e) => BigInt(e))), xx = $w[0], kx = $w[1], Nn = /* @__PURE__ */ new Uint32Array(80), Dn = /* @__PURE__ */ new Uint32Array(80);
let Ex = class extends sl {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = Ve[0] | 0, this.Al = Ve[1] | 0, this.Bh = Ve[2] | 0, this.Bl = Ve[3] | 0, this.Ch = Ve[4] | 0, this.Cl = Ve[5] | 0, this.Dh = Ve[6] | 0, this.Dl = Ve[7] | 0, this.Eh = Ve[8] | 0, this.El = Ve[9] | 0, this.Fh = Ve[10] | 0, this.Fl = Ve[11] | 0, this.Gh = Ve[12] | 0, this.Gl = Ve[13] | 0, this.Hh = Ve[14] | 0, this.Hl = Ve[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Nn[x] = t.getUint32(n), Dn[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const O = Nn[x - 15] | 0, T = Dn[x - 15] | 0, C = Mr(O, T, 1) ^ Mr(O, T, 8) ^ rf(O, T, 7), H = Kr(O, T, 1) ^ Kr(O, T, 8) ^ of(O, T, 7), L = Nn[x - 2] | 0, P = Dn[x - 2] | 0, U = Mr(L, P, 19) ^ Wo(L, P, 61) ^ rf(L, P, 6), D = Kr(L, P, 19) ^ Go(L, P, 61) ^ of(L, P, 6), E = wx(H, D, Dn[x - 7], Dn[x - 16]), S = yx(E, C, U, Nn[x - 7], Nn[x - 16]);
      Nn[x] = S | 0, Dn[x] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let x = 0; x < 80; x++) {
      const O = Mr(u, f, 14) ^ Mr(u, f, 18) ^ Wo(u, f, 41), T = Kr(u, f, 14) ^ Kr(u, f, 18) ^ Go(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = gx(g, T, H, kx[x], Dn[x]), P = mx(L, b, O, C, xx[x], Nn[x]), U = L | 0, D = Mr(r, i, 28) ^ Wo(r, i, 34) ^ Wo(r, i, 39), E = Kr(r, i, 28) ^ Go(r, i, 34) ^ Go(r, i, 39), S = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = sn(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = px(U, E, k);
      r = hx(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = sn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = sn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = sn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = sn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = sn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = sn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = sn(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = sn(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    rr(Nn, Dn);
  }
  destroy() {
    rr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const al = /* @__PURE__ */ tl(() => new vx()), sf = /* @__PURE__ */ tl(() => new Ex());
let Ow = class extends hw {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, uw(t);
    const r = el(n);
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
    this.oHash.update(o), rr(o);
  }
  update(t) {
    return zs(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    zs(this), st(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Ks = (e, t, n) => new Ow(e, t).update(n).digest();
Ks.create = (e, t) => new Ow(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const wi = BigInt(0), gr = BigInt(1);
function Fs(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function fc(e, t) {
  const n = Iw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Rw(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function pc(e, t) {
  Rw(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = vo(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function af(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += gr);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function Sx(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function Ax(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const hc = /* @__PURE__ */ new WeakMap(), Cw = /* @__PURE__ */ new WeakMap();
function wc(e) {
  return Cw.get(e) || 1;
}
function cf(e) {
  if (e !== wi)
    throw new Error("invalid wNAF");
}
class _x {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > wi; )
      n & gr && (r = r.add(i)), i = i.double(), n >>= gr;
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
    const { windows: r, windowSize: i } = pc(n, this.bits), o = [];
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
    const s = pc(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = af(r, a, s);
      r = c, l ? o = o.add(Fs(f, n[p])) : i = i.add(Fs(u, n[d]));
    }
    return cf(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = pc(t, this.bits);
    for (let s = 0; s < o.windows && r !== wi; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = af(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return cf(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = hc.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), hc.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = wc(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = wc(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Rw(n, this.bits), Cw.set(t, n), hc.delete(t);
  }
  hasCache(t) {
    return wc(t) !== 1;
  }
}
function Ix(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > wi || r > wi; )
    n & gr && (o = o.add(i)), r & gr && (s = s.add(i)), i = i.double(), n >>= gr, r >>= gr;
  return { p1: o, p2: s };
}
function Tx(e, t, n, r) {
  Sx(n, e), Ax(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = bw(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = vo(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
  let f = s;
  for (let p = u; p >= 0; p -= c) {
    l.fill(s);
    for (let y = 0; y < o; y++) {
      const w = r[y], b = Number(w >> BigInt(p) & d);
      l[b] = l[b].add(n[y]);
    }
    let h = s;
    for (let y = l.length - 1, w = s; y > 0; y--)
      w = w.add(l[y]), h = h.add(w);
    if (f = f.add(h), p !== 0)
      for (let y = 0; y < c; y++)
        f = f.double();
  }
  return f;
}
function df(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return ox(t), t;
  } else
    return xo(e, { isLE: n });
}
function Bx(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > wi))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = df(t.p, n.Fp, r), o = df(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const lf = (e, t) => (e + (e >= 0 ? t : -t) / Lw) / t;
function Px(e, t, n) {
  const [[r, i], [o, s]] = t, a = lf(s * e, n), c = lf(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < pn, f = l < pn;
  u && (d = -d), f && (l = -l);
  const p = vo(Math.ceil(bw(n) / 2)) + ii;
  if (d < pn || d >= p || l < pn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function id(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function yc(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Ms(n.lowS, "lowS"), Ms(n.prehash, "prehash"), n.format !== void 0 && id(n.format), n;
}
class $x extends Error {
  constructor(t = "") {
    super(t);
  }
}
const un = {
  // asn.1 DER encoding utils
  Err: $x,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = un;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Vo(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Vo(i.length / 2 | 128) : "";
      return Vo(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = un;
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
      const { Err: t } = un;
      if (e < pn)
        throw new t("integer: negative integers are not allowed");
      let n = Vo(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = un;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Ra(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = un, i = nt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = un, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, pn = BigInt(0), ii = BigInt(1), Lw = BigInt(2), Zo = BigInt(3), Ox = BigInt(4);
function Yr(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = nt("private key", t);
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
function Rx(e, t = {}) {
  const n = Bx("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  il(t, {}, {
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
  const d = Uw(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(E, S, k) {
    const { x: v, y: _ } = S.toAffine(), B = r.toBytes(v);
    if (Ms(k, "isCompressed"), k) {
      l();
      const A = !r.isOdd(_);
      return pt(Hw(A), B);
    } else
      return pt(Uint8Array.of(4), B, r.toBytes(_));
  }
  function f(E) {
    wr(E, void 0, "Point");
    const { publicKey: S, publicKeyUncompressed: k } = d, v = E.length, _ = E[0], B = E.subarray(1);
    if (v === S && (_ === 2 || _ === 3)) {
      const A = r.fromBytes(B);
      if (!r.isValid(A))
        throw new Error("bad point: is not on curve, wrong x");
      const I = y(A);
      let $;
      try {
        $ = r.sqrt(I);
      } catch (F) {
        const z = F instanceof Error ? ": " + F.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      l();
      const R = r.isOdd($);
      return (_ & 1) === 1 !== R && ($ = r.neg($)), { x: A, y: $ };
    } else if (v === k && _ === 4) {
      const A = r.BYTES, I = r.fromBytes(B.subarray(0, A)), $ = r.fromBytes(B.subarray(A, A * 2));
      if (!w(I, $))
        throw new Error("bad point: is not on curve");
      return { x: I, y: $ };
    } else
      throw new Error(`bad point: got length ${v}, expected compressed=${S} or uncompressed=${k}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function y(E) {
    const S = r.sqr(E), k = r.mul(S, E);
    return r.add(r.add(k, r.mul(E, o.a)), o.b);
  }
  function w(E, S) {
    const k = r.sqr(S), v = y(E);
    return r.eql(k, v);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const b = r.mul(r.pow(o.a, Zo), Ox), g = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(b, g)))
    throw new Error("bad curve params: a or b");
  function x(E, S, k = !1) {
    if (!r.isValid(S) || k && r.is0(S))
      throw new Error(`bad point coordinate ${E}`);
    return S;
  }
  function O(E) {
    if (!(E instanceof P))
      throw new Error("ProjectivePoint expected");
  }
  function T(E) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return Px(E, c.basises, i.ORDER);
  }
  const C = Qu((E, S) => {
    const { X: k, Y: v, Z: _ } = E;
    if (r.eql(_, r.ONE))
      return { x: k, y: v };
    const B = E.is0();
    S == null && (S = B ? r.ONE : r.inv(_));
    const A = r.mul(k, S), I = r.mul(v, S), $ = r.mul(_, S);
    if (B)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql($, r.ONE))
      throw new Error("invZ was invalid");
    return { x: A, y: I };
  }), H = Qu((E) => {
    if (E.is0()) {
      if (t.allowInfinityPoint && !r.is0(E.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: S, y: k } = E.toAffine();
    if (!r.isValid(S) || !r.isValid(k))
      throw new Error("bad point: x or y not field elements");
    if (!w(S, k))
      throw new Error("bad point: equation left != right");
    if (!E.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(E, S, k, v, _) {
    return k = new P(r.mul(k.X, E), k.Y, k.Z), S = Fs(v, S), k = Fs(_, k), S.add(k);
  }
  class P {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(S, k, v) {
      this.X = x("x", S), this.Y = x("y", k, !0), this.Z = x("z", v), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(S) {
      const { x: k, y: v } = S || {};
      if (!S || !r.isValid(k) || !r.isValid(v))
        throw new Error("invalid affine point");
      if (S instanceof P)
        throw new Error("projective point not allowed");
      return r.is0(k) && r.is0(v) ? P.ZERO : new P(k, v, r.ONE);
    }
    static fromBytes(S) {
      const k = P.fromAffine(h(wr(S, void 0, "point")));
      return k.assertValidity(), k;
    }
    static fromHex(S) {
      return P.fromBytes(nt("pointHex", S));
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
    precompute(S = 8, k = !0) {
      return D.createCache(this, S), k || this.multiply(Zo), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      H(this);
    }
    hasEvenY() {
      const { y: S } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(S);
    }
    /** Compare one point to another. */
    equals(S) {
      O(S);
      const { X: k, Y: v, Z: _ } = this, { X: B, Y: A, Z: I } = S, $ = r.eql(r.mul(k, I), r.mul(B, _)), R = r.eql(r.mul(v, I), r.mul(A, _));
      return $ && R;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new P(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: S, b: k } = o, v = r.mul(k, Zo), { X: _, Y: B, Z: A } = this;
      let I = r.ZERO, $ = r.ZERO, R = r.ZERO, N = r.mul(_, _), F = r.mul(B, B), z = r.mul(A, A), K = r.mul(_, B);
      return K = r.add(K, K), R = r.mul(_, A), R = r.add(R, R), I = r.mul(S, R), $ = r.mul(v, z), $ = r.add(I, $), I = r.sub(F, $), $ = r.add(F, $), $ = r.mul(I, $), I = r.mul(K, I), R = r.mul(v, R), z = r.mul(S, z), K = r.sub(N, z), K = r.mul(S, K), K = r.add(K, R), R = r.add(N, N), N = r.add(R, N), N = r.add(N, z), N = r.mul(N, K), $ = r.add($, N), z = r.mul(B, A), z = r.add(z, z), N = r.mul(z, K), I = r.sub(I, N), R = r.mul(z, F), R = r.add(R, R), R = r.add(R, R), new P(I, $, R);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(S) {
      O(S);
      const { X: k, Y: v, Z: _ } = this, { X: B, Y: A, Z: I } = S;
      let $ = r.ZERO, R = r.ZERO, N = r.ZERO;
      const F = o.a, z = r.mul(o.b, Zo);
      let K = r.mul(k, B), j = r.mul(v, A), q = r.mul(_, I), M = r.add(k, v), W = r.add(B, A);
      M = r.mul(M, W), W = r.add(K, j), M = r.sub(M, W), W = r.add(k, _);
      let G = r.add(B, I);
      return W = r.mul(W, G), G = r.add(K, q), W = r.sub(W, G), G = r.add(v, _), $ = r.add(A, I), G = r.mul(G, $), $ = r.add(j, q), G = r.sub(G, $), N = r.mul(F, W), $ = r.mul(z, q), N = r.add($, N), $ = r.sub(j, N), N = r.add(j, N), R = r.mul($, N), j = r.add(K, K), j = r.add(j, K), q = r.mul(F, q), W = r.mul(z, W), j = r.add(j, q), q = r.sub(K, q), q = r.mul(F, q), W = r.add(W, q), K = r.mul(j, W), R = r.add(R, K), K = r.mul(G, W), $ = r.mul(M, $), $ = r.sub($, K), K = r.mul(M, j), N = r.mul(G, N), N = r.add(N, K), new P($, R, N);
    }
    subtract(S) {
      return this.add(S.negate());
    }
    is0() {
      return this.equals(P.ZERO);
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
    multiply(S) {
      const { endo: k } = t;
      if (!i.isValidNot0(S))
        throw new Error("invalid scalar: out of range");
      let v, _;
      const B = (A) => D.cached(this, A, (I) => fc(P, I));
      if (k) {
        const { k1neg: A, k1: I, k2neg: $, k2: R } = T(S), { p: N, f: F } = B(I), { p: z, f: K } = B(R);
        _ = F.add(K), v = L(k.beta, N, z, A, $);
      } else {
        const { p: A, f: I } = B(S);
        v = A, _ = I;
      }
      return fc(P, [v, _])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(S) {
      const { endo: k } = t, v = this;
      if (!i.isValid(S))
        throw new Error("invalid scalar: out of range");
      if (S === pn || v.is0())
        return P.ZERO;
      if (S === ii)
        return v;
      if (D.hasCache(this))
        return this.multiply(S);
      if (k) {
        const { k1neg: _, k1: B, k2neg: A, k2: I } = T(S), { p1: $, p2: R } = Ix(P, v, B, I);
        return L(k.beta, $, R, _, A);
      } else
        return D.unsafe(v, S);
    }
    multiplyAndAddUnsafe(S, k, v) {
      const _ = this.multiplyUnsafe(k).add(S.multiplyUnsafe(v));
      return _.is0() ? void 0 : _;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(S) {
      return C(this, S);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: S } = t;
      return s === ii ? !0 : S ? S(P, this) : D.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: S } = t;
      return s === ii ? this : S ? S(P, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(S = !0) {
      return Ms(S, "isCompressed"), this.assertValidity(), p(P, this, S);
    }
    toHex(S = !0) {
      return kr(this.toBytes(S));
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
    toRawBytes(S = !0) {
      return this.toBytes(S);
    }
    _setWindowSize(S) {
      this.precompute(S);
    }
    static normalizeZ(S) {
      return fc(P, S);
    }
    static msm(S, k) {
      return Tx(P, i, S, k);
    }
    static fromPrivateKey(S) {
      return P.BASE.multiply(Yr(i, S));
    }
  }
  P.BASE = new P(o.Gx, o.Gy, r.ONE), P.ZERO = new P(r.ZERO, r.ONE, r.ZERO), P.Fp = r, P.Fn = i;
  const U = i.BITS, D = new _x(P, t.endo ? Math.ceil(U / 2) : U);
  return P.BASE.precompute(8), P;
}
function Hw(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Uw(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function Cx(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || ww, i = Object.assign(Uw(e.Fp, n), { seed: Pw(n.ORDER) });
  function o(p) {
    try {
      return !!Yr(n, p);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: y, publicKeyUncompressed: w } = i;
    try {
      const b = p.length;
      return h === !0 && b !== y || h === !1 && b !== w ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p = r(i.seed)) {
    return ax(wr(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Yr(n, p)).toBytes(h);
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
    const { secretKey: h, publicKey: y, publicKeyUncompressed: w } = i;
    if (n.allowedLengths || h === y)
      return;
    const b = nt("key", p).length;
    return b === y || b === w;
  }
  function u(p, h, y = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const w = Yr(n, p);
    return e.fromHex(h).multiply(w).toBytes(y);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Yr(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function Lx(e, t, n = {}) {
  uw(t), il(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || ww, i = n.hmac || ((k, ...v) => Ks(t, k, pt(...v))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = Cx(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, y = "compact";
  function w(k) {
    const v = a >> ii;
    return k > v;
  }
  function b(k, v) {
    if (!s.isValidNot0(v))
      throw new Error(`invalid signature ${k}: out of range 1..Point.Fn.ORDER`);
    return v;
  }
  function g(k, v) {
    id(v);
    const _ = p.signature, B = v === "compact" ? _ : v === "recovered" ? _ + 1 : void 0;
    return wr(k, B, `${v} signature`);
  }
  class x {
    constructor(v, _, B) {
      this.r = b("r", v), this.s = b("s", _), B != null && (this.recovery = B), Object.freeze(this);
    }
    static fromBytes(v, _ = y) {
      g(v, _);
      let B;
      if (_ === "der") {
        const { r: R, s: N } = un.toSig(wr(v));
        return new x(R, N);
      }
      _ === "recovered" && (B = v[0], _ = "compact", v = v.subarray(1));
      const A = s.BYTES, I = v.subarray(0, A), $ = v.subarray(A, A * 2);
      return new x(s.fromBytes(I), s.fromBytes($), B);
    }
    static fromHex(v, _) {
      return this.fromBytes(ro(v), _);
    }
    addRecoveryBit(v) {
      return new x(this.r, this.s, v);
    }
    recoverPublicKey(v) {
      const _ = o.ORDER, { r: B, s: A, recovery: I } = this;
      if (I == null || ![0, 1, 2, 3].includes(I))
        throw new Error("recovery id invalid");
      if (a * Lw < _ && I > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const R = I === 2 || I === 3 ? B + a : B;
      if (!o.isValid(R))
        throw new Error("recovery id 2 or 3 invalid");
      const N = o.toBytes(R), F = e.fromBytes(pt(Hw((I & 1) === 0), N)), z = s.inv(R), K = T(nt("msgHash", v)), j = s.create(-K * z), q = s.create(A * z), M = e.BASE.multiplyUnsafe(j).add(F.multiplyUnsafe(q));
      if (M.is0())
        throw new Error("point at infinify");
      return M.assertValidity(), M;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(v = y) {
      if (id(v), v === "der")
        return ro(un.hexFromSig(this));
      const _ = s.toBytes(this.r), B = s.toBytes(this.s);
      if (v === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return pt(Uint8Array.of(this.recovery), _, B);
      }
      return pt(_, B);
    }
    toHex(v) {
      return kr(this.toBytes(v));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(v) {
      return x.fromBytes(nt("sig", v), "compact");
    }
    static fromDER(v) {
      return x.fromBytes(nt("sig", v), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return kr(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return kr(this.toBytes("compact"));
    }
  }
  const O = n.bits2int || function(v) {
    if (v.length > 8192)
      throw new Error("input is too large");
    const _ = Ra(v), B = v.length * 8 - c;
    return B > 0 ? _ >> BigInt(B) : _;
  }, T = n.bits2int_modN || function(v) {
    return s.create(O(v));
  }, C = vo(c);
  function H(k) {
    return X1("num < 2^" + c, k, pn, C), s.toBytes(k);
  }
  function L(k, v) {
    return wr(k, void 0, "message"), v ? wr(t(k), void 0, "prehashed message") : k;
  }
  function P(k, v, _) {
    if (["recovered", "canonical"].some((j) => j in _))
      throw new Error("sign() legacy options not supported");
    const { lowS: B, prehash: A, extraEntropy: I } = yc(_, h);
    k = L(k, A);
    const $ = T(k), R = Yr(s, v), N = [H(R), H($)];
    if (I != null && I !== !1) {
      const j = I === !0 ? r(p.secretKey) : I;
      N.push(nt("extraEntropy", j));
    }
    const F = pt(...N), z = $;
    function K(j) {
      const q = O(j);
      if (!s.isValidNot0(q))
        return;
      const M = s.inv(q), W = e.BASE.multiply(q).toAffine(), G = s.create(W.x);
      if (G === pn)
        return;
      const ie = s.create(M * s.create(z + G * R));
      if (ie === pn)
        return;
      let re = (W.x === G ? 0 : 2) | Number(W.y & ii), Se = ie;
      return B && w(ie) && (Se = s.neg(ie), re ^= 1), new x(G, Se, re);
    }
    return { seed: F, k2sig: K };
  }
  function U(k, v, _ = {}) {
    k = nt("message", k);
    const { seed: B, k2sig: A } = P(k, v, _);
    return J1(t.outputLen, s.BYTES, i)(B, A);
  }
  function D(k) {
    let v;
    const _ = typeof k == "string" || Oa(k), B = !_ && k !== null && typeof k == "object" && typeof k.r == "bigint" && typeof k.s == "bigint";
    if (!_ && !B)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (B)
      v = new x(k.r, k.s);
    else if (_) {
      try {
        v = x.fromBytes(nt("sig", k), "der");
      } catch (A) {
        if (!(A instanceof un.Err))
          throw A;
      }
      if (!v)
        try {
          v = x.fromBytes(nt("sig", k), "compact");
        } catch {
          return !1;
        }
    }
    return v || !1;
  }
  function E(k, v, _, B = {}) {
    const { lowS: A, prehash: I, format: $ } = yc(B, h);
    if (_ = nt("publicKey", _), v = L(nt("message", v), I), "strict" in B)
      throw new Error("options.strict was renamed to lowS");
    const R = $ === void 0 ? D(k) : x.fromBytes(nt("sig", k), $);
    if (R === !1)
      return !1;
    try {
      const N = e.fromBytes(_);
      if (A && R.hasHighS())
        return !1;
      const { r: F, s: z } = R, K = T(v), j = s.inv(z), q = s.create(K * j), M = s.create(F * j), W = e.BASE.multiplyUnsafe(q).add(N.multiplyUnsafe(M));
      return W.is0() ? !1 : s.create(W.x) === F;
    } catch {
      return !1;
    }
  }
  function S(k, v, _ = {}) {
    const { prehash: B } = yc(_, h);
    return v = L(v, B), x.fromBytes(k, "recovered").recoverPublicKey(v).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: U,
    verify: E,
    recoverPublicKey: S,
    Signature: x,
    hash: t
  });
}
function Hx(e) {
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
  const i = xo(t.n, {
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
function Ux(e) {
  const { CURVE: t, curveOpts: n } = Hx(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function Nx(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Tw(n.Fn.ORDER, n.Fn.BITS))
  });
}
function Dx(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = Ux(e), o = Rx(t, n), s = Lx(o, r, i);
  return Nx(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function zx(e, t) {
  const n = (r) => Dx({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const cl = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, Mx = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, uf = /* @__PURE__ */ BigInt(2);
function Kx(e) {
  const t = cl.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = dt(l, n, t) * l % t, f = dt(u, n, t) * l % t, p = dt(f, uf, t) * d % t, h = dt(p, i, t) * p % t, y = dt(h, o, t) * h % t, w = dt(y, a, t) * y % t, b = dt(w, c, t) * w % t, g = dt(b, a, t) * y % t, x = dt(g, n, t) * l % t, O = dt(x, s, t) * h % t, T = dt(O, r, t) * d % t, C = dt(T, uf, t);
  if (!od.eql(od.sqr(C), e))
    throw new Error("Cannot find square root");
  return C;
}
const od = xo(cl.p, { sqrt: Kx }), dn = zx({ ...cl, Fp: od, lowS: !0, endo: Mx }, al), Fx = /* @__PURE__ */ Uint8Array.from([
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
]), Nw = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), jx = Nw.map((e) => (9 * e + 5) % 16), Dw = /* @__PURE__ */ (() => {
  const n = [[Nw], [jx]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => Fx[o]));
  return n;
})(), zw = Dw[0], Mw = Dw[1], Kw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Vx = /* @__PURE__ */ zw.map((e, t) => e.map((n) => Kw[t][n])), qx = /* @__PURE__ */ Mw.map((e, t) => e.map((n) => Kw[t][n])), Wx = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Gx = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function ff(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Yo = /* @__PURE__ */ new Uint32Array(16);
class Zx extends sl {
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
      Yo[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = Wx[p], w = Gx[p], b = zw[p], g = Mw[p], x = Vx[p], O = qx[p];
      for (let T = 0; T < 16; T++) {
        const C = jo(r + ff(p, o, a, d) + Yo[b[T]] + y, x[T]) + u | 0;
        r = u, u = d, d = jo(a, 10) | 0, a = o, o = C;
      }
      for (let T = 0; T < 16; T++) {
        const C = jo(i + ff(h, s, c, l) + Yo[g[T]] + w, O[T]) + f | 0;
        i = f, f = l, l = jo(c, 10) | 0, c = s, s = C;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    rr(Yo);
  }
  destroy() {
    this.destroyed = !0, rr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Yx = /* @__PURE__ */ tl(() => new Zx());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function io(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Fw(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function jw(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function yi(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function Ai(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function js(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function Vs(e, t) {
  if (!Fw(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function dl(e, t) {
  if (!Fw(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function Ca(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function ll(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  Vs("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (js(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (js(i), i.map((o) => {
      yi("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function ul(e = "") {
  return yi("join", e), {
    encode: (t) => (Vs("join.decode", t), t.join(e)),
    decode: (t) => (yi("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function Xx(e, t = "=") {
  return Ai(e), yi("padding", t), {
    encode(n) {
      for (Vs("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      Vs("padding.decode", n);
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
function sd(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (js(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (Ai(a), a < 0 || a >= t)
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
const Vw = (e, t) => t === 0 ? e : Vw(t, e % t), qs = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - Vw(e, t)), ks = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function Ws(e, t, n, r) {
  if (js(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ qs(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ qs(t, n)}`);
  let i = 0, o = 0;
  const s = ks[t], a = ks[n] - 1, c = [];
  for (const d of e) {
    if (Ai(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = ks[o];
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
function qw(e) {
  Ai(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!io(n))
        throw new Error("radix.encode input should be Uint8Array");
      return sd(Array.from(n), t, e);
    },
    decode: (n) => (dl("radix.decode", n), Uint8Array.from(sd(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function Ww(e, t = !1) {
  if (Ai(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ qs(8, e) > 32 || /* @__PURE__ */ qs(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!io(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return Ws(Array.from(n), 8, e, !t);
    },
    decode: (n) => (dl("radix2.decode", n), Uint8Array.from(Ws(n, e, 8, t)))
  };
}
function pf(e) {
  return jw(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Gw(e, t) {
  return Ai(e), jw(t), {
    encode(n) {
      if (!io(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!io(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Xo = {
  alphabet: ll,
  chain: Ca,
  checksum: Gw,
  convertRadix: sd,
  convertRadix2: Ws,
  radix: qw,
  radix2: Ww,
  join: ul,
  padding: Xx
}, Jx = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ Ca(/* @__PURE__ */ qw(58), /* @__PURE__ */ ll(e), /* @__PURE__ */ ul("")), Zw = /* @__PURE__ */ Jx("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Yw = (e) => /* @__PURE__ */ Ca(Gw(4, (t) => e(e(t))), Zw), Qx = Yw, ad = /* @__PURE__ */ Ca(/* @__PURE__ */ ll("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ ul("")), hf = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Ci(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < hf.length; r++)
    (t >> r & 1) === 1 && (n ^= hf[r]);
  return n;
}
function wf(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Ci(i) ^ s >> 5;
  }
  i = Ci(i);
  for (let o = 0; o < r; o++)
    i = Ci(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Ci(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Ci(i);
  return i ^= n, ad.encode(Ws([i % ks[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function Xw(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ Ww(5), r = n.decode, i = n.encode, o = pf(r);
  function s(u, f, p = 90) {
    yi("bech32.encode prefix", u), io(f) && (f = Array.from(f)), dl("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const y = h + 7 + f.length;
    if (p !== !1 && y > p)
      throw new TypeError(`Length ${y} exceeds limit ${p}`);
    const w = u.toLowerCase(), b = wf(w, f, t);
    return `${w}1${ad.encode(f)}${b}`;
  }
  function a(u, f = 90) {
    yi("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const h = u.toLowerCase();
    if (u !== h && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const y = h.lastIndexOf("1");
    if (y === 0 || y === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const w = h.slice(0, y), b = h.slice(y + 1);
    if (b.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const g = ad.decode(b).slice(0, -6), x = wf(w, g, t);
    if (!b.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: w, words: g };
  }
  const c = pf(a);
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
const yf = /* @__PURE__ */ Xw("bech32"), gf = /* @__PURE__ */ Xw("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Jo = dn.ProjectivePoint, gc = Yw(al);
function mf(e) {
  st(e);
  const t = e.length === 0 ? "0" : kr(e);
  return BigInt("0x" + t);
}
function e2(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return ro(e.toString(16).padStart(64, "0"));
}
const t2 = pw("Bitcoin seed"), mc = { private: 76066276, public: 76067358 }, bc = 2147483648, n2 = (e) => Yx(al(e)), r2 = (e) => ri(e).getUint32(0, !1), Qo = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return ri(t).setUint32(0, e, !1), t;
};
class Gn {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return r2(this.pubHash);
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
    return gc.encode(this.serialize(this.versions.private, pt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return gc.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = mc) {
    if (st(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = Ks(sf, t2, t);
    return new Gn({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = mc) {
    const r = gc.decode(t), i = ri(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Gn({ ...s, privateKey: a.slice(1) }) : new Gn({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Gn.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || mc, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!dn.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : mf(t.privateKey), this.privKeyBytes = e2(this.privKey), this.pubKey = dn.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = Jo.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = n2(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= bc)
        throw new Error("Invalid index");
      o[2] === "'" && (a += bc), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = Qo(t);
    if (t >= bc) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = pt(new Uint8Array([0]), a, n);
    } else
      n = pt(this.pubKey, n);
    const r = Ks(sf, this.chainCode, n), i = mf(r.slice(0, 32)), o = r.slice(32);
    if (!dn.utils.isValidPrivateKey(i))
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
        const a = ft(this.privKey + i, dn.CURVE.n);
        if (!dn.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = Jo.fromHex(this.pubKey).add(Jo.fromPrivateKey(i));
        if (a.equals(Jo.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Gn(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return st(t, 32), dn.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (st(t, 32), st(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = dn.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return dn.verify(r, t, this.publicKey);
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
    return st(n, 33), pt(Qo(t), new Uint8Array([this.depth]), Qo(this.parentFingerprint), Qo(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function i2(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Xi(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function _i(e, ...t) {
  if (!i2(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Jw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Xi(e.outputLen), Xi(e.blockLen);
}
function Gs(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function o2(e, t) {
  _i(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function _r(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Es(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ut(e, t) {
  return e << 32 - t | e >>> t;
}
function Qw(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function fl(e) {
  return typeof e == "string" && (e = Qw(e)), _i(e), e;
}
function bf(e) {
  return typeof e == "string" && (e = Qw(e)), _i(e), e;
}
function s2(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let ey = class {
};
function ty(e) {
  const t = (r) => e().update(fl(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class ny extends ey {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Jw(t);
    const r = fl(n);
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
    this.oHash.update(o), _r(o);
  }
  update(t) {
    return Gs(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Gs(this), _i(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ry = (e, t, n) => new ny(e, t).update(n).digest();
ry.create = (e, t) => new ny(e, t);
function a2(e, t, n, r) {
  Jw(e);
  const i = s2({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Xi(o), Xi(s), Xi(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = bf(t), d = bf(n), l = new Uint8Array(s), u = ry.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function c2(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), _r(i), n;
}
function d2(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = a2(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Es(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const y = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), y.set(f.subarray(0, y.length));
    for (let w = 1; w < i; w++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let b = 0; b < y.length; b++)
        y[b] ^= f[b];
    }
  }
  return c2(a, c, s, d, f);
}
function l2(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function u2(e, t, n) {
  return e & t ^ ~e & n;
}
function f2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let iy = class extends ey {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Es(this.buffer);
  }
  update(t) {
    Gs(this), t = fl(t), _i(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Es(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Gs(this), o2(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, _r(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    l2(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Es(t), c = this.outputLen;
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
const zn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), qe = /* @__PURE__ */ Uint32Array.from([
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
]), es = /* @__PURE__ */ BigInt(2 ** 32 - 1), vf = /* @__PURE__ */ BigInt(32);
function p2(e, t = !1) {
  return t ? { h: Number(e & es), l: Number(e >> vf & es) } : { h: Number(e >> vf & es) | 0, l: Number(e & es) | 0 };
}
function h2(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = p2(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const xf = (e, t, n) => e >>> n, kf = (e, t, n) => e << 32 - n | t >>> n, Fr = (e, t, n) => e >>> n | t << 32 - n, jr = (e, t, n) => e << 32 - n | t >>> n, ts = (e, t, n) => e << 64 - n | t >>> n - 32, ns = (e, t, n) => e >>> n - 32 | t << 64 - n;
function an(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const w2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), y2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, g2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), m2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, b2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), v2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, x2 = /* @__PURE__ */ Uint32Array.from([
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
]), Mn = /* @__PURE__ */ new Uint32Array(64);
let k2 = class extends iy {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = zn[0] | 0, this.B = zn[1] | 0, this.C = zn[2] | 0, this.D = zn[3] | 0, this.E = zn[4] | 0, this.F = zn[5] | 0, this.G = zn[6] | 0, this.H = zn[7] | 0;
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
      Mn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Mn[u - 15], p = Mn[u - 2], h = Ut(f, 7) ^ Ut(f, 18) ^ f >>> 3, y = Ut(p, 17) ^ Ut(p, 19) ^ p >>> 10;
      Mn[u] = y + Mn[u - 7] + h + Mn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ut(a, 6) ^ Ut(a, 11) ^ Ut(a, 25), p = l + f + u2(a, c, d) + x2[u] + Mn[u] | 0, y = (Ut(r, 2) ^ Ut(r, 13) ^ Ut(r, 22)) + f2(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    _r(Mn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), _r(this.buffer);
  }
};
const oy = h2([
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
].map((e) => BigInt(e))), E2 = oy[0], S2 = oy[1], Kn = /* @__PURE__ */ new Uint32Array(80), Fn = /* @__PURE__ */ new Uint32Array(80);
class A2 extends iy {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = qe[0] | 0, this.Al = qe[1] | 0, this.Bh = qe[2] | 0, this.Bl = qe[3] | 0, this.Ch = qe[4] | 0, this.Cl = qe[5] | 0, this.Dh = qe[6] | 0, this.Dl = qe[7] | 0, this.Eh = qe[8] | 0, this.El = qe[9] | 0, this.Fh = qe[10] | 0, this.Fl = qe[11] | 0, this.Gh = qe[12] | 0, this.Gl = qe[13] | 0, this.Hh = qe[14] | 0, this.Hl = qe[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: y, Hl: w } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, y, w) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = y | 0, this.Hl = w | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Kn[x] = t.getUint32(n), Fn[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const O = Kn[x - 15] | 0, T = Fn[x - 15] | 0, C = Fr(O, T, 1) ^ Fr(O, T, 8) ^ xf(O, T, 7), H = jr(O, T, 1) ^ jr(O, T, 8) ^ kf(O, T, 7), L = Kn[x - 2] | 0, P = Fn[x - 2] | 0, U = Fr(L, P, 19) ^ ts(L, P, 61) ^ xf(L, P, 6), D = jr(L, P, 19) ^ ns(L, P, 61) ^ kf(L, P, 6), E = g2(H, D, Fn[x - 7], Fn[x - 16]), S = m2(E, C, U, Kn[x - 7], Kn[x - 16]);
      Kn[x] = S | 0, Fn[x] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let x = 0; x < 80; x++) {
      const O = Fr(u, f, 14) ^ Fr(u, f, 18) ^ ts(u, f, 41), T = jr(u, f, 14) ^ jr(u, f, 18) ^ ns(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = b2(g, T, H, S2[x], Fn[x]), P = v2(L, b, O, C, E2[x], Kn[x]), U = L | 0, D = Fr(r, i, 28) ^ ts(r, i, 34) ^ ts(r, i, 39), E = jr(r, i, 28) ^ ns(r, i, 34) ^ ns(r, i, 39), S = r & o ^ r & a ^ o & a, k = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = an(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = w2(U, E, k);
      r = y2(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = an(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = an(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = an(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = an(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = an(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = an(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = an(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = an(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    _r(Kn, Fn);
  }
  destroy() {
    _r(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const _2 = /* @__PURE__ */ ty(() => new k2()), I2 = /* @__PURE__ */ ty(() => new A2());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const T2 = (e) => e[0] === "あいこくしん";
function sy(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function ay(e) {
  const t = sy(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function cy(e) {
  _i(e, 16, 20, 24, 28, 32);
}
const B2 = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([_2(e)[0] >> t << t]);
};
function dy(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Xo.chain(Xo.checksum(1, B2), Xo.radix2(11, !0), Xo.alphabet(e));
}
function ly(e, t) {
  const { words: n } = ay(e), r = dy(t).decode(n);
  return cy(r), r;
}
function P2(e, t) {
  return cy(e), dy(t).encode(e).join(T2(t) ? "　" : " ");
}
function $2(e, t) {
  try {
    ly(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const O2 = (e) => sy("mnemonic" + e);
function R2(e, t = "") {
  return d2(I2, ay(e).nfkd, O2(t), { c: 2048, dkLen: 64 });
}
const Ii = `abandon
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
`), Zs = "bitcoin-address-types-v1", pl = 20, uy = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), fy = [16, 20, 24, 28, 32], C2 = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function _t(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Wt(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function hl(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= pl) throw new Error("invalid protected HD account");
  return e;
}
function py(e) {
  const t = _t(e), n = hl(t.account);
  if (t.chain === "bitcoin") {
    if (Wt(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Wt(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Ys(e, t, n = "p2tr") {
  if (hl(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function fn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Qe(e);
  if (t ? !At.utils.isValidPublicKey(n, !1) : !we.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function La(e) {
  const t = _t(e);
  if (Wt(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Zs || !Array.isArray(t.accounts) || t.accounts.length !== pl) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Zs, accounts: t.accounts.map((n, r) => {
    const i = _t(n);
    if (Wt(i, C2), hl(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: fn(i.evm), bitcoin: fn(i.bitcoin), solana: fn(i.solana, !0), bitcoin_p2pkh: fn(i.bitcoin_p2pkh), bitcoin_p2wpkh: fn(i.bitcoin_p2wpkh) };
  }) };
}
function L2(e) {
  if (!fy.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(uy), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function hy(e) {
  const t = e[29];
  if (!fy.includes(t) || e.length !== 95 + t || uy.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function Xs(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function wy(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function H2(e) {
  return P2(e, Ii);
}
function yy(e, t) {
  const n = wy(e), r = ly(n, Ii);
  try {
    return { entropy: r, seed: R2(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function gy(e, t) {
  let n = Qc(Zc, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Qc(Zc, n.subarray(32), i);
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
function U2(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Gn.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Ef(e, t, n) {
  const r = py(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return U2(e, Ys(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = gy(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function cd(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Gn.fromMasterSeed(e);
  try {
    return Array.from({ length: pl }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return Y(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = gy(e, r);
      try {
        return { account: r, evm: i(Ys("evm", r)), bitcoin: i(Ys("bitcoin", r)), solana: Y(At.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function wl(e) {
  const t = Qe(fn(e.evm)), n = Y(Ds(we.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = Y(Ds(new TextEncoder().encode(n))), i = (d) => Jd(de(Qe(fn(d)))), o = Qe(fn(e.bitcoin)).slice(1), s = BigInt(`0x${Y(qn.utils.taggedHash("TapTweak", o))}`);
  if (s >= we.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = we.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(we.Point.BASE.multiply(s));
  if (c.equals(we.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: Qx(de).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: yf.encode("bc", [0, ...yf.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: gf.encode("bc", [1, ...gf.toWords(c.toBytes(!0).slice(1))]),
    solana: Zw.encode(Qe(fn(e.solana, !0)))
  };
}
function my(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return Y(de(new TextEncoder().encode(t)));
}
function Js(e) {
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
  return r(t, 1), _t(t);
}
function mr(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function N2(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  mr(e.nonce, [12]), mr(e.ciphertext, [127, 131, 135, 139, 143]), mr(t.dek_nonce, [12]), mr(t.wrapped_dek, [48]);
}
const Sf = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function D2(e) {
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
          if (!Object.hasOwn(Sf, u)) return !1;
          l = Sf[u];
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
const Qs = "hpke-x25519-hkdfsha256-aes256gcm-v1", by = "avault:blind-box:v1", z2 = "avault:blind-box:aad:v1", ea = "machine-aesgcm-v1", Ha = 1, Ua = "ecdsa-secp256k1-recoverable", oo = "ed25519", ta = "ecdsa-secp256k1-der", yl = "schnorr-secp256k1-bip340", so = "schnorr-secp256k1-bip341-keypath", ve = 32, na = 12, Na = 32, M2 = "avault:protected-vmk:kek-passkey:v1", K2 = /^[A-Za-z_][A-Za-z0-9_]*$/, F2 = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, j2 = "avault:protected-root-meta:v1", V2 = new TextEncoder(), q2 = new TextDecoder();
function gl(e) {
  switch (e) {
    case oo:
    case Ua:
    case ta:
    case yl:
    case so:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Ti(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function ml(e) {
  if (gl(e), e === oo) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function Ee(e, t = "bytes") {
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
function Me(e) {
  const t = Ee(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function ze(e) {
  return V2.encode(e);
}
function ra(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ra).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ra(t[n])}`).join(",")}}`;
}
function Er(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function ne(e) {
  const t = Ee(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function fe(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function yt(e) {
  return Qe(e.startsWith("0x") ? e.slice(2) : e);
}
function Af(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? yt(e) : fe(e);
}
function W2(e) {
  return Y(Ee(e));
}
function vy(e, t = "bytes") {
  return Ee(e, t);
}
function Le(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Et(e) {
  e && new Uint8Array(e).fill(0);
}
async function ia(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Me(e), o = Me(t), s = Me(n), a = r ? Me(r) : void 0;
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
    Et(i), Et(o), Et(s), Et(a);
  }
}
async function Da(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Me(e), o = Me(t), s = Me(n), a = r ? Me(r) : void 0;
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
    Et(i), Et(o), Et(s), Et(a);
  }
}
async function G2(e, t, n, r) {
  let i, o, s;
  try {
    i = Me(e), o = Me(t), s = Me(n);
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
    Et(i), Et(o), Et(s);
  }
}
async function xy(e, t) {
  const n = Ee(e, "passkey PRF output");
  try {
    const r = Ee(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return Le(r, Na, "passkey PRF salt"), await G2(n, r, ze(M2), ve);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function Z2() {
  return Er(ve);
}
function Y2() {
  return Er(Na);
}
function X2(e) {
  const t = Ee(e, "passkey PRF salt");
  try {
    return Le(t, Na, "passkey PRF salt"), { prf: { eval: { first: Me(t) } } };
  } finally {
    t.fill(0);
  }
}
function $t(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== Ha || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function J2(e, t) {
  const n = Ee(e, "VMK"), r = Er(na);
  let i, o;
  try {
    Le(n, ve, "VMK"), o = Ee(t.prfSalt, "passkey PRF salt"), Le(o, Na, "passkey PRF salt"), i = await xy(t.prfOutput, o);
    const s = await ia(i, r, n);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: ne(o),
      nonce: ne(r),
      wrapped: ne(s),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), n.fill(0);
  }
}
async function Q2(e, t) {
  const n = Ee(e, "VMK");
  try {
    if (Le(n, ve, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await J2(n, i));
    return JSON.stringify({ v: Ha, copies: r });
  } finally {
    n.fill(0);
  }
}
async function ek(e, t) {
  const n = fe(e.prf_salt);
  if (t.prfSalt && ne(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = await xy(t.prfOutput, n);
  try {
    return await Da(r, fe(e.nonce), fe(e.wrapped));
  } finally {
    r.fill(0), n.fill(0);
  }
}
async function ky(e, t) {
  const n = $t(e);
  for (const r of n.copies)
    try {
      if (r.kind === "passkey") {
        const i = await ek(r, t);
        try {
          return Le(i, ve, "VMK"), i;
        } catch (o) {
          throw i.fill(0), o;
        }
      }
    } catch {
    }
  throw new Error("no protected VMK copy could be unwrapped");
}
function ko(e) {
  return $t(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: fe(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function tk(e, t) {
  const n = $t(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Ey(e) {
  const t = $t(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function bl(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return La(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Ti(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && Sl(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function nk(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return La(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return bl({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function Eo(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: La(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function vl(e) {
  return ze(
    ra({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Ty(e.name) : vn(e.name),
      scheme: e.scheme ?? ea,
      version: e.version ?? Ha,
      record: bl(e) ?? null
    })
  );
}
async function za(e, t, n) {
  const r = Ee(t, "VMK"), i = Er(ve);
  let o;
  try {
    Le(r, ve, "VMK"), o = Ee(e, "value");
    const s = vl(n), a = Er(na), c = await ia(i, a, o, s), d = Er(na), l = await ia(r, d, i, s);
    return {
      ciphertext: ne(c),
      nonce: ne(a),
      dek_nonce: ne(d),
      wrapped_dek: ne(l)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function Sy(e, t, n) {
  const r = Ee(t, "VMK");
  try {
    Le(r, ve, "VMK");
    const i = await Da(
      r,
      fe(e.dek_nonce),
      fe(e.wrapped_dek),
      vl(n)
    );
    try {
      return Le(i, ve, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function Or(e, t, n) {
  const r = await Sy(e, t, n);
  try {
    return await Da(
      r,
      fe(e.nonce),
      fe(e.ciphertext),
      vl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Ma(e, t, n) {
  const r = $t(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== ea)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? bl(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: ea,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function bn(e) {
  const t = D2(e.wrap_meta), n = $t(t ? Js(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : Js(e.wrap_meta);
    N2(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = nk(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function Ay(e) {
  const t = { ...$t(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, ze(ra({ domain: j2, vault: t }));
}
async function rk(e, t, n) {
  const r = Er(na), i = ze(JSON.stringify(t));
  try {
    const o = await ia(e, r, i, Ay(n));
    return { v: 1, nonce: ne(r), ciphertext: ne(o) };
  } finally {
    i.fill(0);
  }
}
async function oa(e, t) {
  const n = $t(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Da(t, fe(n.nonce), fe(n.ciphertext), Ay(e));
  try {
    const i = JSON.parse(q2.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function ik(e, t) {
  const n = $t(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function _y() {
  return new ov({
    kem: new wv(),
    kdf: new sv(),
    aead: new M0()
  });
}
function xl(e) {
  return fe(typeof e == "string" ? e : e.public_key);
}
async function Iy(e) {
  const t = await crypto.subtle.digest("SHA-256", Me(e));
  return Y(new Uint8Array(t));
}
async function ok(e) {
  return Iy(xl(e));
}
function sk(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function ak(e) {
  const t = sk(e), n = xl(t);
  if (Le(n, ve, "avault public key"), await Iy(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function ck(e, t, n) {
  const r = _y(), i = xl(t);
  if (Le(i, ve, "avault public key"), typeof t != "string" && t.fingerprint && await ok(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? ze(e) : Ee(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: ze(by) },
      s,
      $y(n)
    );
    return {
      scheme: Qs,
      enc: ne(new Uint8Array(a.enc)),
      ct: ne(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function dk() {
  const e = _y(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  Le(r, ve, "standard upgrade public key");
  const i = ne(r), o = Y(new Uint8Array(await crypto.subtle.digest("SHA-256", Me(r))));
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, a, c) {
      if (!n)
        throw new Error("standard upgrade keypair has been destroyed");
      if (s.scheme !== Qs)
        throw new Error("unsupported blind-box scheme");
      const d = await gk(a, c, r), l = fe(s.enc), u = fe(s.ct), f = await e.open(
        {
          recipientKey: n,
          enc: Me(l),
          info: ze(by)
        },
        Me(u),
        Me($y(d))
      );
      return new Uint8Array(f);
    },
    destroy() {
      const s = n?.key;
      s instanceof Uint8Array && s.fill(0), n = null, r.fill(0);
    }
  };
}
function Ty(e) {
  if (typeof e != "string" || !K2.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function vn(e) {
  if (typeof e != "string" || !F2.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Ji(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function kl(e) {
  const t = typeof e == "string" ? yt(e) : Ee(e, "digest");
  return Le(t, ve, "digest"), t;
}
function lk(e) {
  const t = typeof e == "string" ? yt(e) : Ee(e, "private key");
  try {
    if (Le(t, ve, "private key"), !we.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function sa(e, t) {
  return typeof e == "string" ? yt(e) : Ee(e, t);
}
function oi(e) {
  const t = sa(e, "operation hash");
  return Le(t, ve, "operation hash"), t;
}
function aa(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function By(e, t) {
  const n = aa(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function uk(e) {
  return By(e, "approval expiry");
}
function _f(e) {
  const t = Ee(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: aa(e.expiresAtUnix, "approval expiry") };
}
function ut(e, t) {
  const n = Ee(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function fk(e) {
  switch (e.purpose) {
    case "seal":
      return pk(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: vn(e.name),
        requestId: Ji(e.requestId, "request id"),
        operationHash: oi(e.operationHash)
      };
    case "agent-deliver": {
      const t = _f({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: vn(e.name),
        grantId: Ji(e.grantId, "grant id"),
        ttlSecs: aa(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: oi(e.operationHash)
      };
    }
    case "agent-sign": {
      ml(e.signScheme);
      const t = _f({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Ty(e.name),
        grantId: Ji(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: kl(e.digest),
        ttlSecs: aa(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: oi(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function pk(e) {
  return { purpose: "seal", name: vn(e) };
}
async function hk(e) {
  const t = oi(e.operationHash), n = await wk(e.name, e.ttlSecs);
  if (Y(t) !== Y(n))
    throw new Error("operation hash does not match release operation fields");
}
async function Py(e) {
  const t = [];
  for (const n of e)
    ut(t, typeof n == "string" ? ze(n) : Ee(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function wk(e, t) {
  return Py(["agent-deliver", vn(e), By(t, "ttl seconds")]);
}
async function yk(e, t, n) {
  const r = typeof n == "string" ? fe(n) : Ee(n, "recipient public key");
  return Le(r, ve, "recipient public key"), Py([
    "standard-reveal",
    Ji(e, "request id"),
    vn(t),
    r
  ]);
}
async function gk(e, t, n) {
  const r = vn(t), i = Ji(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await yk(
      i,
      r,
      n
    )
  };
}
function $y(e) {
  const t = fk(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" ? t : null, i = new Uint8Array(), o = [...ze(z2)];
  return ut(o, ze(t.purpose)), ut(o, ze(t.name)), ut(o, ze(ea)), ut(o, new Uint8Array([Ha])), ut(o, n ? ze(n.grantId) : r ? ze(r.requestId) : i), ut(o, i), ut(o, t.purpose === "agent-sign" ? ze(t.signScheme) : i), ut(o, t.purpose === "agent-sign" ? kl(t.digest) : i), ut(o, n ? Ee(n.approvalNonce, "approval nonce") : i), ut(o, n ? uk(n.approvalExpiresAtUnix) : i), ut(
    o,
    n ? oi(n.operationHash) : r ? oi(r.operationHash) : i
  ), new Uint8Array(o);
}
async function mk(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (vn(r.name) !== vn(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await hk(i);
  const o = await ak(n), s = await Sy(e, t, r);
  try {
    return await ck(s, o, i);
  } finally {
    s.fill(0);
  }
}
function bk(e = "secp256k1") {
  if (Ti(e) === "ed25519") {
    const n = At.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: Y(At.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = we.utils.randomSecretKey();
  return { privateKey: t, publicKey: Y(we.getPublicKey(t, !0)) };
}
function If(e) {
  return yt(e.toString(16).padStart(ve * 2, "0"));
}
function El(e, t, n, r = {}) {
  if (ml(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = lk(e);
  let o;
  try {
    const s = kl(t);
    if (n === Ua) {
      const a = we.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: Y(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === ta)
      return {
        scheme: n,
        signature: Y(we.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === yl) {
      o = r.schnorrAuxRand !== void 0 ? sa(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), Le(o, ve, "schnorr aux randomness");
      const a = qn.sign(s, i, o);
      if (!qn.verify(a, s, qn.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: Y(a), recovery_id: null };
    }
    if (n === so) {
      const a = we.getPublicKey(i, !0), c = Al(a.slice(1));
      let d = BigInt(`0x${Y(i)}`);
      a[0] === 3 && (d = Fi - d);
      const l = BigInt(`0x${Y(qn.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= Fi) throw new Error("invalid taproot tweak");
      let u = (d + l) % Fi;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = If(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = Fi - u, f.fill(0), f = If(u)), o = r.schnorrAuxRand !== void 0 ? sa(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), Le(o, ve, "schnorr aux randomness");
        const p = qn.sign(s, f, o);
        if (!qn.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: Y(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function vk(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (ml(i), Ti(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await Or(e, t, n);
  try {
    if (Y(we.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return El(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function Oy(e, t) {
  const n = Qd(t), r = sa(e, "Ed25519 seed");
  try {
    Le(r, ve, "Ed25519 seed");
    const i = At.sign(n, r);
    if (!At.verify(i, n, At.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: oo, signature: Y(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Sl(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = yt(e);
  if (!At.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function xk(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Qd(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Sl(n.publicKey);
  const o = await Or(e, t, n);
  try {
    if (Le(o, ve, "Ed25519 seed"), Y(At.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Oy(o, i);
  } finally {
    o.fill(0);
  }
}
function kk(e) {
  return Ly(Sl(e));
}
function Ek(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return At.verify(Af(e.signature), ze(e.message), Af(t.publicKey));
}
function Ry(e) {
  const t = yt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && we.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && we.utils.isValidPublicKey(t))
    return we.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const Sk = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", Ak = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", _k = 1, Ik = 734539939, Fi = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function Tk(e) {
  return Jd(de(e));
}
function Cy(e) {
  const t = de(de(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Ly(n);
}
function Ly(e) {
  let t = BigInt(`0x${Y(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = Sk[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function Bk(e) {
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
function Pk(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function $k(e, t, n) {
  const r = Pk(e).concat(t), i = Bk(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function Ok(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function dd(e, t, n) {
  const r = t === 0 ? _k : Ik, i = [t].concat(Ok(n, 8, 5));
  return `${e}1${i.concat($k(e, i, r)).map((o) => Ak[o]).join("")}`;
}
function Hy(e) {
  const t = e.toLowerCase(), n = Y(Ds(ze(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function Al(e) {
  const t = BigInt(`0x${Y(qn.utils.taggedHash("TapTweak", e))}`);
  if (t >= Fi) throw new Error("invalid taproot tweak");
  const n = we.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(we.Point.BASE.multiply(t));
  if (r.equals(we.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Uy(e) {
  return Al(Ry(e).slice(1)).toBytes(!0).slice(1);
}
function Ka(e) {
  const t = Ry(e), n = we.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = Ds(r), o = Tk(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = Al(a);
  return {
    eth: `0x${Hy(Y(i.slice(-20)))}`,
    btc_legacy: Cy(s),
    btc_segwit: dd("bc", 0, o),
    btc_taproot: dd("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const _l = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let ld = { ..._l };
function Rk(e) {
  return e === 300 || e === 600 || e === 1800 ? e : _l.windowSeconds;
}
function Ck(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new m("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Il(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new m("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new m("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: Ck(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function Lk(e) {
  if (typeof e != "object" || e === null) return { ..._l };
  const t = e;
  return {
    windowSeconds: Rk(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function Tl(e) {
  return ld = Lk(e), ld;
}
function Ke() {
  return { ...ld };
}
const Hk = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let wn = null, gi = null, Sr = null, ao = null, ud = null, xn = 0;
const ca = /* @__PURE__ */ new Set();
let Xr = 0, Ny = null;
const fd = /* @__PURE__ */ new Set();
function Uk(e) {
  return fd.add(e), () => {
    fd.delete(e);
  };
}
function Dy(e) {
  for (const t of fd)
    try {
      t(e);
    } catch {
    }
}
function Nk(e) {
  Ny = e;
}
function Tf() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function zy(e) {
  Ny?.({
    state: Tf(),
    ...wn !== null && Tf() === "unlocked" ? { expiresAt: wn } : {},
    reason: e
  });
}
function Bl() {
  Sr !== null && (clearTimeout(Sr), Sr = null);
}
function co() {
  ao?.close(), ao = null, ud = null;
}
function My(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function Dk(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Ky(e) {
  const t = $t(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? My(t.vault_user_handle) : `wrap-${Dk(e)}`;
}
function zk(e) {
  return My(e);
}
function Pl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    co();
    return;
  }
  const t = `${Hk}${e}`;
  ud !== t && (co(), ud = t, ao = new BroadcastChannel(t), ao.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Ot({ broadcast: !1, reason: "manual-lock" });
  });
}
function Mk() {
  V.scopeId && (Pl(V.scopeId), ao?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function Kt() {
  return new Error("vault-operation-aborted");
}
function Fy(e = {}) {
  xn += 1;
  for (const t of ca)
    t.abort(Kt());
  ca.clear();
  for (const [t, n] of at)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Kt()), at.delete(t));
}
function Xe(e) {
  const t = { ...$t(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function jt(e, t) {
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
function $l(e, t) {
  return jt(Xe(e), Xe(t));
}
function vc(e) {
  return lo(), !V.vmk || !V.wrapMeta ? !1 : $l(V.wrapMeta, e);
}
const at = /* @__PURE__ */ new Map();
function jy(e) {
  if (at.size === 0) return;
  const t = Xe(e);
  for (const [n, r] of at)
    jt(r.root, t) || n.abort(Kt());
}
function So(e, t = {}) {
  lo();
  const n = Xe(e);
  if (V.wrapMeta && !jt(Xe(V.wrapMeta), n) || (gt(e), !V.wrapMeta || !jt(Xe(V.wrapMeta), n))) throw Kt();
  for (const d of at.keys()) d.abort(Kt());
  at.clear();
  const r = ++Xr, i = xn, o = t.surviveAutoLock === !0, s = o ? Bf() : pd(), a = Bf(), c = new AbortController();
  return at.set(c, { root: n, surviveAutoLock: o }), Pl(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (lo(), c.signal.aborted || r !== Xr || !o && i !== xn || !o && s !== pd() || !V.wrapMeta || !jt(Xe(V.wrapMeta), n)) throw Kt();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Xr ? !1 : Vy(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Xr && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && jt(Xe(V.wrapMeta), n);
      at.delete(c), c.abort(Kt()), l && qy(), !V.vmk && at.size === 0 && co();
    }
  };
}
function Vy(e, t, n = {}) {
  return e !== xn || !V.vmk || !V.wrapMeta || !jt(Xe(V.wrapMeta), t) ? !1 : (Ot(n), !0);
}
function qy() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function Kk(e = {}) {
  V.vmk?.fill(0), V.vmk = null, wn = null, gi = null, Bl(), e.preserveLockChannel || co(), V.freshSetup && !e.preserveFreshSetupRoot && qy();
}
function Fk() {
  return wn !== null && Date.now() >= wn;
}
function lo() {
  return V.vmk && Fk() ? (Ot({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function Wy(e) {
  const t = setTimeout(() => {
    Sr !== t || gi !== e || e.epoch !== xn || !V.vmk || (Sr = null, Ot({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  Sr = t;
}
function Gy(e, t = Ke()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return wn = Date.now() + n, gi = { epoch: xn, expiresAt: wn, pendingCommits: 0 }, Bl(), Wy(gi), zy(e), wn;
}
function jk() {
  const e = gi;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Bl();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(gi !== e || e.epoch !== xn || !V.vmk || e.pendingCommits !== 0 || Sr !== null))) {
      if (e.expiresAt <= Date.now()) {
        Ot({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Wy(e);
    }
  };
}
function Vk(e) {
  if (e instanceof m && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function qk(e) {
  if (e.signal.aborted || e.epoch !== xn || !V.vmk)
    throw Kt();
}
async function Ao(e, t = {}) {
  if (!lo() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : Xe(t.expectedWrapMeta);
  if (r !== void 0 && !jt(Xe(n), r)) throw Kt();
  const i = new Uint8Array(V.vmk), o = xn, s = Xr, a = new AbortController();
  ca.add(a), r !== void 0 && at.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => qk(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Gy("renew"), c.assertCurrent(), t.beforeSuccess && (d = jk(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw Vk(l) || (r !== void 0 ? !a.signal.aborted && s === Xr && Vy(o, r, { broadcast: !0, reason: "manual-lock" }) : Ot({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), ca.delete(a), at.delete(a), i.fill(0);
  }
}
function pd() {
  return V.vmk !== null && V.freshSetup;
}
function Bf() {
  return V.freshSetup && V.wrapMeta !== null;
}
function Zy(e) {
  Fy(), Dy({ kind: "commit", wrapMeta: e.wrapMeta }), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, Pl(e.scopeId);
  const t = { state: "unlocked", expiresAt: Gy("unlock", e.policy) };
  if (e.onCommitted) {
    const n = So(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Yy(e, t) {
  e.broadcast && Mk();
  const n = e.reason === "auto-lock", r = n && V.freshSetup && [...at.values()].some((i) => i.surviveAutoLock);
  return Fy({ preserveAutoLockOperations: n }), Dy(t), Kk({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && at.size > 0
  }), zy(e.reason ?? "manual-lock"), { state: "locked" };
}
function Ot(e = {}) {
  return Yy(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function gt(e) {
  lo();
  const t = e ? Ey(e) : void 0;
  if (t && jy(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: wn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && jt(Xe(V.wrapMeta), Xe(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = Ky(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Ol(e) {
  const t = Ey(e), n = Ky(t), r = V.wrapMeta !== null && jt(Xe(V.wrapMeta), Xe(t));
  return jy(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && Yy({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function Wk() {
  Ot({ broadcast: !1, reason: "unload" }), co();
}
const rs = "Avibe Vault", Pf = "avibe-vault";
function Ir(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function yn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function Xy() {
  return yn(crypto.getRandomValues(new Uint8Array(32)));
}
function Jy(e) {
  try {
    return fe(e);
  } catch {
    return null;
  }
}
function Fa(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return yn(vy(e));
  if (typeof e == "string") {
    const n = Jy(e);
    return yn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return yn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function xc(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function Gk(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Jy(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = ne(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return yn(n);
}
function Zk(e) {
  const t = Fa(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function da(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Ir(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: Fa(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function $f(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Ir(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Of(e) {
  return {
    ...Ir(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Rf(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Yk(e) {
  const t = Ir(e) ?? {};
  return { ...t, prf: Ir(t.prf) ?? {} };
}
function Rt() {
  return window.location.hostname;
}
function Xk(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : xc(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? xc(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Ir(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: rs, id: e.rpId },
        user: {
          id: Zk(e.vaultUserHandle),
          name: e.vaultUserHandle || Pf,
          displayName: e.displayName || rs
        },
        challenge: Xy(),
        pubKeyCredParams: $f(void 0),
        authenticatorSelection: Of(void 0),
        extensions: { prf: {} }
      }
    };
  const s = xc(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : rs,
        id: e.rpId
      },
      user: {
        id: Gk(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || Pf,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || rs
      },
      challenge: Fa(n.challenge),
      pubKeyCredParams: $f(n.pubKeyCredParams),
      authenticatorSelection: Of(n.authenticatorSelection),
      extensions: Yk(n.extensions),
      ...da(n.excludeCredentials) ? { excludeCredentials: da(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Rf(n.attestation) ? { attestation: Rf(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function Jk(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function Qy(e, t, n) {
  const r = Jk(e), i = {
    challenge: n ? yn(n) : Xy(),
    rpId: t,
    userVerification: "required",
    extensions: X2(r.prfSalt)
  };
  return r.credentialId && (i.allowCredentials = [
    {
      type: "public-key",
      id: yn(fe(r.credentialId))
    }
  ]), i;
}
function Qk(e, t, n) {
  const r = {
    challenge: yn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: yn(fe(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function eE(e, t = Rt()) {
  const n = Ir(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: Fa(n.challenge),
    rpId: t,
    userVerification: "required",
    ...da(n.allowCredentials) ? { allowCredentials: da(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Rl(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function eg(e) {
  return {
    id: e.id,
    rawId: ne(e.rawId),
    type: e.type
  };
}
function tE(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...eg(e),
    response: {
      clientDataJSON: ne(t.clientDataJSON),
      attestationObject: ne(t.attestationObject),
      transports: n
    }
  };
}
function _o(e) {
  const t = e.response;
  return {
    ...eg(e),
    response: {
      clientDataJSON: ne(t.clientDataJSON),
      authenticatorData: ne(t.authenticatorData),
      signature: ne(t.signature),
      userHandle: t.userHandle ? ne(t.userHandle) : null
    }
  };
}
function tg(e) {
  const n = e?.getClientExtensionResults()?.prf?.results?.first;
  if (!n) throw new Error("passkey-prf-unavailable");
  const r = vy(n, "passkey PRF output");
  if (r.byteLength === 0) throw new Error("passkey-prf-unavailable");
  return r;
}
async function ja(e, t, n) {
  const r = await navigator.credentials.get(
    Rl(Qy(e, t), n)
  );
  if (!r) throw new Error("passkey-cancelled");
  const i = tg(r), o = ne(r.rawId), s = e.find((a) => a.credentialId === o);
  return { prfOutput: i, prfSalt: s?.prfSalt ?? e[0].prfSalt, credentialId: o };
}
async function nE(e, t, n, r, i) {
  const o = Qy(e, t, n);
  i !== void 0 && (o.timeout = i);
  const s = await navigator.credentials.get(
    Rl(o, r)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = tg(s), c = ne(s.rawId), d = e.find((l) => l.credentialId === c);
  return {
    prfOutput: a,
    prfSalt: d?.prfSalt ?? e[0].prfSalt,
    credentialId: c,
    assertion: _o(s)
  };
}
async function rE(e, t, n, r) {
  if (!await navigator.credentials.get(
    Rl(Qk(e, t, n), r)
  )) throw new Error("passkey-cancelled");
}
async function iE(e) {
  const t = await navigator.credentials.get({
    publicKey: eE(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return _o(t);
}
const oE = /ancestor|not the same as its|cross-?origin|different origin/i;
function ng(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function sE(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function rg(e) {
  const t = ng(e);
  return t === "SecurityError" || t === "NotSupportedError" || oE.test(sE(e));
}
function ig(e) {
  return ng(e) === "NotAllowedError" && !rg(e);
}
function Cl(e) {
  const { options: t, challengeId: n } = Xk(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = ne(i.rawId), s = tE(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
const hd = {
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
let la = "en";
function aE(e) {
  return e === "zh" ? "zh" : "en";
}
function cE(e) {
  const t = aE(e);
  return t === la ? !1 : (la = t, !0);
}
function dE() {
  return la;
}
function lE(e) {
  return typeof e == "string" && Object.hasOwn(hd.en, e);
}
function Z(e, t = {}) {
  const n = hd[la], r = hd.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function uE(e) {
  return JSON.stringify(e ?? {});
}
function Cf(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function be(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = uE(n), e.textContent = Z(t, n);
}
function Ie(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function fE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = Z(n, Cf(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = Z(n, Cf(t.dataset.i18nPlaceholderParams)));
  });
}
function og(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Ft(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function lt(e, t, n = "mono") {
  const r = Ft("div", "review-field"), i = Ft("span", "review-label");
  be(i, e);
  const o = Ft("div", "review-value"), s = Ft("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ie(s, t) : be(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function is(e, t) {
  const n = Ft("p", t);
  return be(n, e), n;
}
function pE(e, t) {
  Ie(e, "");
  const { target: n } = t, r = Ft("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? is("policyDowngrade.standardWarning", "review-warning") : is("policyDowngrade.protectedNotice", "review-info"));
  const i = Ft("div", "review-summary");
  i.append(
    lt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    lt("policyDowngrade.key", n.name),
    lt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    lt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    lt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, is("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Ft("details", "review-details"), s = Ft("summary", "review-details-toggle");
  be(s, "policyDowngrade.details");
  const a = Ft("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(is("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(lt(l, u)) : n.signerKind === "hd-seed" && a.append(lt(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    lt("policyDowngrade.recordId", n.secretId),
    lt("policyDowngrade.identity", n.identitySha256),
    lt("policyDowngrade.revision", t.change.revision),
    lt("policyDowngrade.expires", t.expiresAt),
    lt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const sg = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Ll = /^(?:0|[1-9][0-9]*)$/;
function ag(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Lf(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = sg[t];
  if (!Ll.test(e) || n === "base") return `${e} ${i}`;
  const s = `${ag(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const hE = 253402300799n;
function wE(e) {
  if (!Ll.test(e) || e.length > 12 || BigInt(e) > hE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const ua = 8, fa = 6, Hf = 28;
function Uf(e, t) {
  if (!t || e.length <= ua + fa + 2) {
    const r = ae("span", "review-mono");
    return Ie(r, e), r;
  }
  const n = ae("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ie(n, `${e.slice(0, ua)}…${e.slice(-fa)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ie(n, e));
  }), n;
}
function ae(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const yE = "http://www.w3.org/2000/svg";
function os(e, t) {
  const n = document.createElementNS(yE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Nf() {
  const e = os("svg", {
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
    os("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    os("path", { d: "M12 9v4.5" }),
    os("path", { d: "M12 17h.01" })
  ), e;
}
function gE(e) {
  if (!e.notes?.length) return null;
  const t = ae("span", "review-notes");
  for (const n of e.notes) {
    const r = ae("span", "review-note");
    typeof n == "string" ? be(r, n) : be(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function kc(e, t = "review-label") {
  const n = ae(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return be(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function mE(e, t) {
  const n = ae("button", "review-copy");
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
function ss(e, t = !1) {
  if (e.heading) return kc(e, "review-subheading");
  const n = ae("div", e.raw ? "review-field review-field-raw" : "review-field"), r = gE(e);
  if (e.raw) {
    const c = ae("div", "review-raw-head"), d = ae("pre", "review-raw");
    return Ie(d, e.value), c.append(kc(e)), r && c.append(r), c.append(mE(d, e.value)), n.append(c, d), n;
  }
  const i = ae("div", "review-value"), o = e.decimals !== void 0 && Ll.test(e.value) ? ag(e.value, e.decimals) : null, s = e.time ? wE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Lf(e.value, e.native, e.unit).length : o !== null || e.time ? Hf + 1 : t && e.elide && e.value.length > ua + fa + 2 ? ua + fa + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= Hf && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = ae("span", "review-word");
    be(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = ae("span", "review-mono");
    Ie(c, Lf(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = ae("span", "review-mono");
    Ie(c, o);
    const d = ae("span", "review-exact");
    be(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = ae("span", "review-mono");
    Ie(c, s ?? e.value);
    const d = ae("span", "review-exact");
    s === null ? be(d, "review.time.noDate") : be(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Uf(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = ae("span", "review-mono review-secondary");
    Ie(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = ae("span", "review-arrow");
    Ie(c, "→"), i.append(c, Uf(e.to, t));
  }
  return r && i.append(r), n.append(kc(e), i), n;
}
function Df(e, t, n) {
  const r = ae("section", "review-group"), i = ae("h2", "review-group-title");
  return be(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function bE(e, t, n = {}) {
  Ie(e, "");
  const r = ae("div", "review"), i = ae("div", "review-heading"), o = ae("p", "review-kind");
  if (be(o, t.kind), i.append(o), n.session) {
    const l = ae("p", "review-session"), u = ae("span", "review-session-label");
    be(u, "context.session");
    const f = ae("span", "review-session-value");
    Ie(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = ae("p", "review-warning"), f = ae("span", "review-warning-text");
    be(f, l), u.append(Nf(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = ae("p", "review-notice"), u = ae("span", "review-notice-text");
    be(u, "sign.blindNotice"), l.append(Nf(), u), r.append(l);
  }
  const s = ae("div", "review-summary");
  s.append(...t.summary.map((l) => ss(l, !0)), ss(t.signer, !0)), r.append(s);
  const a = ae("details", "review-details"), c = ae("summary", "review-details-toggle");
  be(c, "review.details");
  const d = ae("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => ss(p));
    d.append(Df(l.title, l.index, u === 0 ? [ss(t.signer), ...f] : f));
  }), n.rows && d.append(Df("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function He(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function pa(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && He(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || He(`${n}.${i} is not a review field`);
  return r;
}
function br(e, t, n) {
  return (!lE(e) || !e.startsWith(`${t}.`)) && He(`${n} must be a ${t} translation key`), e;
}
function wd(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && He(`${t} must be a non-negative integer`), e;
}
function ji(e, t) {
  return Array.isArray(e) || He(`${t} must be a list`), e;
}
const vE = 4096, xE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Ec(e, t) {
  const n = pa(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = wd(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > vE : !xE.test(n.name))) && He(`${t}.name is not a valid field name`), typeof n.value != "string" && He(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(sg, n.native) && He(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && He(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && He(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && He(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && He(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && He(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && He(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : br(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && He(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && He(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && He(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : ji(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return br(s, "review.note", c);
    const d = pa(s, ["key", "count"], c), l = wd(d.count, `${c}.count`);
    return l === void 0 && He(`${c}.count is required`), { key: br(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: br(n.label, "review.field", `${t}.label`),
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
function cg(e) {
  const t = pa(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && He("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : ji(t.warnings, "review.warnings").map((r, i) => br(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: br(t.kind, "review.kind", "review.kind"),
    signer: Ec(t.signer, "review.signer"),
    summary: ji(t.summary, "review.summary").map((r, i) => Ec(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: ji(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = pa(r, ["title", "index", "fields"], o), a = wd(s.index, `${o}.index`);
      return {
        title: br(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: ji(s.fields, `${o}.fields`).map((c, d) => Ec(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function dg(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function kE(e, t) {
  Ie(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", Ie(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const s of t.target.fields) {
      const a = document.createElement("span");
      a.className = "compact-field-chip", Ie(a, s), o.append(a);
    }
    n.append(o);
  }
  e.append(n);
}
function lg(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function EE(e, t) {
  Ie(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ie(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const s = document.createElement("span");
  s.className = "compact-field-chip", be(s, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(s), n.append(o), e.append(n);
}
let Hl = null, Ul = 0;
function SE(e) {
  Hl = e;
}
function si() {
  return Date.now() < Ul;
}
function AE() {
  Ul = Date.now() + 150, Hl?.("ui.show");
}
function _E() {
  Ul = 0, Hl?.("ui.hide");
}
function IE() {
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
function ug(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function ke(e) {
  return { text: e };
}
function Ne(e, t) {
  return { key: e, params: t };
}
function J(e, t) {
  if (typeof t == "string") {
    be(e, t);
    return;
  }
  if ("text" in t) {
    Ie(e, t.text);
    return;
  }
  be(e, t.key, t.params);
}
function Io(e, t, n) {
  const r = IE();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), AE(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), J(r.title, e), J(r.subtitle, t), n ? J(r.body, n) : Ie(r.body, ""), ug(r.card), r;
}
function Va() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), ug(e)), _E();
}
function te(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function zf(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function TE(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, J(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", J(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function fg(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", J(i, n.label), r.append(i, TE(n)), t.append(r);
  }
  return t;
}
function BE(e, t, n) {
  if (Ie(e, ""), e.append(fg(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", J(r, n), e.append(r);
  }
}
function ht(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", J(t, e), t;
}
function ha(e = ke("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", J(t, e), t;
}
let as = null;
function pg() {
  return new Error("operation-superseded");
}
function PE(e) {
  const t = e.reason;
  return t instanceof Error ? t : pg();
}
function Tt(e) {
  as?.abort(pg());
  const t = new AbortController();
  return as = t, Promise.resolve().then(() => e(t.signal)).finally(() => {
    as === t && (as = null);
  });
}
function Vt(e, t, n, r) {
  const i = Io(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? kE(i.body, e.standardReveal) : e.standardUpgrade ? EE(i.body, e.standardUpgrade) : e.policyDowngrade ? pE(i.body, e.policyDowngrade) : e.review ? bE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && fg(e.details)
  }) : e.details && BE(i.body, e.details, e.body);
  const o = ht(e.confirmLabel), s = e.hideCancel ? null : ht("common.cancel");
  return s && (s.classList.add("secondary"), zf(i.card, s)), zf(i.card, o), o.disabled = !0, new Promise((a, c) => {
    let d = !1, l;
    const u = setTimeout(() => {
      try {
        l = n?.(i.card);
      } catch (w) {
        h(() => c(w));
        return;
      }
      (l?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (w) => h(() => c(w))
      );
    }, 500), f = () => {
      h(() => c(PE(t)));
    }, p = (y) => {
      y.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (y) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), Va(), y());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), e.hideCancel && typeof window < "u" && typeof window.addEventListener == "function" && window.addEventListener("keydown", p), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, s && (s.disabled = !0);
      let y;
      try {
        l?.assertCurrent(), y = r ? r() : Promise.resolve();
      } catch (w) {
        h(() => c(w));
        return;
      }
      y.then(
        () => h(a),
        (w) => h(() => c(w))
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
function wa(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function $E(e) {
  return new Promise((t, n) => {
    const r = () => n(wa(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Mf(e) {
  if (e?.aborted) throw wa(e);
}
async function hg(e) {
  const t = Ol(e.wrapMeta), n = ko(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      ja(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), wa(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? wa(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [$E(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Nl({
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
async function Nl(e) {
  const t = Ol(e.wrapMeta);
  let n;
  try {
    Mf(e.abortSignal), n = await ky(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt
    }), Mf(e.abortSignal);
    const r = Zy({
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
function OE(e) {
  if (typeof e != "object" || e === null)
    throw new m("invalid_payload", "request payload must be an object");
  return e;
}
function RE(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Kf(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function CE(e) {
  const t = OE(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new m("invalid_payload", "kind must be static or keypair");
  const r = Kf(t.name, "name");
  if (t.rootMetadata !== void 0) throw new m("invalid_payload", "seal cannot set vault root metadata");
  const i = RE(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new m("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new m("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: Kf(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new m("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new m("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Ti(t.curve);
  } catch {
    throw new m("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
function En(e) {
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
const LE = 512, wg = "avibe-vault-signed-context-replay:v2", HE = "avibe-vault-signed-context-replay:v2", UE = "avibe-vault-signed-context-replay:v2", St = /* @__PURE__ */ new Map();
let Ff = !1, Vi = null;
function vt(e) {
  return typeof e == "object" && e !== null;
}
function ln(e, t) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Li(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Sc(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new m("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function NE(e, t) {
  if (e !== "static" && e !== "keypair") throw new m("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function DE(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new m("invalid_payload", "context purpose is invalid");
  return e;
}
function yd(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new m("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function zE(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new m("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Dl(e, t) {
  if (!vt(e)) throw new m(t, "agent delivery context.release must be an object");
  return {
    name: ln(e.name, "context.release.name"),
    ttlSecs: yd(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: zE(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: yd(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: ln(e.operationHash, "context.release.operationHash")
  };
}
function he(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(he).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${he(t[n])}`).join(",")}}`;
}
function zl(e) {
  const t = vt(e) ? e : null;
  if (!t) throw new m("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new m("invalid_payload", "context version must be 2");
  const n = DE(t.purpose);
  ln(t.requestId, "context.requestId"), t.grantId !== void 0 && Li(t.grantId, "context.grantId");
  const r = vt(t.display) ? t.display : null;
  if (!r) throw new m("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new m("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!vt(c)) throw new m("invalid_payload", `context.display.secrets[${d}] must be an object`);
    ln(c.name, `context.display.secrets[${d}].name`), NE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Li(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Li(r.command, "context.display.command"), r.egress !== void 0 && Li(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!vt(i)) throw new m("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Sc(i.env, "context.display.source.env"), i.tags !== void 0 && Sc(i.tags, "context.display.source.tags"), i.skills !== void 0 && Sc(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && yd(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = vt(t.signature) ? t.signature : null;
  if (!o) throw new m("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new m("invalid_payload", "context signature alg must be ed25519");
  ln(o.keyId, "context.signature.keyId"), ln(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!vt(s)) throw new m("invalid_payload", "context.agent must be an object");
    const c = vt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new m("invalid_payload", "context.agent.publicKey must be an object");
    ln(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Li(c.fingerprint, "context.agent.publicKey.fingerprint"), ln(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = Dl(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new m("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new m("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !vt(a))
    throw new m("invalid_payload", "context.release must be an object");
  return ln(t.expiresAt, "context.expiresAt"), t;
}
function qa(e) {
  const { signature: t, ...n } = e;
  return he(n);
}
function Ml(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new m("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new m("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function ya(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new m("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new m("context_expired", "signed context is expired", !0);
  if (!Ek({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: qa(e.context)
  })) throw new m("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Dl(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new m("context_expired", "signed release approval is expired", !0);
}
function Kl(e) {
  for (const [t, n] of St)
    n <= e && St.delete(t);
}
function ME() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function mi() {
  return typeof window < "u";
}
function Fl() {
  return new m("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function yg(e) {
  const t = ME();
  if (!t && e && mi()) throw Fl();
  return t;
}
function gg(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!vt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function jl(e = Date.now(), t = !1) {
  Kl(e);
  const n = yg(t);
  if (n)
    try {
      n.setItem(wg, JSON.stringify({ version: 2, entries: [...St] }));
    } catch {
      if (t && mi()) throw Fl();
    }
}
function mg(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && St.set(r, Math.max(St.get(r) ?? 0, i));
  n && jl(t);
}
function Vl() {
  if (!(Vi || typeof BroadcastChannel > "u"))
    try {
      Vi = new BroadcastChannel(HE), Vi.addEventListener("message", (e) => {
        const t = vt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || mg(gg({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Vi = null;
    }
}
function KE(e = Date.now()) {
  Ff || (Vl(), bg(e, mi()), Ff = !0);
}
function bg(e = Date.now(), t = !1) {
  Vl();
  const n = yg(t);
  if (n)
    try {
      mg(gg(JSON.parse(n.getItem(wg) ?? "null"), e), e, !1), Kl(e);
    } catch {
      if (t && mi()) throw Fl();
      jl(e);
    }
}
function FE(e) {
  Vl();
  try {
    Vi?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function jE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function VE(e) {
  const t = jE();
  if (t) return await t.request(UE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new m("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function vg(e, t) {
  KE(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new m("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Kl(t);
  for (const r of n.keys())
    if (St.has(r))
      throw new m("context_replayed", "signed context requestId was already used", !0);
  if (St.size + n.size > LE)
    throw new m("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function bi(e, t = Date.now()) {
  vg(e, t);
}
async function uo(e, t = Date.now()) {
  const n = [...e];
  await VE(() => {
    bg(t, mi());
    const r = vg(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, St.get(o));
    for (const [o, s] of r) St.set(o, s);
    try {
      jl(t, mi());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? St.delete(s) : St.set(s, a);
      throw o;
    }
    FE([...r]);
  });
}
async function qE(e, t) {
  if (e.purpose !== "agent-deliver") throw new m("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new m("invalid_context", "agent delivery context is missing grantId");
  const n = Dl(e.release, "invalid_context");
  if (n.name !== t) throw new m("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new m("invalid_context", "signed release TTL does not match display TTL");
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
function WE(e) {
  if (!e.agent) throw new m("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new m("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function GE(e) {
  const t = e.map((n) => qa(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(he(t))));
}
function jf(e) {
  return he(e.display);
}
const ZE = "1.2.3";
let mt = class gd extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof gd ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof gd && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${ZE}`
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
function Sn(e, t) {
  return e.exec(t)?.groups;
}
const xg = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, kg = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, Eg = /^\(.+?\).*?$/, Vf = /^tuple(?<array>(\[(\d*)\])*)$/;
function md(e) {
  let t = e.type;
  if (Vf.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += md(o), i < n - 1 && (t += ", ");
    }
    const r = Sn(Vf, e.type);
    return t += `)${r?.array || ""}`, md({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Hi(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += md(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function YE(e) {
  return e.type === "function" ? `function ${e.name}(${Hi(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Hi(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Hi(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Hi(e.inputs)})` : e.type === "constructor" ? `constructor(${Hi(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const Sg = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function XE(e) {
  return Sg.test(e);
}
function JE(e) {
  return Sn(Sg, e);
}
const Ag = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function QE(e) {
  return Ag.test(e);
}
function eS(e) {
  return Sn(Ag, e);
}
const _g = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function tS(e) {
  return _g.test(e);
}
function nS(e) {
  return Sn(_g, e);
}
const Ig = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function Tg(e) {
  return Ig.test(e);
}
function rS(e) {
  return Sn(Ig, e);
}
const Bg = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function iS(e) {
  return Bg.test(e);
}
function oS(e) {
  return Sn(Bg, e);
}
const Pg = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function sS(e) {
  return Pg.test(e);
}
function aS(e) {
  return Sn(Pg, e);
}
const cS = /^receive\(\) external payable$/;
function dS(e) {
  return cS.test(e);
}
const lS = /* @__PURE__ */ new Set(["indexed"]), bd = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class uS extends mt {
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
class fS extends mt {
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
class pS extends mt {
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
class hS extends mt {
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
class wS extends mt {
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
class yS extends mt {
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
class gS extends mt {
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
class Bi extends mt {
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
class mS extends mt {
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
class bS extends mt {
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
class vS extends mt {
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
class xS extends mt {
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
function kS(e, t, n) {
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
const Ac = /* @__PURE__ */ new Map([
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
function ES(e, t = {}) {
  if (tS(e))
    return SS(e, t);
  if (QE(e))
    return AS(e, t);
  if (XE(e))
    return _S(e, t);
  if (iS(e))
    return IS(e, t);
  if (sS(e))
    return TS(e);
  if (dS(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new mS({ signature: e });
}
function SS(e, t = {}) {
  const n = nS(e);
  if (!n)
    throw new Bi({ signature: e, type: "function" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Tr(r[a], {
      modifiers: bd,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = kt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(Tr(a[d], {
        modifiers: bd,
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
function AS(e, t = {}) {
  const n = eS(e);
  if (!n)
    throw new Bi({ signature: e, type: "event" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Tr(r[s], {
      modifiers: lS,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function _S(e, t = {}) {
  const n = JE(e);
  if (!n)
    throw new Bi({ signature: e, type: "error" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Tr(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function IS(e, t = {}) {
  const n = oS(e);
  if (!n)
    throw new Bi({ signature: e, type: "constructor" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Tr(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function TS(e) {
  const t = aS(e);
  if (!t)
    throw new Bi({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const BS = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, PS = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, $S = /^u?int$/;
function Tr(e, t) {
  const n = kS(e, t?.type, t?.structs);
  if (Ac.has(n))
    return Ac.get(n);
  const r = Eg.test(e), i = Sn(r ? PS : BS, e);
  if (!i)
    throw new pS({ param: e });
  if (i.name && RS(i.name))
    throw new hS({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = kt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Tr(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if ($S.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !$g(c))
    throw new fS({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new wS({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (bd.has(i.modifier) && !CS(c, !!i.array))
      throw new yS({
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
  return Ac.set(n, l), l;
}
function kt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? kt(a, [...t, n.trim()]) : kt(a, t, `${n}${s}`, r);
      case "(":
        return kt(a, t, `${n}${s}`, r + 1);
      case ")":
        return kt(a, t, `${n}${s}`, r - 1);
      default:
        return kt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new xS({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function $g(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || xg.test(e) || kg.test(e);
}
const OS = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function RS(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || xg.test(e) || kg.test(e) || OS.test(e);
}
function CS(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function LS(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!Tg(a))
      continue;
    const c = rS(a);
    if (!c)
      throw new Bi({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const y = Tr(h, {
        type: "struct"
      });
      l.push(y);
    }
    if (!l.length)
      throw new bS({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = Og(c, t);
  }
  return r;
}
const HS = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function Og(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (Eg.test(s.type))
      r.push(s);
    else {
      const c = Sn(HS, s.type);
      if (!c?.type)
        throw new gS({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new vS({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: Og(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if ($g(l))
        r.push(s);
      else
        throw new uS({ type: l });
    }
  }
  return r;
}
function US(e) {
  const t = LS(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    Tg(o) || n.push(ES(o, t));
  }
  return n;
}
function Rg(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => NS(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function NS(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${Rg(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function To(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Ce(e) {
  return To(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const Cg = "2.54.6";
let _c = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${Cg}`
};
class ee extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ee ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ee && n.cause.docsPath || n.docsPath, o = _c.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ..._c.version ? [`Version: ${_c.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = Cg;
  }
  walk(t) {
    return Lg(this, t);
  }
}
function Lg(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? Lg(e.cause, t) : t ? null : e;
}
class DS extends ee {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${Rg(n, { includeName: !0 })})`,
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
class zS extends ee {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class MS extends ee {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class KS extends ee {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Ce(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class FS extends ee {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class jS extends ee {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class VS extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class qS extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class WS extends ee {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class Hg extends ee {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class Ug extends ee {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Pi(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Qn(e, { dir: t, size: n }) : GS(e, { dir: t, size: n });
}
function Qn(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new Ug({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function GS(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new Ug({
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
class ql extends ee {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class ZS extends ee {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class YS extends ee {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function fo(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function en(e, { size: t }) {
  if (Ce(e) > t)
    throw new YS({
      givenSize: Ce(e),
      maxSize: t
    });
}
function Ng(e, t = {}) {
  const { signed: n } = t;
  t.size && en(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Wl(e, t = {}) {
  const n = Ng(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new ql({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const XS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function po(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? Q(e, t) : typeof e == "string" ? zg(e, t) : typeof e == "boolean" ? Dg(e, t) : it(e, t);
}
function Dg(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (en(n, { size: t.size }), Pi(n, { size: t.size })) : n;
}
function it(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += XS[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (en(r, { size: t.size }), Pi(r, { dir: "right", size: t.size })) : r;
}
function Q(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new ql({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Pi(a, { size: r }) : a;
}
const JS = /* @__PURE__ */ new TextEncoder();
function zg(e, t = {}) {
  const n = JS.encode(e);
  return it(n, t);
}
const QS = /* @__PURE__ */ new TextEncoder();
function Gl(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? tA(e, t) : typeof e == "boolean" ? eA(e, t) : To(e) ? ir(e, t) : Mg(e, t);
}
function eA(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (en(n, { size: t.size }), Pi(n, { size: t.size })) : n;
}
const cn = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function qf(e) {
  if (e >= cn.zero && e <= cn.nine)
    return e - cn.zero;
  if (e >= cn.A && e <= cn.F)
    return e - (cn.A - 10);
  if (e >= cn.a && e <= cn.f)
    return e - (cn.a - 10);
}
function ir(e, t = {}) {
  let n = e;
  t.size && (en(n, { size: t.size }), n = Pi(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = qf(r.charCodeAt(a++)), d = qf(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ee(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function tA(e, t) {
  const n = Q(e, t);
  return ir(n);
}
function Mg(e, t = {}) {
  const n = QS.encode(e);
  return typeof t.size == "number" ? (en(n, { size: t.size }), Pi(n, { dir: "right", size: t.size })) : n;
}
const cs = /* @__PURE__ */ BigInt(2 ** 32 - 1), Wf = /* @__PURE__ */ BigInt(32);
function nA(e, t = !1) {
  return t ? { h: Number(e & cs), l: Number(e >> Wf & cs) } : { h: Number(e >> Wf & cs) | 0, l: Number(e & cs) | 0 };
}
function rA(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = nA(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const iA = (e, t, n) => e << n | t >>> 32 - n, oA = (e, t, n) => t << n | e >>> 32 - n, sA = (e, t, n) => t << n - 32 | e >>> 64 - n, aA = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function cA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Gf(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ho(e, ...t) {
  if (!cA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function ga(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Kg(e, t) {
  ho(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function dA(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function wo(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ic(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Nt(e, t) {
  return e << 32 - t | e >>> t;
}
const lA = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function uA(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function fA(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = uA(e[t]);
  return e;
}
const Zf = lA ? (e) => e : fA;
function pA(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Zl(e) {
  return typeof e == "string" && (e = pA(e)), ho(e), e;
}
class Fg {
}
function jg(e) {
  const t = (r) => e().update(Zl(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const hA = BigInt(0), Ui = BigInt(1), wA = BigInt(2), yA = BigInt(7), gA = BigInt(256), mA = BigInt(113), Vg = [], qg = [], Wg = [];
for (let e = 0, t = Ui, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Vg.push(2 * (5 * r + n)), qg.push((e + 1) * (e + 2) / 2 % 64);
  let i = hA;
  for (let o = 0; o < 7; o++)
    t = (t << Ui ^ (t >> yA) * mA) % gA, t & wA && (i ^= Ui << (Ui << /* @__PURE__ */ BigInt(o)) - Ui);
  Wg.push(i);
}
const Gg = rA(Wg, !0), bA = Gg[0], vA = Gg[1], Yf = (e, t, n) => n > 32 ? sA(e, t, n) : iA(e, t, n), Xf = (e, t, n) => n > 32 ? aA(e, t, n) : oA(e, t, n);
function xA(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Yf(d, l, 1) ^ n[a], f = Xf(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = qg[s], c = Yf(i, o, a), d = Xf(i, o, a), l = Vg[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= bA[r], e[1] ^= vA[r];
  }
  wo(n);
}
class Yl extends Fg {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Gf(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = dA(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Zf(this.state32), xA(this.state32, this.rounds), Zf(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    ga(this), t = Zl(t), ho(t);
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
    ga(this, !1), ho(t), this.finish();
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
    return Gf(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Kg(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, wo(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Yl(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const kA = (e, t, n) => jg(() => new Yl(t, e, n)), EA = kA(1, 136, 256 / 8);
function qt(e, t) {
  const n = t || "hex", r = EA(To(e, { strict: !1 }) ? Gl(e) : e);
  return n === "bytes" ? r : po(r);
}
const SA = (e) => qt(Gl(e));
function AA(e) {
  return SA(e);
}
function _A(e) {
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
const IA = (e) => {
  const t = typeof e == "string" ? e : YE(e);
  return _A(t);
};
function TA(e) {
  return AA(IA(e));
}
class Rr extends ee {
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
class Zg extends Map {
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
const Tc = /* @__PURE__ */ new Zg(8192);
function Yg(e, t) {
  if (Tc.has(`${e}.${t}`))
    return Tc.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = qt(Mg(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return Tc.set(`${e}.${t}`, o), o;
}
const BA = /^0x[a-fA-F0-9]{40}$/, Bc = /* @__PURE__ */ new Zg(8192);
function Cr(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (Bc.has(r))
    return Bc.get(r);
  const i = BA.test(e) ? e.toLowerCase() === e ? !0 : n ? Yg(e) === e : !0 : !1;
  return Bc.set(r, i), i;
}
function PA(e) {
  return typeof e[0] == "string" ? Bt(e) : $A(e);
}
function $A(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function Bt(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function Xl(e, t, n, { strict: r } = {}) {
  return To(e, { strict: !1 }) ? em(e, t, n, {
    strict: r
  }) : Qg(e, t, n, {
    strict: r
  });
}
function Xg(e, t) {
  if (typeof t == "number" && t > 0 && t > Ce(e) - 1)
    throw new Hg({
      offset: t,
      position: "start",
      size: Ce(e)
    });
}
function Jg(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Ce(e) !== n - t)
    throw new Hg({
      offset: n,
      position: "end",
      size: Ce(e)
    });
}
function Qg(e, t, n, { strict: r } = {}) {
  Xg(e, t);
  const i = e.slice(t, n);
  return r && Jg(i, t, n), i;
}
function em(e, t, n, { strict: r } = {}) {
  Xg(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Jg(i, t, n), i;
}
const OA = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, tm = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Jl(e, t) {
  if (e.length !== t.length)
    throw new FS({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = RA({
    params: e,
    values: t
  });
  return eu(n);
}
function RA({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Ql({ param: e[r], value: t[r] }));
  return n;
}
function Ql({ param: e, value: t }) {
  const n = Wa(e.type);
  if (n) {
    const [r, i] = n;
    return LA(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return zA(t, {
      param: e
    });
  if (e.type === "address")
    return CA(t);
  if (e.type === "bool")
    return UA(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = tm.exec(e.type) ?? [];
    return NA(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return HA(t, { param: e });
  if (e.type === "string")
    return DA(t);
  throw new VS(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function eu(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += Ce(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(Q(t + i, { size: 32 })), r.push(a), i += Ce(a)) : n.push(a);
  }
  return Bt([...n, ...r]);
}
function CA(e) {
  if (!Cr(e))
    throw new Rr({ address: e });
  return { dynamic: !1, encoded: Qn(e.toLowerCase()) };
}
function LA(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new WS(e);
  if (!r && e.length !== t)
    throw new MS({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && vd(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Ql({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = eu(o);
    if (r) {
      const a = Q(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: Bt([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: Bt(o.map(({ encoded: s }) => s))
  };
}
function HA(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Ce(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Qn(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: Bt([
        Qn(Q(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new KS({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Qn(e, { dir: "right" }) };
}
function UA(e) {
  if (typeof e != "boolean")
    throw new ee(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Qn(Dg(e)) };
}
function NA(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new ql({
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
function DA(e) {
  const t = zg(e), n = Math.ceil(Ce(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Qn(Xl(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: Bt([
      Qn(Q(Ce(t), { size: 32 })),
      ...r
    ])
  };
}
function zA(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Ql({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? eu(r) : Bt(r.map(({ encoded: i }) => i))
  };
}
function Wa(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function vd(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(vd);
  const n = Wa(t);
  return n ? vd({ ...e, type: n[1] }) : !1;
}
const MA = (e) => Xl(TA(e), 0, 4);
class Jf extends ee {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class KA extends ee {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class FA extends ee {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const jA = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new FA({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new KA({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Jf({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Jf({ offset: e });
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
function tu(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(jA);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function VA(e, t = {}) {
  typeof t.size < "u" && en(e, { size: t.size });
  const n = it(e, t);
  return Ng(n, t);
}
function qA(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (en(n, { size: t.size }), n = fo(n)), n.length > 1 || n[0] > 1)
    throw new ZS(n);
  return !!n[0];
}
function gn(e, t = {}) {
  typeof t.size < "u" && en(e, { size: t.size });
  const n = it(e, t);
  return Wl(n, t);
}
function WA(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (en(n, { size: t.size }), n = fo(n, { dir: "right" })), new TextDecoder().decode(n);
}
function GA(e, t) {
  const n = typeof t == "string" ? ir(t) : t, r = tu(n);
  if (Ce(n) === 0 && e.length > 0)
    throw new zS();
  if (Ce(t) && Ce(t) < 32)
    throw new DS({
      data: typeof t == "string" ? t : it(t),
      params: e,
      size: Ce(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = ai(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function ai(e, t, { staticPosition: n }) {
  const r = Wa(t.type);
  if (r) {
    const [i, o] = r;
    return YA(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return e_(e, t, { staticPosition: n });
  if (t.type === "address")
    return ZA(e);
  if (t.type === "bool")
    return XA(e);
  if (t.type.startsWith("bytes"))
    return JA(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return QA(e, t);
  if (t.type === "string")
    return t_(e, { staticPosition: n });
  throw new qS(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Qf = 32, xd = 32;
function ZA(e) {
  const t = e.readBytes(32);
  return [Yg(it(Qg(t, -20))), 32];
}
function YA(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = gn(e.readBytes(xd)), a = r + s, c = a + Qf;
    e.setPosition(a);
    const d = gn(e.readBytes(Qf)), l = yo(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, y] = ai(e, t, {
        staticPosition: c
      });
      u += y, f.push(h), y === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (yo(t)) {
    const s = gn(e.readBytes(xd)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = ai(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = ai(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function XA(e) {
  return [qA(e.readBytes(32), { size: 32 }), 32];
}
function JA(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = gn(e.readBytes(32));
    e.setPosition(n + s);
    const a = gn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [it(c), 32];
  }
  return [it(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function QA(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? VA(i, { signed: n }) : gn(i, { signed: n }),
    32
  ];
}
function e_(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (yo(t)) {
    const s = gn(e.readBytes(xd)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = ai(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = ai(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function t_(e, { staticPosition: t }) {
  const n = gn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = gn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = WA(fo(o));
  return e.setPosition(t + 32), [s, 32];
}
function yo(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(yo);
  const n = Wa(e.type);
  return !!(n && yo({ ...e, type: n[1] }));
}
const n_ = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), r_ = {
  ether: -9,
  wei: 9
};
function i_(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function kd(e, t = "wei") {
  return i_(e, r_[t]);
}
function o_(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class s_ extends ee {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        o_(t),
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
class a_ extends ee {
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
class c_ extends ee {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function vi(e, t = "hex") {
  const n = nm(e), r = tu(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? it(r.bytes) : r.bytes;
}
function nm(e) {
  return Array.isArray(e) ? d_(e.map((t) => nm(t))) : l_(e);
}
function d_(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = rm(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function l_(e) {
  const t = typeof e == "string" ? ir(e) : e, n = rm(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function rm(e) {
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
class Ga extends ee {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${kd(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(Ga, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class im extends ee {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${kd(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${kd(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(im, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const nu = 2n ** 256n - 1n;
function om(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => ir(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => it(o));
}
function sm(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => ir(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => ir(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => it(s));
}
function u_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function f_(e, t, n) {
  return e & t ^ ~e & n;
}
function p_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class h_ extends Fg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ic(this.buffer);
  }
  update(t) {
    ga(this), t = Zl(t), ho(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Ic(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ga(this), Kg(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, wo(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    u_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Ic(t), c = this.outputLen;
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
const jn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), w_ = /* @__PURE__ */ Uint32Array.from([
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
]), Vn = /* @__PURE__ */ new Uint32Array(64);
class y_ extends h_ {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = jn[0] | 0, this.B = jn[1] | 0, this.C = jn[2] | 0, this.D = jn[3] | 0, this.E = jn[4] | 0, this.F = jn[5] | 0, this.G = jn[6] | 0, this.H = jn[7] | 0;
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
      Vn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Vn[u - 15], p = Vn[u - 2], h = Nt(f, 7) ^ Nt(f, 18) ^ f >>> 3, y = Nt(p, 17) ^ Nt(p, 19) ^ p >>> 10;
      Vn[u] = y + Vn[u - 7] + h + Vn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Nt(a, 6) ^ Nt(a, 11) ^ Nt(a, 25), p = l + f + f_(a, c, d) + w_[u] + Vn[u] | 0, y = (Nt(r, 2) ^ Nt(r, 13) ^ Nt(r, 22)) + p_(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    wo(Vn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), wo(this.buffer);
  }
}
const g_ = /* @__PURE__ */ jg(() => new y_()), m_ = g_;
function b_(e, t) {
  return m_(To(e, { strict: !1 }) ? Gl(e) : e);
}
function v_(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = b_(t);
  return i.set([n], 0), r === "bytes" ? i : it(i);
}
function x_(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(v_({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const ep = 6, am = 32, ru = 4096, cm = am * ru, tp = cm * ep - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * ru * ep, dm = 1;
class k_ extends ee {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class lm extends ee {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class E_ extends ee {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class S_ extends ee {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${dm}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function A_(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? ir(e.data) : e.data, r = Ce(n);
  if (!r)
    throw new lm();
  if (r > tp)
    throw new k_({
      maxSize: tp,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = tu(new Uint8Array(cm));
    let c = 0;
    for (; c < ru; ) {
      const d = n.slice(s, s + (am - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => it(a.bytes));
}
function __(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? A_({ data: t, to: r }), o = e.commitments ?? om({ blobs: i, kzg: n, to: r }), s = e.proofs ?? sm({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function I_(e) {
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
  throw new s_({ transaction: e });
}
class Za extends ee {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function T_(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Cr(i))
        throw new Rr({ address: i });
      if (r < 0)
        throw new Za({ chainId: r });
    }
  iu(e);
}
function B_(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new lm();
    for (const n of t) {
      const r = Ce(n), i = Wl(Xl(n, 0, 1));
      if (r !== 32)
        throw new E_({ hash: n, size: r });
      if (i !== dm)
        throw new S_({
          hash: n,
          version: i
        });
    }
  }
  iu(e);
}
function iu(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new Za({ chainId: t });
  if (i && !Cr(i))
    throw new Rr({ address: i });
  if (r && r > nu)
    throw new Ga({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new im({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function P_(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Za({ chainId: t });
  if (o && !Cr(o))
    throw new Rr({ address: o });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > nu)
    throw new Ga({ maxFeePerGas: r });
}
function $_(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Cr(o))
    throw new Rr({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Za({ chainId: t });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > nu)
    throw new Ga({ maxFeePerGas: r });
}
function Ya(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new c_({ storageKey: i[o] });
    if (!Cr(r, { strict: !1 }))
      throw new Rr({ address: r });
    t.push([r, i]);
  }
  return t;
}
function O_(e, t) {
  const n = I_(e);
  return n === "eip1559" ? L_(e, t) : n === "eip2930" ? H_(e, t) : n === "eip4844" ? C_(e, t) : n === "eip7702" ? R_(e, t) : U_(e);
}
function R_(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  T_(e);
  const f = Ya(l), p = N_(n);
  return Bt([
    "0x04",
    vi([
      Q(r),
      o ? Q(o) : "0x",
      d ? Q(d) : "0x",
      c ? Q(c) : "0x",
      i ? Q(i) : "0x",
      s ?? "0x",
      a ? Q(a) : "0x",
      u ?? "0x",
      f,
      p,
      ...Bo(e, t)
    ])
  ]);
}
function C_(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  B_(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((C) => it(C)), O = e.kzg, T = om({
      blobs: x,
      kzg: O
    });
    if (typeof f > "u" && (f = x_({
      commitments: T
    })), typeof p > "u") {
      const C = sm({ blobs: x, commitments: T, kzg: O });
      p = __({ blobs: x, commitments: T, proofs: C });
    }
  }
  const h = Ya(l), y = [
    Q(n),
    i ? Q(i) : "0x",
    d ? Q(d) : "0x",
    c ? Q(c) : "0x",
    r ? Q(r) : "0x",
    o ?? "0x",
    s ? Q(s) : "0x",
    u ?? "0x",
    h,
    a ? Q(a) : "0x",
    f ?? [],
    ...Bo(e, t)
  ], w = [], b = [], g = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: O, commitment: T, proof: C } = p[x];
      w.push(O), b.push(T), g.push(C);
    }
  return Bt([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    vi(p ? [y, w, b, g] : y)
  ]);
}
function L_(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  iu(e);
  const u = Ya(d), f = [
    Q(n),
    i ? Q(i) : "0x",
    c ? Q(c) : "0x",
    a ? Q(a) : "0x",
    r ? Q(r) : "0x",
    o ?? "0x",
    s ? Q(s) : "0x",
    l ?? "0x",
    u,
    ...Bo(e, t)
  ];
  return Bt([
    "0x02",
    vi(f)
  ]);
}
function H_(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  P_(e);
  const l = Ya(c), u = [
    Q(n),
    o ? Q(o) : "0x",
    d ? Q(d) : "0x",
    r ? Q(r) : "0x",
    s ?? "0x",
    a ? Q(a) : "0x",
    i ?? "0x",
    l,
    ...Bo(e, t)
  ];
  return Bt([
    "0x01",
    vi(u)
  ]);
}
function U_(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  $_(e);
  let d = [
    o ? Q(o) : "0x",
    c ? Q(c) : "0x",
    r ? Q(r) : "0x",
    s ?? "0x",
    a ? Q(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    Q(n),
    "0x",
    "0x"
  ]), vi(d);
}
function Bo(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = fo(n.r), s = fo(n.s);
  return [typeof i == "number" ? i ? Q(1) : "0x" : r === 0n ? "0x" : r === 1n ? Q(1) : r === 27n ? "0x" : Q(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function N_(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? po(r) : "0x",
      s,
      i ? po(i) : "0x",
      ...Bo({}, o)
    ]);
  }
  return t;
}
class D_ extends ee {
  constructor({ domain: t }) {
    super(`Invalid domain "${n_(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class z_ extends ee {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class M_ extends ee {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function K_(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(tm);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [y, w, b] = f;
        Q(u, {
          signed: w === "int",
          size: Number.parseInt(b, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Cr(u))
        throw new Rr({ address: u });
      const p = l.match(OA);
      if (p) {
        const [y, w] = p;
        if (w && Ce(u) !== Number.parseInt(w, 10))
          throw new jS({
            expectedSize: Number.parseInt(w, 10),
            givenSize: Ce(u)
          });
      }
      const h = i[l];
      h && (F_(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new D_({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new z_({ primaryType: r, types: i });
}
function um({ domain: e }) {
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
function F_(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new M_({ type: e });
}
function j_(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: um({ domain: t }),
    ...e.types
  };
  K_({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(V_({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(fm({
    data: n,
    primaryType: r,
    types: i
  })), qt(PA(o));
}
function V_({ domain: e, types: t }) {
  return fm({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function fm({ data: e, primaryType: t, types: n }) {
  const r = pm({
    data: e,
    primaryType: t,
    types: n
  });
  return qt(r);
}
function pm({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [q_({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = wm({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return Jl(r, i);
}
function q_({ primaryType: e, types: t }) {
  const n = po(W_({ primaryType: e, types: t }));
  return qt(n);
}
function W_({ primaryType: e, types: t }) {
  let n = "";
  const r = hm({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function hm({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    hm({ primaryType: o.type, types: t }, n);
  return n;
}
function wm({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      qt(pm({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, qt(r)];
  if (n === "string")
    return [{ type: "bytes32" }, qt(po(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => wm({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      qt(Jl(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function G_(e) {
  const t = em(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Wl(t) >= 192)
    return "legacy";
  throw new a_({ serializedType: t });
}
const np = "bitcoin-taproot-keypath-v1", rp = "bip341-sighash-default-keypath", ym = ["bitcoin", "testnet", "signet", "regtest"], xi = 21000000n * 100000000n, gm = 137, mm = /^[0-9a-f]+$/, Z_ = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", Y_ = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", X_ = 734539939, J_ = 1;
function se(e) {
  throw new m("invalid_payload", e);
}
function ip(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && se(`${t} must be an object`), e;
}
function op(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && se(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && se(`${n} is missing required fields: ${i.join(", ")}`);
}
function Ss(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !mm.test(e)) && se(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function Q_(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && se(`${t} must be an integer in ${n}..${r}`), e;
}
function ge(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Vr(e, t, n, r) {
  return t + n > e.length && se(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function ds(e, t, n) {
  t >= e.length && se(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && se(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Pc(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function e3(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Ze(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function ma(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function bm(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  se("transaction output uses an unsupported script template");
}
function vm(e) {
  (e.length === 0 || e.length % 2 || e.length > gm * 2 || !mm.test(e)) && se("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && se("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = ds(t, n, "input count");
  n = i, r !== 1 && se("transaction must contain exactly one input");
  const [o, s] = Vr(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && se("outpoint hash must not be null");
  const [a, c] = Vr(t, n, 4, "outpoint index");
  n = c;
  const d = Pc(a), [l, u] = ds(t, n, "scriptSig length");
  n = u, l !== 0 && se("scriptSig must be empty");
  const [f, p] = Vr(t, n, 4, "sequence");
  n = p;
  const h = Pc(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && se("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [y, w] = ds(t, n, "output count");
  n = w, y !== 1 && y !== 2 && se("transaction must contain one or two outputs");
  const b = [], g = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < y; H += 1) {
    const [L, P] = Vr(t, n, 8, `output ${H} amount`);
    n = P;
    const U = e3(L);
    (U < 1n || U > xi) && se(`output ${H} amount is outside the Bitcoin money range`);
    const [D, E] = ds(t, n, `output ${H} script length`);
    n = E;
    const [S, k] = Vr(t, n, D, `output ${H} script`);
    n = k;
    const v = bm(S);
    D !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[v] && se(`output ${H} script length is not canonical for ${v}`), U < g[v] && se(`output ${H} is below the V1 ${v} dust floor`), b.push({ amountSats: U, scriptPubKey: S, kind: v });
  }
  const [x, O] = Vr(t, n, 4, "locktime");
  n = O;
  const T = Pc(x);
  T !== 0 && se("locktime must be exactly zero"), n !== t.length && se("transaction has trailing bytes");
  const C = b.reduce((H, L) => H + L.amountSats, 0n);
  return (C < 1n || C > xi) && se("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: b, locktime: T };
}
function t3(e, t) {
  const n = de(new TextEncoder().encode(e));
  return de(ge(n, n, t));
}
function n3(e, t, n) {
  const r = ge(e.prevoutHashLe, Ze(e.prevoutIndex)), i = ge(new Uint8Array([n.length]), n), o = e.outputs.map((a) => ge(ma(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = ge(
    new Uint8Array([0, 0]),
    Ze(2),
    Ze(e.locktime),
    de(r),
    de(ma(t)),
    de(i),
    de(Ze(e.sequence)),
    de(ge(...o)),
    new Uint8Array([0]),
    Ze(0)
  );
  return t3("TapSighash", s);
}
function r3(e) {
  return BigInt(`0x${Y(e)}`);
}
function Ed(e) {
  return Jd(de(e));
}
function sp(e, t) {
  const n = ge(new Uint8Array([e]), t), r = de(de(n)).slice(0, 4), i = ge(n, r);
  let o = r3(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = Z_[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function i3(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function o3(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function $c(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...i3(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? J_ : X_, a = o3(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => Y_[d]).join("")}`;
}
function go(e, t) {
  const n = bm(t), r = e === "bitcoin";
  return n === "p2pkh" ? sp(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? sp(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? $c(e, 0, t.slice(2)) : $c(e, 1, t.slice(2));
}
function s3(e) {
  const t = Ed(e), n = ge(new Uint8Array([0, 20]), t);
  return [
    ge(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    ge(new Uint8Array([169, 20]), Ed(n), new Uint8Array([135]))
  ];
}
function ci(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function ls(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function xm(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function km(e) {
  return Y(de(de(e.raw)).slice().reverse());
}
function a3(e, t) {
  const n = t.transaction, r = Z("bitcoin.network", { network: e.network }), i = [
    Z("bitcoin.title"),
    ...t.highFeeWarning ? [Z("bitcoin.highFeeWarning"), ""] : [],
    r,
    Z("bitcoin.networkWarning"),
    Z("bitcoin.input", { txid: Y(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    Z("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: ls(BigInt(e.prevout.amountSats)) }),
    Z("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(Z("bitcoin.output", {
      index: s + 1,
      address: go(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: ls(o.amountSats),
      role: Z(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    Z("bitcoin.fee", { sats: t.feeSats.toString(), btc: ls(t.feeSats), rate: xm(t.feeSats, t.signedVsize) }),
    Z("bitcoin.vsize", { vsize: t.signedVsize }),
    Z(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    Z("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: ls(t.netLeavingSats) }),
    Z("bitcoin.unsignedTxid", { txid: km(n) }),
    Z("bitcoin.outputKey", { key: Y(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function c3(e, t) {
  const n = ip(e, "signingContext");
  op(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== np && se("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !ym.includes(n.network)) && se("bitcoin signing_context network is invalid");
  const r = Ss(n.unsignedTransaction, "unsignedTransaction");
  r.length > gm * 2 && se("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = ip(n.prevout, "signingContext.prevout");
  op(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = Q_(i.amountSats, "prevout.amountSats", 1, Number(xi)), s = Ss(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || se("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== rp && se("unsupported Bitcoin digest algorithm");
  const a = Ss(n.digest, "signingContext.digest", 64);
  return a !== t && se("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: np,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: rp,
    digest: a
  };
}
function Em(e, t, n) {
  const r = c3(e, t), i = vm(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (b) => Number.parseInt(b, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const b = Ss(n, "signing public key", 66);
    a = Uint8Array.from(b.match(/../g), (x) => Number.parseInt(x, 16)), a[0] !== 2 && a[0] !== 3 && se("signing public key must be compressed secp256k1");
    const g = Uy(b);
    ci(s, g) || se("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const b of i.outputs)
      s3(a).some((g) => ci(g, b.scriptPubKey)) && se("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((b, g) => ci(b.scriptPubKey, o) ? [g] : []);
  c.length > 1 && se("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((b, g) => b + g.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && se("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && se("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = Y(n3(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && se("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((b, g) => b + i.outputs[g].amountSats, 0n), y = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: a3(r, {
      transaction: i,
      outputKeyXOnly: s,
      feeSats: l,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: y,
      netLeavingSats: w
    }),
    facts: {
      network: r.network,
      spendingAddress: go(r.network, o),
      inputTxid: Y(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((b, g) => ({
        address: go(r.network, b.scriptPubKey),
        amountSats: b.amountSats,
        sameKey: c.includes(g)
      })),
      feeSats: l,
      feeRate: xm(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: y,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: km(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: Y(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const ap = `avault-agent-operation:v1
`;
function qr(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function cp(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Oc(e, t) {
  const n = cp(e), r = cp(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function As(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : di(e);
}
function di(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(di).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${di(t[n])}`).join(",")}}`;
}
const d3 = US([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), l3 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, u3 = new Map(
  d3.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [MA(e), { call: t, item: e }];
  })
);
function f3(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function p3(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const h3 = /* @__PURE__ */ new Set([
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
]), w3 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Rc(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Sm(e) {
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
function y3(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function g3(e) {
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
function m3(e) {
  if (e.length < 10) return null;
  const t = u3.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = GA(t.item.inputs, `0x${e.slice(10)}`), Jl(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: f3(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: As(n[i])
    }))
  };
}
function b3(e, t, n) {
  const r = Sm(e), i = p3(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : m3(i);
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
function v3(e) {
  const t = [Z("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(Z("sign.blindNotice")), t.push(
    Z("evm.type", { type: e.type }),
    e.to === null ? Z("evm.contractCreation") : Z("evm.to", { to: e.to }),
    Z("evm.value", { value: e.value }),
    Z("evm.nonce", { value: e.nonce }),
    Z("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(Z("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(Z("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(Z("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(Z("evm.call", { call: `${l3[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? Z("evm.selectorNone") : Z("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? Z("evm.calldataNone") : Z("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function x3(e) {
  En(e);
  const t = qr(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Rc(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = qr(e.unsignedTransaction);
      Rc(i, h3, "EVM transaction"), y3(e, i), Sm(i);
      const o = g3(i), s = O_(o), a = Oc(e.digest, qt(s)), c = b3(i, o, s);
      if (G_(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: yt(a),
        display: v3(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = qr(e.typedData);
      Rc(i, w3, "EIP-712 typed data");
      const o = qr(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = Oc(e.digest, j_(i));
      return {
        digest: s,
        challenge: yt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${As(o.chainId)}`,
          `domain.verifyingContract: ${As(o.verifyingContract)}`,
          `domain: ${di(o)}`,
          `types: ${di(qr(i.types))}`,
          `primaryType: ${As(i.primaryType)}`,
          `message: ${di(qr(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(ap) || e.canonicalPreimage.slice(ap.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Oc(e.digest, W2(de(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: yt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = Em(e, e.digest);
      return {
        digest: i.digest,
        challenge: yt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function _s(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      lw(t);
    } catch {
      throw new m("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Xa(e) {
  if (_s(e), En(e), !e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new m("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function k3(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Ti(n.curve);
  if (e === oo || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== oo || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new m("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Xa(t);
  }
}
const Po = 1048576, E3 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Je(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new m("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new m("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const dp = 524288, S3 = 4718592, A3 = 2162688;
function Ae(e) {
  throw new m("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function ue(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function ba(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function _3(e) {
  return E3.includes(ue(e, "kind")) || ba(ue(e, "prevout"), "parentTransaction");
}
function Am(e, t) {
  if (!e || typeof e != "object") return;
  const n = ue(e, "prevout");
  ba(n, "parentTransaction") && (Je(ue(n, "parentTransaction"), Po, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = ue(e, "unsignedTransaction");
  r !== void 0 && Je(r, 137, "unsignedTransaction");
  const i = ue(e, "digest");
  i !== void 0 && Je(i, 32, "digest", 32);
  const o = ue(n, "txid");
  o !== void 0 && Je(o, 32, "parent txid", 32);
  const s = ue(n, "scriptPubKey");
  s !== void 0 && Je(s, 25, "prevout script");
}
function ou(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > dp) && Ae("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Po * 2 : dp) && Ae("string size exceeded"), l(2);
    for (let y = 0; y < p.length; y++) {
      const w = p.charCodeAt(y);
      let b;
      if (w === 34 || w === 92 || w === 8 || w === 9 || w === 10 || w === 12 || w === 13) b = 2;
      else if (w < 32) b = 6;
      else if (w < 128) b = 1;
      else if (w < 2048) b = 2;
      else if (w >= 55296 && w <= 56319) {
        const g = p.charCodeAt(++y);
        g >= 56320 && g <= 57343 || Ae("unpaired Unicode surrogate"), b = 4;
      } else
        w >= 56320 && w <= 57343 && Ae("unpaired Unicode surrogate"), b = 3;
      l(b, h);
    }
  }
  const f = [{ value: e, depth: 0 }];
  for (; f.length; ) {
    const p = f.pop();
    if ("exit" in p) {
      d.delete(p.exit);
      continue;
    }
    (++s > 4096 || p.depth > 16) && Ae("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || Ae("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && Ae("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Ae("only JSON values are permitted"), d.has(h) && Ae("cyclic structure");
    const y = Array.isArray(h);
    !y && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Ae("only plain JSON objects are permitted"), y && h.length > 2048 && Ae("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const w = Reflect.ownKeys(h);
    if (y) {
      w.length !== h.length + 1 && Ae("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let b = h.length - 1; b >= 0; b--) {
        const g = Object.getOwnPropertyDescriptor(h, String(b));
        (!g || !("value" in g) || !g.enumerable) && Ae("array accessors/holes are not JSON"), f.push({ value: g.value, depth: p.depth + 1 });
      }
    } else {
      w.length > 128 && Ae("object field budget exceeded");
      const b = [];
      for (const g of w) {
        typeof g != "string" && Ae("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(h, g);
        (!("value" in x) || !x.enumerable) && Ae("accessor/nonenumerable fields are not JSON"), b.push([g, x.value]);
      }
      l(2 + Math.max(0, b.length - 1));
      for (const [g, x] of b) {
        u(g), l(1), g === "parentTransaction" && t.get(h) !== g && Ae("additional embedded proof copy");
        const O = t.get(h) === g;
        O && typeof x != "string" && Ae("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: O });
      }
    }
  }
}
function _m(e) {
  const t = /* @__PURE__ */ new Map();
  Am(e, t), ou(e, t, ue(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : A3);
}
function I3(e) {
  const t = ue(ue(e, "context"), "release"), n = ue(e, "delivery"), r = ue(ue(n, "operation_context"), "release"), i = [ue(e, "signingContext"), ue(e, "signing_context"), ue(t, "signingContext"), ue(n, "signing_context"), ue(r, "signingContext")];
  if (!i.some(_3)) return;
  ba(e, "signingContext") && ba(e, "signing_context") && Ae("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) Am(a, o);
  const s = ue(ue(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Ae("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Ae("material envelope string exceeded");
    }
  }
  ou(e, o, S3);
  for (const a of i) a !== void 0 && _m(a);
}
const T3 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], B3 = 2621440;
function Im(e) {
  const t = ue(e, "review");
  if (!T3.includes(ue(t, "kind"))) return;
  const n = ue(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = ue(ue(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = ue(o, String(s));
          ue(a, "label") === "review.field.parentTransaction" && (Je(ue(a, "value"), Po, "parentTransaction"), r.set(a, "value"));
        }
    }
  ou(e, r, B3, 1);
}
function or(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function le(e) {
  throw new m("invalid_payload", e);
}
function lp(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && le(`${t} must be an object`), e;
}
function up(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && le(`${n} has unsupported or missing fields`);
}
function fp(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && le(`${r} is outside its integer range`), e;
}
function Jr(e) {
  return de(de(e));
}
function Sd(e) {
  return Y(Jr(e).reverse());
}
function su(e) {
  Je(e, 33, "selected public key", 33), /^(02|03)/.test(e) || le("selected public key must be compressed secp256k1");
  const t = Qe(e);
  try {
    we.Point.fromBytes(t).assertValidity();
  } catch {
    le("selected public key is not a secp256k1 point");
  }
  return t;
}
function us(e) {
  const t = Ed(su(e));
  return {
    p2pkh: ge(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: ge(new Uint8Array([0, 20]), t),
    p2tr: ge(new Uint8Array([81, 32]), Uy(e))
  };
}
function P3(e) {
  const t = Je(e, Po, "parentTransaction"), n = Qe(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && le("funding transaction is truncated");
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
    return (h === 253 && y < 253n || h === 254 && y < 65536n || h === 255 && y < 4294967296n) && le(`funding ${p} has a nonminimal CompactSize`), (y > BigInt(Number.MAX_SAFE_INTEGER) || y > BigInt(f)) && le(`funding ${p} exceeds its bound`), Number(y);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && le("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && le("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > xi || l > xi) && le("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && le("funding transaction has trailing bytes or witnesses");
  const u = Jr(n);
  return { raw: n, outputs: d, hash: u, txid: Y(u.slice().reverse()) };
}
function $3(e, t) {
  _m(e);
  const n = lp(e, "Bitcoin signingContext"), r = lp(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Je(r.parentTransaction, Po, "parentTransaction"), up(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && le("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), ym.includes(n.network) || le("Bitcoin network is invalid"), Je(n.unsignedTransaction, 137, "unsignedTransaction"), Je(n.digest, 32, "digest", 32), n.digest !== t && le("Bitcoin context digest differs from request digest"), up(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), fp(r.amountSats, 1, Number(xi), "prevout amount"), Je(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Je(r.txid, 32, "parent txid", 32), fp(r.vout, 0, 4294967295, "prevout vout")), n;
}
function O3(e) {
  return ge(...e.outputs.map((t) => ge(ma(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function R3(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && le("unsupported ECDSA Bitcoin type");
  const i = ge(e.prevoutHashLe, Ze(e.prevoutIndex)), o = ge(new Uint8Array([r.length]), r), s = O3(e), a = t === "p2pkh" ? ge(Ze(2), new Uint8Array([1]), i, o, Ze(e.sequence), new Uint8Array([e.outputs.length]), s, Ze(e.locktime), Ze(1)) : ge(Ze(2), Jr(i), Jr(Ze(e.sequence)), i, o, ma(n), Ze(e.sequence), Jr(s), Ze(e.locktime), Ze(1));
  return Y(Jr(a));
}
function C3(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function Tm(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function Bm(e, t, n) {
  return e <= 0n && le("transaction fee must be positive"), e > 10000n * BigInt(n) && le("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function Pm(e, t, n, r) {
  const i = $3(e, t), o = vm(i.unsignedTransaction), s = us(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const g = i.prevout;
    c = P3(g.parentTransaction), (!ci(o.prevoutHashLe, c.hash) || g.txid !== c.txid || g.vout !== o.prevoutIndex || g.vout >= c.outputs.length) && le("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[g.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(g.amountSats) || Y(x.scriptPubKey) !== g.scriptPubKey) && le("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== Y(a) && le("prevout script does not match the selected key/type");
  const d = R3(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && le("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && le("selected BTC purpose point differs from selected key");
  const u = r ? [us(l.p2pkh).p2pkh, us(l.p2wpkh).p2wpkh, us(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((g, x) => u.some((O) => ci(O, g.scriptPubKey)) ? [x] : []);
  f.length > 1 && le("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((g, x) => g + x.amountSats, 0n), y = C3(i.addressType, o.raw.length), w = Bm(h, p, y.min), b = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: go(i.network, a),
      inputTxid: Y(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: Y(s.p2pkh),
      serializedScriptCode: `19${Y(s.p2pkh)}`,
      outputs: o.outputs.map((g, x) => ({ index: x, address: go(i.network, g.scriptPubKey), kind: g.kind, amountSats: g.amountSats, scriptPubKey: Y(g.scriptPubKey), returned: f.includes(x) })),
      feeSats: h,
      vsize: y,
      rate: Tm(h, y.min, y.max),
      highFeeWarning: w,
      returnedSats: b,
      netLeavingSats: p - b,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Sd(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function L3(e, t, n) {
  const r = Je(e, 71, "DER signature");
  r.length < 16 && le("DER signature must be 8..71 bytes"), Je(t, 32, "digest", 32);
  const i = su(n), o = Qe(r);
  try {
    const s = we.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !ci(s.toBytes("der"), o) || !we.verify(o, Qe(t), i, { prehash: !1, lowS: !0, format: "der" })) && le("invalid strict low-S DER signature for selected point/digest");
  } catch {
    le("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function H3(e, t, n, r, i) {
  const o = Pm(e, t, n, i), s = L3(r, o.digest, n), a = o.transaction, c = su(n), d = ge(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = ge(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = ge(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && le("Legacy signed size closure failed");
  } else {
    const h = ge(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = ge(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && le("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && le("signed vsize is outside its conservative range");
  const p = Bm(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: Y(s),
    signedTransaction: Y(l),
    weight: u,
    vsize: f,
    txid: Sd(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: Sd(l),
    feeSats: o.facts.feeSats,
    rate: Tm(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const Is = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function U3(e = Is) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const $m = "11111111111111111111111111111111", Om = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", N3 = "SysvarRecentB1ockHashes11111111111111111111", D3 = 2, z3 = 4, M3 = 3, K3 = 12;
function mn(e) {
  return { decoded: null, undecodedReason: e };
}
function Rm(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function au(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function F3(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === D3 && t.length === 12 ? j3(e, t) : n === z3 && t.length === 4 ? V3(e) : mn("unsupported_instruction");
}
function j3(e, t) {
  if (e.length !== 2) return mn("unsupported_instruction");
  const n = au(e);
  if (!n) return mn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: Rm(t, 4) }, undecodedReason: null };
}
function V3(e) {
  if (e.length !== 3) return mn("unsupported_instruction");
  const t = au(e);
  if (!t) return mn("unresolved_account");
  const [n, r, i] = t;
  return r !== N3 ? mn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function q3(e, t) {
  const n = t.length === 9 && t[0] === M3 && e.length === 3, r = t.length === 10 && t[0] === K3 && e.length === 4;
  if (!n && !r) return mn("unsupported_instruction");
  const i = au(e);
  if (!i) return mn("unresolved_account");
  const o = Rm(t, 1);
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
function W3(e, t, n) {
  return e === $m ? F3(t, n) : e === Om ? q3(t, n) : mn("unsupported_program");
}
const G3 = 32, Cc = 512, Ni = 256, pp = 8, Cm = 3, Lm = /* @__PURE__ */ new Map([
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
]), Hm = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Um(e) {
  return Lm.has(e) ? [] : ["review.note.unknownChain"];
}
function Nm(e) {
  const t = Lm.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function va(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Dm(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function er(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Dm(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class hp extends Error {
}
function xa(e, t, n, r, i, o) {
  if (i > G3) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new hp(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) xa(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new hp(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => xa(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: er(t, n) });
}
function Z3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const zm = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Mm = [["token", "address"], ["amount", "uint256"]], Y3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, X3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: zm } }, J3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: zm } }, Q3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Mm }
}, eI = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Mm }
};
function Di(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = Z3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const wp = (1n << 256n) - 1n, tI = (1n << 160n) - 1n;
function Lc(e, t, n, r, i) {
  const o = Dm(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? er("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function dr(e) {
  return typeof e == "string" ? e : er("string", e);
}
function Hc(e, t, n) {
  return { label: e, value: er("uint256", t), time: "unix-seconds", notes: [n] };
}
function yp(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, Cm - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function gp(e, t, n, r) {
  return t.maxima <= Cm ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function nI(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Di(e, t, Y3)) {
    const s = Lc("review.field.permitAmount", n.value, wp, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: dr(n.spender), elide: !0 },
        s.field,
        Hc("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: dr(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: er("uint256", n.nonce) }
      ]
    };
  }
  const i = Di(e, t, X3);
  if (i || Di(e, t, J3)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = yp(s.map((c, d) => {
      const l = va(c) ? c : {}, u = Lc("review.field.permitTokenAmount", l.amount, tI, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: dr(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: er("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: gp(
        { label: "review.field.spender", value: dr(n.spender), elide: !0 },
        a,
        s.length,
        Hc("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Di(e, t, Q3);
  if (o || Di(e, t, eI)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = yp(s.map((c, d) => {
      const l = va(c) ? c : {}, u = Lc("review.field.permitTokenAmount", l.amount, wp, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: dr(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: gp(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: dr(n.spender), elide: !0 },
        a,
        s.length,
        Hc("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: er("uint256", n.nonce) }]
    };
  }
  return null;
}
function Km(e) {
  return e.length <= Cc ? { name: e } : { name: `${e.slice(0, Cc / 2)} … ${e.slice(-Cc / 4)}`, notes: ["review.note.pathShortened"] };
}
function Uc(e) {
  const { name: t, notes: n } = Km(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function rI(e, t) {
  const n = e, r = va(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: um({ domain: r }),
    ...i
  }, s = Ka(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  xa(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const P = l.has(H), U = o.EIP712Domain.find((E) => E.name === H), D = P && U ? er(U.type, r[H]) : dr(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? Nm(D) : D,
      notes: [...H === "chainId" ? Um(D) : [], ...P ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = va(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? xa(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const y = h.covered, w = a.omitted + h.omitted;
  let b = null;
  try {
    b = f ? nI(o, n.primaryType, p) : null;
  } catch {
    b = null;
  }
  const g = y.slice(0, pp).map((H) => H.type === "address" ? { ...Uc(H), elide: !0 } : Uc(H)), x = Math.max(0, y.length - pp) + w;
  x > 0 && g.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const O = (H, L = 0) => {
    const P = Math.max(0, H.length - Ni) + L;
    return [
      ...H.slice(0, Ni).map(Uc),
      ...P > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: P }] }] : []
    ];
  }, T = JSON.stringify(n, null, 2), C = [
    { title: "review.group.typedDomain", fields: O(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: O(y, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Ni).map((H) => {
          const L = Km(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Ni ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Ni }] }] : []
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
        { label: "review.field.typedData", value: T, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(T).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: b?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: s, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...b ? b.summary : g,
      ...d.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: d.length }] }] : [],
      ...u("chainId", "review.field.chainId"),
      ...u("name", "review.field.domainName"),
      ...u("verifyingContract", "review.field.verifyingContract").map((H) => ({ ...H, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...b ? b.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...b ? { warnings: b.warnings } : {},
    details: C
  };
}
const mp = 3, bp = 3, iI = 3;
function Fm(e) {
  return e === $m ? ["review.note.systemProgram"] : e === Om ? ["review.note.tokenProgram"] : [];
}
function $o(e) {
  return e.length / 2;
}
function jm(e) {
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
function oI(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function vp(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: $o(e.dataHex) }, "review.note.notDecoded"]
  };
}
function sI(e, t) {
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
function xp(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function aI(e) {
  const t = jm(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const ka = (e) => e.kind !== "system-advance-nonce";
function cI(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? ka(s.decoded) ? aI(s.decoded) : xp(1) : [{ ...vp(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && ka(a) ? (t += 1, t <= mp ? sI(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= bp ? [{ ...vp(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, mp),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, bp),
    ...xp(n)
  ];
}
function dI(e) {
  return ka(e) ? [
    { label: "review.field.instruction", value: oI(e) },
    ...jm(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function lI(e) {
  return e.map((t) => t.index).join(", ");
}
function uI(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: $o(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Fm(e.programId) },
      ...t ? dI(t) : [],
      { label: "review.field.accountIndexes", value: lI(e.accounts) },
      n
    ]
  };
}
function fI(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !ka(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: cI(e),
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
            ...Fm(n.address)
          ]
        }))
      },
      ...e.instructions.map(uI),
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
function Ad(e) {
  return Hm.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Vm(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function qm(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function pI(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = qm(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= iI ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const kp = ((1n << 256n) - 1n).toString();
function hI(e) {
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
    const i = r.value === kp;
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
    const i = r.value === kp;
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
function wI(e) {
  const t = { label: "review.field.chainId", value: Nm(e.chainId), notes: Um(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [Hm.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = hI(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, Ad(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Vm(e), elide: !0 }, Ad(e), ...pI(e), t] };
}
function yI(e, t) {
  const n = Ka(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = wI(e);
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
          Vm(e),
          Ad(e),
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
          ...qm(e)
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
            notes: [{ key: "review.note.bytes", count: $o(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function Wm(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function gI(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = Wm(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: $o(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Ep = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function mI(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = Wm(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Ep[e.addressType]] },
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
              notes: [Ep[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: $o(e.unsignedTransaction) }],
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
function cu(e, t) {
  try {
    const n = py(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== my(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Ys(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new m("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function du(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Or(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = hy(n), Ef(r.seed, e.identity.selection, (i) => {
      const o = Y(e.identity.selection.chain === "solana" ? At.getPublicKey(i) : we.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new m("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new m("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && Ef(r.seed, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (Y(we.getPublicKey(d, !0)) !== a[c]) throw new m("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), Xs(r);
  }
}
async function bI(e) {
  return du(e, (t) => e.payload.kind === "message" ? Oy(t, e.payload.messageHex) : El(t, e.payload.digest, e.request.scheme));
}
const vI = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function qi(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = vI[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Gm extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const fs = 1232, Sp = 64, zi = 32, xI = 32, Ap = 128, _p = 256;
function Ue(e, t) {
  throw new Gm(e, t);
}
function Ip(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function kI(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function EI(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Ue("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Ue("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Ue("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Ue("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class SI {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && Ue("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && Ue("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = EI(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Zm(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Zm(t);
    Object.freeze(e);
  }
  return e;
}
function AI(e, t) {
  e instanceof Uint8Array || Ue("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== zi) && Ue("invalid_input", "expected public key must be 32 bytes"), e.length > fs - 1 - Sp && Ue("packet_too_large", `message of ${e.length} bytes cannot fit a ${fs}-byte transaction`);
  const n = new Uint8Array(e), r = qi(new Uint8Array(t)), i = new SI(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & Ap) !== 0) {
    const P = o & ~Ap;
    P !== 0 && Ue("unsupported_version", `Solana message version ${P} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * zi, "account keys"), f = Array.from({ length: l }, (P, U) => qi(u.subarray(U * zi, (U + 1) * zi))), p = qi(i.take(xI, "recent blockhash")), h = [];
  for (let P = i.compactU16("instruction count"); P > 0; P -= 1) {
    const U = i.u8("instruction program id index"), D = i.take(i.compactU16("instruction account count"), "instruction account indexes"), E = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: U, accountIndexes: D, data: E });
  }
  const y = [];
  if (s === "v0")
    for (let P = i.compactU16("address table lookup count"); P > 0; P -= 1) {
      const U = i.take(zi, "address table key"), D = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), E = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      y.push({ accountKey: U, writableIndexes: D, readonlyIndexes: E });
    }
  i.remaining !== 0 && Ue("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && Ue("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Ue("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, b = 0;
  for (const P of y)
    P.writableIndexes.length + P.readonlyIndexes.length === 0 && Ue("invalid_address_table_lookup", "an address table lookup loads no account"), w += P.writableIndexes.length, b += P.readonlyIndexes.length;
  const g = l + w + b;
  g > _p && Ue("invalid_address_table_lookup", `message addresses ${g} accounts; the limit is ${_p}`);
  for (const P of h) {
    (P.programIdIndex === 0 || P.programIdIndex >= l) && Ue("invalid_program_id_index", `instruction program id index ${P.programIdIndex} is not a static non-payer key`);
    for (const U of P.accountIndexes)
      U >= g && Ue("invalid_account_index", `instruction account index ${U} is outside the message's ${g} accounts`);
  }
  const x = kI(a) + a * Sp + n.length;
  x > fs && Ue("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${fs}`);
  const O = f.indexOf(r);
  (O === -1 || O >= a) && Ue("signer_not_required", "the expected key is not a required signer of this message");
  const T = f.map((P, U) => ({
    index: U,
    address: P,
    signer: U < a,
    writable: U < a ? U < a - c : U < l - d
  })), C = y.map((P) => ({
    accountKey: qi(P.accountKey),
    writableIndexes: Array.from(P.writableIndexes),
    readonlyIndexes: Array.from(P.readonlyIndexes)
  })), H = (P) => {
    if (P < l) return { source: "static", ...T[P] };
    const U = P - l < w;
    let D = P - l - (U ? 0 : w);
    for (const [E, S] of C.entries()) {
      const k = U ? S.writableIndexes : S.readonlyIndexes;
      if (D < k.length)
        return { source: "lookup", index: P, lookupIndex: E, accountKey: S.accountKey, tableIndex: k[D], writable: U };
      D -= k.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((P, U) => {
    const D = f[P.programIdIndex], E = Array.from(P.accountIndexes, H);
    return {
      index: U,
      programIdIndex: P.programIdIndex,
      programId: D,
      accounts: E,
      dataHex: Ip(P.data),
      ...W3(D, E, P.data)
    };
  });
  return Zm({
    version: s,
    messageHex: Ip(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: O, address: r, isFeePayer: O === 0 },
    staticAccountKeys: T,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: C,
    hasUndecodedContent: C.length > 0 || L.some((P) => P.decoded === null)
  });
}
function Wn(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function ps(e, t) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function vr(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new m("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function lu(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) lu(t);
    Object.freeze(e);
  }
  return e;
}
function uu(e, t) {
  if (_s(e), t && typeof t == "object") {
    const n = t.release;
    _s(n), n && typeof n == "object" && _s(n.signingContext);
  }
}
function Ym(e) {
  const t = Wn(e, "sign request");
  I3(t), uu(t.signingContext, t.context), En(t);
  const n = Wn(structuredClone(t), "sign request");
  vr(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Wn(n.material, "material");
  vr(r, ["name", "envelope"], "material");
  const i = Wn(r.envelope, "envelope");
  vr(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = zl(n.context);
  vr(Wn(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = gl(n.scheme);
  } catch {
    throw new m("invalid_payload", "unsupported signing scheme");
  }
  const a = Wn(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Xa(a), lu({
    material: {
      name: ps(r.name, "material.name"),
      envelope: {
        ciphertext: ps(i.ciphertext, "envelope.ciphertext"),
        nonce: ps(i.nonce, "envelope.nonce"),
        wrap_meta: ps(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function We() {
  throw new m("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function _d(e, t, n) {
  uu(e.signingContext, e.context), Ml({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && We();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && We();
  const o = bn(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? cu(e, o) : void 0;
  s && s.publicKey !== n && We();
  const a = or(e.signingContext);
  if (vr(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && or(e.signingContext)) {
    const c = s ? Is.hdInputTypes : Is.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && Is.ecdsaReturnTypes.includes(f)) || We();
    const d = Wn(r.signingKey, "sign context.release.signingKey");
    vr(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Wn(r.sandboxCohort, "sign context.release.sandboxCohort");
    vr(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== my(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== ye.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && We();
    const u = l.manifestHash.slice(7);
    ne(fe(u)) !== u && We(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && We();
  }
  if (i) {
    const c = Xa(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && We();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && We();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || he(r.signingContext) !== he(e.signingContext)) && We();
}
function _I(e) {
  return uu(e.signingContext, e.context), de(new TextEncoder().encode(qa(e.context)));
}
function Tp(e, t) {
  if (gl(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === yl ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === so ? Z("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Ua ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function II(e, t) {
  const n = Xa(e.signingContext);
  _d(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = AI(Qd(n.messageHex), yt(t));
  } catch (i) {
    throw i instanceof Gm ? new m("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && We(), { payload: { kind: "message", messageHex: r.messageHex }, review: fI(r) };
}
function TI(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && We(), or(r)) {
    if (e.scheme !== ta) throw new m("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = Pm(r, r.digest, t, n?.bitcoinReturnKeys);
    return _d(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: Tp(e.scheme, t),
      review: mI(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = x3(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== so)
      throw new m("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === so)
      throw new m("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Ua && e.scheme !== ta)
      throw new m("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = Em(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return _d(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Tp(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: yI(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: gI(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...BI(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function BI(e, t) {
  if (e === void 0) return {};
  try {
    const n = rI(e, t);
    return cg(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Xm(e) {
  const t = bn(e.material.envelope), n = Eo(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? cu(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  k3(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? II(e, o) : TI(e, o, r);
  if (r && !or(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Ka(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && We(), s.display = `${Z("review.field.walletAccount")}: ${a}
${Z("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function PI(e) {
  const t = Ym(e), { unpacked: n, recordContext: r, content: i } = Xm(t), o = _I(t);
  return lu({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: cu(t, n.recordMetadata) } : {} });
}
async function Jm(e, t, n, r = !0) {
  const i = Ym(e.request), o = Xm(i);
  (!e.verified || he(e.verified.payload) !== he(o.content.payload)) && We();
  const s = await oa(n, t);
  return ya({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), bi([i.context]), r && (o.hd ? await du({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : or(i.signingContext) && await Qm(o, t, () => {
  })), { request: i, ...o };
}
async function Bp(e, t, n) {
  return (await Jm(e, t, n)).content;
}
async function Qm(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && We();
  const i = await Or(e.unpacked.sealed, t, r);
  try {
    return Y(we.getPublicKey(i, !0)) !== r.publicKey && We(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Pp(e, t, n, r) {
  const i = await Jm(e, t, n, !or(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (or(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new m("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), bi([o.context]);
      const h = El(p, u, o.scheme);
      return H3(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? du({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : Qm(i, t, f);
  }
  return d ? bI({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? xk(a.sealed, t, c, s.payload.messageHex) : vk(a.sealed, t, c, s.payload.digest, o.scheme);
}
function eb(e, t = e.label) {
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
function $I(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: ne(t) } : {}
  };
}
function Id(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function xr(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return ke(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new m("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new m("invalid_payload", `${t} must be a text spec`);
}
function OI(e) {
  const t = Id(e, "details");
  if (!Array.isArray(t.rows)) throw new m("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = Id(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new m("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = xr(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new m("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new m("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => xr(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: xr(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function RI(e) {
  try {
    return cg(e);
  } catch (t) {
    throw new m("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function CI(e) {
  const t = Id(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new m("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new m("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : fe(t.challenge);
  return {
    title: xr(t.title, "prompt.title"),
    subtitle: xr(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: xr(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: OI(t.details) } : {},
    ...t.review !== void 0 ? { review: RI(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: xr(t.label, "prompt.label")
  };
}
const $p = 320, Op = 220, LI = 6e4, HI = 1e3;
function UI(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < $p || e.frameHeight < Op)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > LI && n.push("parent frame visibility is stale"), (r.frameWidth < $p || r.frameHeight < Op) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Rp(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function lr(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Wr(e) {
  const t = lr(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function Nc(e) {
  return typeof e == "boolean" ? e : void 0;
}
function NI(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function DI(e) {
  if (!e) return;
  const t = Rp(e.value);
  if (!t) return;
  const n = Rp(t.frame) ?? t, r = lr(n.frameWidth) ?? lr(n.width), i = lr(n.frameHeight) ?? lr(n.height), o = lr(n.intersectionRatio), s = Nc(n.visibleByIntersectionObserver) ?? Nc(n.isVisible) ?? Nc(n.visible), a = lr(n.opacity), c = NI(n.pointerEvents), d = Wr(t.sampledAt) ?? Wr(t.measuredAt) ?? Wr(t.timestamp) ?? Wr(n.sampledAt) ?? Wr(n.measuredAt) ?? Wr(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + HI))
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
function li(e) {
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
    parent: DI(e.parentSurface?.())
  }), c = (h) => {
    const y = a(), w = UI(y, { requireFocus: h });
    if (!w.ok) throw new m(w.code, w.detail, !0);
    if (e.requireParentSurface && y.embedded && (w.warnings?.length ?? 0) > 0)
      throw new m("sandbox_not_visible", w.warnings[0], !0);
    for (const b of w.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${b}`);
  }, d = () => c(!0), l = new Promise((h, y) => {
    o = h, s = y;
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
      const y = h[0], w = y?.isVisible;
      n = y ? {
        ratio: y.intersectionRatio,
        visible: w === void 0 ? y.intersectionRatio >= 0.99 : w === !0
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
function tb(e) {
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
async function zI(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await za(t, e.vmk, n);
    return { envelope: Ma(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function MI(e) {
  const t = Ti(e.curve), n = bk(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await za(r, e.vmk, i);
    return {
      envelope: Ma(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: kk(n.publicKey) } : Ka(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function fu(e) {
  return (e?.kind ?? "static") === "static";
}
function KI(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: zl(n.context)
  };
}
function nb(e) {
  const t = e[0]?.context.display;
  if (!t) throw new m("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new m("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = jf(e[0].context), r = Cp(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new m("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (jf(s.context) !== n)
      throw new m("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Cp(s.context) !== r)
      throw new m("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = bn(s.material.envelope), c = a?.kind ?? "static";
    if (!i.has(`${s.material.name}:${c}`))
      throw new m("invalid_context", "signed display block does not cover every release item");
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
function Cp(e) {
  if (!e.grantId) throw new m("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new m("invalid_context", "agent delivery context is missing agent key");
  return he({ agent: e.agent, grantId: e.grantId });
}
async function FI(e) {
  if (e.items.length === 0) throw new m("invalid_payload", "approveRelease requires at least one item");
  const t = nb(e.items), n = await oa(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    ya({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  bi(r, e.now);
  const i = await GE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    ya({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), bi(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = bn(a.material.envelope);
    if (!fu(d)) throw new m("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await mk(
        c,
        e.vmk,
        WE(a.context),
        Eo(a.material.name, d),
        await qE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await uo(r, o), { blindBoxes: s };
}
const Lp = "vault-signing-policy-downgrade", jI = `avibe:vault:signing-policy-downgrade:v1
`, Qr = 65536, VI = /^[A-Za-z0-9_-]{1,80}$/, Hp = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function oe(e) {
  throw new m("policy_context_invalid", e);
}
function Zn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && oe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && oe(`${n} has missing or unknown fields`), r;
}
function Td(e, t) {
  return (typeof e != "string" || e.length === 0) && oe(`${t} must be a nonempty string`), e;
}
function Dc(e, t) {
  return (typeof e != "string" || !VI.test(e)) && oe(`${t} is not a valid ID`), e;
}
function Yn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && oe("noncanonical policy base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && oe("policy base64 length or padding is invalid"), r;
}
const qI = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function WI(e) {
  let t = 0n;
  for (const i of e) {
    const o = qI.indexOf(i);
    o < 0 && oe("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Up = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function Np(e, t, n) {
  (!e.startsWith(`bc1${Up[t]}`) || e.length !== (n === 20 ? 42 : 62)) && oe("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Up.indexOf(c);
    return d < 0 && oe("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && oe("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return dd("bc", t, a) !== e && oe("invalid witness address checksum"), a;
}
function GI(e, t) {
  if (e === null) return null;
  const n = Td(e, `addresses.${t}`);
  if (n.length > 128 && oe("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Hy(n.slice(2))}` !== n) && oe("noncanonical EIP-55 address");
  else if (t === "btc_segwit") Np(n, 0, 20);
  else if (t === "btc_taproot") Np(n, 1, 32);
  else {
    const r = WI(n);
    t === "solana" ? (r.length !== 32 || qi(r) !== n) && oe("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Cy(r.slice(0, 21)) !== n) && oe("invalid mainnet P2PKH address");
  }
  return n;
}
function ZI(e) {
  return jI + he(e);
}
function rb(e) {
  return de(new TextEncoder().encode(ZI(e)));
}
function tr(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || oe("invalid policy expiry"), n <= 0) throw new m("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new m("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function ib(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Qr) && oe("policy context exceeds its size bound"), En(e);
    const o = Zn(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Lp) && oe("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && oe("policy origin or RP does not match this sandbox");
    const s = Td(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && oe("policy expiry must be an exact UTC millisecond date"), Yn(o.nonce, 32, 32);
    const c = Zn(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && oe("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && oe("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && oe("invalid identity digest");
    const d = Zn(c.addresses, Hp, "addresses"), l = Object.fromEntries(Hp.map((w) => [w, GI(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && oe("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && oe("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && oe("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && oe("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, b = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !b && oe("invalid ordinary key address set"), w && c.protection === "protected" && !U3(r) && oe("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Zn(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && oe("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && oe("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((w) => {
      const b = Zn(w, ["factorId", "credentialId"], "factor"), g = Dc(b.factorId, "factorId");
      Yn(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (g <= p || f.has(x)) && oe("policy factors must have unique credentials and sorted unique IDs"), p = g, f.add(x), { factorId: g, credentialId: x };
    }), y = {
      v: 1,
      purpose: Lp,
      challengeId: Dc(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: Dc(c.secretId, "secretId"),
        name: Td(c.name, "name"),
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
    return new TextEncoder().encode(he(y)).length > Qr && oe("policy context exceeds its UTF-8 size bound"), tr(y, n), y;
  } catch (i) {
    if (i instanceof m) throw i;
    oe("policy context is not canonical JSON");
  }
}
function YI(e, t) {
  return ib(Zn(e, ["context"], "payload").context, t);
}
function XI(e) {
  const t = tr(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(rb(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array(Yn(r.credentialId, 1, 1023)).buffer }))
  };
}
function Dp(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Bd(e, t) {
  try {
    const n = Zn(e, ["id", "rawId", "type", "response"], "assertion"), r = Yn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Dp(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && oe("assertion does not identify a frozen factor");
    const i = Zn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Yn(i.clientDataJSON, 1, Qr), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Dp(rb(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && oe("assertion client data does not bind this policy context");
    const a = Yn(i.authenticatorData, 37, Qr), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && oe("assertion RP or UP/UV flags are invalid"), Yn(i.signature, 1, Qr), i.userHandle !== null && Yn(i.userHandle, 0, Qr), tr(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "policy_context_invalid" ? n : new m("authorization_result_invalid", "invalid policy assertion");
  }
}
async function JI(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: XI(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Bd(_o(n), e);
}
const zp = "vault-standard-reveal", QI = `avibe:vault:standard-reveal:v1
`, ei = 65536, e5 = 128, t5 = /^[A-Za-z0-9_-]{1,80}$/, n5 = /^[0-9a-f]{64}$/, r5 = /[\u0000-\u001f\u007f]/;
function _e(e) {
  throw new m("standard_reveal_context_invalid", e);
}
function ui(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && _e(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && _e(`${n} has missing or unknown fields`), r;
}
function zc(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || r5.test(e)) && _e(`${t} must be a valid nonempty label`), e;
}
function Mc(e, t) {
  return (typeof e != "string" || !t5.test(e)) && _e(`${t} is not a valid ID`), e;
}
function Xn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && _e("noncanonical base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && _e("base64 length or padding is invalid"), r;
}
function i5(e) {
  return QI + he(e);
}
function ob(e) {
  return de(new TextEncoder().encode(i5(e)));
}
function Gt(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || _e("invalid reveal expiry"), n <= 0) throw new m("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new m("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function sb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ei) && _e("reveal context exceeds its size bound"), En(e);
    const i = ui(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== zp) && _e("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && _e("reveal origin or RP does not match this sandbox");
    const o = zc(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && _e("reveal expiry must be an exact UTC millisecond date"), Xn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !n5.test(i.recipientPublicKeySha256)) && _e("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = ui(i.target, ["secretId", "name", "fields"], "target"), c = Mc(a.secretId, "target.secretId"), d = zc(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > e5) && _e("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((w, b) => {
      const g = zc(w, `target.fields[${b}]`, 128);
      return g <= l && _e("target.fields must be strictly sorted and unique"), l = g, g;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && _e("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const b = ui(w, ["factorId", "credentialId"], "factor"), g = Mc(b.factorId, "factorId");
      Xn(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (g <= p || f.has(x)) && _e("reveal factors must have unique credentials and sorted unique IDs"), p = g, f.add(x), { factorId: g, credentialId: x };
    }), y = {
      v: 1,
      purpose: zp,
      challengeId: Mc(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(he(y)).length > ei && _e("reveal context exceeds its UTF-8 size bound"), Gt(y, n), y;
  } catch (r) {
    if (r instanceof m) throw r;
    _e("reveal context is not canonical JSON");
  }
}
function o5(e, t) {
  return sb(ui(e, ["context"], "payload").context, t);
}
function s5(e) {
  const t = Gt(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(ob(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Xn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Mp(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Pd(e, t) {
  try {
    const n = ui(e, ["id", "rawId", "type", "response"], "assertion"), r = Xn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Mp(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && _e("assertion does not identify a frozen factor");
    const i = ui(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Xn(i.clientDataJSON, 1, ei), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Mp(ob(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && _e("assertion client data does not bind this reveal context");
    const a = Xn(i.authenticatorData, 37, ei), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && _e("assertion RP or UP/UV flags are invalid"), Xn(i.signature, 1, ei), i.userHandle !== null && Xn(i.userHandle, 0, ei), Gt(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "standard_reveal_context_invalid" ? n : new m("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function a5(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: s5(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Pd(_o(n), e);
}
const Kp = "vault-standard-upgrade", c5 = `avibe:vault:standard-upgrade:v1
`, ti = 65536, ab = 128, d5 = 300 * 1e3, l5 = /^[A-Za-z0-9_-]{1,80}$/, u5 = /^[0-9a-f]{64}$/, f5 = /[\u0000-\u001f\u007f]/, p5 = /^[A-Za-z_][A-Za-z0-9_]*$/, cb = /^[a-z][a-z0-9_]{0,63}$/;
let Oe = null, sr = 0;
function ki(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new m("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Oe === e && (Oe = null);
  }
}
Uk((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    Oe && (Oe.unlockingWrapMeta === null || !$l(Oe.unlockingWrapMeta, e.wrapMeta)) && (sr += 1, ki(Oe, "vault root changed"));
    return;
  }
  sr += 1, Oe && ki(Oe, e.kind === "unload" ? "sandbox unloaded" : "vault locked");
});
function me(e) {
  throw new m("standard_upgrade_context_invalid", e);
}
function Zt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && me(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && me(`${n} has missing or unknown fields`), r;
}
function Qi(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || f5.test(e)) && me(`${t} must be a valid nonempty label`), e;
}
function Ar(e, t) {
  return (typeof e != "string" || !l5.test(e)) && me(`${t} is not a valid ID`), e;
}
function ct(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && me("noncanonical base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && me("base64 length or padding is invalid"), r;
}
function h5(e) {
  return c5 + he(e);
}
function pu(e) {
  return de(new TextEncoder().encode(h5(e)));
}
function It(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || me("invalid upgrade expiry"), n <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new m("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function db(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ti) && me("upgrade context exceeds its size bound"), En(e);
    const i = Zt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Kp) && me("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && me("upgrade origin or RP does not match this sandbox");
    const o = Qi(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && me("upgrade expiry must be an exact UTC millisecond date"), ct(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !u5.test(i.recipientPublicKeySha256)) && me("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = Zt(i.target, ["secretId", "name", "fields"], "target"), c = Ar(a.secretId, "target.secretId"), d = Qi(a.name, "target.name", 256);
    p5.test(d) || me("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > ab) && me("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((w, b) => {
      const g = Qi(w, `target.fields[${b}]`, 64);
      return cb.test(g) || me(`target.fields[${b}] is not a valid field name`), g <= l && me("target.fields must be strictly sorted and unique"), l = g, g;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && me("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const b = Zt(w, ["factorId", "credentialId"], "factor"), g = Ar(b.factorId, "factorId");
      ct(b.credentialId, 1, 1023);
      const x = b.credentialId;
      return (g <= p || f.has(x)) && me("upgrade factors must have unique credentials and sorted unique IDs"), p = g, f.add(x), { factorId: g, credentialId: x };
    }), y = {
      v: 1,
      purpose: Kp,
      challengeId: Ar(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(he(y)).length > ti && me("upgrade context exceeds its UTF-8 size bound"), It(y, n), y;
  } catch (r) {
    if (r instanceof m) throw r;
    me("upgrade context is not canonical JSON");
  }
}
function w5(e, t, n = Date.now()) {
  const r = Zt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Ar(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new m("invalid_payload", "wrapMeta must be a non-empty string");
  const o = db(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function y5(e) {
  const t = Zt(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Ar(t.upgradeSessionId, "upgradeSessionId"), r = Ar(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new m("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > ab)
    throw new m("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = Zt(o, ["field", "name", "blindBox"], `items[${s}]`), c = Qi(a.field, `items[${s}].field`, 64);
    cb.test(c) || me(`items[${s}].field is invalid`);
    const d = Qi(a.name, `items[${s}].name`, 320), l = Zt(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== Qs)
      throw new m("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return ct(l.enc, 32, 32), ct(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Qs,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function g5(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new m("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new m("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Ar(t.upgradeSessionId, "upgradeSessionId") };
}
function m5(e) {
  const t = Zt(e, ["credentialId", "prfSalt"], "prfUnlock");
  return ct(t.credentialId, 1, 1023), ct(t.prfSalt, 16, 128), {
    credentialId: t.credentialId,
    prfSalt: t.prfSalt
  };
}
function $d(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b5(e) {
  const t = It(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(pu(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(ct(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function eo(e, t) {
  try {
    const n = Zt(e, ["id", "rawId", "type", "response"], "assertion"), r = ct(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== $d(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && me("assertion does not identify a frozen factor");
    const i = Zt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = ct(i.clientDataJSON, 1, ti), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== $d(pu(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && me("assertion client data does not bind this upgrade context");
    const a = ct(i.authenticatorData, 37, ti), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && me("assertion RP or UP/UV flags are invalid"), ct(i.signature, 1, ti), i.userHandle !== null && ct(i.userHandle, 0, ti), It(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "standard_upgrade_context_invalid" ? n : new m("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function v5(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: b5(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: eo(_o(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new m("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = It(e), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = ct(n.prfSalt, 16, 128), s = await nE(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    pu(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: eo(s.assertion, e),
      prfOutput: ne(s.prfOutput),
      prfSalt: ne(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function x5(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function k5(e) {
  const t = { name: e.name, kind: "static" }, n = await za(e.plaintext, e.vmk, t), r = Ma(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = bn(i);
    if (o = await Or(
      s.sealed,
      e.vmk,
      Eo(e.name, s.recordMetadata)
    ), !x5(o, e.plaintext))
      throw new m("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof m && s.code === "upgrade_self_verify_failed" ? s : new m("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function E5() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${$d(e)}`;
}
function Ea(e = "upgrade session cancelled") {
  Oe && ki(Oe, e);
}
function lb() {
  sr += 1, Ea("vault locked");
}
async function S5(e = Date.now()) {
  const t = ++sr;
  Ea("upgrade session superseded");
  const n = await dk();
  if (sr !== t)
    throw n.destroy(), new m("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Ea("upgrade session superseded");
  const r = E5();
  return Oe = {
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
function Oo(e, t = Date.now()) {
  if (!Oe || Oe.id !== e)
    throw new m("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Oe.createdAt > d5)
    throw sr += 1, ki(Oe, "upgrade session expired"), new m("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Oe;
}
function A5(e, t = Date.now()) {
  return Oo(e, t).controller.signal;
}
async function _5(e, t, n, r = Date.now()) {
  const i = Oo(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function hs(e, t, n = Date.now()) {
  const r = Oo(e, n);
  if (r.authorized !== null)
    throw new m("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new m(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function I5(e, t, n, r = Date.now()) {
  const i = Oo(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new m(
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
async function T5(e) {
  const t = Oo(e.upgradeSessionId, e.now);
  Oe = null;
  try {
    const n = t.authorized;
    if (!n)
      throw new m("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!$l(e.wrapMeta, n.wrapMeta))
      throw new m("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new m("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new m("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let s = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new m("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, l = c.name === `${n.secretName}.${c.field}`;
      if (!d && !l)
        throw new m("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (s)
          throw new m("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        s = !0;
      }
      if (o.has(c.name))
        throw new m("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const a = [];
    for (const c of e.items) {
      let d;
      try {
        d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        const l = await k5({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return { envelopes: a };
  } finally {
    ki(t, "upgrade session completed");
  }
}
function ub(e) {
  if (e === void 0) {
    sr += 1, Ea("upgrade session cancelled");
    return;
  }
  !Oe || Oe.id !== e || (sr += 1, ki(Oe, "upgrade session cancelled"));
}
function Ts(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", "reveal material must be an object");
  return e;
}
function ws(e) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Sa(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Sa), Object.freeze(e)), e;
}
function B5(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return En(t), Y(de(new TextEncoder().encode(he(t))));
}
function fb(e) {
  Ml({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new m("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== B5(e.material.envelope))
    throw new m("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const P5 = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), $5 = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), O5 = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function Kc(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new m("invalid_payload", `${n} has unknown fields`);
}
function R5(e) {
  En(e);
  const t = Ts(structuredClone(e));
  Kc(t, P5, "reveal request");
  const n = Ts(t.material);
  if (Kc(n, $5, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new m("invalid_payload", "reveal material kind must be static");
  const r = Ts(n.envelope);
  Kc(r, O5, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new m("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Sa({
    material: { name: ws(n.name), envelope: {
      ciphertext: ws(r.ciphertext),
      nonce: ws(r.nonce),
      wrap_meta: ws(r.wrap_meta)
    } },
    context: zl(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return fb(o), o;
}
const Od = 128, C5 = /^[A-Za-z_][A-Za-z0-9_]*$/, pb = /^[a-z][a-z0-9_]{0,63}$/;
function L5(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!C5.test(n) || r !== null && !pb.test(r))
    throw new m("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function H5(e) {
  En(e);
  const t = Ts(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new m("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > Od)
    throw new m("invalid_payload", `reveal items must hold 1 to ${Od} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !pb.test(i)))
    throw new m("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = R5(c), l = L5(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new m("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new m("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), Sa({ ...d, field: l.field });
  });
  return Sa({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const Fp = 30, jp = 6, Vp = 300, U5 = 512, N5 = 4096;
function D5(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function z5(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function qp(e) {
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
      const u = z5(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > U5) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function M5(e) {
  if (e.length > N5) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? D5(d) : "SHA-1", u = a.get("digits");
    let f = jp;
    if (u !== null && u.trim() !== "") {
      const y = Number(u.trim());
      if (y !== 6 && y !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = y;
    }
    const p = a.get("period");
    let h = Fp;
    if (p !== null && p.trim() !== "") {
      const y = Number(p.trim());
      if (!Number.isInteger(y) || y < 1 || y > Vp)
        throw new Error(`TOTP period must be between 1 and ${Vp} seconds`);
      h = y;
    }
    return {
      secret: qp(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: qp(t),
    algorithm: "SHA-1",
    digits: jp,
    period: Fp
  };
}
function K5(e) {
  e?.secret.fill(0);
}
function F5(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Fc(e, t) {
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
const j5 = "••••••••";
function ys(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function V5(e) {
  return Tt(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw ys(t);
      if (e.abortSignal?.aborted) throw ys(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((g) => g.fieldType === "totp"), a = Io(
        s ? "plaintext.totpTitle" : "plaintext.title",
        ke(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = ha();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (g) => {
        if (g === null) {
          d.textContent = "";
          return;
        }
        J(d, g);
      }, u = e.clipboard ?? ((g) => navigator.clipboard.writeText(g)), f = [];
      let p = !1, h = !1;
      const y = /* @__PURE__ */ new Set(), w = (g) => new TextDecoder().decode(g.value);
      for (const g of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const O = g.label ?? Z("plaintext.valueLabel"), T = document.createElement("span");
        T.className = "secret-row-label", T.textContent = O;
        const C = document.createElement("div");
        if (C.className = "secret-row-actions", g.fieldType === "totp") {
          const E = document.createElement("div");
          E.className = "secret-row-totp";
          let S = null;
          try {
            S = M5(w(g)), n.push(S);
          } catch {
            S = null;
          } finally {
            g.value.fill(0);
          }
          const k = ht("plaintext.copy");
          if (k.classList.add("secondary", "secret-row-button"), k.setAttribute("aria-label", Z("plaintext.copyRow", { label: O })), S) {
            const v = S, _ = document.createElement("span");
            _.className = "secret-row-totp-code";
            const B = document.createElement("span");
            B.className = "secret-row-totp-timer", E.append(_, B);
            let A = null, I = null, $ = null, R = null, N = "", F = -1;
            i.push(() => {
              A = null, I = null, $ = null, R = null;
            });
            const z = (M) => {
              const W = Math.floor(M / v.period);
              return A && A.counter === W && M < A.expiresAtUnix ? A : I && I.counter === W && M < I.expiresAtUnix ? (A = I, I = null, A) : null;
            }, K = (M, W) => {
              if (p) return;
              M.code !== N && (N = M.code, _.textContent = F5(M.code));
              const G = Math.max(1, M.expiresAtUnix - W);
              G !== F && (F = G, B.textContent = Z("plaintext.totpCountdown", { seconds: G }), G <= 5 ? B.classList.add("secret-row-totp-timer-urgent") : B.classList.remove("secret-row-totp-timer-urgent"));
              const ie = M.counter + 1;
              !I && R !== ie && (R = ie, Fc(v, M.expiresAtUnix).then(
                (re) => {
                  p || (I = { counter: ie, code: re.code, expiresAtUnix: re.expiresAtUnix });
                },
                () => {
                  R === ie && (R = null);
                }
              ));
            }, j = () => {
              if (p) return;
              const M = Math.floor(Date.now() / 1e3), W = z(M);
              if (W) {
                K(W, M);
                return;
              }
              const G = Math.floor(M / v.period);
              $ !== G && ($ = G, Fc(v, M).then((ie) => {
                p || (A = { counter: G, code: ie.code, expiresAtUnix: ie.expiresAtUnix }, I = null, R = null, K(A, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || ($ === G && ($ = null), _.textContent = "", B.textContent = Z("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let q = !g.prepareCopy;
            f.push({ node: k, reset: () => {
              J(k, "plaintext.copy"), k.setAttribute("aria-label", Z("plaintext.copyRow", { label: O }));
            } }), k.addEventListener("click", () => {
              if (p || h) return;
              h = !0, k.disabled = !0;
              const M = new AbortController();
              y.add(M);
              const W = () => {
                if (!(M.signal.aborted || p)) {
                  g.prepareCopy && (q = !1);
                  for (const ie of f) ie.reset();
                  J(k, "plaintext.copied"), k.setAttribute("aria-label", Z("plaintext.copiedRow", { label: O })), l(null);
                }
              };
              let G;
              if (g.prepareCopy && !q)
                G = g.prepareCopy(M.signal).then(() => {
                  M.signal.aborted || p || (q = !0, l(o ? "plaintext.copyReady" : Ne("plaintext.copyReadyRow", { label: O })));
                });
              else {
                const ie = z(Math.floor(Date.now() / 1e3));
                ie ? G = u(ie.code).then(W) : G = Fc(v, Math.floor(Date.now() / 1e3)).then((re) => {
                  if (!(M.signal.aborted || p))
                    return u(re.code);
                }).then(W);
              }
              G.then(
                () => {
                },
                () => {
                  !M.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                y.delete(M), h = !1, p || (k.disabled = !1);
              });
            });
          } else {
            const v = document.createElement("span");
            v.className = "secret-row-totp-invalid", v.textContent = Z("plaintext.totpInvalid"), E.append(v), k.disabled = !0;
          }
          C.append(k), x.append(T, E, C), c.append(x);
          continue;
        }
        const H = document.createElement("pre");
        H.className = "secret-row-value plaintext";
        let L = o;
        const P = () => {
          if (H.textContent = "", L) {
            H.textContent = w(g), H.classList.remove("secret-row-hidden");
            return;
          }
          const E = document.createElement("span");
          E.setAttribute("aria-hidden", "true"), E.textContent = j5;
          const S = document.createElement("span");
          S.className = "secret-row-spoken", S.textContent = Z("plaintext.hiddenValue"), H.append(E, S), H.classList.add("secret-row-hidden");
        };
        if (P(), !o) {
          const E = ht("plaintext.show");
          E.classList.add("secondary", "secret-row-button"), E.setAttribute("aria-label", Z("plaintext.showRow", { label: O })), E.addEventListener("click", () => {
            p || (L = !L, P(), J(E, L ? "plaintext.hide" : "plaintext.show"), E.setAttribute("aria-label", Z(L ? "plaintext.hideRow" : "plaintext.showRow", { label: O })));
          }), C.append(E);
        }
        const U = ht("plaintext.copy");
        U.classList.add("secondary", "secret-row-button"), U.setAttribute("aria-label", Z("plaintext.copyRow", { label: O }));
        let D = !g.prepareCopy;
        f.push({ node: U, reset: () => {
          J(U, "plaintext.copy"), U.setAttribute("aria-label", Z("plaintext.copyRow", { label: O }));
        } }), U.addEventListener("click", () => {
          if (p || h) return;
          h = !0, U.disabled = !0;
          const E = new AbortController();
          y.add(E), (g.prepareCopy && !D ? g.prepareCopy(E.signal).then(() => {
            E.signal.aborted || p || (D = !0, l(o ? "plaintext.copyReady" : Ne("plaintext.copyReadyRow", { label: O })));
          }) : u(w(g)).then(() => {
            if (!(E.signal.aborted || p)) {
              g.prepareCopy && (D = !1);
              for (const k of f) k.reset();
              J(U, "plaintext.copied"), U.setAttribute("aria-label", Z("plaintext.copiedRow", { label: O })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !E.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            y.delete(E), h = !1, p || (U.disabled = !1);
          });
        }), C.append(U), x.append(T, H, C), c.append(x);
      }
      const b = ht("common.done");
      te(a.card, c), te(a.card, d), te(a.card, b), await new Promise((g, x) => {
        const O = (H) => {
          if (!p) {
            p = !0;
            for (const L of y) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", T), e.abortSignal?.removeEventListener("abort", C), H();
          }
        }, T = () => O(() => x(ys(t))), C = () => O(() => x(ys(e.abortSignal)));
        t.addEventListener("abort", T, { once: !0 }), e.abortSignal?.addEventListener("abort", C, { once: !0 }), b.addEventListener("click", () => O(g), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) K5(o);
      for (const o of e.rows) o.value.fill(0);
      Va();
    }
  });
}
function hb(e) {
  const t = Js(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = _t(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    mr(r.prf_salt, [32]), mr(r.nonce, [12]), mr(r.wrapped, [48]);
  }
  return e;
}
function Wp(e) {
  const t = Js(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return he(t);
}
function wb(e, t, n) {
  const r = _t(e);
  Wt(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = _t(r.envelope);
  if (Wt(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = bn(o);
  if (s.recordMetadata?.kind !== "hd-seed" || Wp(o.wrap_meta) !== Wp(n)) throw new Error("protected HD result root mismatch");
  const a = La({ kind: "hd-seed", profile: Zs, accounts: r.accounts });
  if (he(a) !== he(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = _t(r.expectedAccount0);
  Wt(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = wl(a.accounts[0]);
  if (he(c) !== he(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function q5(e) {
  e.assertCurrent(), hb(e.wrapMeta);
  const t = yy(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = cd(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: Zs, accounts: o }, a = Eo(e.name, s);
    n = L2(t);
    const c = await za(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: Ma(c, e.wrapMeta, a), accounts: o, expectedAccount0: wl(o[0]) };
    r = await Or(c, e.vmk, a), e.assertCurrent(), i = hy(r);
    const u = (p, h) => p.length === h.length && p.every((y, w) => y === h[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || he(cd(i.seed)) !== he(o)) throw new Error("protected HD creation reopen mismatch");
    const f = wb(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Xs(i), Xs(t);
  }
}
const yb = 21e5;
function gb(e) {
  try {
    const t = _t(e);
    if (Wt(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: hb(t.wrapMeta) };
  } catch {
    throw new m("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Br(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > yb) throw new m("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function W5(e) {
  const t = _t(e);
  if (Wt(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new m("invalid_payload", "invalid protected HD window request");
  const r = { ...gb({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Br(r), Object.freeze(r);
}
function Aa(e, t) {
  try {
    const n = _t(e);
    if (Wt(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Br(t), { kind: "sealed-hd-wallet", ...wb({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof m ? n : new m("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function G5(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new m("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Br(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new m("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = ko(e.wrapMeta);
      const y = await ja(h, Rt(), r.signal);
      u = y.prfOutput, f = y.prfSalt, s(), p = await ky(e.wrapMeta, { kind: "passkey", prfOutput: u, prfSalt: f }), s();
      const w = await q5({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), he(w.accounts) !== he(l.reviewedAccounts)) throw new m("authorization_result_invalid", "protected HD reviewed account table changed");
      a = Aa({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((y) => y.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new m("authorization_result_invalid", "protected HD wallet was not sealed");
    return Aa(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const Z5 = [12, 15, 18, 21, 24];
function Rd(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const Y5 = new Set(Ii);
function X5(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = Ii.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Gp(e) {
  const t = Rd(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !Y5.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: X5(t[n]) } : Z5.includes(t.length) ? $2(t.join(" "), Ii) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function J5(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(Ii));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const Zp = (e, t) => e.every((n) => t[n.position] === n.answer);
async function Q5(e, t) {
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
function e6() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function t6(e, t = e6) {
  return J5(e, t);
}
function X(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && J(r, n), r;
}
function mb(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const _a = "http://www.w3.org/2000/svg", n6 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], r6 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function i6(e) {
  const t = document.createElementNS(_a, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? r6 : n6) {
    const i = document.createElementNS(_a, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function o6(e) {
  const t = document.createElementNS(_a, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(_a, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let s6 = 0;
function jc(e) {
  const t = X("div", "hd-field"), n = `hd-passphrase-${++s6}`, r = X("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = X("div", "hd-secret-row"), o = mb("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = X("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), J(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(i6(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function a6(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Gr(e, ...t) {
  const n = X("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(X("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Vc(e) {
  const t = X("ol", "hd-stepper");
  return bb(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", J(a, n), o.append(s, a), t.append(o);
  }), t;
}
function bb(e, t) {
  const n = document.createElement("span");
  J(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Yp(e, t, n) {
  const r = X("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = X("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = X("span", "hd-fold-title", e), a = X("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = X("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(o6(n)), c.hidden = !n, a.hidden = n, J(a, n ? ke("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function Xp(e, t = {}) {
  const n = X("ol", "hd-words");
  return bb(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? J(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function c6(e) {
  const t = wl(e), n = X("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const s = document.createElement("div");
    s.className = "hd-address";
    const a = document.createElement("span");
    a.className = "hd-address-label", J(a, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, s.append(a, c), n.append(s);
  }
  return n;
}
function Jp(e, t) {
  const n = yy(e, t);
  try {
    return cd(n.seed);
  } finally {
    Xs(n);
  }
}
const d6 = 250, l6 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, y = 0;
  const w = () => {
    for (const A of o.splice(0)) A();
  }, b = (A, I) => (w(), y += 1, Io(A, I)), g = (A) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), w(), s = [], a = "", c = "", d = "";
      for (const I of l)
        I.answer = "", I.options.fill("");
      l = [], u = {}, f = [], Va(), A();
    }
  }, x = () => g(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const O = "hd.title", T = ke(e.name), C = (A, I, $ = !1, R = !1) => {
    const N = y;
    A.addEventListener("click", () => {
      if (!(p || N !== y || h && !R))
        try {
          I();
        } catch (F) {
          g(() => i(F));
        }
    }, { once: $ });
  }, H = (A, I, $ = "input") => {
    const R = y;
    A.addEventListener($, (N) => {
      if (!(p || R !== y || h))
        try {
          I(N);
        } catch (F) {
          g(() => i(F));
        }
    });
  }, L = (A) => {
    const I = ht(A);
    return I.classList.add("secondary"), I;
  }, P = () => {
    const A = L("common.cancel");
    return C(A, () => g(() => i(new Error("operation-cancelled"))), !0, !0), A;
  }, U = (A) => {
    o.push(() => {
      A.value = "";
    });
  }, D = (A) => {
    o.push(() => {
      A.textContent = "";
    });
  }, E = (A, I, $, R) => {
    if (h) return;
    h = !0;
    for (const F of ["input", "textarea", "button"])
      A.querySelectorAll(F).forEach((z) => {
        z !== I && (z.disabled = !0);
      });
    J($, "hd.working"), n(R).then(() => g(r), (F) => g(() => i(F)));
  }, S = () => {
    const A = () => !!(a || c);
    let I = !1;
    const $ = () => a6(a, c, I), R = () => {
      const M = $();
      return M === "mismatch" ? "hd.passphraseMismatch" : M === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, N = Yp("hd.passphraseTitle", () => a !== c ? R() : A() ? "hd.passphraseSet" : "hd.passphraseFolded", A()), F = jc("hd.passphraseLabel"), z = jc("hd.passphraseAgain");
    F.input.value = a, z.input.value = c;
    for (const M of [F, z])
      U(M.input), o.push(M.hide);
    const K = X("p", "hd-hint"), j = () => {
      c === "" && (I = !1);
      const M = $() === "mismatch";
      K.className = `hd-hint dynamic${M ? " hd-error" : $() === "match" ? " hd-ok" : ""}`, K.setAttribute("role", M ? "alert" : "status"), z.input.setAttribute("aria-invalid", String(M)), J(K, R());
    }, q = () => {
      I = !0, j();
    };
    return H(z.input, q, "blur"), H(z.input, (M) => {
      M.key === "Enter" && q();
    }, "keydown"), C(z.toggle, q), H(z.input, () => {
      I = !1, j();
    }, "focus"), N.body.append(X("p", "hd-hint", "hd.passphraseBody"), F.wrap, z.wrap, K), { wrap: N.wrap, fields: [F, z], refresh: j };
  }, k = () => {
    const A = b(O, T);
    te(A.card, Vc(1)), te(A.card, X("p", "hd-hint", "hd.generateHint"));
    const I = S(), $ = ht("hd.generateCta"), R = () => {
      a = I.fields[0].input.value, c = I.fields[1].input.value, I.refresh(), $.disabled = a !== c;
    };
    I.fields.forEach((N) => H(N.input, R)), I.refresh(), $.disabled = a !== c, C($, () => {
      if (a === c) {
        if (s.length === 0) {
          const N = new Uint8Array(16);
          try {
            crypto.getRandomValues(N), s = H2(N).split(" ");
          } finally {
            N.fill(0);
          }
        }
        l.length === 0 && (l = t6(s)), v();
      }
    }), te(A.card, I.wrap), te(A.card, $), te(A.card, P());
  }, v = () => {
    const A = b(O, T);
    te(A.card, Vc(2)), te(A.card, X("p", "hd-step-title", Ne("hd.backupTitle", { count: s.length }))), te(A.card, X("p", "hd-hint", "hd.backupBody"));
    const I = X("div", "hd-backup");
    D(I);
    let $ = !1;
    const R = (z) => {
      I.textContent = "";
      const K = X("div", "hd-words-frame");
      if (K.append(Xp(s, { hidden: z })), z) {
        const G = X("div", "hd-reveal-overlay"), ie = L(Ne("hd.backupShow", { count: s.length }));
        ie.classList.add("hd-inline"), C(ie, () => R(!1)), G.append(ie, X("span", "hd-reveal-note", "hd.backupScreen")), K.append(G), I.append(K);
        return;
      }
      const j = X("div", "hd-word-tools"), q = L($ ? "hd.backupCopied" : "hd.backupCopy");
      q.classList.add("hd-inline");
      const M = y;
      C(q, () => {
        Q5(s.join(" "), () => !p && M === y).then((G) => {
          !G || p || M !== y || ($ = !0, J(q, "hd.backupCopied"));
        }, () => {
        });
      });
      const W = L("hd.backupHide");
      W.classList.add("hd-inline"), C(W, () => R(!0)), j.append(q, W, X("span", "hd-hint", "hd.backupClipboard")), I.append(K, j);
    };
    R(!0), te(A.card, I), a && te(A.card, Gr("warning", "hd.passphraseBackupReminder")), te(A.card, Gr("note", "hd.backupAgentNote"));
    const N = L("hd.back");
    C(N, () => {
      u = {}, k();
    }, !0);
    const F = ht("hd.backupDone");
    C(F, () => _(), !0), te(A.card, F), te(A.card, N), te(A.card, P());
  }, _ = () => {
    const A = b(O, T);
    f = Jp(s.join(" "), a), te(A.card, Vc(3)), te(A.card, X("p", "hd-step-title", "hd.checkTitle")), te(A.card, X("p", "hd-hint", "hd.checkBody"));
    const I = X("div", "hd-problem"), $ = ht("hd.createCta");
    $.classList.add("hd-gated");
    const R = () => {
      const K = l.find((j) => u[j.position] && u[j.position] !== j.answer);
      I.textContent = "", K && I.append(Gr("error", Ne("hd.checkWrong", { position: K.position }), Ne("hd.checkWrongHint", { position: K.position }))), $.disabled = h || !Zp(l, u);
    };
    for (const K of l) {
      const j = X("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const q = X("span", "hd-field-label", Ne("hd.checkWord", { position: K.position }));
      q.id = `hd-quiz-${K.position}`, j.setAttribute("aria-labelledby", q.id), j.append(q);
      const M = K.options.map((W) => {
        const G = document.createElement("button");
        return G.type = "button", G.className = "hd-option", G.setAttribute("role", "radio"), G.setAttribute("aria-checked", "false"), G.textContent = W, C(G, () => {
          u = { ...u, [K.position]: W }, M.forEach((ie) => {
            const re = ie === G;
            ie.setAttribute("aria-checked", String(re)), ie.classList.remove("selected", "wrong"), re && ie.classList.add(W === K.answer ? "selected" : "wrong");
          }), R();
        }), G;
      });
      j.append(...M), D(j), te(A.card, j);
    }
    R();
    const N = ha(), F = L("hd.checkAgain"), z = P();
    C(F, () => {
      u = {}, f = [], v();
    }, !0), C($, () => {
      $.disabled || !Zp(l, u) || E(A.card, z, N, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), te(A.card, I), te(A.card, X("p", "hd-hint", "hd.passkeyNote")), te(A.card, N), te(A.card, $), te(A.card, F), te(A.card, z);
  }, B = () => {
    const A = b(O, T);
    te(A.card, X("p", "hd-hint", "hd.importHint"));
    const I = X("label", "hd-field"), $ = X("span", "hd-field-label", "hd.importLabel"), R = mb("textarea");
    R.rows = 3;
    const N = document.createElement("span");
    J(N, "hd.importPlaceholder"), R.placeholder = N.textContent ?? "", R.value = d, U(R), I.append($, R);
    const F = X("div", "hd-import-words"), z = X("div", "hd-import-verdict"), K = X("div", "hd-import-passphrase"), j = X("div", "hd-preview");
    for (const Pe of [F, z, j]) D(Pe);
    const q = Yp("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), M = jc("hd.passphraseLabel");
    M.input.value = a, U(M.input), o.push(M.hide), q.body.append(M.wrap, X("p", "hd-hint", "hd.importPassphraseHint")), K.append(q.wrap);
    const W = ha(), G = ht("hd.importCta"), ie = P();
    G.classList.add("hd-gated");
    let re = Gp(d), Se = null, tt, An = 0;
    o.push(() => {
      tt !== void 0 && clearTimeout(tt), tt = void 0, An += 1, Se = null;
    });
    const Lr = () => re.ok ? { words: wy(re.words.join(" ")), passphrase: a } : null, Rb = () => {
      z.textContent = "";
      const Pe = Rd(d);
      if (F.textContent = "", Pe.length > 0 ? F.append(Xp(Pe, { bad: !re.ok && re.reason === "unknown-word" ? re.position - 1 : void 0 })) : F.append(X("p", "hd-hint", "hd.importLocal")), re.ok)
        z.append(X("p", "hd-hint hd-ok", Ne("hd.importOk", { count: re.words.length })));
      else if (re.reason === "unknown-word") {
        const _n = Gr(
          "error",
          Ne("hd.importUnknown", { position: re.position, word: re.word }),
          ...re.suggestions[0] ? [Ne("hd.importDidYouMean", { word: re.suggestions[0] })] : []
        );
        if (re.suggestions.length > 0) {
          const In = X("div", "hd-suggestions"), $i = re.position;
          for (const mu of re.suggestions) {
            const rc = L(Ne("hd.importUse", { word: mu }));
            rc.classList.add("hd-inline"), C(rc, () => {
              d = Rd(d).map((Cb, Lb) => Lb === $i - 1 ? mu : Cb).join(" "), R.value = d, nc();
            }), In.append(rc);
          }
          _n.append(In);
        }
        z.append(_n);
      } else re.reason === "checksum" ? z.append(Gr("error", Ne("hd.importChecksum", { count: Pe.length }), "hd.importChecksumHint")) : re.reason === "count" && z.append(Gr("error", Ne("hd.importCount", { count: re.count })));
      K.hidden = !re.ok;
    }, yu = () => {
      j.textContent = "";
      const Pe = Lr();
      if (G.disabled = h || !Se || !Pe || Se.words !== Pe.words || Se.passphrase !== Pe.passphrase, !Se || G.disabled) return;
      const _n = X("div", "hd-preview-box"), In = X("p", "hd-preview-title");
      In.append(X("span", "hd-account-index", Ne("hd.accountIndex", { account: 0 })), X("span", "", "hd.importPreviewTitle")), _n.append(In, c6(Se.accounts[0]), X("p", "hd-hint", "hd.btcTaprootInfo"), X("p", "hd-hint", "hd.importPreviewHint")), j.append(_n);
    }, gu = () => {
      tt !== void 0 && clearTimeout(tt), tt = void 0, Se = null, An += 1, yu();
      const Pe = Lr();
      if (!Pe) return;
      const _n = An, In = y;
      tt = setTimeout(() => {
        if (tt = void 0, !(p || In !== y || _n !== An))
          try {
            const $i = Jp(Pe.words, Pe.passphrase);
            if (p || In !== y || _n !== An) return;
            Se = { ...Pe, accounts: $i }, yu();
          } catch ($i) {
            g(() => i($i));
          }
      }, d6);
    }, nc = () => {
      re = Gp(d), Rb(), gu();
    };
    H(R, () => {
      d = R.value, nc();
    }), H(M.input, () => {
      a = M.input.value, gu();
    }), C(G, () => {
      const Pe = Lr();
      G.disabled || !Pe || !Se || Se.words !== Pe.words || Se.passphrase !== Pe.passphrase || E(A.card, ie, W, { words: Pe.words, passphrase: Pe.passphrase, reviewedAccounts: Se.accounts });
    }), nc(), te(A.card, I), te(A.card, F), te(A.card, z), te(A.card, K), te(A.card, j), te(A.card, X("p", "hd-hint", "hd.passkeyNote")), te(A.card, W), te(A.card, G), te(A.card, ie);
  };
  try {
    e.mode === "create" ? k() : B();
  } catch (A) {
    g(() => i(A));
  }
}), vb = `avibe-vault-setup:v1:${ye.buildHash}:`, u6 = `avibe-vault-setup-result:${ye.buildHash}:`, f6 = `avibe-vault-setup-error:${ye.buildHash}:`, p6 = 300 * 1e3, Bs = 300 * 1e3, Qp = 30 * 1e3, h6 = 8 * 1e3, w6 = 5 * 1e3, y6 = 1500, Be = new Db();
let eh = !1;
function g6(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function xb(e) {
  if (!g6(e))
    throw new m("invalid_payload", "appearance must include locale and theme");
  return e;
}
function m6(e) {
  return e == null ? null : xb(e);
}
function Ja(e) {
  const t = cE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && fE();
}
function kb() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: dE(), theme: e };
}
function Qt(e) {
  if (typeof e != "object" || e === null)
    throw new m("invalid_payload", "request payload must be an object");
  return e;
}
function Eb(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Re(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function hu(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function b6(e) {
  const t = hu(e, "envelope");
  return {
    ciphertext: Re(t.ciphertext, "envelope.ciphertext"),
    nonce: Re(t.nonce, "envelope.nonce"),
    wrap_meta: Re(t.wrap_meta, "envelope.wrap_meta")
  };
}
function v6(e) {
  const t = hu(e, "material");
  return { name: Re(t.name, "material.name"), envelope: b6(t.envelope) };
}
function x6(e) {
  const t = e == null ? {} : Qt(e);
  return { wrapMeta: Eb(t.wrapMeta, "wrapMeta") };
}
function Sb(e) {
  const t = Qt(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new m("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new m("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: Re(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Re(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Il(t.policy) } : {}
  };
}
function k6(e) {
  const t = Qt(e);
  return {
    wrapMeta: Re(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Il(t.policy) } : {}
  };
}
function E6(e) {
  const t = Qt(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new m("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => KI(n, v6)) };
}
function S6(e) {
  const t = Qt(e);
  if (t.operation !== "delete_secret") throw new m("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Re(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Re(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function Ab() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function th(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function A6(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(kn(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function _6(e) {
  for (const t of e)
    if (t.aborted) return kn(t);
  return new Error("operation-superseded");
}
function Ei(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(kn(i));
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
async function nh(e) {
  const t = Ei(e.abortSignals);
  try {
    await Promise.race([
      rE(ko(e.wrapMeta), Rt(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? _6(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => A6(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Qa(e) {
  await Tt(async (t) => {
    const n = async (o, s) => {
      const a = Ei([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Pr(
          {
            prompt: rh(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Nl({
            wrapMeta: e.wrapMeta,
            currentRpId: Rt(),
            assertion: {
              prfOutput: fe(c.prfOutput),
              prfSalt: fe(c.prfSalt)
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
        if (!_b(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Vt(eb(rh(e), "common.continue"), t, void 0, n);
  });
}
function rh(e) {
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
function I6(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: ne(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = $I(e.prompt);
  return Im(t), { ...e, prompt: t };
}
function T6(e) {
  const t = Qt(e);
  if (!t) throw new m("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return W5(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new m("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > Od)
      throw new m("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new m("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Re(t.name, "name"),
      wrapMeta: Re(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = hu(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new m("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new m("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new m("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: Re(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: fe(Re(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new m("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: ib(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-reveal") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new m("invalid_payload", "standard reveal authorization request has unknown fields");
    return {
      kind: "standard-reveal",
      context: sb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new m("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: db(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: m5(t.prfUnlock) } : {}
    };
  }
  if (t.kind !== void 0) throw new m("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new m("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new m("invalid_payload", "authorization keepOpen is invalid");
  return Im(t.prompt), {
    prompt: CI(t.prompt),
    wrapMeta: Re(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function B6(e) {
  return ah("authorize", e, kb());
}
function P6(e, t) {
  const n = Qt(e);
  if (!n) throw new m("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Aa(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new m("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new m("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade") {
      if (t.prfUnlock) {
        if (n.kind !== "standard-upgrade-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
          throw new m("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "standard-upgrade-unlock",
          assertion: n.assertion,
          prfOutput: Re(n.prfOutput, "result.prfOutput"),
          prfSalt: Re(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new m("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    throw new m("authorization_result_invalid", "authorization request kind is invalid");
  }
  if (n.kind === "confirmed") return { kind: "confirmed" };
  if (n.kind === "unlock")
    return {
      kind: "unlock",
      prfOutput: Re(n.prfOutput, "result.prfOutput"),
      prfSalt: Re(n.prfSalt, "result.prfSalt")
    };
  throw new m("authorization_result_invalid", "authorization result kind is invalid");
}
function Pr(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  Wi(t);
  const a = !!i && !("kind" in e), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0;
  c && Br(c), d && Gt(d.context), l && It(l.context);
  const u = n ?? Ab(), f = `avibe-vault-authorization-${u}`;
  return new Promise((p, h) => {
    let y = null, w = !1, b = null, g = null, x = null, O = null;
    const T = () => U(() => h(kn(t))), C = () => U(() => h(new m("authorization_cancelled", "requesting sandbox was unloaded", !0))), H = () => new m("authorization_window_closed", "authorization window was closed", !0), L = (D) => {
      y = D, g = setInterval(() => {
        !D.closed || x || (x = setTimeout(() => U(() => h(H())), 2500));
      }, 500);
    }, P = (D) => {
      if (D.origin !== window.location.origin) return;
      const E = D.data;
      if (!(!E || E.id !== u || !Zr(E.build)) && (!y && n && E.type === "authorization-ready" && D.source && (O && clearTimeout(O), O = null, L(D.source)), D.source === y))
        if (E.type === "authorization-ready") {
          O && clearTimeout(O), O = null;
          try {
            y?.postMessage(
              {
                type: "authorization-request",
                build: ye,
                id: u,
                request: I6(a && !("kind" in e) ? { ...e, keepOpen: !0 } : e)
              },
              window.location.origin
            ), s?.();
          } catch (S) {
            U(() => h(S));
          }
        } else if (E.type === "authorization-approved")
          try {
            const S = P6(E.result, e);
            if (a && i) {
              const k = y, v = {
                id: u,
                target: k,
                isOpen: () => !k.closed,
                dismiss: () => {
                  try {
                    k.closed || k.postMessage({ type: "authorization-dismiss", build: ye, id: u }, window.location.origin);
                  } catch {
                  }
                }
              };
              U(() => {
                i(v), p(S);
              }, !0);
            } else U(() => p(S));
          } catch (S) {
            U(() => h(S));
          }
        else E.type === "authorization-error" && U(() => h(new m(E.code, E.message, !!E.retryable)));
    }, U = (D, E = !1) => {
      if (!w) {
        w = !0, b && clearTimeout(b), g && clearInterval(g), x && clearTimeout(x), O && clearTimeout(O), window.removeEventListener("message", P), window.removeEventListener("pagehide", C), t?.removeEventListener("abort", T);
        try {
          !E && y && !y.closed && y.close();
        } catch {
        }
        D();
      }
    };
    if (window.addEventListener("message", P), window.addEventListener("pagehide", C, { once: !0 }), n && o) {
      if (o.closed) {
        U(() => h(H()));
        return;
      }
      L(o), O = setTimeout(() => U(() => h(H())), Qp);
    } else if (n)
      O = setTimeout(() => U(() => h(H())), Qp);
    else {
      const D = window.open(B6(u), f, "popup,width=520,height=760");
      if (!D) {
        U(() => h(new m("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      D.focus(), L(D);
    }
    if (b = setTimeout(
      () => U(() => h(new m("authorization_window_timeout", "authorization window timed out", !0))),
      c ? Br(c) : d ? Math.min(Bs, Gt(d.context)) : l ? Math.min(Bs, It(l.context)) : Bs
    ), t) {
      if (t.aborted) {
        T();
        return;
      }
      t.addEventListener("abort", T, { once: !0 });
    }
  });
}
function $6(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ne("context.minutes", { count: e / 60 }) : Ne("context.seconds", { count: e });
}
function mo(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: ke(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: ke(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: ke(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => ke(`${Z(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => ke(`${Z("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => ke(`${Z("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: ke(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: ke(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: $6(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => ke(`${o.name} · ${Z(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function _b(e) {
  return e instanceof m && e.code === "authorization_window_closed";
}
async function O6(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof m && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await Tt(async (c) => {
    const d = Ei([c, n]);
    try {
      return await Pr(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !_b(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await Tt(async (a) => {
        const c = Ei([a, n]);
        try {
          await Vt(
            { title: "reveal.openWindowTitle", subtitle: ke(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Pr(e, c.signal, void 0, { onPosted: o });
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
function R6(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function C6(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Ib(e, t) {
  return R6(e) ? !0 : C6(e) && gt(t).state === "locked";
}
async function L6(e, t = Ke(), n) {
  await hg({ wrapMeta: e, currentRpId: Rt(), policy: t, abortSignal: n });
}
async function H6(e, t = Ke()) {
  await Tt((n) => L6(e, t, n));
}
async function wu(e) {
  let t;
  try {
    await Qa({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : gt(e.wrapMeta).state === "unlocked" && Ot({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function U6(e, t) {
  if (gt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await H6(e);
  }
  return await Ao(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function Tb(e) {
  const t = gt(e.bindRoot ? void 0 : e.wrapMeta).state, n = Ke(), r = tb({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? So(e.wrapMeta) : void 0;
    try {
      await wu({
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
      const u = await Ao(
        async (f, p, h) => {
          const y = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await Qa({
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
      return l = !0, u;
    } catch (u) {
      throw !e.bindRoot && i && !l && gt().state === "unlocked" && Ot({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && Ib(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Fe(e, t) {
  if (e instanceof m) return e;
  if (ig(e)) return new m("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new m("passkey_cancelled", n, !0);
    case "passkey-prf-unavailable":
      return new m("passkey_prf_unavailable", n);
    case "passkey-not-configured":
      return new m("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new m("passkey_multiple_not_supported", n);
    case "vault-operation-aborted":
      return new m("vault_operation_aborted", n, !0);
    default:
      return new m(t, n);
  }
}
function N6(e) {
  return ne(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function D6(e) {
  return Sb(JSON.parse(new TextDecoder().decode(fe(e))));
}
function z6(e, t) {
  return ah("setup", e, kb(), { req: N6(t) });
}
function qc(e) {
  const t = Qt(e);
  return {
    credentialId: Re(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function ec(e) {
  return `${u6}${e}`;
}
function tc(e) {
  return `${f6}${e}`;
}
function ih(e) {
  try {
    localStorage.removeItem(ec(e)), localStorage.removeItem(tc(e));
  } catch {
  }
}
function M6(e, t) {
  try {
    localStorage.setItem(ec(e), JSON.stringify({ build: ye, result: t })), localStorage.removeItem(tc(e));
  } catch {
  }
}
function K6(e, t) {
  try {
    localStorage.setItem(
      tc(e),
      JSON.stringify({ build: ye, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(ec(e));
  } catch {
  }
}
function Bb(e) {
  if (window.self === window.top)
    return Cl({
      rpId: Rt(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = Ab(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${vb}${t}`);
  let r = null;
  return ih(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new m("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (y) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), ih(t);
        try {
          r?.close();
        } catch {
        }
        y();
      }
    }, f = () => {
      let y = null, w = null;
      try {
        y = localStorage.getItem(ec(t)), w = localStorage.getItem(tc(t));
      } catch {
        return !1;
      }
      if (y) {
        try {
          const b = Qt(JSON.parse(y));
          if (!Zr(b.build)) throw new m("sandbox_build_mismatch");
          const g = qc(b.result);
          u(() => i(g));
        } catch (b) {
          const g = b instanceof Error ? b.message : "stored setup result is invalid";
          u(() => o(new m("setup_storage_invalid", g)));
        }
        return !0;
      }
      if (w) {
        try {
          const b = Qt(JSON.parse(w));
          if (!Zr(b.build)) throw new m("sandbox_build_mismatch");
          u(
            () => o(new m(Re(b.code, "code"), Eb(b.message, "message"), !!b.retryable))
          );
        } catch (b) {
          const g = b instanceof Error ? b.message : "stored setup error is invalid";
          u(() => o(new m("setup_storage_invalid", g)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (y) => {
      if (y.origin !== window.location.origin || y.source !== r) return;
      const w = y.data;
      !w || w.id !== t || !Zr(w.build) || (w.type === "setup-created" ? u(() => i(qc(w.result))) : w.type === "setup-error" && u(() => o(new m(w.code, w.message, !!w.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new m("setup_window_timeout", "setup window timed out", !0)));
    }, p6), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new m("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (y) => {
      const w = y.data;
      !w || w.id !== t || !Zr(w.build) || (w.type === "setup-created" ? u(() => i(qc(w.result))) : w.type === "setup-error" && u(() => o(new m(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(z6(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new m("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function kn(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Wi(e) {
  if (e?.aborted) throw kn(e);
}
function F6() {
  const e = window.navigator;
  return /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1;
}
function oh(e) {
  return F6() && rg(e);
}
async function Pb(e, t, n, r, i = Ke()) {
  const o = Y2();
  let s, a;
  try {
    Wi(r), s = (await ja([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Wi(r), a = Z2();
    const d = await Q2(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    Wi(r);
    let l = tk(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = ik(l, await rk(a, e.rootMetadata, l)), Wi(r));
    const u = Zy({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: zk(e.vaultUserHandle),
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
function j6(e, t, n) {
  return Tt((r) => {
    const i = Io(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = ht("setup.createPasskey"), s = ha("setup.ready");
    return te(i.card, o), te(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (T) => {
        d || (d = !0, r.removeEventListener("abort", w), Va(), T());
      }, h = (T) => {
        p(() => c(T));
      }, y = (T) => {
        d || (l = "create", u = null, J(o, "setup.createPasskey"), o.disabled = !1, J(s, T));
      }, w = () => {
        h(kn(r));
      }, b = (T) => {
        if (T instanceof m && T.code === "setup_popup_blocked") {
          y("setup.popupBlocked");
          return;
        }
        h(T);
      }, g = () => {
        f = !0, o.disabled = !0, J(s, "setup.popupPrompt");
        let T;
        try {
          T = Bb(e);
        } catch (C) {
          b(C);
          return;
        }
        T.then(
          (C) => {
            d || (u = C, l = "finish", J(o, "setup.finish"), o.disabled = !1, J(s, "setup.createdFinish"));
          },
          (C) => {
            b(C);
          }
        );
      }, x = (T) => {
        o.disabled = !0, J(s, "setup.passkeyPrompt"), Pb(e, t, T, r, n).then(
          (C) => p(() => a(C)),
          (C) => h(C)
        );
      }, O = () => {
        o.disabled = !0, J(s, "setup.passkeyPrompt");
        let T;
        try {
          T = Cl({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (C) {
          if (oh(C)) {
            g();
            return;
          }
          h(C);
          return;
        }
        T.then(
          (C) => x(C),
          (C) => {
            if (oh(C)) {
              g();
              return;
            }
            h(C);
          }
        );
      };
      if (r.aborted) {
        w();
        return;
      }
      r.addEventListener("abort", w, { once: !0 }), o.addEventListener("click", () => {
        if (!(d || o.disabled)) {
          if (l === "finish" && u) {
            x(u);
            return;
          }
          if (f) {
            g();
            return;
          }
          O();
        }
      });
    });
  });
}
async function V6(e) {
  const t = Sb(e);
  try {
    const n = Rt(), r = t.policy ?? Ke(), i = window.self !== window.top ? await j6(t, n, r) : await Pb(t, n, await Bb(t), void 0, r), o = t.policy ? Tl(r) : Ke();
    return { ...i, policy: o };
  } catch (n) {
    throw Fe(n, "setup_failed");
  }
}
async function q6(e) {
  const t = k6(e);
  try {
    const n = Rt(), r = t.policy ?? Ke(), i = await Tt(async (s) => {
      let a;
      if (await Vt(
        {
          title: "unlock.sessionTitle",
          subtitle: Ne("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await hg({ wrapMeta: t.wrapMeta, currentRpId: n, abortSignal: s, policy: r });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? Tl(r) : Ke();
    return { ...i, policy: o };
  } catch (n) {
    throw Fe(n, "unlock_failed");
  }
}
async function W6(e) {
  const t = CE(e);
  t.wrapMeta && Ol(t.wrapMeta);
  try {
    if (t.kind === "static" && !Ke().parentValueSealAllowed)
      throw new m("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await U6(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await zI({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await MI({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: pd() }));
  } catch (n) {
    throw Fe(n, "seal_failed");
  }
}
async function G6(e, t) {
  try {
    const n = gb(e), r = t.takeAuthorizationWindow();
    if (!r) throw new m("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = So(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + yb };
    try {
      const a = await Tt(async (c) => {
        const d = Ei([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await Pr(s, d.signal, r);
          i.assertCurrent();
          const u = Aa(l, s);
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
    throw Fe(n, "seal_hd_failed");
  }
}
async function Z6(e, t) {
  const n = H5(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = bn(u.material.envelope);
      if (!fu(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Ml({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== s)) throw new m("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return he(p);
    };
    if (a.some((u) => c(u) !== c(a[0])))
      throw new m("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        ya({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), fb(f);
    };
    return await Tb({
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
        subtitle: ke(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: mo(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await oa(f, u)), bi(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: ke(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: mo(d),
        challenge: await th(a.map((p) => qa(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await oa(f, u);
        p.assertCurrent(), l(h), bi(a);
        const y = [];
        try {
          for (const O of o)
            y.push(await Or(O.sealed, u, Eo(O.item.material.name, O.recordMetadata))), p.assertCurrent();
          l(h), await uo(a), p.assertCurrent(), l(h);
          const w = r;
          r = void 0;
          const b = Ke().strictApprovals, g = [];
          for (const [O, T] of o.entries()) {
            const C = T.item.field ?? n.defaultFieldLabel;
            g.push({
              ...C !== void 0 ? { label: C } : {},
              value: new TextDecoder().decode(y[O]),
              ...T.item.fieldType !== void 0 ? { fieldType: T.item.fieldType } : {},
              ...b ? { copyChallenge: await th(`reveal-copy:${T.item.context.requestId}:${T.item.material.name}`) } : {}
            });
          }
          const x = gt().expiresAt;
          await O6({ kind: "protected-display", name: n.secret, rows: g, wrapMeta: f, ...x !== void 0 ? { notAfter: x } : {} }, w, p.signal, () => {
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
    throw Fe(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function Y6(e, t) {
  try {
    const n = PI(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new m("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: ke(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: ke(s.display ?? "") },
        details: mo(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || or(r.signingContext)) {
      const s = !Ke().strictApprovals;
      let a, c;
      try {
        if (gt().state !== "unlocked") {
          const d = So(i);
          try {
            await wu({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: ke(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: Ke(),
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
        return a?.assertCurrent(), await Ao(async (d, l, u) => {
          const f = await Bp(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await Qa({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), Pp(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => uo([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await Tb({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Bp(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Pp(n, s, a),
      beforeSuccess: () => uo([r.context])
    });
  } catch (n) {
    throw Fe(n, "sign_failed");
  }
}
async function X6(e, t) {
  const n = E6(e);
  try {
    const i = bn(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = bn(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new m("invalid_payload", "approveRelease items must share one VMK context");
      if (!fu(p.recordMetadata)) throw new m("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = nb(n.items), s = gt(i).state, a = Ke(), c = tb({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await wu({
        title: "release.title",
        subtitle: Ne("release.subtitle", { count: n.items.length }),
        details: mo(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, y;
      try {
        const w = await Ao(
          async (b, g, x) => {
            const O = await FI({
              items: n.items,
              vmk: b,
              wrapMeta: g,
              consumeReplayIds: !1,
              onApprovalAccepted: (T) => {
                y = T;
              },
              confirm: (T) => !c.confirm || p ? Promise.resolve() : Qa({
                title: "release.title",
                subtitle: Ne("release.subtitle", { count: n.items.length }),
                details: mo(T.display, T.recipient),
                challenge: T.challenge,
                label: "release.confirm",
                wrapMeta: g,
                passkey: f,
                abortSignal: x.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return x.assertCurrent(), O;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => uo(n.items.map((b) => b.context), y)
          }
        );
        return h = !0, w;
      } catch (w) {
        throw d && !h && gt().state === "unlocked" && Ot({ broadcast: !0, reason: "manual-lock" }), w;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && Ib(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Fe(r, "approve_release_failed");
  }
}
async function J6(e, t) {
  let n;
  if (await Tt(async (r) => {
    tr(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      tr(e);
      const d = await Pr(i, r, c);
      if (d.kind !== "assertion") throw new m("authorization_result_invalid", "policy assertion is missing");
      n = Bd(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    tr(e);
    const a = og(e);
    await Vt(
      a,
      r,
      (c) => li({
        uiShowPending: si,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new m("authorization_result_invalid", "policy assertion is missing");
  return Bd(n, e);
}
async function Q6(e, t) {
  try {
    const n = YI(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await J6(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Fe(n, "policy_authorization_failed");
  }
}
async function e8(e, t) {
  let n;
  if (await Tt(async (r) => {
    Gt(e);
    const i = { kind: "standard-reveal", context: e }, o = async (c) => {
      Gt(e);
      const d = await Pr(i, r, c);
      if (d.kind !== "assertion") throw new m("authorization_result_invalid", "standard reveal assertion is missing");
      n = Pd(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    Gt(e);
    const a = dg(e);
    await Vt(
      a,
      r,
      (c) => li({
        uiShowPending: si,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new m("authorization_result_invalid", "standard reveal assertion is missing");
  return Pd(n, e);
}
async function t8(e, t) {
  try {
    const n = o5(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await e8(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Fe(n, "standard_reveal_authorization_failed");
  }
}
async function n8() {
  try {
    return await S5();
  } catch (e) {
    throw Fe(e, "standard_upgrade_begin_failed");
  }
}
async function r8(e, t, n, r) {
  hs(e, t);
  const i = A5(e), o = vc(n);
  let s;
  if (!o) {
    const l = ko(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 1) throw new Error("passkey-multiple-not-supported");
    const u = l[0];
    if (!u.credentialId || !t.factors.some((f) => f.credentialId === u.credentialId))
      throw new m("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: u.credentialId,
      prfSalt: ne(u.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : So(n);
  let d;
  try {
    if (await Tt(async (u) => {
      const f = Ei([u, i, ...c ? [c.signal] : []]);
      try {
        It(t), hs(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (b) => {
          It(t), hs(e, t), c?.assertCurrent();
          const g = await Pr(p, f.signal, b);
          if (f.signal.aborted) throw kn(f.signal);
          if (hs(e, t), c?.assertCurrent(), s) {
            if (g.kind !== "standard-upgrade-unlock")
              throw new m("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = eo(g.assertion, t);
            if (await _5(e, n, async () => {
              await Nl({
                wrapMeta: n,
                currentRpId: Rt(),
                assertion: {
                  prfOutput: fe(g.prfOutput),
                  prfSalt: fe(g.prfSalt)
                },
                abortSignal: f.signal,
                onCommitted: (O) => {
                  d = O;
                }
              });
            }), f.signal.aborted) throw kn(f.signal);
            d?.assertCurrent(), a = x;
            return;
          }
          if (g.kind !== "assertion")
            throw new m("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!vc(n)) throw new Error("vault-locked");
          a = eo(g.assertion, t);
        }, y = r.takeAuthorizationWindow();
        if (y) {
          await h(y);
          return;
        }
        It(t);
        const w = lg(t);
        await Vt(
          w,
          f.signal,
          (b) => li({
            uiShowPending: si,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: b,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !a) throw new m("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = eo(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !vc(n)) throw new Error("vault-locked");
    return I5(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function i8(e, t) {
  try {
    const n = w5(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await r8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Fe(n, "standard_upgrade_authorization_failed");
  }
}
async function o8(e) {
  const t = y5(e);
  try {
    return await Ao(
      async (n, r) => T5({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw ub(t.upgradeSessionId), Fe(n, "standard_upgrade_complete_failed");
  }
}
function s8(e) {
  const t = g5(e);
  return ub(t.upgradeSessionId), { cancelled: !0 };
}
async function a8(e) {
  const t = S6(e);
  try {
    const n = await iE(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Fe(n, "delete_authz_failed");
  }
}
function c8() {
  const e = Cd();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Ja({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), J(s, "setup.title"), J(a, "setup.subtitle"), J(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", J(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", J(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, J(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = D6(u);
  } catch {
    d.disabled = !0, J(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${vb}${r}`), h = (y) => {
    const w = Fe(y, "setup_create_failed"), b = {
      type: "setup-error",
      build: ye,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    K6(r, w), p?.postMessage(b);
    try {
      window.opener?.postMessage(b, window.location.origin);
    } catch {
    }
    d.disabled = !1, J(l, ke(w.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, J(l, "setup.passkeyPrompt");
    let y;
    try {
      y = Cl({
        rpId: Rt(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (w) {
      h(w);
      return;
    }
    y.then((w) => {
      const b = { type: "setup-created", build: ye, id: r, result: w };
      M6(r, w), p?.postMessage(b);
      try {
        window.opener?.postMessage(b, window.location.origin);
      } catch {
      }
      J(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function d8() {
  const e = Cd();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Ja({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), J(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const g = window.opener;
    if (!g) return [];
    const x = [g];
    try {
      for (let O = 0; O < g.frames.length; O += 1) x.push(g.frames[O]);
    } catch {
    }
    return x;
  };
  let c = null;
  const d = (g) => {
    try {
      c?.postMessage(g, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = null, p = null;
  const h = setTimeout(() => J(s, "authorize.waitingLong"), h6), y = () => {
    if (!l)
      for (const g of u ? c ? [c] : [] : a())
        try {
          g.postMessage({ type: "authorization-ready", build: ye, id: r }, window.location.origin);
        } catch {
        }
  }, w = (g) => {
    if (l) return;
    l = !0, p && clearInterval(p), f && clearTimeout(f), clearTimeout(h), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const x = new AbortController(), O = u;
    if (!(!O || ("kind" in g ? g.kind === "protected-display" : g.passkey === "none" && !g.keepOpen))) {
      d({ type: "authorization-error", build: ye, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const C = !O && !("kind" in g) && g.keepOpen === !0;
    C || window.removeEventListener("message", b);
    const H = (E) => {
      const S = Fe(E, E instanceof Error && E.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: ye,
        id: r,
        code: S.code,
        message: S.message,
        retryable: S.retryable
      }), setTimeout(() => window.close(), 250);
    }, L = (E, S) => {
      E.then(
        () => {
          try {
            d({ type: "authorization-approved", build: ye, id: r, result: S() }), C ? P() : setTimeout(() => window.close(), 250);
          } catch (k) {
            H(k);
          }
        },
        H
      );
    }, P = () => {
      u = !0, l = !1;
      const E = Io("authorize.continuingTitle", "kind" in g ? ke("") : g.prompt.subtitle);
      E.body.classList.add("waiting"), J(E.body, "authorize.continuing"), f = setTimeout(() => {
        l = !0, p && clearInterval(p), window.removeEventListener("message", b), E.body.classList.remove("waiting"), J(E.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), y6);
      }, w6), y(), p = setInterval(y, 500);
    };
    if ("kind" in g && g.kind === "protected-display") {
      const E = Math.min(Date.now() + Bs, g.notAfter ?? Number.POSITIVE_INFINITY);
      if (E <= Date.now()) {
        H(new m("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const S = () => x.abort(new m("authorization_window_timeout", "secure window display expired", !0)), k = () => {
        Date.now() >= E && S();
      }, v = () => x.abort(new m("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(S, Math.max(0, E - Date.now()));
      window.addEventListener("pagehide", v, { once: !0 });
      for (const A of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(A, k);
      const B = V5({
        name: g.name,
        abortSignal: x.signal,
        rows: g.rows.map((A) => {
          const I = A.copyChallenge;
          return {
            label: A.label,
            value: new TextEncoder().encode(A.value),
            ...A.fieldType !== void 0 ? { fieldType: A.fieldType } : {},
            ...I ? {
              prepareCopy: async ($) => {
                await nh({ wrapMeta: g.wrapMeta, challenge: I, abortSignals: [$, x.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", v);
        for (const A of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(A, k);
      });
      L(B, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in g) {
      if (g.kind === "protected-hd-wallet") {
        let k;
        const v = () => x.abort(new m("authorization_cancelled", "protected HD window closed", !0)), _ = setTimeout(() => x.abort(new m("authorization_window_timeout", "protected HD window expired", !0)), Br(g));
        window.addEventListener("pagehide", v, { once: !0 });
        const B = G5(g, x.signal, l6).then((A) => {
          k = A;
        }).catch((A) => {
          throw ig(A) || A instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(A.message) ? new m("authorization_cancelled", "protected HD operation cancelled", !0) : A;
        }).finally(() => {
          clearTimeout(_), window.removeEventListener("pagehide", v);
        });
        L(B, () => {
          if (x.signal.aborted) throw kn(x.signal);
          if (Br(g), !k) throw new m("authorization_result_invalid", "protected HD result is missing");
          return k;
        });
        return;
      }
      if (g.kind === "standard-reveal") {
        let k;
        try {
          k = Gt(g.context);
        } catch (I) {
          H(I);
          return;
        }
        let v;
        const _ = dg(g.context, { hideCancel: window.self === window.top }), B = () => x.abort(new m("authorization_window_closed", "authorization window closed", !0)), A = setTimeout(
          () => x.abort(new m("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          k
        );
        window.addEventListener("pagehide", B, { once: !0 }), L(
          Vt(
            _,
            x.signal,
            (I) => li({
              uiShowPending: si,
              visibilityTarget: I,
              requireParentSurface: !0
            }),
            async () => {
              Gt(g.context), v = await a5(g.context, x.signal);
            }
          ).finally(() => {
            clearTimeout(A), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!v) throw new m("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: v };
          }
        );
        return;
      }
      if (g.kind === "standard-upgrade") {
        let k;
        try {
          k = It(g.context);
        } catch (I) {
          H(I);
          return;
        }
        let v;
        const _ = lg(g.context, { hideCancel: window.self === window.top }), B = () => x.abort(new m("authorization_window_closed", "authorization window closed", !0)), A = setTimeout(
          () => x.abort(new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          k
        );
        window.addEventListener("pagehide", B, { once: !0 }), L(
          Vt(
            _,
            x.signal,
            (I) => li({
              uiShowPending: si,
              visibilityTarget: I,
              requireParentSurface: !0
            }),
            async () => {
              It(g.context), v = await v5(g.context, x.signal, g.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(A), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!v) throw new m("authorization_result_invalid", "standard upgrade assertion is missing");
            return v;
          }
        );
        return;
      }
      if (g.kind !== "signing-policy-downgrade") {
        H(new m("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        tr(g.context);
      } catch (k) {
        H(k);
        return;
      }
      let E;
      const S = og(g.context);
      L(
        Vt(
          S,
          x.signal,
          (k) => li({
            uiShowPending: si,
            visibilityTarget: k,
            requireParentSurface: !0
          }),
          async () => {
            tr(g.context), E = await JI(g.context, x.signal);
          }
        ),
        () => {
          if (!E) throw new m("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: E };
        }
      );
      return;
    }
    let U = { kind: "confirmed" };
    const D = async () => {
      if (g.passkey === "none") return;
      if (g.passkey === "uv") {
        if (!g.prompt.challenge) throw new m("invalid_payload", "authorization challenge is missing");
        await nh({
          wrapMeta: g.wrapMeta,
          challenge: g.prompt.challenge,
          abortSignals: [x.signal]
        });
        return;
      }
      const E = await ja(ko(g.wrapMeta), Rt(), x.signal);
      U = {
        kind: "unlock",
        prfOutput: ne(E.prfOutput),
        prfSalt: ne(E.prfSalt)
      }, E.prfOutput.fill(0);
    };
    L(Vt(eb(g.prompt), x.signal, void 0, D), () => U);
  }, b = (g) => {
    if (g.origin !== window.location.origin) return;
    const x = g.data;
    if (!x || x.id !== r || !Zr(x.build)) return;
    if (x.type === "authorization-dismiss") {
      u && !l && g.source === c && window.close();
      return;
    }
    if (x.type !== "authorization-request" || l) return;
    const O = u ? g.source === c ? c : void 0 : a().find((T) => T === g.source);
    if (O) {
      c = O;
      try {
        w(T6(x.request));
      } catch (T) {
        const C = Fe(T, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: ye,
          id: r,
          code: C.code,
          message: C.message,
          retryable: C.retryable
        });
      }
    }
  };
  window.addEventListener("message", b), y(), p = setInterval(y, 500);
}
function l8() {
  if (window.self !== window.top || Cd().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && J(e, "sandbox.intro");
}
Be.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new m("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== ye.buildHash)
    throw new m("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = m6(t.appearance);
  r && Ja(r);
  const i = eh ? Ke() : Tl(t.policy === void 0 ? void 0 : Il(t.policy));
  return eh = !0, {
    accepted: !0,
    channel: ur,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: ye,
    policy: i
  };
});
Be.register("set-appearance", (e) => (Ja(xb(e)), { accepted: !0 }));
Be.register("status", (e) => {
  const t = x6(e);
  try {
    t.wrapMeta && gt(t.wrapMeta);
    const n = gt(), r = Ke();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Fe(n, "invalid_wrap_meta");
  }
});
Be.register("setup", V6);
Be.register("unlock", q6);
Be.register("lock", () => (lb(), { ...Ot({ broadcast: !0, reason: "manual-lock" }), policy: Ke() }));
Be.register("seal", W6);
Be.register("sealHdWallet", G6);
Be.register("reveal", Z6);
Be.register("sign", Y6);
Be.register("approveRelease", X6);
Be.register("deleteAuthzAssertion", a8);
Be.register("authorizeSigningPolicyDowngrade", Q6);
Be.register("authorizeStandardReveal", t8);
Be.register("beginStandardUpgrade", n8);
Be.register("authorizeStandardUpgrade", i8);
Be.register("completeStandardUpgrade", o8);
Be.register("cancelStandardUpgrade", s8);
Nk((e) => Be.emit("vault.state", e));
SE((e) => Be.emit(e));
await zb();
Be.start();
window.addEventListener("pagehide", () => {
  lb(), Wk();
});
c8();
d8();
l8();
window.self !== window.top && document.body.classList.add("embedded");
const $b = globalThis.crypto, u8 = { webcrypto: $b }, Ob = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: u8,
  webcrypto: $b
}, Symbol.toStringTag, { value: "Module" }));
