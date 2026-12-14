const dr = "avibe.vault.crypto";
const ye = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "27ac1aa0f66842c7c034aaff99a3db28993c549963e32b6acf31502d5bc120a7"
};
class m extends Error {
  code;
  retryable;
  constructor(t, n, r = !1) {
    super(n ?? t), this.code = t, this.retryable = r;
  }
}
function hu(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Bb(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === dr && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Pb = /^[A-Za-z0-9_-]{16,128}$/;
function th(e) {
  return typeof e == "object" && e !== null;
}
function $b(e) {
  return th(e) ? e.channel === dr && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class Ob {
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
        channel: dr,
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
      channel: dr,
      version: 2,
      build: ye,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !hu(t.origin)) return;
    if ($b(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Bb(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Pb.test(n.authorizationWindow))) {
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
        channel: dr,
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
    if (t.op !== "handshake" || !th(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !hu(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: dr, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Bd() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function nh(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return ye.buildHash !== "dev" && (i.pathname = `/v/${ye.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Gr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === ye.buildHash && t.sandboxVersion === ye.sandboxVersion;
}
async function Rb() {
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
class Nt extends Pt {
}
class fs extends Pt {
}
class Bo extends Pt {
}
class Cb extends Pt {
}
class Lb extends Pt {
}
class Hb extends Pt {
}
class Ub extends Pt {
}
class Nb extends Pt {
}
class Db extends Pt {
}
class zb extends Pt {
}
class Pd extends Pt {
}
const Mb = {}, rh = Kb(globalThis, Mb);
function Kb(e, t) {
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
async function Fb() {
  if (rh !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ab);
    return e.subtle;
  } catch (e) {
    throw new Pd(e);
  }
}
class $d {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await Fb());
  }
}
const In = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, wu = {
  DhkemX25519HkdfSha256: 32
}, ih = {
  HkdfSha256: 1
}, Od = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, As = 8192, jb = 268435456, yu = 32, Ze = /* @__PURE__ */ new Uint8Array(0), Dt = 0n, Lr = 1n, Po = 2n, Vb = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), gu = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function ps(e) {
  return new Uint8Array(pe(e));
}
function pe(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class qb extends $d {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ih.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Ze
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
    return r.set(gu, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(gu, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : pe(t);
    if (r.byteLength !== this.hashSize)
      throw new Nt("The salt length must be the same as the hashSize");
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
    let c = Ze;
    const d = ps(n), l = new Uint8Array(1);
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
    if (this._suiteId === Ze)
      throw new Error("Not initialized. Call init()");
  }
}
class oh extends qb {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ih.HkdfSha256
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
const Bi = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Vi(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function $o(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function mu(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function Wb() {
  if (typeof rh < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ab);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function Gb(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const Zb = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), Yb = /* @__PURE__ */ new Uint8Array([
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
function Xb(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class Jb {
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
    const i = new Uint8Array(Vb);
    i.set(Vi(this.id, 2), 3), this._kdf.init(i);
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
    if (n.byteLength > As)
      throw new Nt("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Bi(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Bi(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = $o(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = $o(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Bi(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = Xb(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Cb(o);
    }
  }
  async decap(t) {
    const n = pe(t.enc), r = await this._prim.deserializePublicKey(n), i = Bi(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Bi(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = $o(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = $o(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Lb(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(Zb, t), i = this._kdf.buildLabeledInfo(Yb, n, this.secretSize);
    return await this._kdf.extractAndExpand(Ze, r, i, this.secretSize);
  }
}
const Oo = ["deriveBits"], Qb = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), e0 = /* @__PURE__ */ new Uint8Array([115, 107]);
class Hr {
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
class t0 {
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
      return Promise.reject(new fs(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(pe(t), !0);
    } catch (n) {
      throw new Bo(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new fs(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(pe(t), !1);
    } catch (n) {
      throw new Bo(n);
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
      throw new Bo(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Hr(this._algName, t, "private", Oo);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Pd(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = pe(t), r = await this._hkdf.labeledExtract(Ze.buffer, Qb, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, e0, Ze, this._nSk), o = new Hr(this._algName, new Uint8Array(i), "private", Oo);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new zb(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Hr(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Bo(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new fs(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Hr(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Oo));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Hr(this._algName, mu(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Hr(this._algName, mu(t.d), "private", Oo)));
    });
  }
}
const n0 = ["encrypt", "decrypt"];
function r0(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ji(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function hn(e, t, n = "") {
  const r = r0(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function _s(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function i0(e, t) {
  hn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function o0(e) {
  if (typeof e == "bigint") {
    if (!hs(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Ji(e);
  return e;
}
function Is(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const s0 = /* @__PURE__ */ new Uint32Array([287454020]), a0 = /* @__PURE__ */ new Uint8Array(s0.buffer);
a0[0];
function ec(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Rt(e, t) {
  return e << 32 - t | e >>> t;
}
const sh = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", c0 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), d0 = [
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
function l0(e) {
  if (hn(e), sh)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += c0[e[n]];
  return t;
}
const en = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Fc(e) {
  if (e >= en._0 && e <= en._9)
    return e - en._0;
  if (e >= en.A && e <= en.F)
    return e - (en.A - 10);
  if (e >= en.a && e <= en.f)
    return e - (en.a - 10);
}
function u0(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (sh)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Fc(e.charCodeAt(o)), a = Fc(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function f0(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Dt;
  for (let n = 0; n < e.length; n++) {
    const r = Fc(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | d0[r];
  }
  return t;
}
function p0(e) {
  Ji(e, "numberToBigint");
  let t = e, n = Dt, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function bu(e) {
  return f0(l0(jc(hn(e)).reverse()));
}
function h0(e, t) {
  Ji(t), e = o0(e);
  const n = u0(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function w0(e, t) {
  return h0(e, t).reverse();
}
function jc(e) {
  return Uint8Array.from(e);
}
function hs(e) {
  return typeof e == "bigint" && Dt <= e;
}
function y0(e, t, n) {
  return hs(e) && hs(t) && hs(n) && t <= e && e < n;
}
function vu(e, t, n, r) {
  if (!y0(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function g0(e, t = {}, n = {}) {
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
async function m0(e = 32) {
  const t = await Wb(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function b0(e) {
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
function v0(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Ji(e.outputLen), Ji(e.blockLen);
}
function x0(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let ah = class {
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
    }), v0(t), hn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Is(i);
  }
  update(t) {
    return _s(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    _s(this), hn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const ch = (e, t, n) => new ah(e, t).update(n).digest();
ch.create = (e, t) => new ah(e, t);
function k0(e, t, n) {
  return e & t ^ ~e & n;
}
function E0(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let S0 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ec(this.buffer);
  }
  update(t) {
    _s(this), hn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ec(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    _s(this), i0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Is(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, p0(this.length * 8), o), this.process(r, 0);
    const a = ec(t), c = this.outputLen;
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
const Tn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), A0 = /* @__PURE__ */ Uint32Array.from([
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
]), Bn = /* @__PURE__ */ new Uint32Array(64);
let _0 = class extends S0 {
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
      Bn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Bn[u - 15], p = Bn[u - 2], h = Rt(f, 7) ^ Rt(f, 18) ^ f >>> 3, y = Rt(p, 17) ^ Rt(p, 19) ^ p >>> 10;
      Bn[u] = y + Bn[u - 7] + h + Bn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Rt(a, 6) ^ Rt(a, 11) ^ Rt(a, 25), p = l + f + k0(a, c, d) + A0[u] + Bn[u] | 0, y = (Rt(r, 2) ^ Rt(r, 13) ^ Rt(r, 22)) + E0(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Is(Bn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Is(this.buffer);
  }
}, I0 = class extends _0 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Tn[7] | 0
    });
  }
};
const T0 = /* @__PURE__ */ x0(
  () => new I0(),
  /* @__PURE__ */ b0(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function dh(e, t) {
  const n = e % t;
  return n >= Dt ? n : t + n;
}
function bt(e, t, n) {
  let r = e;
  for (; t-- > Dt; )
    r *= r, r %= n;
  return r;
}
function B0(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function P0(e) {
  return g0(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function $0(e) {
  const t = P0(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || m0, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? Po ** 254n : Po ** 447n, h = a ? 8n * Po ** 251n - Lr : 4n * Po ** 445n - Lr, y = p + h + Lr, w = (x) => dh(x, n), b = g(u);
  function g(x) {
    return w0(w(x), l);
  }
  function k(x) {
    const v = jc(hn(x, l, "uCoordinate"));
    return a && (v[31] &= 127), w(bu(v));
  }
  function O(x) {
    return bu(i(jc(hn(x, l, "scalar"))));
  }
  function T(x, v) {
    const _ = U(k(v), O(x));
    if (_ === Dt)
      throw new Error("invalid private or public key received");
    return g(_);
  }
  function C(x) {
    return T(x, b);
  }
  const H = C, L = T;
  function P(x, v, _) {
    const B = w(x * (v - _));
    return v = w(v - B), _ = w(_ + B), { x_2: v, x_3: _ };
  }
  function U(x, v) {
    vu("u", x, Dt, n), vu("scalar", v, p, y);
    const _ = v, B = x;
    let A = Lr, I = Dt, $ = x, R = Lr, N = Dt;
    for (let z = d - 1n; z >= Dt; z--) {
      const K = _ >> z & Lr;
      N ^= K, { x_2: A, x_3: $ } = P(N, A, $), { x_2: I, x_3: R } = P(N, I, R), N = K;
      const j = A + I, q = w(j * j), M = A - I, W = w(M * M), G = q - W, ie = $ + R, re = $ - R, Se = w(re * j), Qe = w(ie * M), Sn = Se + Qe, Cr = Se - Qe;
      $ = w(Sn * Sn), R = w(B * w(Cr * Cr)), A = w(q * W), I = w(G * (q + w(f * G)));
    }
    ({ x_2: A, x_3: $ } = P(N, A, $)), { x_2: I, x_3: R } = P(N, I, R);
    const F = o(I);
    return w(A * F);
  }
  const D = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, E = async (x) => (x === void 0 && (x = await c(l)), hn(x, D.seed, "seed"), x), S = { randomSecretKey: E };
  return Object.freeze({
    keygen: B0(E, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: T,
    scalarMultBase: C,
    utils: S,
    GuBytes: b.slice(),
    lengths: D
  });
}
class O0 extends $d {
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
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, n0);
  }
}
class R0 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Od.Aes128Gcm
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
    return new O0(t);
  }
}
class C0 extends R0 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Od.Aes256Gcm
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
function xu() {
  return new Promise((e, t) => {
    t(new Pd("Not supported"));
  });
}
const L0 = new Uint8Array([115, 101, 99]);
class Rd {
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
    return await xu();
  }
  async open(t, n) {
    return await xu();
  }
  async export(t, n) {
    const r = pe(t);
    if (r.byteLength > As)
      throw new Nt("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, L0, new Uint8Array(r), n);
    } catch (i) {
      throw new Hb(i);
    }
  }
}
class H0 extends Rd {
}
class U0 extends Rd {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class lh extends Rd {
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
    const n = Vi(t.seq, t.baseNonce.byteLength);
    return Gb(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Db("Message limit reached");
    t.seq += 1;
  }
}
var N0 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, D0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, ws;
class uh {
  constructor() {
    ws.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = N0(this, ws, "f");
    return D0(this, ws, n, "f"), await r, t;
  }
}
ws = /* @__PURE__ */ new WeakMap();
var ku = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, z0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ni;
class M0 extends lh {
  constructor() {
    super(...arguments), Ni.set(this, void 0);
  }
  async open(t, n = Ze.buffer) {
    z0(this, Ni, ku(this, Ni, "f") ?? new uh(), "f");
    const r = await ku(this, Ni, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), pe(t), pe(n));
    } catch (o) {
      throw new Nb(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Ni = /* @__PURE__ */ new WeakMap();
var Eu = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, K0 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Di;
class F0 extends lh {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Di.set(this, void 0), this.enc = i;
  }
  async seal(t, n = Ze.buffer) {
    K0(this, Di, Eu(this, Di, "f") ?? new uh(), "f");
    const r = await Eu(this, Di, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), pe(t), pe(n));
    } catch (o) {
      throw new Ub(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Di = /* @__PURE__ */ new WeakMap();
const j0 = new Uint8Array([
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
]), V0 = new Uint8Array([101, 120, 112]), q0 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), W0 = new Uint8Array([107, 101, 121]), G0 = new Uint8Array([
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
]), Z0 = new Uint8Array([115, 101, 99, 114, 101, 116]), Y0 = new Uint8Array([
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
class X0 extends $d {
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
      throw new Nt("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new Nt("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new Nt("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(Y0), this._suiteId.set(Vi(this._kem.id, 2), 4), this._suiteId.set(Vi(this._kdf.id, 2), 6), this._suiteId.set(Vi(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? In.AuthPsk : In.Psk : r = t.senderKey !== void 0 ? In.Auth : In.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? In.AuthPsk : In.Psk : r = t.senderPublicKey !== void 0 ? In.Auth : In.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = Ze.buffer) {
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
  async open(t, n, r = Ze.buffer) {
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
    const i = r.psk === void 0 ? Ze : ps(r.psk.id), o = await this._kdf.labeledExtract(Ze, G0, i), s = r.info === void 0 ? Ze : ps(r.info), a = await this._kdf.labeledExtract(Ze, q0, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? Ze : ps(r.psk.key), l = this._kdf.buildLabeledIkm(Z0, d), u = this._kdf.buildLabeledInfo(V0, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Od.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(W0, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), y = this._kdf.buildLabeledInfo(j0, c, this._aead.nonceSize), w = await this._kdf.extractAndExpand(n, l, y, this._aead.nonceSize);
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
    return o.key === void 0 ? new U0(this._api, this._kdf, o.exporterSecret, r) : new F0(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new H0(this._api, this._kdf, i.exporterSecret) : new M0(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > jb)
      throw new Nt("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < yu)
        throw new Nt(`PSK must have at least ${yu} bytes`);
      if (t.psk.key.byteLength > As)
        throw new Nt("Too long psk.key");
      if (t.psk.id.byteLength > As)
        throw new Nt("Too long psk.id");
    }
  }
}
class J0 extends X0 {
}
let Q0 = class extends oh {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ev = 1n, Su = 2n, tv = 3n, nv = 5n, fh = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function rv(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = fh, a = e * e % o * e % o, c = bt(a, Su, o) * a % o, d = bt(c, ev, o) * e % o, l = bt(d, nv, o) * d % o, u = bt(l, t, o) * l % o, f = bt(u, n, o) * u % o, p = bt(f, r, o) * f % o, h = bt(p, i, o) * p % o, y = bt(h, i, o) * p % o, w = bt(y, t, o) * l % o;
  return { pow_p_5_8: bt(w, Su, o) * e % o, b2: a };
}
function iv(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const ov = /* @__PURE__ */ (() => {
  const e = fh;
  return $0({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = rv(t);
      return dh(bt(n, tv, e) * r, e);
    },
    adjustScalarBytes: iv
  });
})();
class sv extends oh {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : pe(t), i = pe(n);
    if (r.byteLength !== this.hashSize)
      return ch(T0, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class av extends t0 {
  constructor(t) {
    super("X25519", 32, ov, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new fs(r));
    }
  }
}
class cv extends Jb {
  constructor() {
    const t = new sv();
    super(wu.DhkemX25519HkdfSha256, new av(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wu.DhkemX25519HkdfSha256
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
function ph(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Zt(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Yt(e, t, n = "") {
  const r = ph(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function hh(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Zt(e.outputLen), Zt(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function ui(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Cd(e, t) {
  Yt(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function dv(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Xt(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function tc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ct(e, t) {
  return e << 32 - t | e >>> t;
}
function Ro(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const lv = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function uv(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function fv(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = uv(e[t]);
  return e;
}
const Au = lv ? (e) => e : fv, wh = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", pv = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ld(e) {
  if (Yt(e), wh)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += pv[e[n]];
  return t;
}
const tn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function _u(e) {
  if (e >= tn._0 && e <= tn._9)
    return e - tn._0;
  if (e >= tn.A && e <= tn.F)
    return e - (tn.A - 10);
  if (e >= tn.a && e <= tn.f)
    return e - (tn.a - 10);
}
function Hd(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (wh)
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
    const s = _u(e.charCodeAt(o)), a = _u(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function hv(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Yt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function ka(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Ud(e = 32) {
  Zt(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const yh = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function wv(e, t, n) {
  return e & t ^ ~e & n;
}
function yv(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Nd = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = tc(this.buffer);
  }
  update(t) {
    ui(this), Yt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = tc(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    ui(this), Cd(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Xt(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = tc(t), c = this.outputLen;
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
const Pn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), Fe = /* @__PURE__ */ Uint32Array.from([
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
]), Co = /* @__PURE__ */ BigInt(2 ** 32 - 1), Iu = /* @__PURE__ */ BigInt(32);
function gv(e, t = !1) {
  return t ? { h: Number(e & Co), l: Number(e >> Iu & Co) } : { h: Number(e >> Iu & Co) | 0, l: Number(e & Co) | 0 };
}
function gh(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = gv(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Tu = (e, t, n) => e >>> n, Bu = (e, t, n) => e << 32 - n | t >>> n, Ur = (e, t, n) => e >>> n | t << 32 - n, Nr = (e, t, n) => e << 32 - n | t >>> n, Lo = (e, t, n) => e << 64 - n | t >>> n - 32, Ho = (e, t, n) => e >>> n - 32 | t << 64 - n, mv = (e, t, n) => e << n | t >>> 32 - n, bv = (e, t, n) => t << n | e >>> 32 - n, vv = (e, t, n) => t << n - 32 | e >>> 64 - n, xv = (e, t, n) => e << n - 32 | t >>> 64 - n;
function nn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const kv = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), Ev = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, Sv = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Av = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, _v = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Iv = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, Tv = /* @__PURE__ */ Uint32Array.from([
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
]), $n = /* @__PURE__ */ new Uint32Array(64);
class Bv extends Nd {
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
      $n[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = $n[u - 15], p = $n[u - 2], h = Ct(f, 7) ^ Ct(f, 18) ^ f >>> 3, y = Ct(p, 17) ^ Ct(p, 19) ^ p >>> 10;
      $n[u] = y + $n[u - 7] + h + $n[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ct(a, 6) ^ Ct(a, 11) ^ Ct(a, 25), p = l + f + wv(a, c, d) + Tv[u] + $n[u] | 0, y = (Ct(r, 2) ^ Ct(r, 13) ^ Ct(r, 22)) + yv(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Xt($n);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Xt(this.buffer);
  }
}
class Pv extends Bv {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Pn[0] | 0;
  B = Pn[1] | 0;
  C = Pn[2] | 0;
  D = Pn[3] | 0;
  E = Pn[4] | 0;
  F = Pn[5] | 0;
  G = Pn[6] | 0;
  H = Pn[7] | 0;
  constructor() {
    super(32);
  }
}
const mh = gh([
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
].map((e) => BigInt(e))), $v = mh[0], Ov = mh[1], On = /* @__PURE__ */ new Uint32Array(80), Rn = /* @__PURE__ */ new Uint32Array(80);
class Rv extends Nd {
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
    for (let k = 0; k < 16; k++, n += 4)
      On[k] = t.getUint32(n), Rn[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const O = On[k - 15] | 0, T = Rn[k - 15] | 0, C = Ur(O, T, 1) ^ Ur(O, T, 8) ^ Tu(O, T, 7), H = Nr(O, T, 1) ^ Nr(O, T, 8) ^ Bu(O, T, 7), L = On[k - 2] | 0, P = Rn[k - 2] | 0, U = Ur(L, P, 19) ^ Lo(L, P, 61) ^ Tu(L, P, 6), D = Nr(L, P, 19) ^ Ho(L, P, 61) ^ Bu(L, P, 6), E = Sv(H, D, Rn[k - 7], Rn[k - 16]), S = Av(E, C, U, On[k - 7], On[k - 16]);
      On[k] = S | 0, Rn[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let k = 0; k < 80; k++) {
      const O = Ur(u, f, 14) ^ Ur(u, f, 18) ^ Lo(u, f, 41), T = Nr(u, f, 14) ^ Nr(u, f, 18) ^ Ho(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = _v(g, T, H, Ov[k], Rn[k]), P = Iv(L, b, O, C, $v[k], On[k]), U = L | 0, D = Ur(r, i, 28) ^ Lo(r, i, 34) ^ Lo(r, i, 39), E = Nr(r, i, 28) ^ Ho(r, i, 34) ^ Ho(r, i, 39), S = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = nn(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = kv(U, E, x);
      r = Ev(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = nn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = nn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = nn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = nn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = nn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = nn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = nn(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = nn(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    Xt(On, Rn);
  }
  destroy() {
    this.destroyed = !0, Xt(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class Cv extends Rv {
  Ah = Fe[0] | 0;
  Al = Fe[1] | 0;
  Bh = Fe[2] | 0;
  Bl = Fe[3] | 0;
  Ch = Fe[4] | 0;
  Cl = Fe[5] | 0;
  Dh = Fe[6] | 0;
  Dl = Fe[7] | 0;
  Eh = Fe[8] | 0;
  El = Fe[9] | 0;
  Fh = Fe[10] | 0;
  Fl = Fe[11] | 0;
  Gh = Fe[12] | 0;
  Gl = Fe[13] | 0;
  Hh = Fe[14] | 0;
  Hl = Fe[15] | 0;
  constructor() {
    super(64);
  }
}
const de = /* @__PURE__ */ ka(
  () => new Pv(),
  /* @__PURE__ */ yh(1)
), Vc = /* @__PURE__ */ ka(
  () => new Cv(),
  /* @__PURE__ */ yh(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ce = (e, t, n) => Yt(e, t, n), bh = Zt, Y = Ld, wt = (...e) => hv(...e), Xe = (e) => Hd(e), Dd = ph, zd = (e) => Ud(e), Ts = /* @__PURE__ */ BigInt(0), qc = /* @__PURE__ */ BigInt(1);
function tr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Md(e) {
  if (typeof e == "bigint") {
    if (!ys(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    bh(e);
  return e;
}
function Bs(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Uo(e) {
  const t = Md(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function vh(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Ts : BigInt("0x" + e);
}
function yo(e) {
  return vh(Ld(e));
}
function fi(e) {
  return vh(Ld(Wc(Yt(e)).reverse()));
}
function Kd(e, t) {
  if (Zt(t), t === 0)
    throw new RangeError("zero length");
  e = Md(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Hd(n.padStart(t * 2, "0"));
}
function xh(e, t) {
  return Kd(e, t).reverse();
}
function Lv(e, t) {
  if (e = ce(e), t = ce(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Wc(e) {
  return Uint8Array.from(ce(e));
}
function Hv(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const ys = (e) => typeof e == "bigint" && Ts <= e;
function Uv(e, t, n) {
  return ys(e) && ys(t) && ys(n) && t <= e && e < n;
}
function Ps(e, t, n, r) {
  if (!Uv(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Fd(e) {
  if (e < Ts)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Ts; e >>= qc, t += 1)
    ;
  return t;
}
const jd = (e) => (qc << BigInt(e)) - qc;
function Nv(e, t, n) {
  if (Zt(e, "hashLen"), Zt(t, "qByteLen"), typeof n != "function")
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
function xi(e, t = {}, n = {}) {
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
const Pu = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const We = /* @__PURE__ */ BigInt(0), Te = /* @__PURE__ */ BigInt(1), lr = /* @__PURE__ */ BigInt(2), kh = /* @__PURE__ */ BigInt(3), Eh = /* @__PURE__ */ BigInt(4), Sh = /* @__PURE__ */ BigInt(5), Dv = /* @__PURE__ */ BigInt(7), Ah = /* @__PURE__ */ BigInt(8), zv = /* @__PURE__ */ BigInt(9), _h = /* @__PURE__ */ BigInt(16);
function $e(e, t) {
  if (t <= We)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= We ? n : t + n;
}
function xe(e, t, n) {
  if (t < We)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > We; )
    r *= r, r %= n;
  return r;
}
function $u(e, t) {
  if (e === We)
    throw new Error("invert: expected non-zero number");
  if (t <= We)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = $e(e, t), r = t, i = We, o = Te;
  for (; n !== We; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Te)
    throw new Error("invert: does not exist");
  return $e(i, t);
}
function Vd(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Ih(e, t) {
  const n = e, r = (n.ORDER + Te) / Eh, i = n.pow(t, r);
  return Vd(n, i, t), i;
}
function Mv(e, t) {
  const n = e, r = (n.ORDER - Sh) / Ah, i = n.mul(t, lr), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, lr), o), c = n.mul(s, n.sub(a, n.ONE));
  return Vd(n, c, t), c;
}
function Kv(e) {
  const t = Ea(e), n = Th(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Dv) / _h;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), y = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, y);
    const w = d.eql(d.sqr(u), c), b = d.cmov(l, u, w);
    return Vd(d, b, c), b;
  });
}
function Th(e) {
  if (e < kh)
    throw new Error("sqrt is not defined for small field");
  let t = e - Te, n = 0;
  for (; t % lr === We; )
    t /= lr, n++;
  let r = lr;
  const i = Ea(e);
  for (; Ou(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Ih;
  let o = i.pow(r, t);
  const s = (t + Te) / lr;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Ou(l, d) !== 1)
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
function Fv(e) {
  return e % Eh === kh ? Ih : e % Ah === Sh ? Mv : e % _h === zv ? Kv(e) : Th(e);
}
const or = (e, t) => ($e(e, t) & Te) === Te, jv = [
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
function Vv(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = jv.reduce((r, i) => (r[i] = "function", r), t);
  if (xi(e, n), Bs(e.BYTES, "BYTES"), Bs(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Te)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function qv(e, t, n) {
  const r = e;
  if (n < We)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === We)
    return r.ONE;
  if (n === Te)
    return t;
  let i = r.ONE, o = t;
  for (; n > We; )
    n & Te && (i = r.mul(i, o)), o = r.sqr(o), n >>= Te;
  return i;
}
function Bh(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Ou(e, t) {
  const n = e, r = (n.ORDER - Te) / lr, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function Wv(e, t) {
  if (t !== void 0 && bh(t), e <= We)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Fd(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Ru = /* @__PURE__ */ new WeakMap();
class Ph {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = We;
  ONE = Te;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Te)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = Wv(t, r);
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
    return We <= t && t < this.ORDER;
  }
  is0(t) {
    return t === We;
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
    return qv(this, t, n);
  }
  div(t, n) {
    return $e(t * $u(n, this.ORDER), this.ORDER);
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
    return $u(t, this.ORDER);
  }
  sqrt(t) {
    let n = Ru.get(this);
    return n || Ru.set(this, n = Fv(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? xh(t, this.BYTES) : Kd(t, this.BYTES);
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
    let c = o ? fi(t) : yo(t);
    if (a && (c = $e(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Bh(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return tr(r, "condition"), r ? n : t;
  }
}
Object.freeze(Ph.prototype);
function Ea(e, t = {}) {
  return new Ph(e, t);
}
function $h(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Te)
    throw new Error("field order must be greater than 1");
  const t = Fd(e - Te);
  return Math.ceil(t / 8);
}
function Oh(e) {
  const t = $h(e);
  return t + Math.ceil(t / 2);
}
function Rh(e, t, n = !1) {
  ce(e);
  const r = e.length, i = $h(t), o = Math.max(Oh(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? fi(e) : yo(e), a = $e(s, t - Te) + Te;
  return n ? xh(a, i) : Kd(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const pi = /* @__PURE__ */ BigInt(0), ur = /* @__PURE__ */ BigInt(1);
function $s(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function qi(e, t) {
  const n = Bh(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Ch(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function nc(e, t) {
  Ch(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = jd(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Cu(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ur);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const rc = /* @__PURE__ */ new WeakMap(), Lh = /* @__PURE__ */ new WeakMap();
function ic(e) {
  return Lh.get(e) || 1;
}
function Lu(e) {
  if (e !== pi)
    throw new Error("invalid wNAF");
}
let Hh = class {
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
    for (; n > pi; )
      n & ur && (r = r.add(i)), i = i.double(), n >>= ur;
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
    const { windows: r, windowSize: i } = nc(n, this.bits), o = [];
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
    const s = nc(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Cu(r, a, s);
      r = c, l ? o = o.add($s(f, n[p])) : i = i.add($s(u, n[d]));
    }
    return Lu(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = nc(t, this.bits);
    for (let s = 0; s < o.windows && r !== pi; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Cu(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Lu(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = rc.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), rc.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = ic(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = ic(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Ch(n, this.bits), Lh.set(t, n), rc.delete(t);
  }
  hasCache(t) {
    return ic(t) !== 1;
  }
};
function Gv(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > pi || r > pi; )
    n & ur && (o = o.add(i)), r & ur && (s = s.add(i)), i = i.double(), n >>= ur, r >>= ur;
  return { p1: o, p2: s };
}
function Hu(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return Vv(t), t;
  } else
    return Ea(e, { isLE: n });
}
function Uh(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > pi))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Hu(t.p, n.Fp, r), o = Hu(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function qd(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Cn = /* @__PURE__ */ BigInt(0), Ne = /* @__PURE__ */ BigInt(1), oc = /* @__PURE__ */ BigInt(2), Zv = /* @__PURE__ */ BigInt(8);
function Yv(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function Xv(e, t = {}) {
  const n = t, r = Uh("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  xi(n, {}, { uvRatio: "function" });
  const c = oc << BigInt(o.BYTES * 8) - Ne, d = (y) => i.create(y), l = n.uvRatio === void 0 ? (y, w) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(y, w)) };
    } catch {
      return { isValid: !1, value: Cn };
    }
  } : n.uvRatio;
  if (!Yv(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(y, w, b = !1) {
    const g = b ? Ne : Cn;
    return Ps("coordinate " + y, w, g, c), w;
  }
  function f(y) {
    if (!(y instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Ne, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Cn, Ne, Ne, Cn);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(w, b, g, k) {
      this.X = u("x", w), this.Y = u("y", b), this.Z = u("z", g, !0), this.T = u("t", k), Object.freeze(this);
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
      return u("x", b), u("y", g), new p(b, g, Ne, d(b * g));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(w, b = !1) {
      const g = i.BYTES, { a: k, d: O } = s;
      w = Wc(ce(w, g, "point")), tr(b, "zip215");
      const T = Wc(w), C = w[g - 1];
      T[g - 1] = C & -129;
      const H = fi(T), L = b ? c : i.ORDER;
      Ps("point.y", H, Cn, L);
      const P = d(H * H), U = d(P - Ne), D = d(O * P - k);
      let { isValid: E, value: S } = l(U, D);
      if (!E)
        throw new Error("bad point: invalid y coordinate");
      const x = (S & Ne) === Ne, v = (C & 128) !== 0;
      if (!b && S === Cn && v)
        throw new Error("bad point: x=0 and x_0=1");
      return v !== x && (S = d(-S)), p.fromAffine({ x: S, y: H });
    }
    static fromHex(w, b = !1) {
      return p.fromBytes(Xe(w), b);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(w = 8, b = !0) {
      return h.createCache(this, w), b || this.multiply(oc), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const w = this, { a: b, d: g } = s;
      if (w.is0())
        throw new Error("bad point: ZERO");
      const { X: k, Y: O, Z: T, T: C } = w, H = d(k * k), L = d(O * O), P = d(T * T), U = d(P * P), D = d(H * b), E = d(P * d(D + L)), S = d(U + d(g * d(H * L)));
      if (E !== S)
        throw new Error("bad point: equation left != right (1)");
      const x = d(k * O), v = d(T * C);
      if (x !== v)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(w) {
      f(w);
      const { X: b, Y: g, Z: k } = this, { X: O, Y: T, Z: C } = w, H = d(b * C), L = d(O * k), P = d(g * C), U = d(T * k);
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
      const { a: w } = s, { X: b, Y: g, Z: k } = this, O = d(b * b), T = d(g * g), C = d(oc * d(k * k)), H = d(w * O), L = b + g, P = d(d(L * L) - O - T), U = H + T, D = U - C, E = H - T, S = d(P * D), x = d(U * E), v = d(P * E), _ = d(D * U);
      return new p(S, x, _, v);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(w) {
      f(w);
      const { a: b, d: g } = s, { X: k, Y: O, Z: T, T: C } = this, { X: H, Y: L, Z: P, T: U } = w, D = d(k * H), E = d(O * L), S = d(C * g * U), x = d(T * P), v = d((k + O) * (H + L) - D - E), _ = x - S, B = x + S, A = d(E - b * D), I = d(v * _), $ = d(B * A), R = d(v * A), N = d(_ * B);
      return new p(I, $, N, R);
    }
    subtract(w) {
      return f(w), this.add(w.negate());
    }
    // Constant-time multiplication.
    multiply(w) {
      if (!o.isValidNot0(w))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: b, f: g } = h.cached(this, w, (k) => qi(p, k));
      return qi(p, [b, g])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(w) {
      if (!o.isValid(w))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return w === Cn ? p.ZERO : this.is0() || w === Ne ? this : h.unsafe(this, w, (b) => qi(p, b));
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
      const { X: k, Y: O, Z: T } = b, C = b.is0();
      g == null && (g = C ? Zv : i.inv(T));
      const H = d(k * g), L = d(O * g), P = i.mul(T, g);
      if (C)
        return { x: Cn, y: Ne };
      if (P !== Ne)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === Ne ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: w, y: b } = this.toAffine(), g = i.toBytes(b);
      return g[g.length - 1] |= w & Ne ? 128 : 0, g;
    }
    toHex() {
      return Y(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new Hh(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class Jv {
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
    Pu();
  }
  static fromHex(t) {
    Pu();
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
function Qv(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  xi(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (Bs(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? zd : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (E) => E : i.adjustScalarBytes, p = i.domain === void 0 ? (E, S, x) => {
    if (tr(x, "phflag"), S.length || x)
      throw new Error("Contexts/pre-hash are not supported");
    return E;
  } : i.domain;
  function h(E) {
    return c.create(fi(E));
  }
  function y(E) {
    const S = H.secretKey;
    ce(E, H.secretKey, "secretKey");
    const x = ce(r(E), 2 * S, "hashedSecretKey"), v = f(x.slice(0, S)), _ = x.slice(S, 2 * S), B = h(v);
    return { head: v, prefix: _, scalar: B };
  }
  function w(E) {
    const { head: S, prefix: x, scalar: v } = y(E), _ = s.multiply(v), B = _.toBytes();
    return { head: S, prefix: x, scalar: v, point: _, pointBytes: B };
  }
  function b(E) {
    return w(E).pointBytes;
  }
  function g(E = Uint8Array.of(), ...S) {
    const x = wt(...S);
    return h(r(p(x, ce(E, void 0, "context"), !!o)));
  }
  function k(E, S, x = {}) {
    E = ce(E, void 0, "message"), o && (E = o(E));
    const { prefix: v, scalar: _, pointBytes: B } = w(S), A = g(x.context, v, E), I = s.multiply(A).toBytes(), $ = g(x.context, I, B, E), R = c.create(A + $ * _);
    if (!c.isValid(R))
      throw new Error("sign failed: invalid s");
    const N = wt(I, c.toBytes(R));
    return ce(N, H.signature, "result");
  }
  const O = {
    zip215: i.zip215
  };
  function T(E, S, x, v = O) {
    const { context: _ } = v, B = v.zip215 === void 0 ? !!O.zip215 : v.zip215, A = H.signature;
    E = ce(E, A, "signature"), S = ce(S, void 0, "message"), x = ce(x, H.publicKey, "publicKey"), B !== void 0 && tr(B, "zip215"), o && (S = o(S));
    const I = A / 2, $ = E.subarray(0, I), R = fi(E.subarray(I, A));
    let N, F, z;
    try {
      N = e.fromBytes(x, B), F = e.fromBytes($, B), z = s.multiplyUnsafe(R);
    } catch {
      return !1;
    }
    if (!B && N.isSmallOrder())
      return !1;
    const K = g(_, $, x, S);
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
    return Dd(E) && E.length === H.secretKey;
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
      const { y: S } = e.fromBytes(E), x = H.publicKey, v = x === 32;
      if (!v && x !== 57)
        throw new Error("only defined for 25519 and 448");
      const _ = v ? a.div(Ne + S, Ne - S) : a.div(S - Ne, S + Ne);
      return a.toBytes(_);
    },
    toMontgomerySecret(E) {
      const S = H.secretKey;
      ce(E, S);
      const x = r(E.subarray(0, S));
      return f(x).subarray(0, S);
    }
  };
  return Object.freeze(H), Object.freeze(D), Object.freeze({
    keygen: qd(L, b),
    getPublicKey: b,
    sign: k,
    verify: T,
    utils: D,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const e1 = /* @__PURE__ */ BigInt(0), Wi = /* @__PURE__ */ BigInt(1), Uu = /* @__PURE__ */ BigInt(2), t1 = /* @__PURE__ */ BigInt(5), n1 = /* @__PURE__ */ BigInt(8), Qi = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Nh = {
  p: Qi,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: n1,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function r1(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Qi, a = e * e % o * e % o, c = xe(a, Uu, o) * a % o, d = xe(c, Wi, o) * e % o, l = xe(d, t1, o) * d % o, u = xe(l, t, o) * l % o, f = xe(u, n, o) * u % o, p = xe(f, r, o) * f % o, h = xe(p, i, o) * p % o, y = xe(h, i, o) * p % o, w = xe(y, t, o) * l % o;
  return { pow_p_5_8: xe(w, Uu, o) * e % o, b2: a };
}
function i1(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Gc = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Dh(e, t) {
  const n = Qi, r = $e(t * t * t, n), i = $e(r * r * t, n), o = r1(e * i).pow_p_5_8;
  let s = $e(e * r * o, n);
  const a = $e(t * s * s, n), c = s, d = $e(s * Gc, n), l = a === e, u = a === $e(-e, n), f = a === $e(-e * Gc, n);
  return l && (s = c), (u || f) && (s = d), or(s, n) && (s = $e(-s, n)), { isValid: l || u, value: s };
}
const fr = /* @__PURE__ */ Xv(Nh, { uvRatio: Dh }), sr = fr.Fp, o1 = fr.Fn;
function s1(e) {
  return Qv(fr, Vc, Object.assign({ adjustScalarBytes: i1, zip215: !0 }, e));
}
const At = /* @__PURE__ */ s1({}), Nu = Gc, a1 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Du = (e) => Dh(Wi, e), c1 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), d1 = (e) => sr.create(fi(e) & c1);
class rt extends Jv {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new rt(fr.BASE);
  // prettier-ignore
  static ZERO = new rt(fr.ZERO);
  // prettier-ignore
  static Fp = sr;
  // prettier-ignore
  static Fn = o1;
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
    return new rt(fr.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof rt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new rt(t);
  }
  static fromBytes(t) {
    Yt(t, 32);
    const { a: n, d: r } = Nh, i = Qi, o = (O) => sr.create(O), s = d1(t);
    if (!Lv(sr.toBytes(s), t) || or(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(Wi + n * a), d = o(Wi - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Du(o(f * u)), y = o(h * d), w = o(h * y * f);
    let b = o((s + s) * y);
    or(b, i) && (b = o(-b));
    const g = o(c * w), k = o(b * g);
    if (!p || or(k, i) || g === e1)
      throw new Error("invalid ristretto255 encoding 2");
    return new rt(new fr(b, g, Wi, k));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return rt.fromBytes(Hd(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Qi, s = (w) => sr.create(w), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = Du(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (or(i * p, o)) {
      let w = s(n * Nu), b = s(t * Nu);
      t = w, n = b, h = s(u * a1);
    } else
      h = f;
    or(t * p, o) && (n = s(-n));
    let y = s((r - n) * h);
    return or(y, o) && (y = s(-y)), sr.toBytes(y);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => sr.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(rt.ZERO);
  }
}
Object.freeze(rt.BASE);
Object.freeze(rt.ZERO);
Object.freeze(rt.prototype);
Object.freeze(rt);
class zu {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (hh(t), Yt(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Xt(i);
  }
  update(t) {
    return ui(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    ui(this), Cd(t, this), this.finished = !0;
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
const Zc = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new zu(t, n).update(r).digest());
  return e.create = (t, n) => new zu(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Mu = (e, t) => (e + (e >= 0 ? t : -t) / zh) / t;
function l1(e, t, n) {
  Ps("scalar", e, zt, n);
  const [[r, i], [o, s]] = t, a = Mu(s * e, n), c = Mu(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < zt, f = l < zt;
  u && (d = -d), f && (l = -l);
  const p = jd(Math.ceil(Fd(n) / 2)) + Xn;
  if (d < zt || d >= p || l < zt || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Yc(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function sc(e, t) {
  xi(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return tr(n.lowS, "lowS"), tr(n.prehash, "prehash"), n.format !== void 0 && Yc(n.format), n;
}
let u1 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const xt = {
  // asn.1 DER encoding utils
  Err: u1,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = xt;
      if (Bs(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Uo(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Uo(i.length / 2 | 128) : "";
      return Uo(e) + o + i + t;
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
      if (Md(e), e < zt)
        throw new t("integer: negative integers are not allowed");
      let n = Uo(e);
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
      return yo(e);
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
const zt = /* @__PURE__ */ BigInt(0), Xn = /* @__PURE__ */ BigInt(1), zh = /* @__PURE__ */ BigInt(2), No = /* @__PURE__ */ BigInt(3), f1 = /* @__PURE__ */ BigInt(4);
function p1(e, t = {}) {
  const n = Uh("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  xi(t, {}, {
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
  const l = Kh(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(D, E, S) {
    if (d && E.is0())
      return Uint8Array.of(0);
    const { x, y: v } = E.toAffine(), _ = r.toBytes(x);
    if (tr(S, "isCompressed"), S) {
      u();
      const B = !r.isOdd(v);
      return wt(Mh(B), _);
    } else
      return wt(Uint8Array.of(4), _, r.toBytes(v));
  }
  function p(D) {
    ce(D, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: S } = l, x = D.length, v = D[0], _ = D.subarray(1);
    if (d && x === 1 && v === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (x === E && (v === 2 || v === 3)) {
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
    } else if (x === S && v === 4) {
      const B = r.BYTES, A = r.fromBytes(_.subarray(0, B)), I = r.fromBytes(_.subarray(B, B * 2));
      if (!b(A, I))
        throw new Error("bad point: is not on curve");
      return { x: A, y: I };
    } else
      throw new Error(`bad point: got length ${x}, expected compressed=${E} or uncompressed=${S}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, y = t.fromBytes === void 0 ? p : t.fromBytes;
  function w(D) {
    const E = r.sqr(D), S = r.mul(E, D);
    return r.add(r.add(S, r.mul(D, o.a)), o.b);
  }
  function b(D, E) {
    const S = r.sqr(E), x = w(D);
    return r.eql(S, x);
  }
  if (!b(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const g = r.mul(r.pow(o.a, No), f1), k = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(g, k)))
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
    return l1(D, c.basises, i.ORDER);
  }
  function H(D, E, S, x, v) {
    return S = new L(r.mul(S.X, D), S.Y, S.Z), E = $s(x, E), S = $s(v, S), E.add(S);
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
    constructor(E, S, x) {
      this.X = O("x", E), this.Y = O("y", S, !0), this.Z = O("z", x), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: S, y: x } = E || {};
      if (!E || !r.isValid(S) || !r.isValid(x))
        throw new Error("invalid affine point");
      if (E instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(S) && r.is0(x) ? L.ZERO : new L(S, x, r.ONE);
    }
    static fromBytes(E) {
      const S = L.fromAffine(y(ce(E, void 0, "point")));
      return S.assertValidity(), S;
    }
    static fromHex(E) {
      return L.fromBytes(Xe(E));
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
      return U.createCache(this, E), S || this.multiply(No), this;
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
      const { x: S, y: x } = E.toAffine();
      if (!r.isValid(S) || !r.isValid(x))
        throw new Error("bad point: x or y not field elements");
      if (!b(S, x))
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
      const { X: S, Y: x, Z: v } = this, { X: _, Y: B, Z: A } = E, I = r.eql(r.mul(S, A), r.mul(_, v)), $ = r.eql(r.mul(x, A), r.mul(B, v));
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
      const { a: E, b: S } = o, x = r.mul(S, No), { X: v, Y: _, Z: B } = this;
      let A = r.ZERO, I = r.ZERO, $ = r.ZERO, R = r.mul(v, v), N = r.mul(_, _), F = r.mul(B, B), z = r.mul(v, _);
      return z = r.add(z, z), $ = r.mul(v, B), $ = r.add($, $), A = r.mul(E, $), I = r.mul(x, F), I = r.add(A, I), A = r.sub(N, I), I = r.add(N, I), I = r.mul(A, I), A = r.mul(z, A), $ = r.mul(x, $), F = r.mul(E, F), z = r.sub(R, F), z = r.mul(E, z), z = r.add(z, $), $ = r.add(R, R), R = r.add($, R), R = r.add(R, F), R = r.mul(R, z), I = r.add(I, R), F = r.mul(_, B), F = r.add(F, F), R = r.mul(F, z), A = r.sub(A, R), $ = r.mul(F, N), $ = r.add($, $), $ = r.add($, $), new L(A, I, $);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      T(E);
      const { X: S, Y: x, Z: v } = this, { X: _, Y: B, Z: A } = E;
      let I = r.ZERO, $ = r.ZERO, R = r.ZERO;
      const N = o.a, F = r.mul(o.b, No);
      let z = r.mul(S, _), K = r.mul(x, B), j = r.mul(v, A), q = r.add(S, x), M = r.add(_, B);
      q = r.mul(q, M), M = r.add(z, K), q = r.sub(q, M), M = r.add(S, v);
      let W = r.add(_, A);
      return M = r.mul(M, W), W = r.add(z, j), M = r.sub(M, W), W = r.add(x, v), I = r.add(B, A), W = r.mul(W, I), I = r.add(K, j), W = r.sub(W, I), R = r.mul(N, M), I = r.mul(F, j), R = r.add(I, R), I = r.sub(K, R), R = r.add(K, R), $ = r.mul(I, R), K = r.add(z, z), K = r.add(K, z), j = r.mul(N, j), M = r.mul(F, M), K = r.add(K, j), j = r.sub(z, j), j = r.mul(N, j), M = r.add(M, j), z = r.mul(K, M), $ = r.add($, z), z = r.mul(W, M), I = r.mul(q, I), I = r.sub(I, z), z = r.mul(q, K), R = r.mul(W, R), R = r.add(R, z), new L(I, $, R);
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
      let x, v;
      const _ = (B) => U.cached(this, B, (A) => qi(L, A));
      if (S) {
        const { k1neg: B, k1: A, k2neg: I, k2: $ } = C(E), { p: R, f: N } = _(A), { p: F, f: z } = _($);
        v = N.add(z), x = H(S.beta, R, F, B, I);
      } else {
        const { p: B, f: A } = _(E);
        x = B, v = A;
      }
      return qi(L, [x, v])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: S } = t, x = this, v = E;
      if (!i.isValid(v))
        throw new RangeError("invalid scalar: out of range");
      if (v === zt || x.is0())
        return L.ZERO;
      if (v === Xn)
        return x;
      if (U.hasCache(this))
        return this.multiply(v);
      if (S) {
        const { k1neg: _, k1: B, k2neg: A, k2: I } = C(v), { p1: $, p2: R } = Gv(L, x, B, I);
        return H(S.beta, $, R, _, A);
      } else
        return U.unsafe(x, v);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      const S = this;
      let x = E;
      const { X: v, Y: _, Z: B } = S;
      if (r.eql(B, r.ONE))
        return { x: v, y: _ };
      const A = S.is0();
      x == null && (x = A ? r.ONE : r.inv(B));
      const I = r.mul(v, x), $ = r.mul(_, x), R = r.mul(B, x);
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
      return s === Xn ? !0 : E ? E(L, this) : U.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return s === Xn ? this : E ? E(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Xn ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(E = !0) {
      return tr(E, "isCompressed"), this.assertValidity(), h(L, this, E);
    }
    toHex(E = !0) {
      return Y(this.toBytes(E));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const P = i.BITS, U = new Hh(L, t.endo ? Math.ceil(P / 2) : P);
  return P >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function Mh(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Kh(e, t) {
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
function h1(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? zd : t.randomBytes, i = Object.assign(Kh(e.Fp, n), {
    seed: Math.max(Oh(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, Rh(ce(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: y, publicKeyUncompressed: w } = i, b = n._lengths;
    if (!Dd(p))
      return;
    const g = ce(p, void 0, "key").length, k = g === y || g === w, O = g === h || !!b?.includes(g);
    if (!(k && O))
      return k;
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
  }, f = qd(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function w1(e, t, n = {}) {
  const r = t;
  hh(r), xi(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? zd : n.randomBytes, o = n.hmac === void 0 ? (v, _) => Zc(r, v, _) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = h1(e, n), y = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, w = c * zh + Xn < s.ORDER;
  function b(v) {
    const _ = c >> Xn;
    return v > _;
  }
  function g(v, _) {
    if (!a.isValidNot0(_))
      throw new Error(`invalid signature ${v}: out of range 1..Point.Fn.ORDER`);
    return _;
  }
  function k() {
    if (w)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function O(v, _) {
    Yc(_);
    const B = h.signature, A = _ === "compact" ? B : _ === "recovered" ? B + 1 : void 0;
    return ce(v, A);
  }
  class T {
    r;
    s;
    recovery;
    constructor(_, B, A) {
      if (this.r = g("r", _), this.s = g("s", B), A != null) {
        if (k(), ![0, 1, 2, 3].includes(A))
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
      return this.fromBytes(Xe(_), B);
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
      const R = s.toBytes($), N = e.fromBytes(wt(Mh((I & 1) === 0), R)), F = a.inv($), z = H(ce(_, void 0, "msgHash")), K = a.create(-z * F), j = a.create(A * F), q = e.BASE.multiplyUnsafe(K).add(N.multiplyUnsafe(j));
      if (q.is0())
        throw new Error("invalid recovery: point at infinify");
      return q.assertValidity(), q;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return b(this.s);
    }
    toBytes(_ = y.format) {
      if (Yc(_), _ === "der")
        return Xe(xt.hexFromSig(this));
      const { r: B, s: A } = this, I = a.toBytes(B), $ = a.toBytes(A);
      return _ === "recovered" ? (k(), wt(Uint8Array.of(this.assertRecovery()), I, $)) : wt(I, $);
    }
    toHex(_) {
      return Y(this.toBytes(_));
    }
  }
  Object.freeze(T.prototype), Object.freeze(T);
  const C = n.bits2int === void 0 ? function(_) {
    if (_.length > 8192)
      throw new Error("input is too large");
    const B = yo(_), A = _.length * 8 - d;
    return A > 0 ? B >> BigInt(A) : B;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(_) {
    return a.create(C(_));
  } : n.bits2int_modN, L = jd(d);
  function P(v) {
    return Ps("num < 2^" + d, v, zt, L), a.toBytes(v);
  }
  function U(v, _) {
    return ce(v, void 0, "message"), _ ? ce(r(v), void 0, "prehashed message") : v;
  }
  function D(v, _, B) {
    const { lowS: A, prehash: I, extraEntropy: $ } = sc(B, y);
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
      if (ie === zt)
        return;
      const re = a.create(W * a.create(K + ie * N));
      if (re === zt)
        return;
      let Se = (G.x === ie ? 0 : 2) | Number(G.y & Xn), Qe = re;
      return A && b(re) && (Qe = a.neg(re), Se ^= 1), new T(ie, Qe, w ? void 0 : Se);
    }
    return { seed: z, k2sig: j };
  }
  function E(v, _, B = {}) {
    const { seed: A, k2sig: I } = D(v, _, B);
    return Nv(r.outputLen, a.BYTES, o)(A, I).toBytes(B.format);
  }
  function S(v, _, B, A = {}) {
    const { lowS: I, prehash: $, format: R } = sc(A, y);
    if (B = ce(B, void 0, "publicKey"), _ = U(_, $), !Dd(v)) {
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
  function x(v, _, B = {}) {
    const { prehash: A } = sc(B, y);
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
    recoverPublicKey: x,
    Signature: T,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Sa = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, y1 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, g1 = /* @__PURE__ */ BigInt(0), Xc = /* @__PURE__ */ BigInt(2);
function m1(e) {
  const t = Sa.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = xe(l, n, t) * l % t, f = xe(u, n, t) * l % t, p = xe(f, Xc, t) * d % t, h = xe(p, i, t) * p % t, y = xe(h, o, t) * h % t, w = xe(y, a, t) * y % t, b = xe(w, c, t) * w % t, g = xe(b, a, t) * y % t, k = xe(g, n, t) * l % t, O = xe(k, s, t) * h % t, T = xe(O, r, t) * d % t, C = xe(T, Xc, t);
  if (!Os.eql(Os.sqr(C), e))
    throw new Error("Cannot find square root");
  return C;
}
const Os = Ea(Sa.p, { sqrt: m1 }), Br = /* @__PURE__ */ p1(Sa, {
  Fp: Os,
  endo: y1
}), we = /* @__PURE__ */ w1(Br, de), Ku = {};
function Rs(e, ...t) {
  let n = Ku[e];
  if (n === void 0) {
    const r = de(Hv(e));
    n = wt(r, r), Ku[e] = n;
  }
  return de(wt(n, ...t));
}
const Aa = (e) => e.toBytes(!0).slice(1), _a = (e) => e % Xc === g1;
function Fh(e) {
  const { Fn: t, BASE: n } = Br, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: _a(i.y) ? r : t.neg(r), bytes: Aa(i) };
}
function jh(e) {
  const t = Os;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  _a(i) || (i = t.neg(i));
  const o = Br.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const ti = yo;
function Vh(...e) {
  return Br.Fn.create(ti(Rs("BIP0340/challenge", ...e)));
}
function Fu(e) {
  return Fh(e).bytes;
}
function b1(e, t, n = Ud(32)) {
  const { Fn: r, BASE: i } = Br, o = ce(e, void 0, "message"), { bytes: s, scalar: a } = Fh(t), c = ce(n, 32, "auxRand"), d = r.toBytes(a ^ ti(Rs("BIP0340/aux", c))), l = Rs("BIP0340/nonce", d, s, o), u = r.create(ti(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = _a(f.y) ? u : r.neg(u), h = Aa(f), y = Vh(h, s, o), w = new Uint8Array(64);
  if (w.set(h, 0), w.set(r.toBytes(r.create(p + y * a)), 32), !qh(w, o, s))
    throw new Error("sign: Invalid signature produced");
  return w;
}
function qh(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Br, s = ce(e, 64, "signature"), a = ce(t, void 0, "message"), c = ce(n, 32, "publicKey");
  try {
    const d = jh(ti(c)), l = ti(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = ti(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = Vh(i.toBytes(l), Aa(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y } = p.toAffine();
    return !(p.is0() || !_a(y) || h !== l);
  } catch {
    return !1;
  }
}
const Vn = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Ud(48) : r, Rh(r, Sa.n));
  return Object.freeze({
    keygen: qd(n, Fu),
    getPublicKey: Fu,
    sign: b1,
    verify: qh,
    Point: Br,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: Rs,
      lift_x: jh,
      pointToBytes: Aa
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), v1 = /* @__PURE__ */ Uint8Array.from([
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
]), Wh = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), x1 = Wh.map((e) => (9 * e + 5) % 16), Gh = /* @__PURE__ */ (() => {
  const n = [[Wh], [x1]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => v1[o]));
  return n;
})(), Zh = Gh[0], Yh = Gh[1], Xh = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), k1 = /* @__PURE__ */ Zh.map((e, t) => e.map((n) => Xh[t][n])), E1 = /* @__PURE__ */ Yh.map((e, t) => e.map((n) => Xh[t][n])), S1 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), A1 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function ju(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Do = /* @__PURE__ */ new Uint32Array(16);
class _1 extends Nd {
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
      Do[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = S1[p], w = A1[p], b = Zh[p], g = Yh[p], k = k1[p], O = E1[p];
      for (let T = 0; T < 16; T++) {
        const C = Ro(r + ju(p, o, a, d) + Do[b[T]] + y, k[T]) + u | 0;
        r = u, u = d, d = Ro(a, 10) | 0, a = o, o = C;
      }
      for (let T = 0; T < 16; T++) {
        const C = Ro(i + ju(h, s, c, l) + Do[g[T]] + w, O[T]) + f | 0;
        i = f, f = l, l = Ro(c, 10) | 0, c = s, s = C;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Xt(Do);
  }
  destroy() {
    this.destroyed = !0, Xt(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Wd = /* @__PURE__ */ ka(() => new _1()), I1 = BigInt(0), Pi = BigInt(1), T1 = BigInt(2), B1 = BigInt(7), P1 = BigInt(256), $1 = BigInt(113), Jh = [], Qh = [], ew = [];
for (let e = 0, t = Pi, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Jh.push(2 * (5 * r + n)), Qh.push((e + 1) * (e + 2) / 2 % 64);
  let i = I1;
  for (let o = 0; o < 7; o++)
    t = (t << Pi ^ (t >> B1) * $1) % P1, t & T1 && (i ^= Pi << (Pi << BigInt(o)) - Pi);
  ew.push(i);
}
const tw = gh(ew, !0), O1 = tw[0], R1 = tw[1], Vu = (e, t, n) => n > 32 ? vv(e, t, n) : mv(e, t, n), qu = (e, t, n) => n > 32 ? xv(e, t, n) : bv(e, t, n);
function C1(e, t = 24) {
  if (Zt(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Vu(d, l, 1) ^ n[a], f = qu(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Qh[s], c = Vu(i, o, a), d = qu(i, o, a), l = Jh[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= O1[r], e[1] ^= R1[r];
  }
  Xt(n);
}
let L1 = class nw {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Zt(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = dv(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Au(this.state32), C1(this.state32, this.rounds), Au(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    ui(this), Yt(t);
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
    ui(this, !1), Yt(t), this.finish();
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
    return Zt(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Cd(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Xt(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new nw(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const H1 = (e, t, n, r = {}) => ka(() => new L1(t, e, n), r), Cs = /* @__PURE__ */ H1(1, 136, 32), U1 = 1024 * 1024, rw = Object.getPrototypeOf(Uint8Array.prototype), N1 = Object.getOwnPropertyDescriptor(rw, Symbol.toStringTag).get, D1 = Object.getOwnPropertyDescriptor(rw, "byteLength").get, z1 = Uint8Array.prototype.set;
function iw(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > U1) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function ow(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  iw(Math.ceil((e.length - t) / 2));
}
function Gd(e) {
  if (typeof e == "string")
    return ow(e), Xe(e.startsWith("0x") ? e.slice(2) : e);
  if (N1.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = D1.call(e);
  iw(t);
  const n = new Uint8Array(t);
  return z1.call(n, e), n;
}
const Dr = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Ia(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Jc(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function it(e, ...t) {
  if (!Ia(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function sw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Jc(e.outputLen), Jc(e.blockLen);
}
function Ls(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function M1(e, t) {
  it(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function nr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ni(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Lt(e, t) {
  return e << 32 - t | e >>> t;
}
function zo(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const aw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", K1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function vr(e) {
  if (it(e), aw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += K1[e[n]];
  return t;
}
const rn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Wu(e) {
  if (e >= rn._0 && e <= rn._9)
    return e - rn._0;
  if (e >= rn.A && e <= rn.F)
    return e - (rn.A - 10);
  if (e >= rn.a && e <= rn.f)
    return e - (rn.a - 10);
}
function eo(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (aw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Wu(e.charCodeAt(o)), a = Wu(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function cw(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Zd(e) {
  return typeof e == "string" && (e = cw(e)), it(e), e;
}
function pt(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    it(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let dw = class {
};
function Yd(e) {
  const t = (r) => e().update(Zd(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function lw(e = 32) {
  if (Dr && typeof Dr.getRandomValues == "function")
    return Dr.getRandomValues(new Uint8Array(e));
  if (Dr && typeof Dr.randomBytes == "function")
    return Uint8Array.from(Dr.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Xd = /* @__PURE__ */ BigInt(0), Qc = /* @__PURE__ */ BigInt(1);
function Hs(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function pr(e, t, n = "") {
  const r = Ia(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function Mo(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function uw(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Xd : BigInt("0x" + e);
}
function Ta(e) {
  return uw(vr(e));
}
function fw(e) {
  return it(e), uw(vr(Uint8Array.from(e).reverse()));
}
function Jd(e, t) {
  return eo(e.toString(16).padStart(t * 2, "0"));
}
function pw(e, t) {
  return Jd(e, t).reverse();
}
function et(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = eo(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Ia(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const ac = (e) => typeof e == "bigint" && Xd <= e;
function F1(e, t, n) {
  return ac(e) && ac(t) && ac(n) && t <= e && e < n;
}
function j1(e, t, n, r) {
  if (!F1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function hw(e) {
  let t;
  for (t = 0; e > Xd; e >>= Qc, t += 1)
    ;
  return t;
}
const go = (e) => (Qc << BigInt(e)) - Qc;
function V1(e, t, n) {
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
function Qd(e, t, n = {}) {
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
function Gu(e) {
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
const tt = BigInt(0), Je = BigInt(1), hr = /* @__PURE__ */ BigInt(2), ww = /* @__PURE__ */ BigInt(3), yw = /* @__PURE__ */ BigInt(4), gw = /* @__PURE__ */ BigInt(5), q1 = /* @__PURE__ */ BigInt(7), mw = /* @__PURE__ */ BigInt(8), W1 = /* @__PURE__ */ BigInt(9), bw = /* @__PURE__ */ BigInt(16);
function ft(e, t) {
  const n = e % t;
  return n >= tt ? n : t + n;
}
function dt(e, t, n) {
  let r = e;
  for (; t-- > tt; )
    r *= r, r %= n;
  return r;
}
function Zu(e, t) {
  if (e === tt)
    throw new Error("invert: expected non-zero number");
  if (t <= tt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = ft(e, t), r = t, i = tt, o = Je;
  for (; n !== tt; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Je)
    throw new Error("invert: does not exist");
  return ft(i, t);
}
function el(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function vw(e, t) {
  const n = (e.ORDER + Je) / yw, r = e.pow(t, n);
  return el(e, r, t), r;
}
function G1(e, t) {
  const n = (e.ORDER - gw) / mw, r = e.mul(t, hr), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, hr), i), a = e.mul(o, e.sub(s, e.ONE));
  return el(e, a, t), a;
}
function Z1(e) {
  const t = mo(e), n = xw(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + q1) / bw;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const y = a.eql(a.sqr(l), c), w = a.cmov(d, l, y);
    return el(a, w, c), w;
  };
}
function xw(e) {
  if (e < ww)
    throw new Error("sqrt is not defined for small field");
  let t = e - Je, n = 0;
  for (; t % hr === tt; )
    t /= hr, n++;
  let r = hr;
  const i = mo(e);
  for (; Yu(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return vw;
  let o = i.pow(r, t);
  const s = (t + Je) / hr;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Yu(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, y = c.sqr(f);
      for (; !c.eql(y, c.ONE); )
        if (h++, y = c.sqr(y), h === l)
          throw new Error("Cannot find square root");
      const w = Je << BigInt(l - h - 1), b = c.pow(u, w);
      l = h, u = c.sqr(b), f = c.mul(f, u), p = c.mul(p, b);
    }
    return p;
  };
}
function Y1(e) {
  return e % yw === ww ? vw : e % mw === gw ? G1 : e % bw === W1 ? Z1(e) : xw(e);
}
const X1 = [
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
function J1(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = X1.reduce((r, i) => (r[i] = "function", r), t);
  return Qd(e, n), e;
}
function Q1(e, t, n) {
  if (n < tt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === tt)
    return e.ONE;
  if (n === Je)
    return t;
  let r = e.ONE, i = t;
  for (; n > tt; )
    n & Je && (r = e.mul(r, i)), i = e.sqr(i), n >>= Je;
  return r;
}
function kw(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function Yu(e, t) {
  const n = (e.ORDER - Je) / hr, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Ew(e, t) {
  t !== void 0 && Jc(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function mo(e, t, n = !1, r = {}) {
  if (e <= tt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Ew(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: go(c),
    ZERO: tt,
    ONE: Je,
    allowedLengths: a,
    create: (f) => ft(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return tt <= f && f < e;
    },
    is0: (f) => f === tt,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & Je) === Je,
    neg: (f) => ft(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => ft(f * f, e),
    add: (f, p) => ft(f + p, e),
    sub: (f, p) => ft(f - p, e),
    mul: (f, p) => ft(f * p, e),
    pow: (f, p) => Q1(u, f, p),
    div: (f, p) => ft(f * Zu(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => Zu(f, e),
    sqrt: o || ((f) => (l || (l = Y1(e)), l(u, f))),
    toBytes: (f) => n ? pw(f, d) : Jd(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const y = new Uint8Array(d);
        y.set(f, n ? 0 : y.length - f.length), f = y;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? fw(f) : Ta(f);
      if (s && (h = ft(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => kw(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function Sw(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Aw(e) {
  const t = Sw(e);
  return t + Math.ceil(t / 2);
}
function ex(e, t, n = !1) {
  const r = e.length, i = Sw(t), o = Aw(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? fw(e) : Ta(e), a = ft(s, t - Je) + Je;
  return n ? pw(a, i) : Jd(a, i);
}
function tx(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function nx(e, t, n) {
  return e & t ^ ~e & n;
}
function rx(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let tl = class extends dw {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ni(this.buffer);
  }
  update(t) {
    Ls(this), t = Zd(t), it(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ni(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Ls(this), M1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, nr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    tx(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ni(t), c = this.outputLen;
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
const Ln = /* @__PURE__ */ Uint32Array.from([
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
]), Ko = /* @__PURE__ */ BigInt(2 ** 32 - 1), Xu = /* @__PURE__ */ BigInt(32);
function ix(e, t = !1) {
  return t ? { h: Number(e & Ko), l: Number(e >> Xu & Ko) } : { h: Number(e >> Xu & Ko) | 0, l: Number(e & Ko) | 0 };
}
function ox(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = ix(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Ju = (e, t, n) => e >>> n, Qu = (e, t, n) => e << 32 - n | t >>> n, zr = (e, t, n) => e >>> n | t << 32 - n, Mr = (e, t, n) => e << 32 - n | t >>> n, Fo = (e, t, n) => e << 64 - n | t >>> n - 32, jo = (e, t, n) => e >>> n - 32 | t << 64 - n;
function on(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const sx = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), ax = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, cx = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), dx = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, lx = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), ux = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, fx = /* @__PURE__ */ Uint32Array.from([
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
]), Hn = /* @__PURE__ */ new Uint32Array(64);
let px = class extends tl {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Ln[0] | 0, this.B = Ln[1] | 0, this.C = Ln[2] | 0, this.D = Ln[3] | 0, this.E = Ln[4] | 0, this.F = Ln[5] | 0, this.G = Ln[6] | 0, this.H = Ln[7] | 0;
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
      Hn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Hn[u - 15], p = Hn[u - 2], h = Lt(f, 7) ^ Lt(f, 18) ^ f >>> 3, y = Lt(p, 17) ^ Lt(p, 19) ^ p >>> 10;
      Hn[u] = y + Hn[u - 7] + h + Hn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Lt(a, 6) ^ Lt(a, 11) ^ Lt(a, 25), p = l + f + nx(a, c, d) + fx[u] + Hn[u] | 0, y = (Lt(r, 2) ^ Lt(r, 13) ^ Lt(r, 22)) + rx(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    nr(Hn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), nr(this.buffer);
  }
};
const _w = ox([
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
].map((e) => BigInt(e))), hx = _w[0], wx = _w[1], Un = /* @__PURE__ */ new Uint32Array(80), Nn = /* @__PURE__ */ new Uint32Array(80);
let yx = class extends tl {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = je[0] | 0, this.Al = je[1] | 0, this.Bh = je[2] | 0, this.Bl = je[3] | 0, this.Ch = je[4] | 0, this.Cl = je[5] | 0, this.Dh = je[6] | 0, this.Dl = je[7] | 0, this.Eh = je[8] | 0, this.El = je[9] | 0, this.Fh = je[10] | 0, this.Fl = je[11] | 0, this.Gh = je[12] | 0, this.Gl = je[13] | 0, this.Hh = je[14] | 0, this.Hl = je[15] | 0;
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
    for (let k = 0; k < 16; k++, n += 4)
      Un[k] = t.getUint32(n), Nn[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const O = Un[k - 15] | 0, T = Nn[k - 15] | 0, C = zr(O, T, 1) ^ zr(O, T, 8) ^ Ju(O, T, 7), H = Mr(O, T, 1) ^ Mr(O, T, 8) ^ Qu(O, T, 7), L = Un[k - 2] | 0, P = Nn[k - 2] | 0, U = zr(L, P, 19) ^ Fo(L, P, 61) ^ Ju(L, P, 6), D = Mr(L, P, 19) ^ jo(L, P, 61) ^ Qu(L, P, 6), E = cx(H, D, Nn[k - 7], Nn[k - 16]), S = dx(E, C, U, Un[k - 7], Un[k - 16]);
      Un[k] = S | 0, Nn[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let k = 0; k < 80; k++) {
      const O = zr(u, f, 14) ^ zr(u, f, 18) ^ Fo(u, f, 41), T = Mr(u, f, 14) ^ Mr(u, f, 18) ^ jo(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = lx(g, T, H, wx[k], Nn[k]), P = ux(L, b, O, C, hx[k], Un[k]), U = L | 0, D = zr(r, i, 28) ^ Fo(r, i, 34) ^ Fo(r, i, 39), E = Mr(r, i, 28) ^ jo(r, i, 34) ^ jo(r, i, 39), S = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = on(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = sx(U, E, x);
      r = ax(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = on(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = on(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = on(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = on(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = on(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = on(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = on(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = on(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    nr(Un, Nn);
  }
  destroy() {
    nr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const nl = /* @__PURE__ */ Yd(() => new px()), ef = /* @__PURE__ */ Yd(() => new yx());
let Iw = class extends dw {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, sw(t);
    const r = Zd(n);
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
    this.oHash.update(o), nr(o);
  }
  update(t) {
    return Ls(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Ls(this), it(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Us = (e, t, n) => new Iw(e, t).update(n).digest();
Us.create = (e, t) => new Iw(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const hi = BigInt(0), wr = BigInt(1);
function Ns(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function cc(e, t) {
  const n = kw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Tw(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function dc(e, t) {
  Tw(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = go(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function tf(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += wr);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function gx(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function mx(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const lc = /* @__PURE__ */ new WeakMap(), Bw = /* @__PURE__ */ new WeakMap();
function uc(e) {
  return Bw.get(e) || 1;
}
function nf(e) {
  if (e !== hi)
    throw new Error("invalid wNAF");
}
class bx {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > hi; )
      n & wr && (r = r.add(i)), i = i.double(), n >>= wr;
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
    const { windows: r, windowSize: i } = dc(n, this.bits), o = [];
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
    const s = dc(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = tf(r, a, s);
      r = c, l ? o = o.add(Ns(f, n[p])) : i = i.add(Ns(u, n[d]));
    }
    return nf(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = dc(t, this.bits);
    for (let s = 0; s < o.windows && r !== hi; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = tf(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return nf(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = lc.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), lc.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = uc(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = uc(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Tw(n, this.bits), Bw.set(t, n), lc.delete(t);
  }
  hasCache(t) {
    return uc(t) !== 1;
  }
}
function vx(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > hi || r > hi; )
    n & wr && (o = o.add(i)), r & wr && (s = s.add(i)), i = i.double(), n >>= wr, r >>= wr;
  return { p1: o, p2: s };
}
function xx(e, t, n, r) {
  gx(n, e), mx(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = hw(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = go(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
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
function rf(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return J1(t), t;
  } else
    return mo(e, { isLE: n });
}
function kx(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > hi))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = rf(t.p, n.Fp, r), o = rf(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const of = (e, t) => (e + (e >= 0 ? t : -t) / Pw) / t;
function Ex(e, t, n) {
  const [[r, i], [o, s]] = t, a = of(s * e, n), c = of(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < fn, f = l < fn;
  u && (d = -d), f && (l = -l);
  const p = go(Math.ceil(hw(n) / 2)) + ri;
  if (d < fn || d >= p || l < fn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function ed(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function fc(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Hs(n.lowS, "lowS"), Hs(n.prehash, "prehash"), n.format !== void 0 && ed(n.format), n;
}
class Sx extends Error {
  constructor(t = "") {
    super(t);
  }
}
const ln = {
  // asn.1 DER encoding utils
  Err: Sx,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = ln;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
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
      const { Err: n } = ln;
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
      const { Err: t } = ln;
      if (e < fn)
        throw new t("integer: negative integers are not allowed");
      let n = Mo(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = ln;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Ta(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = ln, i = et("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = ln, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, fn = BigInt(0), ri = BigInt(1), Pw = BigInt(2), Vo = BigInt(3), Ax = BigInt(4);
function Zr(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = et("private key", t);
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
function _x(e, t = {}) {
  const n = kx("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Qd(t, {}, {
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
  const d = Ow(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(E, S, x) {
    const { x: v, y: _ } = S.toAffine(), B = r.toBytes(v);
    if (Hs(x, "isCompressed"), x) {
      l();
      const A = !r.isOdd(_);
      return pt($w(A), B);
    } else
      return pt(Uint8Array.of(4), B, r.toBytes(_));
  }
  function f(E) {
    pr(E, void 0, "Point");
    const { publicKey: S, publicKeyUncompressed: x } = d, v = E.length, _ = E[0], B = E.subarray(1);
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
    } else if (v === x && _ === 4) {
      const A = r.BYTES, I = r.fromBytes(B.subarray(0, A)), $ = r.fromBytes(B.subarray(A, A * 2));
      if (!w(I, $))
        throw new Error("bad point: is not on curve");
      return { x: I, y: $ };
    } else
      throw new Error(`bad point: got length ${v}, expected compressed=${S} or uncompressed=${x}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function y(E) {
    const S = r.sqr(E), x = r.mul(S, E);
    return r.add(r.add(x, r.mul(E, o.a)), o.b);
  }
  function w(E, S) {
    const x = r.sqr(S), v = y(E);
    return r.eql(x, v);
  }
  if (!w(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const b = r.mul(r.pow(o.a, Vo), Ax), g = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(b, g)))
    throw new Error("bad curve params: a or b");
  function k(E, S, x = !1) {
    if (!r.isValid(S) || x && r.is0(S))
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
    return Ex(E, c.basises, i.ORDER);
  }
  const C = Gu((E, S) => {
    const { X: x, Y: v, Z: _ } = E;
    if (r.eql(_, r.ONE))
      return { x, y: v };
    const B = E.is0();
    S == null && (S = B ? r.ONE : r.inv(_));
    const A = r.mul(x, S), I = r.mul(v, S), $ = r.mul(_, S);
    if (B)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql($, r.ONE))
      throw new Error("invZ was invalid");
    return { x: A, y: I };
  }), H = Gu((E) => {
    if (E.is0()) {
      if (t.allowInfinityPoint && !r.is0(E.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: S, y: x } = E.toAffine();
    if (!r.isValid(S) || !r.isValid(x))
      throw new Error("bad point: x or y not field elements");
    if (!w(S, x))
      throw new Error("bad point: equation left != right");
    if (!E.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(E, S, x, v, _) {
    return x = new P(r.mul(x.X, E), x.Y, x.Z), S = Ns(v, S), x = Ns(_, x), S.add(x);
  }
  class P {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(S, x, v) {
      this.X = k("x", S), this.Y = k("y", x, !0), this.Z = k("z", v), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(S) {
      const { x, y: v } = S || {};
      if (!S || !r.isValid(x) || !r.isValid(v))
        throw new Error("invalid affine point");
      if (S instanceof P)
        throw new Error("projective point not allowed");
      return r.is0(x) && r.is0(v) ? P.ZERO : new P(x, v, r.ONE);
    }
    static fromBytes(S) {
      const x = P.fromAffine(h(pr(S, void 0, "point")));
      return x.assertValidity(), x;
    }
    static fromHex(S) {
      return P.fromBytes(et("pointHex", S));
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
    precompute(S = 8, x = !0) {
      return D.createCache(this, S), x || this.multiply(Vo), this;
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
      const { X: x, Y: v, Z: _ } = this, { X: B, Y: A, Z: I } = S, $ = r.eql(r.mul(x, I), r.mul(B, _)), R = r.eql(r.mul(v, I), r.mul(A, _));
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
      const { a: S, b: x } = o, v = r.mul(x, Vo), { X: _, Y: B, Z: A } = this;
      let I = r.ZERO, $ = r.ZERO, R = r.ZERO, N = r.mul(_, _), F = r.mul(B, B), z = r.mul(A, A), K = r.mul(_, B);
      return K = r.add(K, K), R = r.mul(_, A), R = r.add(R, R), I = r.mul(S, R), $ = r.mul(v, z), $ = r.add(I, $), I = r.sub(F, $), $ = r.add(F, $), $ = r.mul(I, $), I = r.mul(K, I), R = r.mul(v, R), z = r.mul(S, z), K = r.sub(N, z), K = r.mul(S, K), K = r.add(K, R), R = r.add(N, N), N = r.add(R, N), N = r.add(N, z), N = r.mul(N, K), $ = r.add($, N), z = r.mul(B, A), z = r.add(z, z), N = r.mul(z, K), I = r.sub(I, N), R = r.mul(z, F), R = r.add(R, R), R = r.add(R, R), new P(I, $, R);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(S) {
      O(S);
      const { X: x, Y: v, Z: _ } = this, { X: B, Y: A, Z: I } = S;
      let $ = r.ZERO, R = r.ZERO, N = r.ZERO;
      const F = o.a, z = r.mul(o.b, Vo);
      let K = r.mul(x, B), j = r.mul(v, A), q = r.mul(_, I), M = r.add(x, v), W = r.add(B, A);
      M = r.mul(M, W), W = r.add(K, j), M = r.sub(M, W), W = r.add(x, _);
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
      const { endo: x } = t;
      if (!i.isValidNot0(S))
        throw new Error("invalid scalar: out of range");
      let v, _;
      const B = (A) => D.cached(this, A, (I) => cc(P, I));
      if (x) {
        const { k1neg: A, k1: I, k2neg: $, k2: R } = T(S), { p: N, f: F } = B(I), { p: z, f: K } = B(R);
        _ = F.add(K), v = L(x.beta, N, z, A, $);
      } else {
        const { p: A, f: I } = B(S);
        v = A, _ = I;
      }
      return cc(P, [v, _])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(S) {
      const { endo: x } = t, v = this;
      if (!i.isValid(S))
        throw new Error("invalid scalar: out of range");
      if (S === fn || v.is0())
        return P.ZERO;
      if (S === ri)
        return v;
      if (D.hasCache(this))
        return this.multiply(S);
      if (x) {
        const { k1neg: _, k1: B, k2neg: A, k2: I } = T(S), { p1: $, p2: R } = vx(P, v, B, I);
        return L(x.beta, $, R, _, A);
      } else
        return D.unsafe(v, S);
    }
    multiplyAndAddUnsafe(S, x, v) {
      const _ = this.multiplyUnsafe(x).add(S.multiplyUnsafe(v));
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
      return s === ri ? !0 : S ? S(P, this) : D.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: S } = t;
      return s === ri ? this : S ? S(P, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(S = !0) {
      return Hs(S, "isCompressed"), this.assertValidity(), p(P, this, S);
    }
    toHex(S = !0) {
      return vr(this.toBytes(S));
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
      return cc(P, S);
    }
    static msm(S, x) {
      return xx(P, i, S, x);
    }
    static fromPrivateKey(S) {
      return P.BASE.multiply(Zr(i, S));
    }
  }
  P.BASE = new P(o.Gx, o.Gy, r.ONE), P.ZERO = new P(r.ZERO, r.ONE, r.ZERO), P.Fp = r, P.Fn = i;
  const U = i.BITS, D = new bx(P, t.endo ? Math.ceil(U / 2) : U);
  return P.BASE.precompute(8), P;
}
function $w(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function Ow(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function Ix(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || lw, i = Object.assign(Ow(e.Fp, n), { seed: Aw(n.ORDER) });
  function o(p) {
    try {
      return !!Zr(n, p);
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
    return ex(pr(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Zr(n, p)).toBytes(h);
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
    const b = et("key", p).length;
    return b === y || b === w;
  }
  function u(p, h, y = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const w = Zr(n, p);
    return e.fromHex(h).multiply(w).toBytes(y);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Zr(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function Tx(e, t, n = {}) {
  sw(t), Qd(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || lw, i = n.hmac || ((x, ...v) => Us(t, x, pt(...v))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = Ix(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, y = "compact";
  function w(x) {
    const v = a >> ri;
    return x > v;
  }
  function b(x, v) {
    if (!s.isValidNot0(v))
      throw new Error(`invalid signature ${x}: out of range 1..Point.Fn.ORDER`);
    return v;
  }
  function g(x, v) {
    ed(v);
    const _ = p.signature, B = v === "compact" ? _ : v === "recovered" ? _ + 1 : void 0;
    return pr(x, B, `${v} signature`);
  }
  class k {
    constructor(v, _, B) {
      this.r = b("r", v), this.s = b("s", _), B != null && (this.recovery = B), Object.freeze(this);
    }
    static fromBytes(v, _ = y) {
      g(v, _);
      let B;
      if (_ === "der") {
        const { r: R, s: N } = ln.toSig(pr(v));
        return new k(R, N);
      }
      _ === "recovered" && (B = v[0], _ = "compact", v = v.subarray(1));
      const A = s.BYTES, I = v.subarray(0, A), $ = v.subarray(A, A * 2);
      return new k(s.fromBytes(I), s.fromBytes($), B);
    }
    static fromHex(v, _) {
      return this.fromBytes(eo(v), _);
    }
    addRecoveryBit(v) {
      return new k(this.r, this.s, v);
    }
    recoverPublicKey(v) {
      const _ = o.ORDER, { r: B, s: A, recovery: I } = this;
      if (I == null || ![0, 1, 2, 3].includes(I))
        throw new Error("recovery id invalid");
      if (a * Pw < _ && I > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const R = I === 2 || I === 3 ? B + a : B;
      if (!o.isValid(R))
        throw new Error("recovery id 2 or 3 invalid");
      const N = o.toBytes(R), F = e.fromBytes(pt($w((I & 1) === 0), N)), z = s.inv(R), K = T(et("msgHash", v)), j = s.create(-K * z), q = s.create(A * z), M = e.BASE.multiplyUnsafe(j).add(F.multiplyUnsafe(q));
      if (M.is0())
        throw new Error("point at infinify");
      return M.assertValidity(), M;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return w(this.s);
    }
    toBytes(v = y) {
      if (ed(v), v === "der")
        return eo(ln.hexFromSig(this));
      const _ = s.toBytes(this.r), B = s.toBytes(this.s);
      if (v === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return pt(Uint8Array.of(this.recovery), _, B);
      }
      return pt(_, B);
    }
    toHex(v) {
      return vr(this.toBytes(v));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(v) {
      return k.fromBytes(et("sig", v), "compact");
    }
    static fromDER(v) {
      return k.fromBytes(et("sig", v), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new k(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return vr(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return vr(this.toBytes("compact"));
    }
  }
  const O = n.bits2int || function(v) {
    if (v.length > 8192)
      throw new Error("input is too large");
    const _ = Ta(v), B = v.length * 8 - c;
    return B > 0 ? _ >> BigInt(B) : _;
  }, T = n.bits2int_modN || function(v) {
    return s.create(O(v));
  }, C = go(c);
  function H(x) {
    return j1("num < 2^" + c, x, fn, C), s.toBytes(x);
  }
  function L(x, v) {
    return pr(x, void 0, "message"), v ? pr(t(x), void 0, "prehashed message") : x;
  }
  function P(x, v, _) {
    if (["recovered", "canonical"].some((j) => j in _))
      throw new Error("sign() legacy options not supported");
    const { lowS: B, prehash: A, extraEntropy: I } = fc(_, h);
    x = L(x, A);
    const $ = T(x), R = Zr(s, v), N = [H(R), H($)];
    if (I != null && I !== !1) {
      const j = I === !0 ? r(p.secretKey) : I;
      N.push(et("extraEntropy", j));
    }
    const F = pt(...N), z = $;
    function K(j) {
      const q = O(j);
      if (!s.isValidNot0(q))
        return;
      const M = s.inv(q), W = e.BASE.multiply(q).toAffine(), G = s.create(W.x);
      if (G === fn)
        return;
      const ie = s.create(M * s.create(z + G * R));
      if (ie === fn)
        return;
      let re = (W.x === G ? 0 : 2) | Number(W.y & ri), Se = ie;
      return B && w(ie) && (Se = s.neg(ie), re ^= 1), new k(G, Se, re);
    }
    return { seed: F, k2sig: K };
  }
  function U(x, v, _ = {}) {
    x = et("message", x);
    const { seed: B, k2sig: A } = P(x, v, _);
    return V1(t.outputLen, s.BYTES, i)(B, A);
  }
  function D(x) {
    let v;
    const _ = typeof x == "string" || Ia(x), B = !_ && x !== null && typeof x == "object" && typeof x.r == "bigint" && typeof x.s == "bigint";
    if (!_ && !B)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (B)
      v = new k(x.r, x.s);
    else if (_) {
      try {
        v = k.fromBytes(et("sig", x), "der");
      } catch (A) {
        if (!(A instanceof ln.Err))
          throw A;
      }
      if (!v)
        try {
          v = k.fromBytes(et("sig", x), "compact");
        } catch {
          return !1;
        }
    }
    return v || !1;
  }
  function E(x, v, _, B = {}) {
    const { lowS: A, prehash: I, format: $ } = fc(B, h);
    if (_ = et("publicKey", _), v = L(et("message", v), I), "strict" in B)
      throw new Error("options.strict was renamed to lowS");
    const R = $ === void 0 ? D(x) : k.fromBytes(et("sig", x), $);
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
  function S(x, v, _ = {}) {
    const { prehash: B } = fc(_, h);
    return v = L(v, B), k.fromBytes(x, "recovered").recoverPublicKey(v).toBytes();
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
    Signature: k,
    hash: t
  });
}
function Bx(e) {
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
  const i = mo(t.n, {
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
function Px(e) {
  const { CURVE: t, curveOpts: n } = Bx(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function $x(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Ew(n.Fn.ORDER, n.Fn.BITS))
  });
}
function Ox(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = Px(e), o = _x(t, n), s = Tx(o, r, i);
  return $x(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Rx(e, t) {
  const n = (r) => Ox({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const rl = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, Cx = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, sf = /* @__PURE__ */ BigInt(2);
function Lx(e) {
  const t = rl.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = dt(l, n, t) * l % t, f = dt(u, n, t) * l % t, p = dt(f, sf, t) * d % t, h = dt(p, i, t) * p % t, y = dt(h, o, t) * h % t, w = dt(y, a, t) * y % t, b = dt(w, c, t) * w % t, g = dt(b, a, t) * y % t, k = dt(g, n, t) * l % t, O = dt(k, s, t) * h % t, T = dt(O, r, t) * d % t, C = dt(T, sf, t);
  if (!td.eql(td.sqr(C), e))
    throw new Error("Cannot find square root");
  return C;
}
const td = mo(rl.p, { sqrt: Lx }), cn = Rx({ ...rl, Fp: td, lowS: !0, endo: Cx }, nl), Hx = /* @__PURE__ */ Uint8Array.from([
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
]), Rw = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), Ux = Rw.map((e) => (9 * e + 5) % 16), Cw = /* @__PURE__ */ (() => {
  const n = [[Rw], [Ux]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => Hx[o]));
  return n;
})(), Lw = Cw[0], Hw = Cw[1], Uw = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), Nx = /* @__PURE__ */ Lw.map((e, t) => e.map((n) => Uw[t][n])), Dx = /* @__PURE__ */ Hw.map((e, t) => e.map((n) => Uw[t][n])), zx = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), Mx = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function af(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const qo = /* @__PURE__ */ new Uint32Array(16);
class Kx extends tl {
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
      qo[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, y = zx[p], w = Mx[p], b = Lw[p], g = Hw[p], k = Nx[p], O = Dx[p];
      for (let T = 0; T < 16; T++) {
        const C = zo(r + af(p, o, a, d) + qo[b[T]] + y, k[T]) + u | 0;
        r = u, u = d, d = zo(a, 10) | 0, a = o, o = C;
      }
      for (let T = 0; T < 16; T++) {
        const C = zo(i + af(h, s, c, l) + qo[g[T]] + w, O[T]) + f | 0;
        i = f, f = l, l = zo(c, 10) | 0, c = s, s = C;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    nr(qo);
  }
  destroy() {
    this.destroyed = !0, nr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Fx = /* @__PURE__ */ Yd(() => new Kx());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function to(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Nw(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Dw(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function wi(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function ki(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function Ds(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function zs(e, t) {
  if (!Nw(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function il(e, t) {
  if (!Nw(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function Ba(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function ol(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  zs("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (Ds(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (Ds(i), i.map((o) => {
      wi("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function sl(e = "") {
  return wi("join", e), {
    encode: (t) => (zs("join.decode", t), t.join(e)),
    decode: (t) => (wi("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function jx(e, t = "=") {
  return ki(e), wi("padding", t), {
    encode(n) {
      for (zs("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      zs("padding.decode", n);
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
function nd(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (Ds(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (ki(a), a < 0 || a >= t)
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
const zw = (e, t) => t === 0 ? e : zw(t, e % t), Ms = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - zw(e, t)), gs = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function Ks(e, t, n, r) {
  if (Ds(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ Ms(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ Ms(t, n)}`);
  let i = 0, o = 0;
  const s = gs[t], a = gs[n] - 1, c = [];
  for (const d of e) {
    if (ki(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = gs[o];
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
function Mw(e) {
  ki(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!to(n))
        throw new Error("radix.encode input should be Uint8Array");
      return nd(Array.from(n), t, e);
    },
    decode: (n) => (il("radix.decode", n), Uint8Array.from(nd(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function Kw(e, t = !1) {
  if (ki(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ Ms(8, e) > 32 || /* @__PURE__ */ Ms(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!to(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return Ks(Array.from(n), 8, e, !t);
    },
    decode: (n) => (il("radix2.decode", n), Uint8Array.from(Ks(n, e, 8, t)))
  };
}
function cf(e) {
  return Dw(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function Fw(e, t) {
  return ki(e), Dw(t), {
    encode(n) {
      if (!to(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!to(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Wo = {
  alphabet: ol,
  chain: Ba,
  checksum: Fw,
  convertRadix: nd,
  convertRadix2: Ks,
  radix: Mw,
  radix2: Kw,
  join: sl,
  padding: jx
}, Vx = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ Ba(/* @__PURE__ */ Mw(58), /* @__PURE__ */ ol(e), /* @__PURE__ */ sl("")), jw = /* @__PURE__ */ Vx("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), Vw = (e) => /* @__PURE__ */ Ba(Fw(4, (t) => e(e(t))), jw), qx = Vw, rd = /* @__PURE__ */ Ba(/* @__PURE__ */ ol("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ sl("")), df = [996825010, 642813549, 513874426, 1027748829, 705979059];
function $i(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < df.length; r++)
    (t >> r & 1) === 1 && (n ^= df[r]);
  return n;
}
function lf(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = $i(i) ^ s >> 5;
  }
  i = $i(i);
  for (let o = 0; o < r; o++)
    i = $i(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = $i(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = $i(i);
  return i ^= n, rd.encode(Ks([i % gs[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function qw(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ Kw(5), r = n.decode, i = n.encode, o = cf(r);
  function s(u, f, p = 90) {
    wi("bech32.encode prefix", u), to(f) && (f = Array.from(f)), il("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const y = h + 7 + f.length;
    if (p !== !1 && y > p)
      throw new TypeError(`Length ${y} exceeds limit ${p}`);
    const w = u.toLowerCase(), b = lf(w, f, t);
    return `${w}1${rd.encode(f)}${b}`;
  }
  function a(u, f = 90) {
    wi("bech32.decode input", u);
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
    const g = rd.decode(b).slice(0, -6), k = lf(w, g, t);
    if (!b.endsWith(k))
      throw new Error(`Invalid checksum in ${u}: expected "${k}"`);
    return { prefix: w, words: g };
  }
  const c = cf(a);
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
const uf = /* @__PURE__ */ qw("bech32"), ff = /* @__PURE__ */ qw("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Go = cn.ProjectivePoint, pc = Vw(nl);
function pf(e) {
  it(e);
  const t = e.length === 0 ? "0" : vr(e);
  return BigInt("0x" + t);
}
function Wx(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return eo(e.toString(16).padStart(64, "0"));
}
const Gx = cw("Bitcoin seed"), hc = { private: 76066276, public: 76067358 }, wc = 2147483648, Zx = (e) => Fx(nl(e)), Yx = (e) => ni(e).getUint32(0, !1), Zo = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return ni(t).setUint32(0, e, !1), t;
};
class Wn {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return Yx(this.pubHash);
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
    return pc.encode(this.serialize(this.versions.private, pt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return pc.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = hc) {
    if (it(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = Us(ef, Gx, t);
    return new Wn({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = hc) {
    const r = pc.decode(t), i = ni(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Wn({ ...s, privateKey: a.slice(1) }) : new Wn({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Wn.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || hc, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!cn.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : pf(t.privateKey), this.privKeyBytes = Wx(this.privKey), this.pubKey = cn.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = Go.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = Zx(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= wc)
        throw new Error("Invalid index");
      o[2] === "'" && (a += wc), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = Zo(t);
    if (t >= wc) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = pt(new Uint8Array([0]), a, n);
    } else
      n = pt(this.pubKey, n);
    const r = Us(ef, this.chainCode, n), i = pf(r.slice(0, 32)), o = r.slice(32);
    if (!cn.utils.isValidPrivateKey(i))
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
        const a = ft(this.privKey + i, cn.CURVE.n);
        if (!cn.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = Go.fromHex(this.pubKey).add(Go.fromPrivateKey(i));
        if (a.equals(Go.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Wn(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return it(t, 32), cn.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (it(t, 32), it(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = cn.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return cn.verify(r, t, this.publicKey);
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
    return it(n, 33), pt(Zo(t), new Uint8Array([this.depth]), Zo(this.parentFingerprint), Zo(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Xx(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Gi(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Ei(e, ...t) {
  if (!Xx(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ww(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Gi(e.outputLen), Gi(e.blockLen);
}
function Fs(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Jx(e, t) {
  Ei(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Sr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ms(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ht(e, t) {
  return e << 32 - t | e >>> t;
}
function Gw(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function al(e) {
  return typeof e == "string" && (e = Gw(e)), Ei(e), e;
}
function hf(e) {
  return typeof e == "string" && (e = Gw(e)), Ei(e), e;
}
function Qx(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let Zw = class {
};
function Yw(e) {
  const t = (r) => e().update(al(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Xw extends Zw {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Ww(t);
    const r = al(n);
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
    this.oHash.update(o), Sr(o);
  }
  update(t) {
    return Fs(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Fs(this), Ei(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Jw = (e, t, n) => new Xw(e, t).update(n).digest();
Jw.create = (e, t) => new Xw(e, t);
function e2(e, t, n, r) {
  Ww(e);
  const i = Qx({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Gi(o), Gi(s), Gi(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = hf(t), d = hf(n), l = new Uint8Array(s), u = Jw.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function t2(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Sr(i), n;
}
function n2(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = e2(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = ms(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const y = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), y.set(f.subarray(0, y.length));
    for (let w = 1; w < i; w++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let b = 0; b < y.length; b++)
        y[b] ^= f[b];
    }
  }
  return t2(a, c, s, d, f);
}
function r2(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function i2(e, t, n) {
  return e & t ^ ~e & n;
}
function o2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Qw = class extends Zw {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ms(this.buffer);
  }
  update(t) {
    Fs(this), t = al(t), Ei(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ms(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Fs(this), Jx(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Sr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r2(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ms(t), c = this.outputLen;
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
const Dn = /* @__PURE__ */ Uint32Array.from([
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
]), Yo = /* @__PURE__ */ BigInt(2 ** 32 - 1), wf = /* @__PURE__ */ BigInt(32);
function s2(e, t = !1) {
  return t ? { h: Number(e & Yo), l: Number(e >> wf & Yo) } : { h: Number(e >> wf & Yo) | 0, l: Number(e & Yo) | 0 };
}
function a2(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = s2(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const yf = (e, t, n) => e >>> n, gf = (e, t, n) => e << 32 - n | t >>> n, Kr = (e, t, n) => e >>> n | t << 32 - n, Fr = (e, t, n) => e << 32 - n | t >>> n, Xo = (e, t, n) => e << 64 - n | t >>> n - 32, Jo = (e, t, n) => e >>> n - 32 | t << 64 - n;
function sn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const c2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), d2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, l2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), u2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, f2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), p2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, h2 = /* @__PURE__ */ Uint32Array.from([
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
]), zn = /* @__PURE__ */ new Uint32Array(64);
let w2 = class extends Qw {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Dn[0] | 0, this.B = Dn[1] | 0, this.C = Dn[2] | 0, this.D = Dn[3] | 0, this.E = Dn[4] | 0, this.F = Dn[5] | 0, this.G = Dn[6] | 0, this.H = Dn[7] | 0;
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
      zn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = zn[u - 15], p = zn[u - 2], h = Ht(f, 7) ^ Ht(f, 18) ^ f >>> 3, y = Ht(p, 17) ^ Ht(p, 19) ^ p >>> 10;
      zn[u] = y + zn[u - 7] + h + zn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ht(a, 6) ^ Ht(a, 11) ^ Ht(a, 25), p = l + f + i2(a, c, d) + h2[u] + zn[u] | 0, y = (Ht(r, 2) ^ Ht(r, 13) ^ Ht(r, 22)) + o2(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Sr(zn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Sr(this.buffer);
  }
};
const ey = a2([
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
].map((e) => BigInt(e))), y2 = ey[0], g2 = ey[1], Mn = /* @__PURE__ */ new Uint32Array(80), Kn = /* @__PURE__ */ new Uint32Array(80);
class m2 extends Qw {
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
    for (let k = 0; k < 16; k++, n += 4)
      Mn[k] = t.getUint32(n), Kn[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const O = Mn[k - 15] | 0, T = Kn[k - 15] | 0, C = Kr(O, T, 1) ^ Kr(O, T, 8) ^ yf(O, T, 7), H = Fr(O, T, 1) ^ Fr(O, T, 8) ^ gf(O, T, 7), L = Mn[k - 2] | 0, P = Kn[k - 2] | 0, U = Kr(L, P, 19) ^ Xo(L, P, 61) ^ yf(L, P, 6), D = Fr(L, P, 19) ^ Jo(L, P, 61) ^ gf(L, P, 6), E = l2(H, D, Kn[k - 7], Kn[k - 16]), S = u2(E, C, U, Mn[k - 7], Mn[k - 16]);
      Mn[k] = S | 0, Kn[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: y, Gl: w, Hh: b, Hl: g } = this;
    for (let k = 0; k < 80; k++) {
      const O = Kr(u, f, 14) ^ Kr(u, f, 18) ^ Xo(u, f, 41), T = Fr(u, f, 14) ^ Fr(u, f, 18) ^ Jo(u, f, 41), C = u & p ^ ~u & y, H = f & h ^ ~f & w, L = f2(g, T, H, g2[k], Kn[k]), P = p2(L, b, O, C, y2[k], Mn[k]), U = L | 0, D = Kr(r, i, 28) ^ Xo(r, i, 34) ^ Xo(r, i, 39), E = Fr(r, i, 28) ^ Jo(r, i, 34) ^ Jo(r, i, 39), S = r & o ^ r & a ^ o & a, x = i & s ^ i & c ^ s & c;
      b = y | 0, g = w | 0, y = p | 0, w = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = sn(d | 0, l | 0, P | 0, U | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = c2(U, E, x);
      r = d2(v, P, D, S), i = v | 0;
    }
    ({ h: r, l: i } = sn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = sn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = sn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = sn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = sn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = sn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: y, l: w } = sn(this.Gh | 0, this.Gl | 0, y | 0, w | 0), { h: b, l: g } = sn(this.Hh | 0, this.Hl | 0, b | 0, g | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, y, w, b, g);
  }
  roundClean() {
    Sr(Mn, Kn);
  }
  destroy() {
    Sr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const b2 = /* @__PURE__ */ Yw(() => new w2()), v2 = /* @__PURE__ */ Yw(() => new m2());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const x2 = (e) => e[0] === "あいこくしん";
function ty(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function ny(e) {
  const t = ty(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function ry(e) {
  Ei(e, 16, 20, 24, 28, 32);
}
const k2 = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([b2(e)[0] >> t << t]);
};
function iy(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Wo.chain(Wo.checksum(1, k2), Wo.radix2(11, !0), Wo.alphabet(e));
}
function oy(e, t) {
  const { words: n } = ny(e), r = iy(t).decode(n);
  return ry(r), r;
}
function E2(e, t) {
  return ry(e), iy(t).encode(e).join(x2(t) ? "　" : " ");
}
function S2(e, t) {
  try {
    oy(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const A2 = (e) => ty("mnemonic" + e);
function _2(e, t = "") {
  return n2(v2, ny(e).nfkd, A2(t), { c: 2048, dkLen: 64 });
}
const Si = `abandon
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
`), js = "bitcoin-address-types-v1", cl = 20, sy = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), ay = [16, 20, 24, 28, 32], I2 = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function _t(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function qt(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function dl(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= cl) throw new Error("invalid protected HD account");
  return e;
}
function cy(e) {
  const t = _t(e), n = dl(t.account);
  if (t.chain === "bitcoin") {
    if (qt(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (qt(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Vs(e, t, n = "p2tr") {
  if (dl(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function un(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Xe(e);
  if (t ? !At.utils.isValidPublicKey(n, !1) : !we.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Pa(e) {
  const t = _t(e);
  if (qt(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== js || !Array.isArray(t.accounts) || t.accounts.length !== cl) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: js, accounts: t.accounts.map((n, r) => {
    const i = _t(n);
    if (qt(i, I2), dl(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: un(i.evm), bitcoin: un(i.bitcoin), solana: un(i.solana, !0), bitcoin_p2pkh: un(i.bitcoin_p2pkh), bitcoin_p2wpkh: un(i.bitcoin_p2wpkh) };
  }) };
}
function T2(e) {
  if (!ay.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(sy), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function dy(e) {
  const t = e[29];
  if (!ay.includes(t) || e.length !== 95 + t || sy.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function qs(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function ly(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function B2(e) {
  return E2(e, Si);
}
function uy(e, t) {
  const n = ly(e), r = oy(n, Si);
  try {
    return { entropy: r, seed: _2(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function fy(e, t) {
  let n = Zc(Vc, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Zc(Vc, n.subarray(32), i);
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
function P2(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Wn.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function mf(e, t, n) {
  const r = cy(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return P2(e, Vs(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = fy(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function id(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Wn.fromMasterSeed(e);
  try {
    return Array.from({ length: cl }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return Y(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = fy(e, r);
      try {
        return { account: r, evm: i(Vs("evm", r)), bitcoin: i(Vs("bitcoin", r)), solana: Y(At.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function ll(e) {
  const t = Xe(un(e.evm)), n = Y(Cs(we.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = Y(Cs(new TextEncoder().encode(n))), i = (d) => Wd(de(Xe(un(d)))), o = Xe(un(e.bitcoin)).slice(1), s = BigInt(`0x${Y(Vn.utils.taggedHash("TapTweak", o))}`);
  if (s >= we.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = we.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(we.Point.BASE.multiply(s));
  if (c.equals(we.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: qx(de).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: uf.encode("bc", [0, ...uf.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: ff.encode("bc", [1, ...ff.toWords(c.toBytes(!0).slice(1))]),
    solana: jw.encode(Xe(un(e.solana, !0)))
  };
}
function py(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return Y(de(new TextEncoder().encode(t)));
}
function Ws(e) {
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
function yr(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function $2(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  yr(e.nonce, [12]), yr(e.ciphertext, [127, 131, 135, 139, 143]), yr(t.dek_nonce, [12]), yr(t.wrapped_dek, [48]);
}
const bf = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function O2(e) {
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
          if (!Object.hasOwn(bf, u)) return !1;
          l = bf[u];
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
const Gs = "hpke-x25519-hkdfsha256-aes256gcm-v1", hy = "avault:blind-box:v1", R2 = "avault:blind-box:aad:v1", Zs = "machine-aesgcm-v1", $a = 1, Oa = "ecdsa-secp256k1-recoverable", no = "ed25519", Ys = "ecdsa-secp256k1-der", ul = "schnorr-secp256k1-bip340", ro = "schnorr-secp256k1-bip341-keypath", ve = 32, Xs = 12, Ra = 32, C2 = "avault:protected-vmk:kek-passkey:v1", L2 = /^[A-Za-z_][A-Za-z0-9_]*$/, H2 = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, U2 = "avault:protected-root-meta:v1", N2 = new TextEncoder(), D2 = new TextDecoder();
function fl(e) {
  switch (e) {
    case no:
    case Oa:
    case Ys:
    case ul:
    case ro:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function Ai(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function pl(e) {
  if (fl(e), e === no) throw new Error("Ed25519 requires exact-message signing, not a digest");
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
function ze(e) {
  const t = Ee(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function De(e) {
  return N2.encode(e);
}
function Js(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Js).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Js(t[n])}`).join(",")}}`;
}
function xr(e) {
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
  return Xe(e.startsWith("0x") ? e.slice(2) : e);
}
function vf(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? yt(e) : fe(e);
}
function z2(e) {
  return Y(Ee(e));
}
function wy(e, t = "bytes") {
  return Ee(e, t);
}
function Ce(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Et(e) {
  e && new Uint8Array(e).fill(0);
}
async function Qs(e, t, n, r) {
  let i, o, s, a;
  try {
    i = ze(e), o = ze(t), s = ze(n), a = r ? ze(r) : void 0;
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
async function Ca(e, t, n, r) {
  let i, o, s, a;
  try {
    i = ze(e), o = ze(t), s = ze(n), a = r ? ze(r) : void 0;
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
async function M2(e, t, n, r) {
  let i, o, s;
  try {
    i = ze(e), o = ze(t), s = ze(n);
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
async function yy(e, t) {
  const n = Ee(e, "passkey PRF output");
  try {
    const r = Ee(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return Ce(r, Ra, "passkey PRF salt"), await M2(n, r, De(C2), ve);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function K2() {
  return xr(ve);
}
function F2() {
  return xr(Ra);
}
function j2(e) {
  const t = Ee(e, "passkey PRF salt");
  try {
    return Ce(t, Ra, "passkey PRF salt"), { prf: { eval: { first: ze(t) } } };
  } finally {
    t.fill(0);
  }
}
function $t(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== $a || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function V2(e, t) {
  const n = Ee(e, "VMK"), r = xr(Xs);
  let i, o;
  try {
    Ce(n, ve, "VMK"), o = Ee(t.prfSalt, "passkey PRF salt"), Ce(o, Ra, "passkey PRF salt"), i = await yy(t.prfOutput, o);
    const s = await Qs(i, r, n);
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
async function q2(e, t) {
  const n = Ee(e, "VMK");
  try {
    if (Ce(n, ve, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await V2(n, i));
    return JSON.stringify({ v: $a, copies: r });
  } finally {
    n.fill(0);
  }
}
async function W2(e, t) {
  const n = fe(e.prf_salt);
  if (t.prfSalt && ne(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = await yy(t.prfOutput, n);
  try {
    return await Ca(r, fe(e.nonce), fe(e.wrapped));
  } finally {
    r.fill(0), n.fill(0);
  }
}
async function gy(e, t) {
  const n = $t(e);
  for (const r of n.copies)
    try {
      if (r.kind === "passkey") {
        const i = await W2(r, t);
        try {
          return Ce(i, ve, "VMK"), i;
        } catch (o) {
          throw i.fill(0), o;
        }
      }
    } catch {
    }
  throw new Error("no protected VMK copy could be unwrapped");
}
function bo(e) {
  return $t(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: fe(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function G2(e, t) {
  const n = $t(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function my(e) {
  const t = $t(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function hl(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Pa(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = Ai(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && bl(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function Z2(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Pa(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return hl({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function vo(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Pa(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function wl(e) {
  return De(
    Js({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Ey(e.name) : vn(e.name),
      scheme: e.scheme ?? Zs,
      version: e.version ?? $a,
      record: hl(e) ?? null
    })
  );
}
async function La(e, t, n) {
  const r = Ee(t, "VMK"), i = xr(ve);
  let o;
  try {
    Ce(r, ve, "VMK"), o = Ee(e, "value");
    const s = wl(n), a = xr(Xs), c = await Qs(i, a, o, s), d = xr(Xs), l = await Qs(r, d, i, s);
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
async function by(e, t, n) {
  const r = Ee(t, "VMK");
  try {
    Ce(r, ve, "VMK");
    const i = await Ca(
      r,
      fe(e.dek_nonce),
      fe(e.wrapped_dek),
      wl(n)
    );
    try {
      return Ce(i, ve, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function Pr(e, t, n) {
  const r = await by(e, t, n);
  try {
    return await Ca(
      r,
      fe(e.nonce),
      fe(e.ciphertext),
      wl(n)
    );
  } finally {
    r.fill(0);
  }
}
function Ha(e, t, n) {
  const r = $t(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Zs)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? hl(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Zs,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function bn(e) {
  const t = O2(e.wrap_meta), n = $t(t ? Ws(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : Ws(e.wrap_meta);
    $2(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = Z2(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function vy(e) {
  const t = { ...$t(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, De(Js({ domain: U2, vault: t }));
}
async function Y2(e, t, n) {
  const r = xr(Xs), i = De(JSON.stringify(t));
  try {
    const o = await Qs(e, r, i, vy(n));
    return { v: 1, nonce: ne(r), ciphertext: ne(o) };
  } finally {
    i.fill(0);
  }
}
async function ea(e, t) {
  const n = $t(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Ca(t, fe(n.nonce), fe(n.ciphertext), vy(e));
  try {
    const i = JSON.parse(D2.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function X2(e, t) {
  const n = $t(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function xy() {
  return new J0({
    kem: new cv(),
    kdf: new Q0(),
    aead: new C0()
  });
}
function yl(e) {
  return fe(typeof e == "string" ? e : e.public_key);
}
async function ky(e) {
  const t = await crypto.subtle.digest("SHA-256", ze(e));
  return Y(new Uint8Array(t));
}
async function J2(e) {
  return ky(yl(e));
}
function Q2(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function ek(e) {
  const t = Q2(e), n = yl(t);
  if (Ce(n, ve, "avault public key"), await ky(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function tk(e, t, n) {
  const r = xy(), i = yl(t);
  if (Ce(i, ve, "avault public key"), typeof t != "string" && t.fingerprint && await J2(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? De(e) : Ee(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: De(hy) },
      s,
      _y(n)
    );
    return {
      scheme: Gs,
      enc: ne(new Uint8Array(a.enc)),
      ct: ne(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function nk() {
  const e = xy(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  Ce(r, ve, "standard upgrade public key");
  const i = ne(r), o = Y(new Uint8Array(await crypto.subtle.digest("SHA-256", ze(r))));
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(s, a, c) {
      if (!n)
        throw new Error("standard upgrade keypair has been destroyed");
      if (s.scheme !== Gs)
        throw new Error("unsupported blind-box scheme");
      const d = await lk(a, c, r), l = fe(s.enc), u = fe(s.ct), f = await e.open(
        {
          recipientKey: n,
          enc: ze(l),
          info: De(hy)
        },
        ze(u),
        ze(_y(d))
      );
      return new Uint8Array(f);
    },
    destroy() {
      const s = n?.key;
      s instanceof Uint8Array && s.fill(0), n = null, r.fill(0);
    }
  };
}
function Ey(e) {
  if (typeof e != "string" || !L2.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function vn(e) {
  if (typeof e != "string" || !H2.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Zi(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function gl(e) {
  const t = typeof e == "string" ? yt(e) : Ee(e, "digest");
  return Ce(t, ve, "digest"), t;
}
function rk(e) {
  const t = typeof e == "string" ? yt(e) : Ee(e, "private key");
  try {
    if (Ce(t, ve, "private key"), !we.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function ta(e, t) {
  return typeof e == "string" ? yt(e) : Ee(e, t);
}
function ii(e) {
  const t = ta(e, "operation hash");
  return Ce(t, ve, "operation hash"), t;
}
function na(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Sy(e, t) {
  const n = na(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function ik(e) {
  return Sy(e, "approval expiry");
}
function xf(e) {
  const t = Ee(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: na(e.expiresAtUnix, "approval expiry") };
}
function ut(e, t) {
  const n = Ee(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function ok(e) {
  switch (e.purpose) {
    case "seal":
      return sk(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: vn(e.name),
        requestId: Zi(e.requestId, "request id"),
        operationHash: ii(e.operationHash)
      };
    case "agent-deliver": {
      const t = xf({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: vn(e.name),
        grantId: Zi(e.grantId, "grant id"),
        ttlSecs: na(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ii(e.operationHash)
      };
    }
    case "agent-sign": {
      pl(e.signScheme);
      const t = xf({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Ey(e.name),
        grantId: Zi(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: gl(e.digest),
        ttlSecs: na(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: ii(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function sk(e) {
  return { purpose: "seal", name: vn(e) };
}
async function ak(e) {
  const t = ii(e.operationHash), n = await ck(e.name, e.ttlSecs);
  if (Y(t) !== Y(n))
    throw new Error("operation hash does not match release operation fields");
}
async function Ay(e) {
  const t = [];
  for (const n of e)
    ut(t, typeof n == "string" ? De(n) : Ee(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function ck(e, t) {
  return Ay(["agent-deliver", vn(e), Sy(t, "ttl seconds")]);
}
async function dk(e, t, n) {
  const r = typeof n == "string" ? fe(n) : Ee(n, "recipient public key");
  return Ce(r, ve, "recipient public key"), Ay([
    "standard-reveal",
    Zi(e, "request id"),
    vn(t),
    r
  ]);
}
async function lk(e, t, n) {
  const r = vn(t), i = Zi(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await dk(
      i,
      r,
      n
    )
  };
}
function _y(e) {
  const t = ok(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" ? t : null, i = new Uint8Array(), o = [...De(R2)];
  return ut(o, De(t.purpose)), ut(o, De(t.name)), ut(o, De(Zs)), ut(o, new Uint8Array([$a])), ut(o, n ? De(n.grantId) : r ? De(r.requestId) : i), ut(o, i), ut(o, t.purpose === "agent-sign" ? De(t.signScheme) : i), ut(o, t.purpose === "agent-sign" ? gl(t.digest) : i), ut(o, n ? Ee(n.approvalNonce, "approval nonce") : i), ut(o, n ? ik(n.approvalExpiresAtUnix) : i), ut(
    o,
    n ? ii(n.operationHash) : r ? ii(r.operationHash) : i
  ), new Uint8Array(o);
}
async function uk(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (vn(r.name) !== vn(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await ak(i);
  const o = await ek(n), s = await by(e, t, r);
  try {
    return await tk(s, o, i);
  } finally {
    s.fill(0);
  }
}
function fk(e = "secp256k1") {
  if (Ai(e) === "ed25519") {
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
function kf(e) {
  return yt(e.toString(16).padStart(ve * 2, "0"));
}
function ml(e, t, n, r = {}) {
  if (pl(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = rk(e);
  let o;
  try {
    const s = gl(t);
    if (n === Oa) {
      const a = we.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: Y(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === Ys)
      return {
        scheme: n,
        signature: Y(we.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === ul) {
      o = r.schnorrAuxRand !== void 0 ? ta(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), Ce(o, ve, "schnorr aux randomness");
      const a = Vn.sign(s, i, o);
      if (!Vn.verify(a, s, Vn.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: Y(a), recovery_id: null };
    }
    if (n === ro) {
      const a = we.getPublicKey(i, !0), c = vl(a.slice(1));
      let d = BigInt(`0x${Y(i)}`);
      a[0] === 3 && (d = zi - d);
      const l = BigInt(`0x${Y(Vn.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= zi) throw new Error("invalid taproot tweak");
      let u = (d + l) % zi;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = kf(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = zi - u, f.fill(0), f = kf(u)), o = r.schnorrAuxRand !== void 0 ? ta(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), Ce(o, ve, "schnorr aux randomness");
        const p = Vn.sign(s, f, o);
        if (!Vn.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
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
async function pk(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (pl(i), Ai(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await Pr(e, t, n);
  try {
    if (Y(we.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ml(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function Iy(e, t) {
  const n = Gd(t), r = ta(e, "Ed25519 seed");
  try {
    Ce(r, ve, "Ed25519 seed");
    const i = At.sign(n, r);
    if (!At.verify(i, n, At.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: no, signature: Y(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function bl(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = yt(e);
  if (!At.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function hk(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Gd(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  bl(n.publicKey);
  const o = await Pr(e, t, n);
  try {
    if (Ce(o, ve, "Ed25519 seed"), Y(At.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Iy(o, i);
  } finally {
    o.fill(0);
  }
}
function wk(e) {
  return Py(bl(e));
}
function yk(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return At.verify(vf(e.signature), De(e.message), vf(t.publicKey));
}
function Ty(e) {
  const t = yt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && we.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && we.utils.isValidPublicKey(t))
    return we.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const gk = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", mk = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", bk = 1, vk = 734539939, zi = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function xk(e) {
  return Wd(de(e));
}
function By(e) {
  const t = de(de(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Py(n);
}
function Py(e) {
  let t = BigInt(`0x${Y(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = gk[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function kk(e) {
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
function Ek(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function Sk(e, t, n) {
  const r = Ek(e).concat(t), i = kk(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function Ak(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function od(e, t, n) {
  const r = t === 0 ? bk : vk, i = [t].concat(Ak(n, 8, 5));
  return `${e}1${i.concat(Sk(e, i, r)).map((o) => mk[o]).join("")}`;
}
function $y(e) {
  const t = e.toLowerCase(), n = Y(Cs(De(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function vl(e) {
  const t = BigInt(`0x${Y(Vn.utils.taggedHash("TapTweak", e))}`);
  if (t >= zi) throw new Error("invalid taproot tweak");
  const n = we.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(we.Point.BASE.multiply(t));
  if (r.equals(we.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Oy(e) {
  return vl(Ty(e).slice(1)).toBytes(!0).slice(1);
}
function Ua(e) {
  const t = Ty(e), n = we.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = Cs(r), o = xk(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = vl(a);
  return {
    eth: `0x${$y(Y(i.slice(-20)))}`,
    btc_legacy: By(s),
    btc_segwit: od("bc", 0, o),
    btc_taproot: od("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const xl = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let sd = { ...xl };
function _k(e) {
  return e === 300 || e === 600 || e === 1800 ? e : xl.windowSeconds;
}
function Ik(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new m("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function kl(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new m("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new m("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: Ik(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function Tk(e) {
  if (typeof e != "object" || e === null) return { ...xl };
  const t = e;
  return {
    windowSeconds: _k(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function El(e) {
  return sd = Tk(e), sd;
}
function Me() {
  return { ...sd };
}
const Bk = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let wn = null, yi = null, kr = null, io = null, ad = null, xn = 0;
const ra = /* @__PURE__ */ new Set();
let Yr = 0, Ry = null;
function Pk(e) {
  Ry = e;
}
function Ef() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function Cy(e) {
  Ry?.({
    state: Ef(),
    ...wn !== null && Ef() === "unlocked" ? { expiresAt: wn } : {},
    reason: e
  });
}
function Sl() {
  kr !== null && (clearTimeout(kr), kr = null);
}
function oo() {
  io?.close(), io = null, ad = null;
}
function Ly(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function $k(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Hy(e) {
  const t = $t(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Ly(t.vault_user_handle) : `wrap-${$k(e)}`;
}
function Ok(e) {
  return Ly(e);
}
function Al(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    oo();
    return;
  }
  const t = `${Bk}${e}`;
  ad !== t && (oo(), ad = t, io = new BroadcastChannel(t), io.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && gt({ broadcast: !1, reason: "manual-lock" });
  });
}
function Rk() {
  V.scopeId && (Al(V.scopeId), io?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function Mt() {
  return new Error("vault-operation-aborted");
}
function Uy(e = {}) {
  xn += 1;
  for (const t of ra)
    t.abort(Mt());
  ra.clear();
  for (const [t, n] of st)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Mt()), st.delete(t));
}
function ot(e) {
  const t = { ...$t(e) };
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
const st = /* @__PURE__ */ new Map();
function Ny(e) {
  if (st.size === 0) return;
  const t = ot(e);
  for (const [n, r] of st)
    pn(r.root, t) || n.abort(Mt());
}
function Na(e, t = {}) {
  ia();
  const n = ot(e);
  if (V.wrapMeta && !pn(ot(V.wrapMeta), n) || (ct(e), !V.wrapMeta || !pn(ot(V.wrapMeta), n))) throw Mt();
  for (const d of st.keys()) d.abort(Mt());
  st.clear();
  const r = ++Yr, i = xn, o = t.surviveAutoLock === !0, s = o ? Sf() : cd(), a = Sf(), c = new AbortController();
  return st.set(c, { root: n, surviveAutoLock: o }), Al(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (ia(), c.signal.aborted || r !== Yr || !o && i !== xn || !o && s !== cd() || !V.wrapMeta || !pn(ot(V.wrapMeta), n)) throw Mt();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== Yr ? !1 : Dy(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === Yr && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && pn(ot(V.wrapMeta), n);
      st.delete(c), c.abort(Mt()), l && zy(), !V.vmk && st.size === 0 && oo();
    }
  };
}
function Dy(e, t, n = {}) {
  return e !== xn || !V.vmk || !V.wrapMeta || !pn(ot(V.wrapMeta), t) ? !1 : (gt(n), !0);
}
function zy() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function Ck(e = {}) {
  V.vmk?.fill(0), V.vmk = null, wn = null, yi = null, Sl(), e.preserveLockChannel || oo(), V.freshSetup && !e.preserveFreshSetupRoot && zy();
}
function Lk() {
  return wn !== null && Date.now() >= wn;
}
function ia() {
  return V.vmk && Lk() ? (gt({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function My(e) {
  const t = setTimeout(() => {
    kr !== t || yi !== e || e.epoch !== xn || !V.vmk || (kr = null, gt({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  kr = t;
}
function Ky(e, t = Me()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return wn = Date.now() + n, yi = { epoch: xn, expiresAt: wn, pendingCommits: 0 }, Sl(), My(yi), Cy(e), wn;
}
function Hk() {
  const e = yi;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Sl();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(yi !== e || e.epoch !== xn || !V.vmk || e.pendingCommits !== 0 || kr !== null))) {
      if (e.expiresAt <= Date.now()) {
        gt({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      My(e);
    }
  };
}
function Uk(e) {
  if (e instanceof m && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function Nk(e) {
  if (e.signal.aborted || e.epoch !== xn || !V.vmk)
    throw Mt();
}
async function xo(e, t = {}) {
  if (!ia() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : ot(t.expectedWrapMeta);
  if (r !== void 0 && !pn(ot(n), r)) throw Mt();
  const i = new Uint8Array(V.vmk), o = xn, s = Yr, a = new AbortController();
  ra.add(a), r !== void 0 && st.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => Nk(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && Ky("renew"), c.assertCurrent(), t.beforeSuccess && (d = Hk(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw Uk(l) || (r !== void 0 ? !a.signal.aborted && s === Yr && Dy(o, r, { broadcast: !0, reason: "manual-lock" }) : gt({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), ra.delete(a), st.delete(a), i.fill(0);
  }
}
function cd() {
  return V.vmk !== null && V.freshSetup;
}
function Sf() {
  return V.freshSetup && V.wrapMeta !== null;
}
function Fy(e) {
  Uy(), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, Al(e.scopeId);
  const t = { state: "unlocked", expiresAt: Ky("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Na(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function gt(e = {}) {
  e.broadcast && Rk();
  const t = e.reason === "auto-lock", n = t && V.freshSetup && [...st.values()].some((r) => r.surviveAutoLock);
  return Uy({ preserveAutoLockOperations: t }), Ck({
    preserveFreshSetupRoot: n,
    preserveLockChannel: t && st.size > 0
  }), Cy(e.reason ?? "manual-lock"), { state: "locked" };
}
function ct(e) {
  ia();
  const t = e ? my(e) : void 0;
  if (t && Ny(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: wn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && pn(ot(V.wrapMeta), ot(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = Hy(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function _l(e) {
  const t = my(e), n = Hy(t), r = V.wrapMeta !== null && pn(ot(V.wrapMeta), ot(t));
  return Ny(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && gt({ broadcast: !1, reason: "manual-lock" }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function Dk() {
  gt({ broadcast: !1, reason: "unload" }), oo();
}
const Qo = "Avibe Vault", Af = "avibe-vault";
function Ar(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function yn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function jy() {
  return yn(crypto.getRandomValues(new Uint8Array(32)));
}
function Vy(e) {
  try {
    return fe(e);
  } catch {
    return null;
  }
}
function Da(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return yn(wy(e));
  if (typeof e == "string") {
    const n = Vy(e);
    return yn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return yn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function yc(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function zk(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = Vy(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = ne(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return yn(n);
}
function Mk(e) {
  const t = Da(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function oa(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Ar(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: Da(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function _f(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Ar(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function If(e) {
  return {
    ...Ar(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Tf(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Kk(e) {
  const t = Ar(e) ?? {};
  return { ...t, prf: Ar(t.prf) ?? {} };
}
function Ot() {
  return window.location.hostname;
}
function Fk(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : yc(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? yc(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Ar(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: Qo, id: e.rpId },
        user: {
          id: Mk(e.vaultUserHandle),
          name: e.vaultUserHandle || Af,
          displayName: e.displayName || Qo
        },
        challenge: jy(),
        pubKeyCredParams: _f(void 0),
        authenticatorSelection: If(void 0),
        extensions: { prf: {} }
      }
    };
  const s = yc(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : Qo,
        id: e.rpId
      },
      user: {
        id: zk(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || Af,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || Qo
      },
      challenge: Da(n.challenge),
      pubKeyCredParams: _f(n.pubKeyCredParams),
      authenticatorSelection: If(n.authenticatorSelection),
      extensions: Kk(n.extensions),
      ...oa(n.excludeCredentials) ? { excludeCredentials: oa(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Tf(n.attestation) ? { attestation: Tf(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function jk(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function qy(e, t, n) {
  const r = jk(e), i = {
    challenge: n ? yn(n) : jy(),
    rpId: t,
    userVerification: "required",
    extensions: j2(r.prfSalt)
  };
  return r.credentialId && (i.allowCredentials = [
    {
      type: "public-key",
      id: yn(fe(r.credentialId))
    }
  ]), i;
}
function Vk(e, t, n) {
  const r = {
    challenge: yn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: yn(fe(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function qk(e, t = Ot()) {
  const n = Ar(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: Da(n.challenge),
    rpId: t,
    userVerification: "required",
    ...oa(n.allowCredentials) ? { allowCredentials: oa(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Il(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function Wy(e) {
  return {
    id: e.id,
    rawId: ne(e.rawId),
    type: e.type
  };
}
function Wk(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...Wy(e),
    response: {
      clientDataJSON: ne(t.clientDataJSON),
      attestationObject: ne(t.attestationObject),
      transports: n
    }
  };
}
function ko(e) {
  const t = e.response;
  return {
    ...Wy(e),
    response: {
      clientDataJSON: ne(t.clientDataJSON),
      authenticatorData: ne(t.authenticatorData),
      signature: ne(t.signature),
      userHandle: t.userHandle ? ne(t.userHandle) : null
    }
  };
}
function Gy(e) {
  const n = e?.getClientExtensionResults()?.prf?.results?.first;
  if (!n) throw new Error("passkey-prf-unavailable");
  const r = wy(n, "passkey PRF output");
  if (r.byteLength === 0) throw new Error("passkey-prf-unavailable");
  return r;
}
async function za(e, t, n) {
  const r = await navigator.credentials.get(
    Il(qy(e, t), n)
  );
  if (!r) throw new Error("passkey-cancelled");
  const i = Gy(r), o = ne(r.rawId), s = e.find((a) => a.credentialId === o);
  return { prfOutput: i, prfSalt: s?.prfSalt ?? e[0].prfSalt, credentialId: o };
}
async function Gk(e, t, n, r, i) {
  const o = qy(e, t, n);
  i !== void 0 && (o.timeout = i);
  const s = await navigator.credentials.get(
    Il(o, r)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = Gy(s), c = ne(s.rawId), d = e.find((l) => l.credentialId === c);
  return {
    prfOutput: a,
    prfSalt: d?.prfSalt ?? e[0].prfSalt,
    credentialId: c,
    assertion: ko(s)
  };
}
async function Zk(e, t, n, r) {
  if (!await navigator.credentials.get(
    Il(Vk(e, t, n), r)
  )) throw new Error("passkey-cancelled");
}
async function Yk(e) {
  const t = await navigator.credentials.get({
    publicKey: qk(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return ko(t);
}
const Xk = /ancestor|not the same as its|cross-?origin|different origin/i;
function Zy(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function Jk(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Yy(e) {
  const t = Zy(e);
  return t === "SecurityError" || t === "NotSupportedError" || Xk.test(Jk(e));
}
function Xy(e) {
  return Zy(e) === "NotAllowedError" && !Yy(e);
}
function Tl(e) {
  const { options: t, challengeId: n } = Fk(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = ne(i.rawId), s = Wk(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
const dd = {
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
let sa = "en";
function Qk(e) {
  return e === "zh" ? "zh" : "en";
}
function eE(e) {
  const t = Qk(e);
  return t === sa ? !1 : (sa = t, !0);
}
function tE() {
  return sa;
}
function nE(e) {
  return typeof e == "string" && Object.hasOwn(dd.en, e);
}
function Z(e, t = {}) {
  const n = dd[sa], r = dd.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function rE(e) {
  return JSON.stringify(e ?? {});
}
function Bf(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function be(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = rE(n), e.textContent = Z(t, n);
}
function Ie(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function iE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = Z(n, Bf(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = Z(n, Bf(t.dataset.i18nPlaceholderParams)));
  });
}
function Jy(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function Kt(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function lt(e, t, n = "mono") {
  const r = Kt("div", "review-field"), i = Kt("span", "review-label");
  be(i, e);
  const o = Kt("div", "review-value"), s = Kt("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ie(s, t) : be(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function es(e, t) {
  const n = Kt("p", t);
  return be(n, e), n;
}
function oE(e, t) {
  Ie(e, "");
  const { target: n } = t, r = Kt("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? es("policyDowngrade.standardWarning", "review-warning") : es("policyDowngrade.protectedNotice", "review-info"));
  const i = Kt("div", "review-summary");
  i.append(
    lt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    lt("policyDowngrade.key", n.name),
    lt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    lt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    lt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, es("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = Kt("details", "review-details"), s = Kt("summary", "review-details-toggle");
  be(s, "policyDowngrade.details");
  const a = Kt("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(es("policyDowngrade.serverFacts", "confirmation-note"));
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
const Qy = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Bl = /^(?:0|[1-9][0-9]*)$/;
function eg(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Pf(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Qy[t];
  if (!Bl.test(e) || n === "base") return `${e} ${i}`;
  const s = `${eg(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const sE = 253402300799n;
function aE(e) {
  if (!Bl.test(e) || e.length > 12 || BigInt(e) > sE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const aa = 8, ca = 6, $f = 28;
function Of(e, t) {
  if (!t || e.length <= aa + ca + 2) {
    const r = ae("span", "review-mono");
    return Ie(r, e), r;
  }
  const n = ae("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ie(n, `${e.slice(0, aa)}…${e.slice(-ca)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ie(n, e));
  }), n;
}
function ae(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const cE = "http://www.w3.org/2000/svg";
function ts(e, t) {
  const n = document.createElementNS(cE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Rf() {
  const e = ts("svg", {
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
    ts("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    ts("path", { d: "M12 9v4.5" }),
    ts("path", { d: "M12 17h.01" })
  ), e;
}
function dE(e) {
  if (!e.notes?.length) return null;
  const t = ae("span", "review-notes");
  for (const n of e.notes) {
    const r = ae("span", "review-note");
    typeof n == "string" ? be(r, n) : be(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function gc(e, t = "review-label") {
  const n = ae(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return be(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function lE(e, t) {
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
function ns(e, t = !1) {
  if (e.heading) return gc(e, "review-subheading");
  const n = ae("div", e.raw ? "review-field review-field-raw" : "review-field"), r = dE(e);
  if (e.raw) {
    const c = ae("div", "review-raw-head"), d = ae("pre", "review-raw");
    return Ie(d, e.value), c.append(gc(e)), r && c.append(r), c.append(lE(d, e.value)), n.append(c, d), n;
  }
  const i = ae("div", "review-value"), o = e.decimals !== void 0 && Bl.test(e.value) ? eg(e.value, e.decimals) : null, s = e.time ? aE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Pf(e.value, e.native, e.unit).length : o !== null || e.time ? $f + 1 : t && e.elide && e.value.length > aa + ca + 2 ? aa + ca + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= $f && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = ae("span", "review-word");
    be(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = ae("span", "review-mono");
    Ie(c, Pf(e.value, e.native, e.unit)), i.append(c);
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
    i.append(Of(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = ae("span", "review-mono review-secondary");
    Ie(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = ae("span", "review-arrow");
    Ie(c, "→"), i.append(c, Of(e.to, t));
  }
  return r && i.append(r), n.append(gc(e), i), n;
}
function Cf(e, t, n) {
  const r = ae("section", "review-group"), i = ae("h2", "review-group-title");
  return be(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function uE(e, t, n = {}) {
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
    be(f, l), u.append(Rf(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = ae("p", "review-notice"), u = ae("span", "review-notice-text");
    be(u, "sign.blindNotice"), l.append(Rf(), u), r.append(l);
  }
  const s = ae("div", "review-summary");
  s.append(...t.summary.map((l) => ns(l, !0)), ns(t.signer, !0)), r.append(s);
  const a = ae("details", "review-details"), c = ae("summary", "review-details-toggle");
  be(c, "review.details");
  const d = ae("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => ns(p));
    d.append(Cf(l.title, l.index, u === 0 ? [ns(t.signer), ...f] : f));
  }), n.rows && d.append(Cf("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function Le(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function da(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Le(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Le(`${n}.${i} is not a review field`);
  return r;
}
function gr(e, t, n) {
  return (!nE(e) || !e.startsWith(`${t}.`)) && Le(`${n} must be a ${t} translation key`), e;
}
function ld(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Le(`${t} must be a non-negative integer`), e;
}
function Mi(e, t) {
  return Array.isArray(e) || Le(`${t} must be a list`), e;
}
const fE = 4096, pE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function mc(e, t) {
  const n = da(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = ld(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > fE : !pE.test(n.name))) && Le(`${t}.name is not a valid field name`), typeof n.value != "string" && Le(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Qy, n.native) && Le(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Le(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Le(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Le(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Le(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Le(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Le(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : gr(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Le(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Le(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Le(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : Mi(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return gr(s, "review.note", c);
    const d = da(s, ["key", "count"], c), l = ld(d.count, `${c}.count`);
    return l === void 0 && Le(`${c}.count is required`), { key: gr(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: gr(n.label, "review.field", `${t}.label`),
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
function tg(e) {
  const t = da(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Le("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : Mi(t.warnings, "review.warnings").map((r, i) => gr(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: gr(t.kind, "review.kind", "review.kind"),
    signer: mc(t.signer, "review.signer"),
    summary: Mi(t.summary, "review.summary").map((r, i) => mc(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: Mi(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = da(r, ["title", "index", "fields"], o), a = ld(s.index, `${o}.index`);
      return {
        title: gr(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: Mi(s.fields, `${o}.fields`).map((c, d) => mc(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function ng(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function hE(e, t) {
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
function rg(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function wE(e, t) {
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
let Pl = null, $l = 0;
function yE(e) {
  Pl = e;
}
function oi() {
  return Date.now() < $l;
}
function gE() {
  $l = Date.now() + 150, Pl?.("ui.show");
}
function mE() {
  $l = 0, Pl?.("ui.hide");
}
function bE() {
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
function ig(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function ke(e) {
  return { text: e };
}
function Ue(e, t) {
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
function Eo(e, t, n) {
  const r = bE();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), gE(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), J(r.title, e), J(r.subtitle, t), n ? J(r.body, n) : Ie(r.body, ""), ig(r.card), r;
}
function Ma() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), ig(e)), mE();
}
function te(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function Lf(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function vE(e) {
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
function og(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", J(i, n.label), r.append(i, vE(n)), t.append(r);
  }
  return t;
}
function xE(e, t, n) {
  if (Ie(e, ""), e.append(og(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", J(r, n), e.append(r);
  }
}
function ht(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", J(t, e), t;
}
function la(e = ke("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", J(t, e), t;
}
let rs = null;
function sg() {
  return new Error("operation-superseded");
}
function kE(e) {
  const t = e.reason;
  return t instanceof Error ? t : sg();
}
function Tt(e) {
  rs?.abort(sg());
  const t = new AbortController();
  return rs = t, Promise.resolve().then(() => e(t.signal)).finally(() => {
    rs === t && (rs = null);
  });
}
function Ft(e, t, n, r) {
  const i = Eo(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? hE(i.body, e.standardReveal) : e.standardUpgrade ? wE(i.body, e.standardUpgrade) : e.policyDowngrade ? oE(i.body, e.policyDowngrade) : e.review ? uE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && og(e.details)
  }) : e.details && xE(i.body, e.details, e.body);
  const o = ht(e.confirmLabel), s = e.hideCancel ? null : ht("common.cancel");
  return s && (s.classList.add("secondary"), Lf(i.card, s)), Lf(i.card, o), o.disabled = !0, new Promise((a, c) => {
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
      h(() => c(kE(t)));
    }, p = (y) => {
      y.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (y) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), Ma(), y());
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
function ua(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function EE(e) {
  return new Promise((t, n) => {
    const r = () => n(ua(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Hf(e) {
  if (e?.aborted) throw ua(e);
}
async function ag(e) {
  const t = _l(e.wrapMeta), n = bo(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      za(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), ua(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? ua(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [EE(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Ol({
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
async function Ol(e) {
  const t = _l(e.wrapMeta);
  let n;
  try {
    Hf(e.abortSignal), n = await gy(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt
    }), Hf(e.abortSignal);
    const r = Fy({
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
function SE(e) {
  if (typeof e != "object" || e === null)
    throw new m("invalid_payload", "request payload must be an object");
  return e;
}
function AE(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Uf(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function _E(e) {
  const t = SE(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new m("invalid_payload", "kind must be static or keypair");
  const r = Uf(t.name, "name");
  if (t.rootMetadata !== void 0) throw new m("invalid_payload", "seal cannot set vault root metadata");
  const i = AE(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new m("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new m("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: Uf(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new m("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new m("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = Ai(t.curve);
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
function kn(e) {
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
const IE = 512, cg = "avibe-vault-signed-context-replay:v2", TE = "avibe-vault-signed-context-replay:v2", BE = "avibe-vault-signed-context-replay:v2", St = /* @__PURE__ */ new Map();
let Nf = !1, Ki = null;
function vt(e) {
  return typeof e == "object" && e !== null;
}
function dn(e, t) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Oi(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function bc(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new m("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function PE(e, t) {
  if (e !== "static" && e !== "keypair") throw new m("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function $E(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new m("invalid_payload", "context purpose is invalid");
  return e;
}
function ud(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new m("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function OE(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new m("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Rl(e, t) {
  if (!vt(e)) throw new m(t, "agent delivery context.release must be an object");
  return {
    name: dn(e.name, "context.release.name"),
    ttlSecs: ud(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: OE(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: ud(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: dn(e.operationHash, "context.release.operationHash")
  };
}
function he(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(he).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${he(t[n])}`).join(",")}}`;
}
function Cl(e) {
  const t = vt(e) ? e : null;
  if (!t) throw new m("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new m("invalid_payload", "context version must be 2");
  const n = $E(t.purpose);
  dn(t.requestId, "context.requestId"), t.grantId !== void 0 && Oi(t.grantId, "context.grantId");
  const r = vt(t.display) ? t.display : null;
  if (!r) throw new m("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new m("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!vt(c)) throw new m("invalid_payload", `context.display.secrets[${d}] must be an object`);
    dn(c.name, `context.display.secrets[${d}].name`), PE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Oi(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Oi(r.command, "context.display.command"), r.egress !== void 0 && Oi(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!vt(i)) throw new m("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && bc(i.env, "context.display.source.env"), i.tags !== void 0 && bc(i.tags, "context.display.source.tags"), i.skills !== void 0 && bc(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && ud(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = vt(t.signature) ? t.signature : null;
  if (!o) throw new m("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new m("invalid_payload", "context signature alg must be ed25519");
  dn(o.keyId, "context.signature.keyId"), dn(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!vt(s)) throw new m("invalid_payload", "context.agent must be an object");
    const c = vt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new m("invalid_payload", "context.agent.publicKey must be an object");
    dn(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Oi(c.fingerprint, "context.agent.publicKey.fingerprint"), dn(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = Rl(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new m("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new m("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !vt(a))
    throw new m("invalid_payload", "context.release must be an object");
  return dn(t.expiresAt, "context.expiresAt"), t;
}
function Ka(e) {
  const { signature: t, ...n } = e;
  return he(n);
}
function Ll(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new m("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new m("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function fa(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new m("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new m("context_expired", "signed context is expired", !0);
  if (!yk({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: Ka(e.context)
  })) throw new m("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Rl(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new m("context_expired", "signed release approval is expired", !0);
}
function Hl(e) {
  for (const [t, n] of St)
    n <= e && St.delete(t);
}
function RE() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function gi() {
  return typeof window < "u";
}
function Ul() {
  return new m("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function dg(e) {
  const t = RE();
  if (!t && e && gi()) throw Ul();
  return t;
}
function lg(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!vt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Nl(e = Date.now(), t = !1) {
  Hl(e);
  const n = dg(t);
  if (n)
    try {
      n.setItem(cg, JSON.stringify({ version: 2, entries: [...St] }));
    } catch {
      if (t && gi()) throw Ul();
    }
}
function ug(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && St.set(r, Math.max(St.get(r) ?? 0, i));
  n && Nl(t);
}
function Dl() {
  if (!(Ki || typeof BroadcastChannel > "u"))
    try {
      Ki = new BroadcastChannel(TE), Ki.addEventListener("message", (e) => {
        const t = vt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || ug(lg({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ki = null;
    }
}
function CE(e = Date.now()) {
  Nf || (Dl(), fg(e, gi()), Nf = !0);
}
function fg(e = Date.now(), t = !1) {
  Dl();
  const n = dg(t);
  if (n)
    try {
      ug(lg(JSON.parse(n.getItem(cg) ?? "null"), e), e, !1), Hl(e);
    } catch {
      if (t && gi()) throw Ul();
      Nl(e);
    }
}
function LE(e) {
  Dl();
  try {
    Ki?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function HE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function UE(e) {
  const t = HE();
  if (t) return await t.request(BE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new m("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function pg(e, t) {
  CE(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new m("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Hl(t);
  for (const r of n.keys())
    if (St.has(r))
      throw new m("context_replayed", "signed context requestId was already used", !0);
  if (St.size + n.size > IE)
    throw new m("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function mi(e, t = Date.now()) {
  pg(e, t);
}
async function so(e, t = Date.now()) {
  const n = [...e];
  await UE(() => {
    fg(t, gi());
    const r = pg(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, St.get(o));
    for (const [o, s] of r) St.set(o, s);
    try {
      Nl(t, gi());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? St.delete(s) : St.set(s, a);
      throw o;
    }
    LE([...r]);
  });
}
async function NE(e, t) {
  if (e.purpose !== "agent-deliver") throw new m("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new m("invalid_context", "agent delivery context is missing grantId");
  const n = Rl(e.release, "invalid_context");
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
function DE(e) {
  if (!e.agent) throw new m("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new m("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function zE(e) {
  const t = e.map((n) => Ka(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(he(t))));
}
function Df(e) {
  return he(e.display);
}
const ME = "1.2.3";
let mt = class fd extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof fd ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof fd && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${ME}`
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
function En(e, t) {
  return e.exec(t)?.groups;
}
const hg = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, wg = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, yg = /^\(.+?\).*?$/, zf = /^tuple(?<array>(\[(\d*)\])*)$/;
function pd(e) {
  let t = e.type;
  if (zf.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += pd(o), i < n - 1 && (t += ", ");
    }
    const r = En(zf, e.type);
    return t += `)${r?.array || ""}`, pd({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function Ri(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += pd(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function KE(e) {
  return e.type === "function" ? `function ${e.name}(${Ri(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${Ri(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${Ri(e.inputs)})` : e.type === "error" ? `error ${e.name}(${Ri(e.inputs)})` : e.type === "constructor" ? `constructor(${Ri(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const gg = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function FE(e) {
  return gg.test(e);
}
function jE(e) {
  return En(gg, e);
}
const mg = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function VE(e) {
  return mg.test(e);
}
function qE(e) {
  return En(mg, e);
}
const bg = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function WE(e) {
  return bg.test(e);
}
function GE(e) {
  return En(bg, e);
}
const vg = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function xg(e) {
  return vg.test(e);
}
function ZE(e) {
  return En(vg, e);
}
const kg = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function YE(e) {
  return kg.test(e);
}
function XE(e) {
  return En(kg, e);
}
const Eg = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function JE(e) {
  return Eg.test(e);
}
function QE(e) {
  return En(Eg, e);
}
const eS = /^receive\(\) external payable$/;
function tS(e) {
  return eS.test(e);
}
const nS = /* @__PURE__ */ new Set(["indexed"]), hd = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class rS extends mt {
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
class iS extends mt {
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
class oS extends mt {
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
class sS extends mt {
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
class aS extends mt {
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
class cS extends mt {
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
class dS extends mt {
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
class _i extends mt {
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
class lS extends mt {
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
class uS extends mt {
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
class fS extends mt {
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
class pS extends mt {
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
function hS(e, t, n) {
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
const vc = /* @__PURE__ */ new Map([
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
function wS(e, t = {}) {
  if (WE(e))
    return yS(e, t);
  if (VE(e))
    return gS(e, t);
  if (FE(e))
    return mS(e, t);
  if (YE(e))
    return bS(e, t);
  if (JE(e))
    return vS(e);
  if (tS(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new lS({ signature: e });
}
function yS(e, t = {}) {
  const n = GE(e);
  if (!n)
    throw new _i({ signature: e, type: "function" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(_r(r[a], {
      modifiers: hd,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = kt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(_r(a[d], {
        modifiers: hd,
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
function gS(e, t = {}) {
  const n = qE(e);
  if (!n)
    throw new _i({ signature: e, type: "event" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(_r(r[s], {
      modifiers: nS,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function mS(e, t = {}) {
  const n = jE(e);
  if (!n)
    throw new _i({ signature: e, type: "error" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(_r(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function bS(e, t = {}) {
  const n = XE(e);
  if (!n)
    throw new _i({ signature: e, type: "constructor" });
  const r = kt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(_r(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function vS(e) {
  const t = QE(e);
  if (!t)
    throw new _i({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const xS = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, kS = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, ES = /^u?int$/;
function _r(e, t) {
  const n = hS(e, t?.type, t?.structs);
  if (vc.has(n))
    return vc.get(n);
  const r = yg.test(e), i = En(r ? kS : xS, e);
  if (!i)
    throw new oS({ param: e });
  if (i.name && AS(i.name))
    throw new sS({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = kt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(_r(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (ES.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !Sg(c))
    throw new iS({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new aS({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (hd.has(i.modifier) && !_S(c, !!i.array))
      throw new cS({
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
  return vc.set(n, l), l;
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
    throw new pS({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function Sg(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || hg.test(e) || wg.test(e);
}
const SS = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function AS(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || hg.test(e) || wg.test(e) || SS.test(e);
}
function _S(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function IS(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!xg(a))
      continue;
    const c = ZE(a);
    if (!c)
      throw new _i({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const y = _r(h, {
        type: "struct"
      });
      l.push(y);
    }
    if (!l.length)
      throw new uS({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = Ag(c, t);
  }
  return r;
}
const TS = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function Ag(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (yg.test(s.type))
      r.push(s);
    else {
      const c = En(TS, s.type);
      if (!c?.type)
        throw new dS({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new fS({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: Ag(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (Sg(l))
        r.push(s);
      else
        throw new rS({ type: l });
    }
  }
  return r;
}
function BS(e) {
  const t = IS(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    xg(o) || n.push(wS(o, t));
  }
  return n;
}
function _g(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => PS(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function PS(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${_g(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function So(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function Re(e) {
  return So(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const Ig = "2.54.6";
let xc = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${Ig}`
};
class ee extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ee ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ee && n.cause.docsPath || n.docsPath, o = xc.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...xc.version ? [`Version: ${xc.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = Ig;
  }
  walk(t) {
    return Tg(this, t);
  }
}
function Tg(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? Tg(e.cause, t) : t ? null : e;
}
class $S extends ee {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${_g(n, { includeName: !0 })})`,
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
class OS extends ee {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class RS extends ee {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class CS extends ee {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${Re(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class LS extends ee {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class HS extends ee {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class US extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class NS extends ee {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class DS extends ee {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class Bg extends ee {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class Pg extends ee {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Ii(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Jn(e, { dir: t, size: n }) : zS(e, { dir: t, size: n });
}
function Jn(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new Pg({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function zS(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new Pg({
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
class zl extends ee {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class MS extends ee {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class KS extends ee {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function ao(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Qt(e, { size: t }) {
  if (Re(e) > t)
    throw new KS({
      givenSize: Re(e),
      maxSize: t
    });
}
function $g(e, t = {}) {
  const { signed: n } = t;
  t.size && Qt(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Ml(e, t = {}) {
  const n = $g(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new zl({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const FS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function co(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? Q(e, t) : typeof e == "string" ? Rg(e, t) : typeof e == "boolean" ? Og(e, t) : nt(e, t);
}
function Og(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Qt(n, { size: t.size }), Ii(n, { size: t.size })) : n;
}
function nt(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += FS[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Qt(r, { size: t.size }), Ii(r, { dir: "right", size: t.size })) : r;
}
function Q(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new zl({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Ii(a, { size: r }) : a;
}
const jS = /* @__PURE__ */ new TextEncoder();
function Rg(e, t = {}) {
  const n = jS.encode(e);
  return nt(n, t);
}
const VS = /* @__PURE__ */ new TextEncoder();
function Kl(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? WS(e, t) : typeof e == "boolean" ? qS(e, t) : So(e) ? rr(e, t) : Cg(e, t);
}
function qS(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Qt(n, { size: t.size }), Ii(n, { size: t.size })) : n;
}
const an = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function Mf(e) {
  if (e >= an.zero && e <= an.nine)
    return e - an.zero;
  if (e >= an.A && e <= an.F)
    return e - (an.A - 10);
  if (e >= an.a && e <= an.f)
    return e - (an.a - 10);
}
function rr(e, t = {}) {
  let n = e;
  t.size && (Qt(n, { size: t.size }), n = Ii(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = Mf(r.charCodeAt(a++)), d = Mf(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ee(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function WS(e, t) {
  const n = Q(e, t);
  return rr(n);
}
function Cg(e, t = {}) {
  const n = VS.encode(e);
  return typeof t.size == "number" ? (Qt(n, { size: t.size }), Ii(n, { dir: "right", size: t.size })) : n;
}
const is = /* @__PURE__ */ BigInt(2 ** 32 - 1), Kf = /* @__PURE__ */ BigInt(32);
function GS(e, t = !1) {
  return t ? { h: Number(e & is), l: Number(e >> Kf & is) } : { h: Number(e >> Kf & is) | 0, l: Number(e & is) | 0 };
}
function ZS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = GS(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const YS = (e, t, n) => e << n | t >>> 32 - n, XS = (e, t, n) => t << n | e >>> 32 - n, JS = (e, t, n) => t << n - 32 | e >>> 64 - n, QS = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function eA(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ff(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function lo(e, ...t) {
  if (!eA(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function pa(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Lg(e, t) {
  lo(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function tA(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function uo(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function kc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Ut(e, t) {
  return e << 32 - t | e >>> t;
}
const nA = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function rA(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function iA(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = rA(e[t]);
  return e;
}
const jf = nA ? (e) => e : iA;
function oA(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Fl(e) {
  return typeof e == "string" && (e = oA(e)), lo(e), e;
}
class Hg {
}
function Ug(e) {
  const t = (r) => e().update(Fl(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const sA = BigInt(0), Ci = BigInt(1), aA = BigInt(2), cA = BigInt(7), dA = BigInt(256), lA = BigInt(113), Ng = [], Dg = [], zg = [];
for (let e = 0, t = Ci, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], Ng.push(2 * (5 * r + n)), Dg.push((e + 1) * (e + 2) / 2 % 64);
  let i = sA;
  for (let o = 0; o < 7; o++)
    t = (t << Ci ^ (t >> cA) * lA) % dA, t & aA && (i ^= Ci << (Ci << /* @__PURE__ */ BigInt(o)) - Ci);
  zg.push(i);
}
const Mg = ZS(zg, !0), uA = Mg[0], fA = Mg[1], Vf = (e, t, n) => n > 32 ? JS(e, t, n) : YS(e, t, n), qf = (e, t, n) => n > 32 ? QS(e, t, n) : XS(e, t, n);
function pA(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Vf(d, l, 1) ^ n[a], f = qf(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Dg[s], c = Vf(i, o, a), d = qf(i, o, a), l = Ng[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= uA[r], e[1] ^= fA[r];
  }
  uo(n);
}
class jl extends Hg {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Ff(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = tA(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    jf(this.state32), pA(this.state32, this.rounds), jf(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    pa(this), t = Fl(t), lo(t);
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
    pa(this, !1), lo(t), this.finish();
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
    return Ff(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Lg(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, uo(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new jl(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const hA = (e, t, n) => Ug(() => new jl(t, e, n)), wA = hA(1, 136, 256 / 8);
function jt(e, t) {
  const n = t || "hex", r = wA(So(e, { strict: !1 }) ? Kl(e) : e);
  return n === "bytes" ? r : co(r);
}
const yA = (e) => jt(Kl(e));
function gA(e) {
  return yA(e);
}
function mA(e) {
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
const bA = (e) => {
  const t = typeof e == "string" ? e : KE(e);
  return mA(t);
};
function vA(e) {
  return gA(bA(e));
}
class $r extends ee {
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
class Kg extends Map {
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
const Ec = /* @__PURE__ */ new Kg(8192);
function Fg(e, t) {
  if (Ec.has(`${e}.${t}`))
    return Ec.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = jt(Cg(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return Ec.set(`${e}.${t}`, o), o;
}
const xA = /^0x[a-fA-F0-9]{40}$/, Sc = /* @__PURE__ */ new Kg(8192);
function Or(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (Sc.has(r))
    return Sc.get(r);
  const i = xA.test(e) ? e.toLowerCase() === e ? !0 : n ? Fg(e) === e : !0 : !1;
  return Sc.set(r, i), i;
}
function kA(e) {
  return typeof e[0] == "string" ? Bt(e) : EA(e);
}
function EA(e) {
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
function Vl(e, t, n, { strict: r } = {}) {
  return So(e, { strict: !1 }) ? Wg(e, t, n, {
    strict: r
  }) : qg(e, t, n, {
    strict: r
  });
}
function jg(e, t) {
  if (typeof t == "number" && t > 0 && t > Re(e) - 1)
    throw new Bg({
      offset: t,
      position: "start",
      size: Re(e)
    });
}
function Vg(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && Re(e) !== n - t)
    throw new Bg({
      offset: n,
      position: "end",
      size: Re(e)
    });
}
function qg(e, t, n, { strict: r } = {}) {
  jg(e, t);
  const i = e.slice(t, n);
  return r && Vg(i, t, n), i;
}
function Wg(e, t, n, { strict: r } = {}) {
  jg(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && Vg(i, t, n), i;
}
const SA = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Gg = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function ql(e, t) {
  if (e.length !== t.length)
    throw new LS({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = AA({
    params: e,
    values: t
  });
  return Gl(n);
}
function AA({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Wl({ param: e[r], value: t[r] }));
  return n;
}
function Wl({ param: e, value: t }) {
  const n = Fa(e.type);
  if (n) {
    const [r, i] = n;
    return IA(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return OA(t, {
      param: e
    });
  if (e.type === "address")
    return _A(t);
  if (e.type === "bool")
    return BA(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = Gg.exec(e.type) ?? [];
    return PA(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return TA(t, { param: e });
  if (e.type === "string")
    return $A(t);
  throw new US(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Gl(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += Re(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(Q(t + i, { size: 32 })), r.push(a), i += Re(a)) : n.push(a);
  }
  return Bt([...n, ...r]);
}
function _A(e) {
  if (!Or(e))
    throw new $r({ address: e });
  return { dynamic: !1, encoded: Jn(e.toLowerCase()) };
}
function IA(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new DS(e);
  if (!r && e.length !== t)
    throw new RS({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && wd(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Wl({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = Gl(o);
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
function TA(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = Re(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Jn(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: Bt([
        Jn(Q(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new CS({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Jn(e, { dir: "right" }) };
}
function BA(e) {
  if (typeof e != "boolean")
    throw new ee(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Jn(Og(e)) };
}
function PA(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new zl({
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
function $A(e) {
  const t = Rg(e), n = Math.ceil(Re(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Jn(Vl(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: Bt([
      Jn(Q(Re(t), { size: 32 })),
      ...r
    ])
  };
}
function OA(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Wl({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Gl(r) : Bt(r.map(({ encoded: i }) => i))
  };
}
function Fa(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function wd(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(wd);
  const n = Fa(t);
  return n ? wd({ ...e, type: n[1] }) : !1;
}
const RA = (e) => Vl(vA(e), 0, 4);
class Wf extends ee {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class CA extends ee {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class LA extends ee {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const HA = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new LA({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new CA({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Wf({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Wf({ offset: e });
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
function Zl(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(HA);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function UA(e, t = {}) {
  typeof t.size < "u" && Qt(e, { size: t.size });
  const n = nt(e, t);
  return $g(n, t);
}
function NA(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Qt(n, { size: t.size }), n = ao(n)), n.length > 1 || n[0] > 1)
    throw new MS(n);
  return !!n[0];
}
function gn(e, t = {}) {
  typeof t.size < "u" && Qt(e, { size: t.size });
  const n = nt(e, t);
  return Ml(n, t);
}
function DA(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Qt(n, { size: t.size }), n = ao(n, { dir: "right" })), new TextDecoder().decode(n);
}
function zA(e, t) {
  const n = typeof t == "string" ? rr(t) : t, r = Zl(n);
  if (Re(n) === 0 && e.length > 0)
    throw new OS();
  if (Re(t) && Re(t) < 32)
    throw new $S({
      data: typeof t == "string" ? t : nt(t),
      params: e,
      size: Re(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = si(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function si(e, t, { staticPosition: n }) {
  const r = Fa(t.type);
  if (r) {
    const [i, o] = r;
    return KA(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return qA(e, t, { staticPosition: n });
  if (t.type === "address")
    return MA(e);
  if (t.type === "bool")
    return FA(e);
  if (t.type.startsWith("bytes"))
    return jA(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return VA(e, t);
  if (t.type === "string")
    return WA(e, { staticPosition: n });
  throw new NS(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Gf = 32, yd = 32;
function MA(e) {
  const t = e.readBytes(32);
  return [Fg(nt(qg(t, -20))), 32];
}
function KA(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = gn(e.readBytes(yd)), a = r + s, c = a + Gf;
    e.setPosition(a);
    const d = gn(e.readBytes(Gf)), l = fo(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, y] = si(e, t, {
        staticPosition: c
      });
      u += y, f.push(h), y === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (fo(t)) {
    const s = gn(e.readBytes(yd)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = si(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = si(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function FA(e) {
  return [NA(e.readBytes(32), { size: 32 }), 32];
}
function jA(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = gn(e.readBytes(32));
    e.setPosition(n + s);
    const a = gn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [nt(c), 32];
  }
  return [nt(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function VA(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? UA(i, { signed: n }) : gn(i, { signed: n }),
    32
  ];
}
function qA(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (fo(t)) {
    const s = gn(e.readBytes(yd)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = si(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = si(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function WA(e, { staticPosition: t }) {
  const n = gn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = gn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = DA(ao(o));
  return e.setPosition(t + 32), [s, 32];
}
function fo(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(fo);
  const n = Fa(e.type);
  return !!(n && fo({ ...e, type: n[1] }));
}
const GA = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), ZA = {
  ether: -9,
  wei: 9
};
function YA(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function gd(e, t = "wei") {
  return YA(e, ZA[t]);
}
function XA(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class JA extends ee {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        XA(t),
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
class QA extends ee {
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
class e_ extends ee {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function bi(e, t = "hex") {
  const n = Zg(e), r = Zl(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? nt(r.bytes) : r.bytes;
}
function Zg(e) {
  return Array.isArray(e) ? t_(e.map((t) => Zg(t))) : n_(e);
}
function t_(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = Yg(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function n_(e) {
  const t = typeof e == "string" ? rr(e) : e, n = Yg(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function Yg(e) {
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
class ja extends ee {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${gd(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(ja, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class Xg extends ee {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${gd(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${gd(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Xg, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Yl = 2n ** 256n - 1n;
function Jg(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => rr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => nt(o));
}
function Qg(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => rr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => rr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => nt(s));
}
function r_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function i_(e, t, n) {
  return e & t ^ ~e & n;
}
function o_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class s_ extends Hg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = kc(this.buffer);
  }
  update(t) {
    pa(this), t = Fl(t), lo(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = kc(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    pa(this), Lg(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, uo(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = kc(t), c = this.outputLen;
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
const Fn = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), a_ = /* @__PURE__ */ Uint32Array.from([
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
]), jn = /* @__PURE__ */ new Uint32Array(64);
class c_ extends s_ {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Fn[0] | 0, this.B = Fn[1] | 0, this.C = Fn[2] | 0, this.D = Fn[3] | 0, this.E = Fn[4] | 0, this.F = Fn[5] | 0, this.G = Fn[6] | 0, this.H = Fn[7] | 0;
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
      jn[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = jn[u - 15], p = jn[u - 2], h = Ut(f, 7) ^ Ut(f, 18) ^ f >>> 3, y = Ut(p, 17) ^ Ut(p, 19) ^ p >>> 10;
      jn[u] = y + jn[u - 7] + h + jn[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Ut(a, 6) ^ Ut(a, 11) ^ Ut(a, 25), p = l + f + i_(a, c, d) + a_[u] + jn[u] | 0, y = (Ut(r, 2) ^ Ut(r, 13) ^ Ut(r, 22)) + o_(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + y | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    uo(jn);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), uo(this.buffer);
  }
}
const d_ = /* @__PURE__ */ Ug(() => new c_()), l_ = d_;
function u_(e, t) {
  return l_(So(e, { strict: !1 }) ? Kl(e) : e);
}
function f_(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = u_(t);
  return i.set([n], 0), r === "bytes" ? i : nt(i);
}
function p_(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(f_({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const Zf = 6, em = 32, Xl = 4096, tm = em * Xl, Yf = tm * Zf - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Xl * Zf, nm = 1;
class h_ extends ee {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class rm extends ee {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class w_ extends ee {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class y_ extends ee {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${nm}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function g_(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? rr(e.data) : e.data, r = Re(n);
  if (!r)
    throw new rm();
  if (r > Yf)
    throw new h_({
      maxSize: Yf,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = Zl(new Uint8Array(tm));
    let c = 0;
    for (; c < Xl; ) {
      const d = n.slice(s, s + (em - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => nt(a.bytes));
}
function m_(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? g_({ data: t, to: r }), o = e.commitments ?? Jg({ blobs: i, kzg: n, to: r }), s = e.proofs ?? Qg({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function b_(e) {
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
  throw new JA({ transaction: e });
}
class Va extends ee {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function v_(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Or(i))
        throw new $r({ address: i });
      if (r < 0)
        throw new Va({ chainId: r });
    }
  Jl(e);
}
function x_(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new rm();
    for (const n of t) {
      const r = Re(n), i = Ml(Vl(n, 0, 1));
      if (r !== 32)
        throw new w_({ hash: n, size: r });
      if (i !== nm)
        throw new y_({
          hash: n,
          version: i
        });
    }
  }
  Jl(e);
}
function Jl(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new Va({ chainId: t });
  if (i && !Or(i))
    throw new $r({ address: i });
  if (r && r > Yl)
    throw new ja({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Xg({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function k_(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Va({ chainId: t });
  if (o && !Or(o))
    throw new $r({ address: o });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Yl)
    throw new ja({ maxFeePerGas: r });
}
function E_(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Or(o))
    throw new $r({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Va({ chainId: t });
  if (n || i)
    throw new ee("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Yl)
    throw new ja({ maxFeePerGas: r });
}
function qa(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new e_({ storageKey: i[o] });
    if (!Or(r, { strict: !1 }))
      throw new $r({ address: r });
    t.push([r, i]);
  }
  return t;
}
function S_(e, t) {
  const n = b_(e);
  return n === "eip1559" ? I_(e, t) : n === "eip2930" ? T_(e, t) : n === "eip4844" ? __(e, t) : n === "eip7702" ? A_(e, t) : B_(e);
}
function A_(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  v_(e);
  const f = qa(l), p = P_(n);
  return Bt([
    "0x04",
    bi([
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
      ...Ao(e, t)
    ])
  ]);
}
function __(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  x_(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const k = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((C) => nt(C)), O = e.kzg, T = Jg({
      blobs: k,
      kzg: O
    });
    if (typeof f > "u" && (f = p_({
      commitments: T
    })), typeof p > "u") {
      const C = Qg({ blobs: k, commitments: T, kzg: O });
      p = m_({ blobs: k, commitments: T, proofs: C });
    }
  }
  const h = qa(l), y = [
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
    ...Ao(e, t)
  ], w = [], b = [], g = [];
  if (p)
    for (let k = 0; k < p.length; k++) {
      const { blob: O, commitment: T, proof: C } = p[k];
      w.push(O), b.push(T), g.push(C);
    }
  return Bt([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    bi(p ? [y, w, b, g] : y)
  ]);
}
function I_(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Jl(e);
  const u = qa(d), f = [
    Q(n),
    i ? Q(i) : "0x",
    c ? Q(c) : "0x",
    a ? Q(a) : "0x",
    r ? Q(r) : "0x",
    o ?? "0x",
    s ? Q(s) : "0x",
    l ?? "0x",
    u,
    ...Ao(e, t)
  ];
  return Bt([
    "0x02",
    bi(f)
  ]);
}
function T_(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  k_(e);
  const l = qa(c), u = [
    Q(n),
    o ? Q(o) : "0x",
    d ? Q(d) : "0x",
    r ? Q(r) : "0x",
    s ?? "0x",
    a ? Q(a) : "0x",
    i ?? "0x",
    l,
    ...Ao(e, t)
  ];
  return Bt([
    "0x01",
    bi(u)
  ]);
}
function B_(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  E_(e);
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
  ]), bi(d);
}
function Ao(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = ao(n.r), s = ao(n.s);
  return [typeof i == "number" ? i ? Q(1) : "0x" : r === 0n ? "0x" : r === 1n ? Q(1) : r === 27n ? "0x" : Q(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function P_(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? co(r) : "0x",
      s,
      i ? co(i) : "0x",
      ...Ao({}, o)
    ]);
  }
  return t;
}
class $_ extends ee {
  constructor({ domain: t }) {
    super(`Invalid domain "${GA(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class O_ extends ee {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class R_ extends ee {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function C_(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(Gg);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [y, w, b] = f;
        Q(u, {
          signed: w === "int",
          size: Number.parseInt(b, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Or(u))
        throw new $r({ address: u });
      const p = l.match(SA);
      if (p) {
        const [y, w] = p;
        if (w && Re(u) !== Number.parseInt(w, 10))
          throw new HS({
            expectedSize: Number.parseInt(w, 10),
            givenSize: Re(u)
          });
      }
      const h = i[l];
      h && (L_(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new $_({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new O_({ primaryType: r, types: i });
}
function im({ domain: e }) {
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
function L_(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new R_({ type: e });
}
function H_(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: im({ domain: t }),
    ...e.types
  };
  C_({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(U_({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(om({
    data: n,
    primaryType: r,
    types: i
  })), jt(kA(o));
}
function U_({ domain: e, types: t }) {
  return om({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function om({ data: e, primaryType: t, types: n }) {
  const r = sm({
    data: e,
    primaryType: t,
    types: n
  });
  return jt(r);
}
function sm({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [N_({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = cm({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return ql(r, i);
}
function N_({ primaryType: e, types: t }) {
  const n = co(D_({ primaryType: e, types: t }));
  return jt(n);
}
function D_({ primaryType: e, types: t }) {
  let n = "";
  const r = am({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function am({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    am({ primaryType: o.type, types: t }, n);
  return n;
}
function cm({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      jt(sm({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, jt(r)];
  if (n === "string")
    return [{ type: "bytes32" }, jt(co(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => cm({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      jt(ql(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function z_(e) {
  const t = Wg(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Ml(t) >= 192)
    return "legacy";
  throw new QA({ serializedType: t });
}
const Xf = "bitcoin-taproot-keypath-v1", Jf = "bip341-sighash-default-keypath", dm = ["bitcoin", "testnet", "signet", "regtest"], vi = 21000000n * 100000000n, lm = 137, um = /^[0-9a-f]+$/, M_ = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", K_ = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", F_ = 734539939, j_ = 1;
function se(e) {
  throw new m("invalid_payload", e);
}
function Qf(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && se(`${t} must be an object`), e;
}
function ep(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && se(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && se(`${n} is missing required fields: ${i.join(", ")}`);
}
function bs(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !um.test(e)) && se(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function V_(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && se(`${t} must be an integer in ${n}..${r}`), e;
}
function ge(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function jr(e, t, n, r) {
  return t + n > e.length && se(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function os(e, t, n) {
  t >= e.length && se(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && se(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Ac(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function q_(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function Ge(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function ha(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function fm(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  se("transaction output uses an unsupported script template");
}
function pm(e) {
  (e.length === 0 || e.length % 2 || e.length > lm * 2 || !um.test(e)) && se("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && se("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = os(t, n, "input count");
  n = i, r !== 1 && se("transaction must contain exactly one input");
  const [o, s] = jr(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && se("outpoint hash must not be null");
  const [a, c] = jr(t, n, 4, "outpoint index");
  n = c;
  const d = Ac(a), [l, u] = os(t, n, "scriptSig length");
  n = u, l !== 0 && se("scriptSig must be empty");
  const [f, p] = jr(t, n, 4, "sequence");
  n = p;
  const h = Ac(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && se("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [y, w] = os(t, n, "output count");
  n = w, y !== 1 && y !== 2 && se("transaction must contain one or two outputs");
  const b = [], g = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < y; H += 1) {
    const [L, P] = jr(t, n, 8, `output ${H} amount`);
    n = P;
    const U = q_(L);
    (U < 1n || U > vi) && se(`output ${H} amount is outside the Bitcoin money range`);
    const [D, E] = os(t, n, `output ${H} script length`);
    n = E;
    const [S, x] = jr(t, n, D, `output ${H} script`);
    n = x;
    const v = fm(S);
    D !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[v] && se(`output ${H} script length is not canonical for ${v}`), U < g[v] && se(`output ${H} is below the V1 ${v} dust floor`), b.push({ amountSats: U, scriptPubKey: S, kind: v });
  }
  const [k, O] = jr(t, n, 4, "locktime");
  n = O;
  const T = Ac(k);
  T !== 0 && se("locktime must be exactly zero"), n !== t.length && se("transaction has trailing bytes");
  const C = b.reduce((H, L) => H + L.amountSats, 0n);
  return (C < 1n || C > vi) && se("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: b, locktime: T };
}
function W_(e, t) {
  const n = de(new TextEncoder().encode(e));
  return de(ge(n, n, t));
}
function G_(e, t, n) {
  const r = ge(e.prevoutHashLe, Ge(e.prevoutIndex)), i = ge(new Uint8Array([n.length]), n), o = e.outputs.map((a) => ge(ha(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = ge(
    new Uint8Array([0, 0]),
    Ge(2),
    Ge(e.locktime),
    de(r),
    de(ha(t)),
    de(i),
    de(Ge(e.sequence)),
    de(ge(...o)),
    new Uint8Array([0]),
    Ge(0)
  );
  return W_("TapSighash", s);
}
function Z_(e) {
  return BigInt(`0x${Y(e)}`);
}
function md(e) {
  return Wd(de(e));
}
function tp(e, t) {
  const n = ge(new Uint8Array([e]), t), r = de(de(n)).slice(0, 4), i = ge(n, r);
  let o = Z_(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = M_[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function Y_(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function X_(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function _c(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...Y_(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? j_ : F_, a = X_(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => K_[d]).join("")}`;
}
function po(e, t) {
  const n = fm(t), r = e === "bitcoin";
  return n === "p2pkh" ? tp(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? tp(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? _c(e, 0, t.slice(2)) : _c(e, 1, t.slice(2));
}
function J_(e) {
  const t = md(e), n = ge(new Uint8Array([0, 20]), t);
  return [
    ge(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    ge(new Uint8Array([169, 20]), md(n), new Uint8Array([135]))
  ];
}
function ai(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function ss(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function hm(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function wm(e) {
  return Y(de(de(e.raw)).slice().reverse());
}
function Q_(e, t) {
  const n = t.transaction, r = Z("bitcoin.network", { network: e.network }), i = [
    Z("bitcoin.title"),
    ...t.highFeeWarning ? [Z("bitcoin.highFeeWarning"), ""] : [],
    r,
    Z("bitcoin.networkWarning"),
    Z("bitcoin.input", { txid: Y(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    Z("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: ss(BigInt(e.prevout.amountSats)) }),
    Z("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(Z("bitcoin.output", {
      index: s + 1,
      address: po(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: ss(o.amountSats),
      role: Z(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    Z("bitcoin.fee", { sats: t.feeSats.toString(), btc: ss(t.feeSats), rate: hm(t.feeSats, t.signedVsize) }),
    Z("bitcoin.vsize", { vsize: t.signedVsize }),
    Z(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    Z("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: ss(t.netLeavingSats) }),
    Z("bitcoin.unsignedTxid", { txid: wm(n) }),
    Z("bitcoin.outputKey", { key: Y(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function e3(e, t) {
  const n = Qf(e, "signingContext");
  ep(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== Xf && se("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !dm.includes(n.network)) && se("bitcoin signing_context network is invalid");
  const r = bs(n.unsignedTransaction, "unsignedTransaction");
  r.length > lm * 2 && se("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = Qf(n.prevout, "signingContext.prevout");
  ep(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = V_(i.amountSats, "prevout.amountSats", 1, Number(vi)), s = bs(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || se("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== Jf && se("unsupported Bitcoin digest algorithm");
  const a = bs(n.digest, "signingContext.digest", 64);
  return a !== t && se("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: Xf,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: Jf,
    digest: a
  };
}
function ym(e, t, n) {
  const r = e3(e, t), i = pm(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (b) => Number.parseInt(b, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const b = bs(n, "signing public key", 66);
    a = Uint8Array.from(b.match(/../g), (k) => Number.parseInt(k, 16)), a[0] !== 2 && a[0] !== 3 && se("signing public key must be compressed secp256k1");
    const g = Oy(b);
    ai(s, g) || se("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const b of i.outputs)
      J_(a).some((g) => ai(g, b.scriptPubKey)) && se("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((b, g) => ai(b.scriptPubKey, o) ? [g] : []);
  c.length > 1 && se("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((b, g) => b + g.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && se("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && se("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = Y(G_(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && se("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((b, g) => b + i.outputs[g].amountSats, 0n), y = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, w = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: Q_(r, {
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
      spendingAddress: po(r.network, o),
      inputTxid: Y(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((b, g) => ({
        address: po(r.network, b.scriptPubKey),
        amountSats: b.amountSats,
        sameKey: c.includes(g)
      })),
      feeSats: l,
      feeRate: hm(l, f),
      signedVsize: f,
      netLeavingSats: w,
      highFeeWarning: y,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: wm(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: Y(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const np = `avault-agent-operation:v1
`;
function Vr(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function rp(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Ic(e, t) {
  const n = rp(e), r = rp(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function vs(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : ci(e);
}
function ci(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(ci).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${ci(t[n])}`).join(",")}}`;
}
const t3 = BS([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), n3 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, r3 = new Map(
  t3.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [RA(e), { call: t, item: e }];
  })
);
function i3(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function o3(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const s3 = /* @__PURE__ */ new Set([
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
]), a3 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Tc(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function gm(e) {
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
function c3(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function d3(e) {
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
function l3(e) {
  if (e.length < 10) return null;
  const t = r3.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = zA(t.item.inputs, `0x${e.slice(10)}`), ql(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: i3(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: vs(n[i])
    }))
  };
}
function u3(e, t, n) {
  const r = gm(e), i = o3(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : l3(i);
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
function f3(e) {
  const t = [Z("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(Z("sign.blindNotice")), t.push(
    Z("evm.type", { type: e.type }),
    e.to === null ? Z("evm.contractCreation") : Z("evm.to", { to: e.to }),
    Z("evm.value", { value: e.value }),
    Z("evm.nonce", { value: e.nonce }),
    Z("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(Z("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(Z("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(Z("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(Z("evm.call", { call: `${n3[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? Z("evm.selectorNone") : Z("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? Z("evm.calldataNone") : Z("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function p3(e) {
  kn(e);
  const t = Vr(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Tc(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Vr(e.unsignedTransaction);
      Tc(i, s3, "EVM transaction"), c3(e, i), gm(i);
      const o = d3(i), s = S_(o), a = Ic(e.digest, jt(s)), c = u3(i, o, s);
      if (z_(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: yt(a),
        display: f3(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Vr(e.typedData);
      Tc(i, a3, "EIP-712 typed data");
      const o = Vr(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = Ic(e.digest, H_(i));
      return {
        digest: s,
        challenge: yt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${vs(o.chainId)}`,
          `domain.verifyingContract: ${vs(o.verifyingContract)}`,
          `domain: ${ci(o)}`,
          `types: ${ci(Vr(i.types))}`,
          `primaryType: ${vs(i.primaryType)}`,
          `message: ${ci(Vr(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(np) || e.canonicalPreimage.slice(np.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Ic(e.digest, z2(de(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: yt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = ym(e, e.digest);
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
function xs(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      ow(t);
    } catch {
      throw new m("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Wa(e) {
  if (xs(e), kn(e), !e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new m("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function h3(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = Ai(n.curve);
  if (e === no || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== no || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new m("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Wa(t);
  }
}
const _o = 1048576, w3 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Ye(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new m("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new m("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const ip = 524288, y3 = 4718592, g3 = 2162688;
function Ae(e) {
  throw new m("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function ue(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function wa(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function m3(e) {
  return w3.includes(ue(e, "kind")) || wa(ue(e, "prevout"), "parentTransaction");
}
function mm(e, t) {
  if (!e || typeof e != "object") return;
  const n = ue(e, "prevout");
  wa(n, "parentTransaction") && (Ye(ue(n, "parentTransaction"), _o, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = ue(e, "unsignedTransaction");
  r !== void 0 && Ye(r, 137, "unsignedTransaction");
  const i = ue(e, "digest");
  i !== void 0 && Ye(i, 32, "digest", 32);
  const o = ue(n, "txid");
  o !== void 0 && Ye(o, 32, "parent txid", 32);
  const s = ue(n, "scriptPubKey");
  s !== void 0 && Ye(s, 25, "prevout script");
}
function Ql(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > ip) && Ae("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? _o * 2 : ip) && Ae("string size exceeded"), l(2);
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
        const k = Object.getOwnPropertyDescriptor(h, g);
        (!("value" in k) || !k.enumerable) && Ae("accessor/nonenumerable fields are not JSON"), b.push([g, k.value]);
      }
      l(2 + Math.max(0, b.length - 1));
      for (const [g, k] of b) {
        u(g), l(1), g === "parentTransaction" && t.get(h) !== g && Ae("additional embedded proof copy");
        const O = t.get(h) === g;
        O && typeof k != "string" && Ae("proof must be a string"), f.push({ value: k, depth: p.depth + 1, proof: O });
      }
    }
  }
}
function bm(e) {
  const t = /* @__PURE__ */ new Map();
  mm(e, t), Ql(e, t, ue(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : g3);
}
function b3(e) {
  const t = ue(ue(e, "context"), "release"), n = ue(e, "delivery"), r = ue(ue(n, "operation_context"), "release"), i = [ue(e, "signingContext"), ue(e, "signing_context"), ue(t, "signingContext"), ue(n, "signing_context"), ue(r, "signingContext")];
  if (!i.some(m3)) return;
  wa(e, "signingContext") && wa(e, "signing_context") && Ae("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) mm(a, o);
  const s = ue(ue(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Ae("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Ae("material envelope string exceeded");
    }
  }
  Ql(e, o, y3);
  for (const a of i) a !== void 0 && bm(a);
}
const v3 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], x3 = 2621440;
function vm(e) {
  const t = ue(e, "review");
  if (!v3.includes(ue(t, "kind"))) return;
  const n = ue(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = ue(ue(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = ue(o, String(s));
          ue(a, "label") === "review.field.parentTransaction" && (Ye(ue(a, "value"), _o, "parentTransaction"), r.set(a, "value"));
        }
    }
  Ql(e, r, x3, 1);
}
function ir(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function le(e) {
  throw new m("invalid_payload", e);
}
function op(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && le(`${t} must be an object`), e;
}
function sp(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && le(`${n} has unsupported or missing fields`);
}
function ap(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && le(`${r} is outside its integer range`), e;
}
function Xr(e) {
  return de(de(e));
}
function bd(e) {
  return Y(Xr(e).reverse());
}
function eu(e) {
  Ye(e, 33, "selected public key", 33), /^(02|03)/.test(e) || le("selected public key must be compressed secp256k1");
  const t = Xe(e);
  try {
    we.Point.fromBytes(t).assertValidity();
  } catch {
    le("selected public key is not a secp256k1 point");
  }
  return t;
}
function as(e) {
  const t = md(eu(e));
  return {
    p2pkh: ge(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: ge(new Uint8Array([0, 20]), t),
    p2tr: ge(new Uint8Array([81, 32]), Oy(e))
  };
}
function k3(e) {
  const t = Ye(e, _o, "parentTransaction"), n = Xe(t);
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
    l += p, (p > vi || l > vi) && le("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && le("funding transaction has trailing bytes or witnesses");
  const u = Xr(n);
  return { raw: n, outputs: d, hash: u, txid: Y(u.slice().reverse()) };
}
function E3(e, t) {
  bm(e);
  const n = op(e, "Bitcoin signingContext"), r = op(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Ye(r.parentTransaction, _o, "parentTransaction"), sp(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && le("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), dm.includes(n.network) || le("Bitcoin network is invalid"), Ye(n.unsignedTransaction, 137, "unsignedTransaction"), Ye(n.digest, 32, "digest", 32), n.digest !== t && le("Bitcoin context digest differs from request digest"), sp(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), ap(r.amountSats, 1, Number(vi), "prevout amount"), Ye(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Ye(r.txid, 32, "parent txid", 32), ap(r.vout, 0, 4294967295, "prevout vout")), n;
}
function S3(e) {
  return ge(...e.outputs.map((t) => ge(ha(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function A3(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && le("unsupported ECDSA Bitcoin type");
  const i = ge(e.prevoutHashLe, Ge(e.prevoutIndex)), o = ge(new Uint8Array([r.length]), r), s = S3(e), a = t === "p2pkh" ? ge(Ge(2), new Uint8Array([1]), i, o, Ge(e.sequence), new Uint8Array([e.outputs.length]), s, Ge(e.locktime), Ge(1)) : ge(Ge(2), Xr(i), Xr(Ge(e.sequence)), i, o, ha(n), Ge(e.sequence), Xr(s), Ge(e.locktime), Ge(1));
  return Y(Xr(a));
}
function _3(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function xm(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function km(e, t, n) {
  return e <= 0n && le("transaction fee must be positive"), e > 10000n * BigInt(n) && le("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function Em(e, t, n, r) {
  const i = E3(e, t), o = pm(i.unsignedTransaction), s = as(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const g = i.prevout;
    c = k3(g.parentTransaction), (!ai(o.prevoutHashLe, c.hash) || g.txid !== c.txid || g.vout !== o.prevoutIndex || g.vout >= c.outputs.length) && le("Legacy parent txid/outpoint/vout mismatch");
    const k = c.outputs[g.vout];
    (k.amountSats <= 0n || k.amountSats !== BigInt(g.amountSats) || Y(k.scriptPubKey) !== g.scriptPubKey) && le("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== Y(a) && le("prevout script does not match the selected key/type");
  const d = A3(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && le("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && le("selected BTC purpose point differs from selected key");
  const u = r ? [as(l.p2pkh).p2pkh, as(l.p2wpkh).p2wpkh, as(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((g, k) => u.some((O) => ai(O, g.scriptPubKey)) ? [k] : []);
  f.length > 1 && le("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((g, k) => g + k.amountSats, 0n), y = _3(i.addressType, o.raw.length), w = km(h, p, y.min), b = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: po(i.network, a),
      inputTxid: Y(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: Y(s.p2pkh),
      serializedScriptCode: `19${Y(s.p2pkh)}`,
      outputs: o.outputs.map((g, k) => ({ index: k, address: po(i.network, g.scriptPubKey), kind: g.kind, amountSats: g.amountSats, scriptPubKey: Y(g.scriptPubKey), returned: f.includes(k) })),
      feeSats: h,
      vsize: y,
      rate: xm(h, y.min, y.max),
      highFeeWarning: w,
      returnedSats: b,
      netLeavingSats: p - b,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: bd(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function I3(e, t, n) {
  const r = Ye(e, 71, "DER signature");
  r.length < 16 && le("DER signature must be 8..71 bytes"), Ye(t, 32, "digest", 32);
  const i = eu(n), o = Xe(r);
  try {
    const s = we.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !ai(s.toBytes("der"), o) || !we.verify(o, Xe(t), i, { prehash: !1, lowS: !0, format: "der" })) && le("invalid strict low-S DER signature for selected point/digest");
  } catch {
    le("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function T3(e, t, n, r, i) {
  const o = Em(e, t, n, i), s = I3(r, o.digest, n), a = o.transaction, c = eu(n), d = ge(s, new Uint8Array([1]));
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
  const p = km(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: Y(s),
    signedTransaction: Y(l),
    weight: u,
    vsize: f,
    txid: bd(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: bd(l),
    feeSats: o.facts.feeSats,
    rate: xm(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const ks = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function B3(e = ks) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const Sm = "11111111111111111111111111111111", Am = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", P3 = "SysvarRecentB1ockHashes11111111111111111111", $3 = 2, O3 = 4, R3 = 3, C3 = 12;
function mn(e) {
  return { decoded: null, undecodedReason: e };
}
function _m(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function tu(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function L3(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === $3 && t.length === 12 ? H3(e, t) : n === O3 && t.length === 4 ? U3(e) : mn("unsupported_instruction");
}
function H3(e, t) {
  if (e.length !== 2) return mn("unsupported_instruction");
  const n = tu(e);
  if (!n) return mn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: _m(t, 4) }, undecodedReason: null };
}
function U3(e) {
  if (e.length !== 3) return mn("unsupported_instruction");
  const t = tu(e);
  if (!t) return mn("unresolved_account");
  const [n, r, i] = t;
  return r !== P3 ? mn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function N3(e, t) {
  const n = t.length === 9 && t[0] === R3 && e.length === 3, r = t.length === 10 && t[0] === C3 && e.length === 4;
  if (!n && !r) return mn("unsupported_instruction");
  const i = tu(e);
  if (!i) return mn("unresolved_account");
  const o = _m(t, 1);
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
function D3(e, t, n) {
  return e === Sm ? L3(t, n) : e === Am ? N3(t, n) : mn("unsupported_program");
}
const z3 = 32, Bc = 512, Li = 256, cp = 8, Im = 3, Tm = /* @__PURE__ */ new Map([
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
]), Bm = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function Pm(e) {
  return Tm.has(e) ? [] : ["review.note.unknownChain"];
}
function $m(e) {
  const t = Tm.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function ya(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Om(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Qn(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = Om(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class dp extends Error {
}
function ga(e, t, n, r, i, o) {
  if (i > z3) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new dp(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) ga(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new dp(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => ga(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Qn(t, n) });
}
function M3(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const Rm = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], Cm = [["token", "address"], ["amount", "uint256"]], K3 = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, F3 = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Rm } }, j3 = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Rm } }, V3 = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Cm }
}, q3 = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: Cm }
};
function Hi(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = M3(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const lp = (1n << 256n) - 1n, W3 = (1n << 160n) - 1n;
function Pc(e, t, n, r, i) {
  const o = Om(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Qn("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function ar(e) {
  return typeof e == "string" ? e : Qn("string", e);
}
function $c(e, t, n) {
  return { label: e, value: Qn("uint256", t), time: "unix-seconds", notes: [n] };
}
function up(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, Im - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function fp(e, t, n, r) {
  return t.maxima <= Im ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function G3(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Hi(e, t, K3)) {
    const s = Pc("review.field.permitAmount", n.value, lp, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ar(n.spender), elide: !0 },
        s.field,
        $c("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ar(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Qn("uint256", n.nonce) }
      ]
    };
  }
  const i = Hi(e, t, F3);
  if (i || Hi(e, t, j3)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = up(s.map((c, d) => {
      const l = ya(c) ? c : {}, u = Pc("review.field.permitTokenAmount", l.amount, W3, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: ar(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: Qn("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: fp(
        { label: "review.field.spender", value: ar(n.spender), elide: !0 },
        a,
        s.length,
        $c("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Hi(e, t, V3);
  if (o || Hi(e, t, q3)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = up(s.map((c, d) => {
      const l = ya(c) ? c : {}, u = Pc("review.field.permitTokenAmount", l.amount, lp, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: ar(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: fp(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ar(n.spender), elide: !0 },
        a,
        s.length,
        $c("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Qn("uint256", n.nonce) }]
    };
  }
  return null;
}
function Lm(e) {
  return e.length <= Bc ? { name: e } : { name: `${e.slice(0, Bc / 2)} … ${e.slice(-Bc / 4)}`, notes: ["review.note.pathShortened"] };
}
function Oc(e) {
  const { name: t, notes: n } = Lm(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function Z3(e, t) {
  const n = e, r = ya(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: im({ domain: r }),
    ...i
  }, s = Ua(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  ga(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const P = l.has(H), U = o.EIP712Domain.find((E) => E.name === H), D = P && U ? Qn(U.type, r[H]) : ar(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? $m(D) : D,
      notes: [...H === "chainId" ? Pm(D) : [], ...P ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = ya(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? ga(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const y = h.covered, w = a.omitted + h.omitted;
  let b = null;
  try {
    b = f ? G3(o, n.primaryType, p) : null;
  } catch {
    b = null;
  }
  const g = y.slice(0, cp).map((H) => H.type === "address" ? { ...Oc(H), elide: !0 } : Oc(H)), k = Math.max(0, y.length - cp) + w;
  k > 0 && g.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: k }] });
  const O = (H, L = 0) => {
    const P = Math.max(0, H.length - Li) + L;
    return [
      ...H.slice(0, Li).map(Oc),
      ...P > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: P }] }] : []
    ];
  }, T = JSON.stringify(n, null, 2), C = [
    { title: "review.group.typedDomain", fields: O(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: O(y, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Li).map((H) => {
          const L = Lm(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Li ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Li }] }] : []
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
const pp = 3, hp = 3, Y3 = 3;
function Hm(e) {
  return e === Sm ? ["review.note.systemProgram"] : e === Am ? ["review.note.tokenProgram"] : [];
}
function Io(e) {
  return e.length / 2;
}
function Um(e) {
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
function X3(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function wp(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Io(e.dataHex) }, "review.note.notDecoded"]
  };
}
function J3(e, t) {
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
function yp(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function Q3(e) {
  const t = Um(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const ma = (e) => e.kind !== "system-advance-nonce";
function eI(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? ma(s.decoded) ? Q3(s.decoded) : yp(1) : [{ ...wp(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && ma(a) ? (t += 1, t <= pp ? J3(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= hp ? [{ ...wp(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, pp),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, hp),
    ...yp(n)
  ];
}
function tI(e) {
  return ma(e) ? [
    { label: "review.field.instruction", value: X3(e) },
    ...Um(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function nI(e) {
  return e.map((t) => t.index).join(", ");
}
function rI(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Io(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Hm(e.programId) },
      ...t ? tI(t) : [],
      { label: "review.field.accountIndexes", value: nI(e.accounts) },
      n
    ]
  };
}
function iI(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !ma(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: eI(e),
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
            ...Hm(n.address)
          ]
        }))
      },
      ...e.instructions.map(rI),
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
function vd(e) {
  return Bm.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Nm(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Dm(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function oI(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Dm(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= Y3 ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const gp = ((1n << 256n) - 1n).toString();
function sI(e) {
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
    const i = r.value === gp;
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
    const i = r.value === gp;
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
function aI(e) {
  const t = { label: "review.field.chainId", value: $m(e.chainId), notes: Pm(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [Bm.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = sI(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, vd(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Nm(e), elide: !0 }, vd(e), ...oI(e), t] };
}
function cI(e, t) {
  const n = Ua(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = aI(e);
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
          Nm(e),
          vd(e),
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
          ...Dm(e)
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
            notes: [{ key: "review.note.bytes", count: Io(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function zm(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function dI(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = zm(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: Io(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const mp = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function lI(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = zm(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [mp[e.addressType]] },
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
              notes: [mp[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Io(e.unsignedTransaction) }],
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
function nu(e, t) {
  try {
    const n = cy(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== py(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Vs(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new m("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function ru(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Pr(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = dy(n), mf(r.seed, e.identity.selection, (i) => {
      const o = Y(e.identity.selection.chain === "solana" ? At.getPublicKey(i) : we.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new m("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new m("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && mf(r.seed, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (Y(we.getPublicKey(d, !0)) !== a[c]) throw new m("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), qs(r);
  }
}
async function uI(e) {
  return ru(e, (t) => e.payload.kind === "message" ? Iy(t, e.payload.messageHex) : ml(t, e.payload.digest, e.request.scheme));
}
const fI = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function Fi(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = fI[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Mm extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const cs = 1232, bp = 64, Ui = 32, pI = 32, vp = 128, xp = 256;
function He(e, t) {
  throw new Mm(e, t);
}
function kp(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function hI(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function wI(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && He("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && He("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && He("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && He("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class yI {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && He("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && He("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = wI(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Km(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Km(t);
    Object.freeze(e);
  }
  return e;
}
function gI(e, t) {
  e instanceof Uint8Array || He("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Ui) && He("invalid_input", "expected public key must be 32 bytes"), e.length > cs - 1 - bp && He("packet_too_large", `message of ${e.length} bytes cannot fit a ${cs}-byte transaction`);
  const n = new Uint8Array(e), r = Fi(new Uint8Array(t)), i = new yI(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & vp) !== 0) {
    const P = o & ~vp;
    P !== 0 && He("unsupported_version", `Solana message version ${P} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Ui, "account keys"), f = Array.from({ length: l }, (P, U) => Fi(u.subarray(U * Ui, (U + 1) * Ui))), p = Fi(i.take(pI, "recent blockhash")), h = [];
  for (let P = i.compactU16("instruction count"); P > 0; P -= 1) {
    const U = i.u8("instruction program id index"), D = i.take(i.compactU16("instruction account count"), "instruction account indexes"), E = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: U, accountIndexes: D, data: E });
  }
  const y = [];
  if (s === "v0")
    for (let P = i.compactU16("address table lookup count"); P > 0; P -= 1) {
      const U = i.take(Ui, "address table key"), D = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), E = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      y.push({ accountKey: U, writableIndexes: D, readonlyIndexes: E });
    }
  i.remaining !== 0 && He("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && He("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && He("invalid_header", "header leaves no writable signer to pay the fee");
  let w = 0, b = 0;
  for (const P of y)
    P.writableIndexes.length + P.readonlyIndexes.length === 0 && He("invalid_address_table_lookup", "an address table lookup loads no account"), w += P.writableIndexes.length, b += P.readonlyIndexes.length;
  const g = l + w + b;
  g > xp && He("invalid_address_table_lookup", `message addresses ${g} accounts; the limit is ${xp}`);
  for (const P of h) {
    (P.programIdIndex === 0 || P.programIdIndex >= l) && He("invalid_program_id_index", `instruction program id index ${P.programIdIndex} is not a static non-payer key`);
    for (const U of P.accountIndexes)
      U >= g && He("invalid_account_index", `instruction account index ${U} is outside the message's ${g} accounts`);
  }
  const k = hI(a) + a * bp + n.length;
  k > cs && He("packet_too_large", `signed transaction would be ${k} bytes; the limit is ${cs}`);
  const O = f.indexOf(r);
  (O === -1 || O >= a) && He("signer_not_required", "the expected key is not a required signer of this message");
  const T = f.map((P, U) => ({
    index: U,
    address: P,
    signer: U < a,
    writable: U < a ? U < a - c : U < l - d
  })), C = y.map((P) => ({
    accountKey: Fi(P.accountKey),
    writableIndexes: Array.from(P.writableIndexes),
    readonlyIndexes: Array.from(P.readonlyIndexes)
  })), H = (P) => {
    if (P < l) return { source: "static", ...T[P] };
    const U = P - l < w;
    let D = P - l - (U ? 0 : w);
    for (const [E, S] of C.entries()) {
      const x = U ? S.writableIndexes : S.readonlyIndexes;
      if (D < x.length)
        return { source: "lookup", index: P, lookupIndex: E, accountKey: S.accountKey, tableIndex: x[D], writable: U };
      D -= x.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((P, U) => {
    const D = f[P.programIdIndex], E = Array.from(P.accountIndexes, H);
    return {
      index: U,
      programIdIndex: P.programIdIndex,
      programId: D,
      accounts: E,
      dataHex: kp(P.data),
      ...D3(D, E, P.data)
    };
  });
  return Km({
    version: s,
    messageHex: kp(n),
    messageLength: n.length,
    transactionLength: k,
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
function qn(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function ds(e, t) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function mr(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new m("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function iu(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) iu(t);
    Object.freeze(e);
  }
  return e;
}
function ou(e, t) {
  if (xs(e), t && typeof t == "object") {
    const n = t.release;
    xs(n), n && typeof n == "object" && xs(n.signingContext);
  }
}
function Fm(e) {
  const t = qn(e, "sign request");
  b3(t), ou(t.signingContext, t.context), kn(t);
  const n = qn(structuredClone(t), "sign request");
  mr(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = qn(n.material, "material");
  mr(r, ["name", "envelope"], "material");
  const i = qn(r.envelope, "envelope");
  mr(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Cl(n.context);
  mr(qn(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = fl(n.scheme);
  } catch {
    throw new m("invalid_payload", "unsupported signing scheme");
  }
  const a = qn(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Wa(a), iu({
    material: {
      name: ds(r.name, "material.name"),
      envelope: {
        ciphertext: ds(i.ciphertext, "envelope.ciphertext"),
        nonce: ds(i.nonce, "envelope.nonce"),
        wrap_meta: ds(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function qe() {
  throw new m("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function xd(e, t, n) {
  ou(e.signingContext, e.context), Ll({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && qe();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && qe();
  const o = bn(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? nu(e, o) : void 0;
  s && s.publicKey !== n && qe();
  const a = ir(e.signingContext);
  if (mr(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && ir(e.signingContext)) {
    const c = s ? ks.hdInputTypes : ks.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && ks.ecdsaReturnTypes.includes(f)) || qe();
    const d = qn(r.signingKey, "sign context.release.signingKey");
    mr(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = qn(r.sandboxCohort, "sign context.release.sandboxCohort");
    mr(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== py(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== ye.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && qe();
    const u = l.manifestHash.slice(7);
    ne(fe(u)) !== u && qe(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && qe();
  }
  if (i) {
    const c = Wa(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && qe();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && qe();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || he(r.signingContext) !== he(e.signingContext)) && qe();
}
function mI(e) {
  return ou(e.signingContext, e.context), de(new TextEncoder().encode(Ka(e.context)));
}
function Ep(e, t) {
  if (fl(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === ul ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === ro ? Z("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Oa ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function bI(e, t) {
  const n = Wa(e.signingContext);
  xd(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = gI(Gd(n.messageHex), yt(t));
  } catch (i) {
    throw i instanceof Mm ? new m("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && qe(), { payload: { kind: "message", messageHex: r.messageHex }, review: iI(r) };
}
function vI(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && qe(), ir(r)) {
    if (e.scheme !== Ys) throw new m("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = Em(r, r.digest, t, n?.bitcoinReturnKeys);
    return xd(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: Ep(e.scheme, t),
      review: lI(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = p3(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== ro)
      throw new m("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === ro)
      throw new m("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Oa && e.scheme !== Ys)
      throw new m("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = ym(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return xd(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Ep(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: cI(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: dI(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...xI(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function xI(e, t) {
  if (e === void 0) return {};
  try {
    const n = Z3(e, t);
    return tg(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function jm(e) {
  const t = bn(e.material.envelope), n = vo(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? nu(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  h3(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? bI(e, o) : vI(e, o, r);
  if (r && !ir(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Ua(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && qe(), s.display = `${Z("review.field.walletAccount")}: ${a}
${Z("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function kI(e) {
  const t = Fm(e), { unpacked: n, recordContext: r, content: i } = jm(t), o = mI(t);
  return iu({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: nu(t, n.recordMetadata) } : {} });
}
async function Vm(e, t, n, r = !0) {
  const i = Fm(e.request), o = jm(i);
  (!e.verified || he(e.verified.payload) !== he(o.content.payload)) && qe();
  const s = await ea(n, t);
  return fa({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), mi([i.context]), r && (o.hd ? await ru({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : ir(i.signingContext) && await qm(o, t, () => {
  })), { request: i, ...o };
}
async function Sp(e, t, n) {
  return (await Vm(e, t, n)).content;
}
async function qm(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && qe();
  const i = await Pr(e.unpacked.sealed, t, r);
  try {
    return Y(we.getPublicKey(i, !0)) !== r.publicKey && qe(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Ap(e, t, n, r) {
  const i = await Vm(e, t, n, !ir(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (ir(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new m("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), mi([o.context]);
      const h = ml(p, u, o.scheme);
      return T3(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? ru({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : qm(i, t, f);
  }
  return d ? uI({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? hk(a.sealed, t, c, s.payload.messageHex) : pk(a.sealed, t, c, s.payload.digest, o.scheme);
}
function Wm(e, t = e.label) {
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
function EI(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: ne(t) } : {}
  };
}
function kd(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function br(e, t) {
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
function SI(e) {
  const t = kd(e, "details");
  if (!Array.isArray(t.rows)) throw new m("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = kd(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new m("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = br(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new m("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new m("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => br(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: br(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function AI(e) {
  try {
    return tg(e);
  } catch (t) {
    throw new m("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function _I(e) {
  const t = kd(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new m("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new m("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : fe(t.challenge);
  return {
    title: br(t.title, "prompt.title"),
    subtitle: br(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: br(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: SI(t.details) } : {},
    ...t.review !== void 0 ? { review: AI(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: br(t.label, "prompt.label")
  };
}
const _p = 320, Ip = 220, II = 6e4, TI = 1e3;
function BI(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < _p || e.frameHeight < Ip)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > II && n.push("parent frame visibility is stale"), (r.frameWidth < _p || r.frameHeight < Ip) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Tp(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function cr(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function qr(e) {
  const t = cr(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function Rc(e) {
  return typeof e == "boolean" ? e : void 0;
}
function PI(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function $I(e) {
  if (!e) return;
  const t = Tp(e.value);
  if (!t) return;
  const n = Tp(t.frame) ?? t, r = cr(n.frameWidth) ?? cr(n.width), i = cr(n.frameHeight) ?? cr(n.height), o = cr(n.intersectionRatio), s = Rc(n.visibleByIntersectionObserver) ?? Rc(n.isVisible) ?? Rc(n.visible), a = cr(n.opacity), c = PI(n.pointerEvents), d = qr(t.sampledAt) ?? qr(t.measuredAt) ?? qr(t.timestamp) ?? qr(n.sampledAt) ?? qr(n.measuredAt) ?? qr(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + TI))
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
function di(e) {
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
    parent: $I(e.parentSurface?.())
  }), c = (h) => {
    const y = a(), w = BI(y, { requireFocus: h });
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
function Gm(e) {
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
async function OI(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await La(t, e.vmk, n);
    return { envelope: Ha(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function RI(e) {
  const t = Ai(e.curve), n = fk(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await La(r, e.vmk, i);
    return {
      envelope: Ha(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: wk(n.publicKey) } : Ua(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function su(e) {
  return (e?.kind ?? "static") === "static";
}
function CI(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Cl(n.context)
  };
}
function Zm(e) {
  const t = e[0]?.context.display;
  if (!t) throw new m("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new m("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Df(e[0].context), r = Bp(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new m("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Df(s.context) !== n)
      throw new m("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Bp(s.context) !== r)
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
function Bp(e) {
  if (!e.grantId) throw new m("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new m("invalid_context", "agent delivery context is missing agent key");
  return he({ agent: e.agent, grantId: e.grantId });
}
async function LI(e) {
  if (e.items.length === 0) throw new m("invalid_payload", "approveRelease requires at least one item");
  const t = Zm(e.items), n = await ea(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    fa({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  mi(r, e.now);
  const i = await zE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    fa({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), mi(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = bn(a.material.envelope);
    if (!su(d)) throw new m("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await uk(
        c,
        e.vmk,
        DE(a.context),
        vo(a.material.name, d),
        await NE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await so(r, o), { blindBoxes: s };
}
const Pp = "vault-signing-policy-downgrade", HI = `avibe:vault:signing-policy-downgrade:v1
`, Jr = 65536, UI = /^[A-Za-z0-9_-]{1,80}$/, $p = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function oe(e) {
  throw new m("policy_context_invalid", e);
}
function Gn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && oe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && oe(`${n} has missing or unknown fields`), r;
}
function Ed(e, t) {
  return (typeof e != "string" || e.length === 0) && oe(`${t} must be a nonempty string`), e;
}
function Cc(e, t) {
  return (typeof e != "string" || !UI.test(e)) && oe(`${t} is not a valid ID`), e;
}
function Zn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && oe("noncanonical policy base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && oe("policy base64 length or padding is invalid"), r;
}
const NI = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function DI(e) {
  let t = 0n;
  for (const i of e) {
    const o = NI.indexOf(i);
    o < 0 && oe("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Op = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function Rp(e, t, n) {
  (!e.startsWith(`bc1${Op[t]}`) || e.length !== (n === 20 ? 42 : 62)) && oe("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Op.indexOf(c);
    return d < 0 && oe("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && oe("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return od("bc", t, a) !== e && oe("invalid witness address checksum"), a;
}
function zI(e, t) {
  if (e === null) return null;
  const n = Ed(e, `addresses.${t}`);
  if (n.length > 128 && oe("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${$y(n.slice(2))}` !== n) && oe("noncanonical EIP-55 address");
  else if (t === "btc_segwit") Rp(n, 0, 20);
  else if (t === "btc_taproot") Rp(n, 1, 32);
  else {
    const r = DI(n);
    t === "solana" ? (r.length !== 32 || Fi(r) !== n) && oe("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || By(r.slice(0, 21)) !== n) && oe("invalid mainnet P2PKH address");
  }
  return n;
}
function MI(e) {
  return HI + he(e);
}
function Ym(e) {
  return de(new TextEncoder().encode(MI(e)));
}
function er(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || oe("invalid policy expiry"), n <= 0) throw new m("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new m("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Xm(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > Jr) && oe("policy context exceeds its size bound"), kn(e);
    const o = Gn(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Pp) && oe("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && oe("policy origin or RP does not match this sandbox");
    const s = Ed(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && oe("policy expiry must be an exact UTC millisecond date"), Zn(o.nonce, 32, 32);
    const c = Gn(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && oe("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && oe("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && oe("invalid identity digest");
    const d = Gn(c.addresses, $p, "addresses"), l = Object.fromEntries($p.map((w) => [w, zI(d[w], w)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && oe("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && oe("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && oe("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && oe("ordinary keys cannot carry an HD account");
      const w = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, b = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !w && !b && oe("invalid ordinary key address set"), w && c.protection === "protected" && !B3(r) && oe("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = Gn(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && oe("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && oe("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((w) => {
      const b = Gn(w, ["factorId", "credentialId"], "factor"), g = Cc(b.factorId, "factorId");
      Zn(b.credentialId, 1, 1023);
      const k = b.credentialId;
      return (g <= p || f.has(k)) && oe("policy factors must have unique credentials and sorted unique IDs"), p = g, f.add(k), { factorId: g, credentialId: k };
    }), y = {
      v: 1,
      purpose: Pp,
      challengeId: Cc(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: Cc(c.secretId, "secretId"),
        name: Ed(c.name, "name"),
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
    return new TextEncoder().encode(he(y)).length > Jr && oe("policy context exceeds its UTF-8 size bound"), er(y, n), y;
  } catch (i) {
    if (i instanceof m) throw i;
    oe("policy context is not canonical JSON");
  }
}
function KI(e, t) {
  return Xm(Gn(e, ["context"], "payload").context, t);
}
function FI(e) {
  const t = er(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Ym(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array(Zn(r.credentialId, 1, 1023)).buffer }))
  };
}
function Cp(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Sd(e, t) {
  try {
    const n = Gn(e, ["id", "rawId", "type", "response"], "assertion"), r = Zn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Cp(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && oe("assertion does not identify a frozen factor");
    const i = Gn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Zn(i.clientDataJSON, 1, Jr), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Cp(Ym(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && oe("assertion client data does not bind this policy context");
    const a = Zn(i.authenticatorData, 37, Jr), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && oe("assertion RP or UP/UV flags are invalid"), Zn(i.signature, 1, Jr), i.userHandle !== null && Zn(i.userHandle, 0, Jr), er(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "policy_context_invalid" ? n : new m("authorization_result_invalid", "invalid policy assertion");
  }
}
async function jI(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: FI(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Sd(ko(n), e);
}
const Lp = "vault-standard-reveal", VI = `avibe:vault:standard-reveal:v1
`, Qr = 65536, qI = 128, WI = /^[A-Za-z0-9_-]{1,80}$/, GI = /^[0-9a-f]{64}$/, ZI = /[\u0000-\u001f\u007f]/;
function _e(e) {
  throw new m("standard_reveal_context_invalid", e);
}
function li(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && _e(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && _e(`${n} has missing or unknown fields`), r;
}
function Lc(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || ZI.test(e)) && _e(`${t} must be a valid nonempty label`), e;
}
function Hc(e, t) {
  return (typeof e != "string" || !WI.test(e)) && _e(`${t} is not a valid ID`), e;
}
function Yn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && _e("noncanonical base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && _e("base64 length or padding is invalid"), r;
}
function YI(e) {
  return VI + he(e);
}
function Jm(e) {
  return de(new TextEncoder().encode(YI(e)));
}
function Wt(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || _e("invalid reveal expiry"), n <= 0) throw new m("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new m("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Qm(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Qr) && _e("reveal context exceeds its size bound"), kn(e);
    const i = li(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Lp) && _e("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && _e("reveal origin or RP does not match this sandbox");
    const o = Lc(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && _e("reveal expiry must be an exact UTC millisecond date"), Yn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !GI.test(i.recipientPublicKeySha256)) && _e("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = li(i.target, ["secretId", "name", "fields"], "target"), c = Hc(a.secretId, "target.secretId"), d = Lc(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > qI) && _e("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((w, b) => {
      const g = Lc(w, `target.fields[${b}]`, 128);
      return g <= l && _e("target.fields must be strictly sorted and unique"), l = g, g;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && _e("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const b = li(w, ["factorId", "credentialId"], "factor"), g = Hc(b.factorId, "factorId");
      Yn(b.credentialId, 1, 1023);
      const k = b.credentialId;
      return (g <= p || f.has(k)) && _e("reveal factors must have unique credentials and sorted unique IDs"), p = g, f.add(k), { factorId: g, credentialId: k };
    }), y = {
      v: 1,
      purpose: Lp,
      challengeId: Hc(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(he(y)).length > Qr && _e("reveal context exceeds its UTF-8 size bound"), Wt(y, n), y;
  } catch (r) {
    if (r instanceof m) throw r;
    _e("reveal context is not canonical JSON");
  }
}
function XI(e, t) {
  return Qm(li(e, ["context"], "payload").context, t);
}
function JI(e) {
  const t = Wt(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Jm(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Yn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Hp(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Ad(e, t) {
  try {
    const n = li(e, ["id", "rawId", "type", "response"], "assertion"), r = Yn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Hp(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && _e("assertion does not identify a frozen factor");
    const i = li(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Yn(i.clientDataJSON, 1, Qr), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Hp(Jm(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && _e("assertion client data does not bind this reveal context");
    const a = Yn(i.authenticatorData, 37, Qr), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && _e("assertion RP or UP/UV flags are invalid"), Yn(i.signature, 1, Qr), i.userHandle !== null && Yn(i.userHandle, 0, Qr), Wt(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "standard_reveal_context_invalid" ? n : new m("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function QI(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: JI(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return Ad(ko(n), e);
}
const Up = "vault-standard-upgrade", e5 = `avibe:vault:standard-upgrade:v1
`, ei = 65536, eb = 128, t5 = 300 * 1e3, n5 = /^[A-Za-z0-9_-]{1,80}$/, r5 = /^[0-9a-f]{64}$/, i5 = /[\u0000-\u001f\u007f]/, o5 = /^[A-Za-z_][A-Za-z0-9_]*$/, tb = /^[a-z][a-z0-9_]{0,63}$/;
let Vt = null;
function me(e) {
  throw new m("standard_upgrade_context_invalid", e);
}
function Gt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && me(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && me(`${n} has missing or unknown fields`), r;
}
function Yi(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || i5.test(e)) && me(`${t} must be a valid nonempty label`), e;
}
function Er(e, t) {
  return (typeof e != "string" || !n5.test(e)) && me(`${t} is not a valid ID`), e;
}
function at(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && me("noncanonical base64");
  const r = fe(e);
  return (r.length < t || r.length > n || ne(r) !== e) && me("base64 length or padding is invalid"), r;
}
function s5(e) {
  return e5 + he(e);
}
function au(e) {
  return de(new TextEncoder().encode(s5(e)));
}
function It(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || me("invalid upgrade expiry"), n <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new m("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function nb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ei) && me("upgrade context exceeds its size bound"), kn(e);
    const i = Gt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Up) && me("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && me("upgrade origin or RP does not match this sandbox");
    const o = Yi(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && me("upgrade expiry must be an exact UTC millisecond date"), at(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !r5.test(i.recipientPublicKeySha256)) && me("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = Gt(i.target, ["secretId", "name", "fields"], "target"), c = Er(a.secretId, "target.secretId"), d = Yi(a.name, "target.name", 256);
    o5.test(d) || me("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > eb) && me("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((w, b) => {
      const g = Yi(w, `target.fields[${b}]`, 64);
      return tb.test(g) || me(`target.fields[${b}] is not a valid field name`), g <= l && me("target.fields must be strictly sorted and unique"), l = g, g;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && me("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((w) => {
      const b = Gt(w, ["factorId", "credentialId"], "factor"), g = Er(b.factorId, "factorId");
      at(b.credentialId, 1, 1023);
      const k = b.credentialId;
      return (g <= p || f.has(k)) && me("upgrade factors must have unique credentials and sorted unique IDs"), p = g, f.add(k), { factorId: g, credentialId: k };
    }), y = {
      v: 1,
      purpose: Up,
      challengeId: Er(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(he(y)).length > ei && me("upgrade context exceeds its UTF-8 size bound"), It(y, n), y;
  } catch (r) {
    if (r instanceof m) throw r;
    me("upgrade context is not canonical JSON");
  }
}
function a5(e, t, n = Date.now()) {
  const r = Gt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Er(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new m("invalid_payload", "wrapMeta must be a non-empty string");
  const o = nb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function c5(e) {
  const t = Gt(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Er(t.upgradeSessionId, "upgradeSessionId"), r = Er(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new m("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > eb)
    throw new m("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = Gt(o, ["field", "name", "blindBox"], `items[${s}]`), c = Yi(a.field, `items[${s}].field`, 64);
    tb.test(c) || me(`items[${s}].field is invalid`);
    const d = Yi(a.name, `items[${s}].name`, 320), l = Gt(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== Gs)
      throw new m("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return at(l.enc, 32, 32), at(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Gs,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function d5(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new m("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new m("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Er(t.upgradeSessionId, "upgradeSessionId") };
}
function l5(e) {
  const t = Gt(e, ["credentialId", "prfSalt"], "prfUnlock");
  return at(t.credentialId, 1, 1023), at(t.prfSalt, 16, 128), {
    credentialId: t.credentialId,
    prfSalt: t.prfSalt
  };
}
function _d(e) {
  return ne(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function u5(e) {
  const t = It(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(au(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(at(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Xi(e, t) {
  try {
    const n = Gt(e, ["id", "rawId", "type", "response"], "assertion"), r = at(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== _d(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && me("assertion does not identify a frozen factor");
    const i = Gt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = at(i.clientDataJSON, 1, ei), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== _d(au(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && me("assertion client data does not bind this upgrade context");
    const a = at(i.authenticatorData, 37, ei), c = de(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && me("assertion RP or UP/UV flags are invalid"), at(i.signature, 1, ei), i.userHandle !== null && at(i.userHandle, 0, ei), It(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof m && n.code !== "standard_upgrade_context_invalid" ? n : new m("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function f5(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: u5(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Xi(ko(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new m("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = It(e), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = at(n.prfSalt, 16, 128), s = await Gk(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    au(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Xi(s.assertion, e),
      prfOutput: ne(s.prfOutput),
      prfSalt: ne(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function p5(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function h5(e) {
  const t = { name: e.name, kind: "static" }, n = await La(e.plaintext, e.vmk, t), r = Ha(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = bn(i);
    if (o = await Pr(
      s.sealed,
      e.vmk,
      vo(e.name, s.recordMetadata)
    ), !p5(o, e.plaintext))
      throw new m("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof m && s.code === "upgrade_self_verify_failed" ? s : new m("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function w5() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${_d(e)}`;
}
function To() {
  if (Vt)
    try {
      Vt.keypair.destroy();
    } finally {
      Vt = null;
    }
}
function rb() {
  To();
}
async function y5(e = Date.now()) {
  To();
  const t = await nk(), n = w5();
  return Vt = {
    id: n,
    keypair: t,
    createdAt: e,
    authorized: null
  }, {
    upgradeSessionId: n,
    recipientPublicKey: t.publicKeyB64,
    recipientPublicKeySha256: t.publicKeySha256
  };
}
function cu(e, t = Date.now()) {
  if (!Vt || Vt.id !== e)
    throw new m("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - Vt.createdAt > t5)
    throw To(), new m("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return Vt;
}
function Uc(e, t, n = Date.now()) {
  const r = cu(e, n);
  if (r.authorized !== null)
    throw new m("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new m(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function g5(e, t, n = Date.now()) {
  const r = cu(e, n);
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new m(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
  r.authorized = {
    requestId: t.challengeId,
    secretName: t.target.name,
    fields: [...t.target.fields]
  };
}
async function m5(e) {
  const t = cu(e.upgradeSessionId, e.now);
  try {
    const n = t.authorized;
    if (!n)
      throw new m("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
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
        const l = await h5({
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
    To();
  }
}
function ib(e) {
  Vt && (e !== void 0 && Vt.id !== e || To());
}
function Es(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new m("invalid_payload", "reveal material must be an object");
  return e;
}
function ls(e) {
  if (typeof e != "string" || e.length === 0) throw new m("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function ba(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(ba), Object.freeze(e)), e;
}
function b5(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return kn(t), Y(de(new TextEncoder().encode(he(t))));
}
function ob(e) {
  Ll({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new m("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== b5(e.material.envelope))
    throw new m("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const v5 = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), x5 = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), k5 = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function Nc(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new m("invalid_payload", `${n} has unknown fields`);
}
function E5(e) {
  kn(e);
  const t = Es(structuredClone(e));
  Nc(t, v5, "reveal request");
  const n = Es(t.material);
  if (Nc(n, x5, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new m("invalid_payload", "reveal material kind must be static");
  const r = Es(n.envelope);
  Nc(r, k5, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new m("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = ba({
    material: { name: ls(n.name), envelope: {
      ciphertext: ls(r.ciphertext),
      nonce: ls(r.nonce),
      wrap_meta: ls(r.wrap_meta)
    } },
    context: Cl(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return ob(o), o;
}
const Id = 128, S5 = /^[A-Za-z_][A-Za-z0-9_]*$/, sb = /^[a-z][a-z0-9_]{0,63}$/;
function A5(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!S5.test(n) || r !== null && !sb.test(r))
    throw new m("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function _5(e) {
  kn(e);
  const t = Es(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new m("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > Id)
    throw new m("invalid_payload", `reveal items must hold 1 to ${Id} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !sb.test(i)))
    throw new m("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = E5(c), l = A5(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new m("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new m("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), ba({ ...d, field: l.field });
  });
  return ba({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const Np = 30, Dp = 6, zp = 300, I5 = 512, T5 = 4096;
function B5(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function P5(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function Mp(e) {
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
      const u = P5(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > I5) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function $5(e) {
  if (e.length > T5) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? B5(d) : "SHA-1", u = a.get("digits");
    let f = Dp;
    if (u !== null && u.trim() !== "") {
      const y = Number(u.trim());
      if (y !== 6 && y !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = y;
    }
    const p = a.get("period");
    let h = Np;
    if (p !== null && p.trim() !== "") {
      const y = Number(p.trim());
      if (!Number.isInteger(y) || y < 1 || y > zp)
        throw new Error(`TOTP period must be between 1 and ${zp} seconds`);
      h = y;
    }
    return {
      secret: Mp(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: Mp(t),
    algorithm: "SHA-1",
    digits: Dp,
    period: Np
  };
}
function O5(e) {
  e?.secret.fill(0);
}
function R5(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Dc(e, t) {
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
const C5 = "••••••••";
function us(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function L5(e) {
  return Tt(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw us(t);
      if (e.abortSignal?.aborted) throw us(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((g) => g.fieldType === "totp"), a = Eo(
        s ? "plaintext.totpTitle" : "plaintext.title",
        ke(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = la();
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
        const k = document.createElement("div");
        k.className = "secret-row";
        const O = g.label ?? Z("plaintext.valueLabel"), T = document.createElement("span");
        T.className = "secret-row-label", T.textContent = O;
        const C = document.createElement("div");
        if (C.className = "secret-row-actions", g.fieldType === "totp") {
          const E = document.createElement("div");
          E.className = "secret-row-totp";
          let S = null;
          try {
            S = $5(w(g)), n.push(S);
          } catch {
            S = null;
          } finally {
            g.value.fill(0);
          }
          const x = ht("plaintext.copy");
          if (x.classList.add("secondary", "secret-row-button"), x.setAttribute("aria-label", Z("plaintext.copyRow", { label: O })), S) {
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
              M.code !== N && (N = M.code, _.textContent = R5(M.code));
              const G = Math.max(1, M.expiresAtUnix - W);
              G !== F && (F = G, B.textContent = Z("plaintext.totpCountdown", { seconds: G }), G <= 5 ? B.classList.add("secret-row-totp-timer-urgent") : B.classList.remove("secret-row-totp-timer-urgent"));
              const ie = M.counter + 1;
              !I && R !== ie && (R = ie, Dc(v, M.expiresAtUnix).then(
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
              $ !== G && ($ = G, Dc(v, M).then((ie) => {
                p || (A = { counter: G, code: ie.code, expiresAtUnix: ie.expiresAtUnix }, I = null, R = null, K(A, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || ($ === G && ($ = null), _.textContent = "", B.textContent = Z("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let q = !g.prepareCopy;
            f.push({ node: x, reset: () => {
              J(x, "plaintext.copy"), x.setAttribute("aria-label", Z("plaintext.copyRow", { label: O }));
            } }), x.addEventListener("click", () => {
              if (p || h) return;
              h = !0, x.disabled = !0;
              const M = new AbortController();
              y.add(M);
              const W = () => {
                if (!(M.signal.aborted || p)) {
                  g.prepareCopy && (q = !1);
                  for (const ie of f) ie.reset();
                  J(x, "plaintext.copied"), x.setAttribute("aria-label", Z("plaintext.copiedRow", { label: O })), l(null);
                }
              };
              let G;
              if (g.prepareCopy && !q)
                G = g.prepareCopy(M.signal).then(() => {
                  M.signal.aborted || p || (q = !0, l(o ? "plaintext.copyReady" : Ue("plaintext.copyReadyRow", { label: O })));
                });
              else {
                const ie = z(Math.floor(Date.now() / 1e3));
                ie ? G = u(ie.code).then(W) : G = Dc(v, Math.floor(Date.now() / 1e3)).then((re) => {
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
                y.delete(M), h = !1, p || (x.disabled = !1);
              });
            });
          } else {
            const v = document.createElement("span");
            v.className = "secret-row-totp-invalid", v.textContent = Z("plaintext.totpInvalid"), E.append(v), x.disabled = !0;
          }
          C.append(x), k.append(T, E, C), c.append(k);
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
          E.setAttribute("aria-hidden", "true"), E.textContent = C5;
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
            E.signal.aborted || p || (D = !0, l(o ? "plaintext.copyReady" : Ue("plaintext.copyReadyRow", { label: O })));
          }) : u(w(g)).then(() => {
            if (!(E.signal.aborted || p)) {
              g.prepareCopy && (D = !1);
              for (const x of f) x.reset();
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
        }), C.append(U), k.append(T, H, C), c.append(k);
      }
      const b = ht("common.done");
      te(a.card, c), te(a.card, d), te(a.card, b), await new Promise((g, k) => {
        const O = (H) => {
          if (!p) {
            p = !0;
            for (const L of y) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", T), e.abortSignal?.removeEventListener("abort", C), H();
          }
        }, T = () => O(() => k(us(t))), C = () => O(() => k(us(e.abortSignal)));
        t.addEventListener("abort", T, { once: !0 }), e.abortSignal?.addEventListener("abort", C, { once: !0 }), b.addEventListener("click", () => O(g), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) O5(o);
      for (const o of e.rows) o.value.fill(0);
      Ma();
    }
  });
}
function ab(e) {
  const t = Ws(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = _t(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    yr(r.prf_salt, [32]), yr(r.nonce, [12]), yr(r.wrapped, [48]);
  }
  return e;
}
function Kp(e) {
  const t = Ws(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return he(t);
}
function cb(e, t, n) {
  const r = _t(e);
  qt(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = _t(r.envelope);
  if (qt(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = bn(o);
  if (s.recordMetadata?.kind !== "hd-seed" || Kp(o.wrap_meta) !== Kp(n)) throw new Error("protected HD result root mismatch");
  const a = Pa({ kind: "hd-seed", profile: js, accounts: r.accounts });
  if (he(a) !== he(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = _t(r.expectedAccount0);
  qt(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = ll(a.accounts[0]);
  if (he(c) !== he(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function H5(e) {
  e.assertCurrent(), ab(e.wrapMeta);
  const t = uy(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = id(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: js, accounts: o }, a = vo(e.name, s);
    n = T2(t);
    const c = await La(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: Ha(c, e.wrapMeta, a), accounts: o, expectedAccount0: ll(o[0]) };
    r = await Pr(c, e.vmk, a), e.assertCurrent(), i = dy(r);
    const u = (p, h) => p.length === h.length && p.every((y, w) => y === h[w]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || he(id(i.seed)) !== he(o)) throw new Error("protected HD creation reopen mismatch");
    const f = cb(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), qs(i), qs(t);
  }
}
const db = 21e5;
function lb(e) {
  try {
    const t = _t(e);
    if (qt(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: ab(t.wrapMeta) };
  } catch {
    throw new m("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Ir(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > db) throw new m("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function U5(e) {
  const t = _t(e);
  if (qt(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new m("invalid_payload", "invalid protected HD window request");
  const r = { ...lb({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Ir(r), Object.freeze(r);
}
function va(e, t) {
  try {
    const n = _t(e);
    if (qt(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Ir(t), { kind: "sealed-hd-wallet", ...cb({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof m ? n : new m("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function N5(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new m("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Ir(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new m("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = bo(e.wrapMeta);
      const y = await za(h, Ot(), r.signal);
      u = y.prfOutput, f = y.prfSalt, s(), p = await gy(e.wrapMeta, { kind: "passkey", prfOutput: u, prfSalt: f }), s();
      const w = await H5({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), he(w.accounts) !== he(l.reviewedAccounts)) throw new m("authorization_result_invalid", "protected HD reviewed account table changed");
      a = va({ kind: "sealed-hd-wallet", ...w }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((y) => y.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new m("authorization_result_invalid", "protected HD wallet was not sealed");
    return va(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const D5 = [12, 15, 18, 21, 24];
function Td(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const z5 = new Set(Si);
function M5(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = Si.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Fp(e) {
  const t = Td(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !z5.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: M5(t[n]) } : D5.includes(t.length) ? S2(t.join(" "), Si) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function K5(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(Si));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const jp = (e, t) => e.every((n) => t[n.position] === n.answer);
async function F5(e, t) {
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
function j5() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function V5(e, t = j5) {
  return K5(e, t);
}
function X(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && J(r, n), r;
}
function ub(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const xa = "http://www.w3.org/2000/svg", q5 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], W5 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function G5(e) {
  const t = document.createElementNS(xa, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? W5 : q5) {
    const i = document.createElementNS(xa, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function Z5(e) {
  const t = document.createElementNS(xa, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(xa, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let Y5 = 0;
function zc(e) {
  const t = X("div", "hd-field"), n = `hd-passphrase-${++Y5}`, r = X("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = X("div", "hd-secret-row"), o = ub("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = X("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), J(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(G5(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function X5(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Wr(e, ...t) {
  const n = X("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(X("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Mc(e) {
  const t = X("ol", "hd-stepper");
  return fb(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", J(a, n), o.append(s, a), t.append(o);
  }), t;
}
function fb(e, t) {
  const n = document.createElement("span");
  J(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function Vp(e, t, n) {
  const r = X("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = X("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = X("span", "hd-fold-title", e), a = X("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = X("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(Z5(n)), c.hidden = !n, a.hidden = n, J(a, n ? ke("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function qp(e, t = {}) {
  const n = X("ol", "hd-words");
  return fb(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? J(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function J5(e) {
  const t = ll(e), n = X("div", "hd-addresses"), r = [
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
function Wp(e, t) {
  const n = uy(e, t);
  try {
    return id(n.seed);
  } finally {
    qs(n);
  }
}
const Q5 = 250, e6 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, y = 0;
  const w = () => {
    for (const A of o.splice(0)) A();
  }, b = (A, I) => (w(), y += 1, Eo(A, I)), g = (A) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", k), w(), s = [], a = "", c = "", d = "";
      for (const I of l)
        I.answer = "", I.options.fill("");
      l = [], u = {}, f = [], Ma(), A();
    }
  }, k = () => g(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    k();
    return;
  }
  t.addEventListener("abort", k, { once: !0 });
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
    const $ = () => X5(a, c, I), R = () => {
      const M = $();
      return M === "mismatch" ? "hd.passphraseMismatch" : M === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, N = Vp("hd.passphraseTitle", () => a !== c ? R() : A() ? "hd.passphraseSet" : "hd.passphraseFolded", A()), F = zc("hd.passphraseLabel"), z = zc("hd.passphraseAgain");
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
  }, x = () => {
    const A = b(O, T);
    te(A.card, Mc(1)), te(A.card, X("p", "hd-hint", "hd.generateHint"));
    const I = S(), $ = ht("hd.generateCta"), R = () => {
      a = I.fields[0].input.value, c = I.fields[1].input.value, I.refresh(), $.disabled = a !== c;
    };
    I.fields.forEach((N) => H(N.input, R)), I.refresh(), $.disabled = a !== c, C($, () => {
      if (a === c) {
        if (s.length === 0) {
          const N = new Uint8Array(16);
          try {
            crypto.getRandomValues(N), s = B2(N).split(" ");
          } finally {
            N.fill(0);
          }
        }
        l.length === 0 && (l = V5(s)), v();
      }
    }), te(A.card, I.wrap), te(A.card, $), te(A.card, P());
  }, v = () => {
    const A = b(O, T);
    te(A.card, Mc(2)), te(A.card, X("p", "hd-step-title", Ue("hd.backupTitle", { count: s.length }))), te(A.card, X("p", "hd-hint", "hd.backupBody"));
    const I = X("div", "hd-backup");
    D(I);
    let $ = !1;
    const R = (z) => {
      I.textContent = "";
      const K = X("div", "hd-words-frame");
      if (K.append(qp(s, { hidden: z })), z) {
        const G = X("div", "hd-reveal-overlay"), ie = L(Ue("hd.backupShow", { count: s.length }));
        ie.classList.add("hd-inline"), C(ie, () => R(!1)), G.append(ie, X("span", "hd-reveal-note", "hd.backupScreen")), K.append(G), I.append(K);
        return;
      }
      const j = X("div", "hd-word-tools"), q = L($ ? "hd.backupCopied" : "hd.backupCopy");
      q.classList.add("hd-inline");
      const M = y;
      C(q, () => {
        F5(s.join(" "), () => !p && M === y).then((G) => {
          !G || p || M !== y || ($ = !0, J(q, "hd.backupCopied"));
        }, () => {
        });
      });
      const W = L("hd.backupHide");
      W.classList.add("hd-inline"), C(W, () => R(!0)), j.append(q, W, X("span", "hd-hint", "hd.backupClipboard")), I.append(K, j);
    };
    R(!0), te(A.card, I), a && te(A.card, Wr("warning", "hd.passphraseBackupReminder")), te(A.card, Wr("note", "hd.backupAgentNote"));
    const N = L("hd.back");
    C(N, () => {
      u = {}, x();
    }, !0);
    const F = ht("hd.backupDone");
    C(F, () => _(), !0), te(A.card, F), te(A.card, N), te(A.card, P());
  }, _ = () => {
    const A = b(O, T);
    f = Wp(s.join(" "), a), te(A.card, Mc(3)), te(A.card, X("p", "hd-step-title", "hd.checkTitle")), te(A.card, X("p", "hd-hint", "hd.checkBody"));
    const I = X("div", "hd-problem"), $ = ht("hd.createCta");
    $.classList.add("hd-gated");
    const R = () => {
      const K = l.find((j) => u[j.position] && u[j.position] !== j.answer);
      I.textContent = "", K && I.append(Wr("error", Ue("hd.checkWrong", { position: K.position }), Ue("hd.checkWrongHint", { position: K.position }))), $.disabled = h || !jp(l, u);
    };
    for (const K of l) {
      const j = X("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const q = X("span", "hd-field-label", Ue("hd.checkWord", { position: K.position }));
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
    const N = la(), F = L("hd.checkAgain"), z = P();
    C(F, () => {
      u = {}, f = [], v();
    }, !0), C($, () => {
      $.disabled || !jp(l, u) || E(A.card, z, N, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), te(A.card, I), te(A.card, X("p", "hd-hint", "hd.passkeyNote")), te(A.card, N), te(A.card, $), te(A.card, F), te(A.card, z);
  }, B = () => {
    const A = b(O, T);
    te(A.card, X("p", "hd-hint", "hd.importHint"));
    const I = X("label", "hd-field"), $ = X("span", "hd-field-label", "hd.importLabel"), R = ub("textarea");
    R.rows = 3;
    const N = document.createElement("span");
    J(N, "hd.importPlaceholder"), R.placeholder = N.textContent ?? "", R.value = d, U(R), I.append($, R);
    const F = X("div", "hd-import-words"), z = X("div", "hd-import-verdict"), K = X("div", "hd-import-passphrase"), j = X("div", "hd-preview");
    for (const Pe of [F, z, j]) D(Pe);
    const q = Vp("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), M = zc("hd.passphraseLabel");
    M.input.value = a, U(M.input), o.push(M.hide), q.body.append(M.wrap, X("p", "hd-hint", "hd.importPassphraseHint")), K.append(q.wrap);
    const W = la(), G = ht("hd.importCta"), ie = P();
    G.classList.add("hd-gated");
    let re = Fp(d), Se = null, Qe, Sn = 0;
    o.push(() => {
      Qe !== void 0 && clearTimeout(Qe), Qe = void 0, Sn += 1, Se = null;
    });
    const Cr = () => re.ok ? { words: ly(re.words.join(" ")), passphrase: a } : null, _b = () => {
      z.textContent = "";
      const Pe = Td(d);
      if (F.textContent = "", Pe.length > 0 ? F.append(qp(Pe, { bad: !re.ok && re.reason === "unknown-word" ? re.position - 1 : void 0 })) : F.append(X("p", "hd-hint", "hd.importLocal")), re.ok)
        z.append(X("p", "hd-hint hd-ok", Ue("hd.importOk", { count: re.words.length })));
      else if (re.reason === "unknown-word") {
        const An = Wr(
          "error",
          Ue("hd.importUnknown", { position: re.position, word: re.word }),
          ...re.suggestions[0] ? [Ue("hd.importDidYouMean", { word: re.suggestions[0] })] : []
        );
        if (re.suggestions.length > 0) {
          const _n = X("div", "hd-suggestions"), Ti = re.position;
          for (const pu of re.suggestions) {
            const Qa = L(Ue("hd.importUse", { word: pu }));
            Qa.classList.add("hd-inline"), C(Qa, () => {
              d = Td(d).map((Ib, Tb) => Tb === Ti - 1 ? pu : Ib).join(" "), R.value = d, Ja();
            }), _n.append(Qa);
          }
          An.append(_n);
        }
        z.append(An);
      } else re.reason === "checksum" ? z.append(Wr("error", Ue("hd.importChecksum", { count: Pe.length }), "hd.importChecksumHint")) : re.reason === "count" && z.append(Wr("error", Ue("hd.importCount", { count: re.count })));
      K.hidden = !re.ok;
    }, uu = () => {
      j.textContent = "";
      const Pe = Cr();
      if (G.disabled = h || !Se || !Pe || Se.words !== Pe.words || Se.passphrase !== Pe.passphrase, !Se || G.disabled) return;
      const An = X("div", "hd-preview-box"), _n = X("p", "hd-preview-title");
      _n.append(X("span", "hd-account-index", Ue("hd.accountIndex", { account: 0 })), X("span", "", "hd.importPreviewTitle")), An.append(_n, J5(Se.accounts[0]), X("p", "hd-hint", "hd.btcTaprootInfo"), X("p", "hd-hint", "hd.importPreviewHint")), j.append(An);
    }, fu = () => {
      Qe !== void 0 && clearTimeout(Qe), Qe = void 0, Se = null, Sn += 1, uu();
      const Pe = Cr();
      if (!Pe) return;
      const An = Sn, _n = y;
      Qe = setTimeout(() => {
        if (Qe = void 0, !(p || _n !== y || An !== Sn))
          try {
            const Ti = Wp(Pe.words, Pe.passphrase);
            if (p || _n !== y || An !== Sn) return;
            Se = { ...Pe, accounts: Ti }, uu();
          } catch (Ti) {
            g(() => i(Ti));
          }
      }, Q5);
    }, Ja = () => {
      re = Fp(d), _b(), fu();
    };
    H(R, () => {
      d = R.value, Ja();
    }), H(M.input, () => {
      a = M.input.value, fu();
    }), C(G, () => {
      const Pe = Cr();
      G.disabled || !Pe || !Se || Se.words !== Pe.words || Se.passphrase !== Pe.passphrase || E(A.card, ie, W, { words: Pe.words, passphrase: Pe.passphrase, reviewedAccounts: Se.accounts });
    }), Ja(), te(A.card, I), te(A.card, F), te(A.card, z), te(A.card, K), te(A.card, j), te(A.card, X("p", "hd-hint", "hd.passkeyNote")), te(A.card, W), te(A.card, G), te(A.card, ie);
  };
  try {
    e.mode === "create" ? x() : B();
  } catch (A) {
    g(() => i(A));
  }
}), pb = `avibe-vault-setup:v1:${ye.buildHash}:`, t6 = `avibe-vault-setup-result:${ye.buildHash}:`, n6 = `avibe-vault-setup-error:${ye.buildHash}:`, r6 = 300 * 1e3, Ss = 300 * 1e3, Gp = 30 * 1e3, i6 = 8 * 1e3, o6 = 5 * 1e3, s6 = 1500, Be = new Ob();
let Zp = !1;
function a6(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function hb(e) {
  if (!a6(e))
    throw new m("invalid_payload", "appearance must include locale and theme");
  return e;
}
function c6(e) {
  return e == null ? null : hb(e);
}
function Ga(e) {
  const t = eE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && iE();
}
function wb() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: tE(), theme: e };
}
function Jt(e) {
  if (typeof e != "object" || e === null)
    throw new m("invalid_payload", "request payload must be an object");
  return e;
}
function yb(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new m("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Oe(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new m("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function du(e, t) {
  if (typeof e != "object" || e === null) throw new m("invalid_payload", `${t} must be an object`);
  return e;
}
function d6(e) {
  const t = du(e, "envelope");
  return {
    ciphertext: Oe(t.ciphertext, "envelope.ciphertext"),
    nonce: Oe(t.nonce, "envelope.nonce"),
    wrap_meta: Oe(t.wrap_meta, "envelope.wrap_meta")
  };
}
function l6(e) {
  const t = du(e, "material");
  return { name: Oe(t.name, "material.name"), envelope: d6(t.envelope) };
}
function u6(e) {
  const t = e == null ? {} : Jt(e);
  return { wrapMeta: yb(t.wrapMeta, "wrapMeta") };
}
function gb(e) {
  const t = Jt(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new m("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new m("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: Oe(t.vaultUserHandle, "vaultUserHandle"),
    displayName: Oe(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: kl(t.policy) } : {}
  };
}
function f6(e) {
  const t = Jt(e);
  return {
    wrapMeta: Oe(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: kl(t.policy) } : {}
  };
}
function p6(e) {
  const t = Jt(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new m("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => CI(n, l6)) };
}
function h6(e) {
  const t = Jt(e);
  if (t.operation !== "delete_secret") throw new m("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Oe(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Oe(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function mb() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function Yp(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function w6(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(Rr(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function y6(e) {
  for (const t of e)
    if (t.aborted) return Rr(t);
  return new Error("operation-superseded");
}
function ho(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(Rr(i));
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
async function Xp(e) {
  const t = ho(e.abortSignals);
  try {
    await Promise.race([
      Zk(bo(e.wrapMeta), Ot(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? y6(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => w6(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Za(e) {
  await Tt(async (t) => {
    const n = async (o, s) => {
      const a = ho([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Tr(
          {
            prompt: Jp(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Ol({
            wrapMeta: e.wrapMeta,
            currentRpId: Ot(),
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
        if (!bb(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Ft(Wm(Jp(e), "common.continue"), t, void 0, n);
  });
}
function Jp(e) {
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
function g6(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: ne(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = EI(e.prompt);
  return vm(t), { ...e, prompt: t };
}
function m6(e) {
  const t = Jt(e);
  if (!t) throw new m("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return U5(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new m("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > Id)
      throw new m("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new m("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Oe(t.name, "name"),
      wrapMeta: Oe(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = du(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new m("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new m("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new m("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: Oe(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: fe(Oe(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new m("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: Xm(t.context, {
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
      context: Qm(t.context, {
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
      context: nb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: l5(t.prfUnlock) } : {}
    };
  }
  if (t.kind !== void 0) throw new m("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new m("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new m("invalid_payload", "authorization keepOpen is invalid");
  return vm(t.prompt), {
    prompt: _I(t.prompt),
    wrapMeta: Oe(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function b6(e) {
  return nh("authorize", e, wb());
}
function v6(e, t) {
  const n = Jt(e);
  if (!n) throw new m("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return va(n, t);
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
          prfOutput: Oe(n.prfOutput, "result.prfOutput"),
          prfSalt: Oe(n.prfSalt, "result.prfSalt")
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
      prfOutput: Oe(n.prfOutput, "result.prfOutput"),
      prfSalt: Oe(n.prfSalt, "result.prfSalt")
    };
  throw new m("authorization_result_invalid", "authorization result kind is invalid");
}
function Tr(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  ji(t);
  const a = !!i && !("kind" in e), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0;
  c && Ir(c), d && Wt(d.context), l && It(l.context);
  const u = n ?? mb(), f = `avibe-vault-authorization-${u}`;
  return new Promise((p, h) => {
    let y = null, w = !1, b = null, g = null, k = null, O = null;
    const T = () => U(() => h(Rr(t))), C = () => U(() => h(new m("authorization_cancelled", "requesting sandbox was unloaded", !0))), H = () => new m("authorization_window_closed", "authorization window was closed", !0), L = (D) => {
      y = D, g = setInterval(() => {
        !D.closed || k || (k = setTimeout(() => U(() => h(H())), 2500));
      }, 500);
    }, P = (D) => {
      if (D.origin !== window.location.origin) return;
      const E = D.data;
      if (!(!E || E.id !== u || !Gr(E.build)) && (!y && n && E.type === "authorization-ready" && D.source && (O && clearTimeout(O), O = null, L(D.source)), D.source === y))
        if (E.type === "authorization-ready") {
          O && clearTimeout(O), O = null;
          try {
            y?.postMessage(
              {
                type: "authorization-request",
                build: ye,
                id: u,
                request: g6(a && !("kind" in e) ? { ...e, keepOpen: !0 } : e)
              },
              window.location.origin
            ), s?.();
          } catch (S) {
            U(() => h(S));
          }
        } else if (E.type === "authorization-approved")
          try {
            const S = v6(E.result, e);
            if (a && i) {
              const x = y, v = {
                id: u,
                target: x,
                isOpen: () => !x.closed,
                dismiss: () => {
                  try {
                    x.closed || x.postMessage({ type: "authorization-dismiss", build: ye, id: u }, window.location.origin);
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
        w = !0, b && clearTimeout(b), g && clearInterval(g), k && clearTimeout(k), O && clearTimeout(O), window.removeEventListener("message", P), window.removeEventListener("pagehide", C), t?.removeEventListener("abort", T);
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
      L(o), O = setTimeout(() => U(() => h(H())), Gp);
    } else if (n)
      O = setTimeout(() => U(() => h(H())), Gp);
    else {
      const D = window.open(b6(u), f, "popup,width=520,height=760");
      if (!D) {
        U(() => h(new m("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      D.focus(), L(D);
    }
    if (b = setTimeout(
      () => U(() => h(new m("authorization_window_timeout", "authorization window timed out", !0))),
      c ? Ir(c) : d ? Math.min(Ss, Wt(d.context)) : l ? Math.min(Ss, It(l.context)) : Ss
    ), t) {
      if (t.aborted) {
        T();
        return;
      }
      t.addEventListener("abort", T, { once: !0 });
    }
  });
}
function x6(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ue("context.minutes", { count: e / 60 }) : Ue("context.seconds", { count: e });
}
function wo(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: ke(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: ke(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: ke(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => ke(`${Z(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => ke(`${Z("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => ke(`${Z("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: ke(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: ke(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: x6(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => ke(`${o.name} · ${Z(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function bb(e) {
  return e instanceof m && e.code === "authorization_window_closed";
}
async function k6(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof m && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await Tt(async (c) => {
    const d = ho([c, n]);
    try {
      return await Tr(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !bb(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await Tt(async (a) => {
        const c = ho([a, n]);
        try {
          await Ft(
            { title: "reveal.openWindowTitle", subtitle: ke(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Tr(e, c.signal, void 0, { onPosted: o });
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
function E6(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function S6(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function vb(e, t) {
  return E6(e) ? !0 : S6(e) && ct(t).state === "locked";
}
async function A6(e, t = Me(), n) {
  await ag({ wrapMeta: e, currentRpId: Ot(), policy: t, abortSignal: n });
}
async function _6(e, t = Me()) {
  await Tt((n) => A6(e, t, n));
}
async function lu(e) {
  let t;
  try {
    await Za({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : ct(e.wrapMeta).state === "unlocked" && gt({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function I6(e, t) {
  if (ct(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await _6(e);
  }
  return await xo(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function xb(e) {
  const t = ct(e.bindRoot ? void 0 : e.wrapMeta).state, n = Me(), r = Gm({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Na(e.wrapMeta) : void 0;
    try {
      await lu({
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
      const u = await xo(
        async (f, p, h) => {
          const y = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await Za({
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
      throw !e.bindRoot && i && !l && ct().state === "unlocked" && gt({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && vb(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Ke(e, t) {
  if (e instanceof m) return e;
  if (Xy(e)) return new m("passkey_cancelled", "passkey-cancelled", !0);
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
function T6(e) {
  return ne(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function B6(e) {
  return gb(JSON.parse(new TextDecoder().decode(fe(e))));
}
function P6(e, t) {
  return nh("setup", e, wb(), { req: T6(t) });
}
function Kc(e) {
  const t = Jt(e);
  return {
    credentialId: Oe(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Ya(e) {
  return `${t6}${e}`;
}
function Xa(e) {
  return `${n6}${e}`;
}
function Qp(e) {
  try {
    localStorage.removeItem(Ya(e)), localStorage.removeItem(Xa(e));
  } catch {
  }
}
function $6(e, t) {
  try {
    localStorage.setItem(Ya(e), JSON.stringify({ build: ye, result: t })), localStorage.removeItem(Xa(e));
  } catch {
  }
}
function O6(e, t) {
  try {
    localStorage.setItem(
      Xa(e),
      JSON.stringify({ build: ye, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Ya(e));
  } catch {
  }
}
function kb(e) {
  if (window.self === window.top)
    return Tl({
      rpId: Ot(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = mb(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${pb}${t}`);
  let r = null;
  return Qp(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new m("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (y) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), Qp(t);
        try {
          r?.close();
        } catch {
        }
        y();
      }
    }, f = () => {
      let y = null, w = null;
      try {
        y = localStorage.getItem(Ya(t)), w = localStorage.getItem(Xa(t));
      } catch {
        return !1;
      }
      if (y) {
        try {
          const b = Jt(JSON.parse(y));
          if (!Gr(b.build)) throw new m("sandbox_build_mismatch");
          const g = Kc(b.result);
          u(() => i(g));
        } catch (b) {
          const g = b instanceof Error ? b.message : "stored setup result is invalid";
          u(() => o(new m("setup_storage_invalid", g)));
        }
        return !0;
      }
      if (w) {
        try {
          const b = Jt(JSON.parse(w));
          if (!Gr(b.build)) throw new m("sandbox_build_mismatch");
          u(
            () => o(new m(Oe(b.code, "code"), yb(b.message, "message"), !!b.retryable))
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
      !w || w.id !== t || !Gr(w.build) || (w.type === "setup-created" ? u(() => i(Kc(w.result))) : w.type === "setup-error" && u(() => o(new m(w.code, w.message, !!w.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new m("setup_window_timeout", "setup window timed out", !0)));
    }, r6), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new m("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (y) => {
      const w = y.data;
      !w || w.id !== t || !Gr(w.build) || (w.type === "setup-created" ? u(() => i(Kc(w.result))) : w.type === "setup-error" && u(() => o(new m(w.code, w.message, !!w.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(P6(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new m("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function Rr(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function ji(e) {
  if (e?.aborted) throw Rr(e);
}
function R6() {
  const e = window.navigator;
  return /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1;
}
function eh(e) {
  return R6() && Yy(e);
}
async function Eb(e, t, n, r, i = Me()) {
  const o = F2();
  let s, a;
  try {
    ji(r), s = (await za([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, ji(r), a = K2();
    const d = await q2(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    ji(r);
    let l = G2(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = X2(l, await Y2(a, e.rootMetadata, l)), ji(r));
    const u = Fy({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: Ok(e.vaultUserHandle),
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
function C6(e, t, n) {
  return Tt((r) => {
    const i = Eo(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = ht("setup.createPasskey"), s = la("setup.ready");
    return te(i.card, o), te(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (T) => {
        d || (d = !0, r.removeEventListener("abort", w), Ma(), T());
      }, h = (T) => {
        p(() => c(T));
      }, y = (T) => {
        d || (l = "create", u = null, J(o, "setup.createPasskey"), o.disabled = !1, J(s, T));
      }, w = () => {
        h(Rr(r));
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
          T = kb(e);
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
      }, k = (T) => {
        o.disabled = !0, J(s, "setup.passkeyPrompt"), Eb(e, t, T, r, n).then(
          (C) => p(() => a(C)),
          (C) => h(C)
        );
      }, O = () => {
        o.disabled = !0, J(s, "setup.passkeyPrompt");
        let T;
        try {
          T = Tl({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (C) {
          if (eh(C)) {
            g();
            return;
          }
          h(C);
          return;
        }
        T.then(
          (C) => k(C),
          (C) => {
            if (eh(C)) {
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
            k(u);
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
async function L6(e) {
  const t = gb(e);
  try {
    const n = Ot(), r = t.policy ?? Me(), i = window.self !== window.top ? await C6(t, n, r) : await Eb(t, n, await kb(t), void 0, r), o = t.policy ? El(r) : Me();
    return { ...i, policy: o };
  } catch (n) {
    throw Ke(n, "setup_failed");
  }
}
async function H6(e) {
  const t = f6(e);
  try {
    const n = Ot(), r = t.policy ?? Me(), i = await Tt(async (s) => {
      let a;
      if (await Ft(
        {
          title: "unlock.sessionTitle",
          subtitle: Ue("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await ag({ wrapMeta: t.wrapMeta, currentRpId: n, abortSignal: s, policy: r });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? El(r) : Me();
    return { ...i, policy: o };
  } catch (n) {
    throw Ke(n, "unlock_failed");
  }
}
async function U6(e) {
  const t = _E(e);
  t.wrapMeta && _l(t.wrapMeta);
  try {
    if (t.kind === "static" && !Me().parentValueSealAllowed)
      throw new m("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await I6(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await OI({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await RI({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: cd() }));
  } catch (n) {
    throw Ke(n, "seal_failed");
  }
}
async function N6(e, t) {
  try {
    const n = lb(e), r = t.takeAuthorizationWindow();
    if (!r) throw new m("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Na(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + db };
    try {
      const a = await Tt(async (c) => {
        const d = ho([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await Tr(s, d.signal, r);
          i.assertCurrent();
          const u = va(l, s);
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
    throw Ke(n, "seal_hd_failed");
  }
}
async function D6(e, t) {
  const n = _5(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = bn(u.material.envelope);
      if (!su(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Ll({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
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
        fa({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), ob(f);
    };
    return await xb({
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
        details: wo(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await ea(f, u)), mi(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: ke(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: wo(d),
        challenge: await Yp(a.map((p) => Ka(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await ea(f, u);
        p.assertCurrent(), l(h), mi(a);
        const y = [];
        try {
          for (const O of o)
            y.push(await Pr(O.sealed, u, vo(O.item.material.name, O.recordMetadata))), p.assertCurrent();
          l(h), await so(a), p.assertCurrent(), l(h);
          const w = r;
          r = void 0;
          const b = Me().strictApprovals, g = [];
          for (const [O, T] of o.entries()) {
            const C = T.item.field ?? n.defaultFieldLabel;
            g.push({
              ...C !== void 0 ? { label: C } : {},
              value: new TextDecoder().decode(y[O]),
              ...T.item.fieldType !== void 0 ? { fieldType: T.item.fieldType } : {},
              ...b ? { copyChallenge: await Yp(`reveal-copy:${T.item.context.requestId}:${T.item.material.name}`) } : {}
            });
          }
          const k = ct().expiresAt;
          await k6({ kind: "protected-display", name: n.secret, rows: g, wrapMeta: f, ...k !== void 0 ? { notAfter: k } : {} }, w, p.signal, () => {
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
    throw Ke(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function z6(e, t) {
  try {
    const n = kI(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new m("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: ke(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: ke(s.display ?? "") },
        details: wo(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || ir(r.signingContext)) {
      const s = !Me().strictApprovals;
      let a, c;
      try {
        if (ct().state !== "unlocked") {
          const d = Na(i);
          try {
            await lu({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: ke(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: Me(),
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
        return a?.assertCurrent(), await xo(async (d, l, u) => {
          const f = await Sp(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await Za({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), Ap(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => so([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await xb({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Sp(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Ap(n, s, a),
      beforeSuccess: () => so([r.context])
    });
  } catch (n) {
    throw Ke(n, "sign_failed");
  }
}
async function M6(e, t) {
  const n = p6(e);
  try {
    const i = bn(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = bn(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new m("invalid_payload", "approveRelease items must share one VMK context");
      if (!su(p.recordMetadata)) throw new m("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Zm(n.items), s = ct(i).state, a = Me(), c = Gm({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await lu({
        title: "release.title",
        subtitle: Ue("release.subtitle", { count: n.items.length }),
        details: wo(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, y;
      try {
        const w = await xo(
          async (b, g, k) => {
            const O = await LI({
              items: n.items,
              vmk: b,
              wrapMeta: g,
              consumeReplayIds: !1,
              onApprovalAccepted: (T) => {
                y = T;
              },
              confirm: (T) => !c.confirm || p ? Promise.resolve() : Za({
                title: "release.title",
                subtitle: Ue("release.subtitle", { count: n.items.length }),
                details: wo(T.display, T.recipient),
                challenge: T.challenge,
                label: "release.confirm",
                wrapMeta: g,
                passkey: f,
                abortSignal: k.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return k.assertCurrent(), O;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => so(n.items.map((b) => b.context), y)
          }
        );
        return h = !0, w;
      } catch (w) {
        throw d && !h && ct().state === "unlocked" && gt({ broadcast: !0, reason: "manual-lock" }), w;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && vb(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Ke(r, "approve_release_failed");
  }
}
async function K6(e, t) {
  let n;
  if (await Tt(async (r) => {
    er(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      er(e);
      const d = await Tr(i, r, c);
      if (d.kind !== "assertion") throw new m("authorization_result_invalid", "policy assertion is missing");
      n = Sd(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    er(e);
    const a = Jy(e);
    await Ft(
      a,
      r,
      (c) => di({
        uiShowPending: oi,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new m("authorization_result_invalid", "policy assertion is missing");
  return Sd(n, e);
}
async function F6(e, t) {
  try {
    const n = KI(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await K6(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Ke(n, "policy_authorization_failed");
  }
}
async function j6(e, t) {
  let n;
  if (await Tt(async (r) => {
    Wt(e);
    const i = { kind: "standard-reveal", context: e }, o = async (c) => {
      Wt(e);
      const d = await Tr(i, r, c);
      if (d.kind !== "assertion") throw new m("authorization_result_invalid", "standard reveal assertion is missing");
      n = Ad(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    Wt(e);
    const a = ng(e);
    await Ft(
      a,
      r,
      (c) => di({
        uiShowPending: oi,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new m("authorization_result_invalid", "standard reveal assertion is missing");
  return Ad(n, e);
}
async function V6(e, t) {
  try {
    const n = XI(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await j6(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Ke(n, "standard_reveal_authorization_failed");
  }
}
async function q6() {
  try {
    return await y5();
  } catch (e) {
    throw Ke(e, "standard_upgrade_begin_failed");
  }
}
async function W6(e, t, n, r) {
  Uc(e, t);
  let i;
  if (ct(n).state !== "unlocked") {
    const a = bo(n);
    if (a.length === 0) throw new Error("passkey-not-configured");
    if (a.length > 1) throw new Error("passkey-multiple-not-supported");
    const c = a[0];
    if (!c.credentialId || !t.factors.some((d) => d.credentialId === c.credentialId))
      throw new m("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    i = {
      credentialId: c.credentialId,
      prfSalt: ne(c.prfSalt)
    };
  }
  let o;
  if (await Tt(async (a) => {
    It(t), Uc(e, t);
    const c = {
      kind: "standard-upgrade",
      context: t,
      ...i ? { prfUnlock: i } : {}
    }, d = async (f) => {
      It(t), Uc(e, t);
      const p = await Tr(c, a, f);
      if (i) {
        if (p.kind !== "standard-upgrade-unlock")
          throw new m("authorization_result_invalid", "standard upgrade unlock assertion is missing");
        const h = Xi(p.assertion, t);
        await Ol({
          wrapMeta: n,
          currentRpId: Ot(),
          assertion: {
            prfOutput: fe(p.prfOutput),
            prfSalt: fe(p.prfSalt)
          },
          abortSignal: a
        }), o = h;
        return;
      }
      if (p.kind !== "assertion")
        throw new m("authorization_result_invalid", "standard upgrade assertion is missing");
      o = Xi(p.assertion, t);
    }, l = r.takeAuthorizationWindow();
    if (l) {
      await d(l);
      return;
    }
    It(t);
    const u = rg(t);
    await Ft(
      u,
      a,
      (f) => di({
        uiShowPending: oi,
        visibilityTarget: f,
        requireParentSurface: !0
      }),
      () => d()
    );
  }), !o) throw new m("authorization_result_invalid", "standard upgrade assertion is missing");
  const s = Xi(o, t);
  return g5(e, t), s;
}
async function G6(e, t) {
  try {
    const n = a5(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await W6(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ke(n, "standard_upgrade_authorization_failed");
  }
}
async function Z6(e) {
  const t = c5(e);
  try {
    return await xo(
      async (n, r) => m5({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw ib(t.upgradeSessionId), Ke(n, "standard_upgrade_complete_failed");
  }
}
function Y6(e) {
  const t = d5(e);
  return ib(t.upgradeSessionId), { cancelled: !0 };
}
async function X6(e) {
  const t = h6(e);
  try {
    const n = await Yk(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Ke(n, "delete_authz_failed");
  }
}
function J6() {
  const e = Bd();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Ga({ locale: t, theme: n });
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
    f = B6(u);
  } catch {
    d.disabled = !0, J(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${pb}${r}`), h = (y) => {
    const w = Ke(y, "setup_create_failed"), b = {
      type: "setup-error",
      build: ye,
      id: r,
      code: w.code,
      message: w.message,
      retryable: w.retryable
    };
    O6(r, w), p?.postMessage(b);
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
      y = Tl({
        rpId: Ot(),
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
      $6(r, w), p?.postMessage(b);
      try {
        window.opener?.postMessage(b, window.location.origin);
      } catch {
      }
      J(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function Q6() {
  const e = Bd();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Ga({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), J(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const g = window.opener;
    if (!g) return [];
    const k = [g];
    try {
      for (let O = 0; O < g.frames.length; O += 1) k.push(g.frames[O]);
    } catch {
    }
    return k;
  };
  let c = null;
  const d = (g) => {
    try {
      c?.postMessage(g, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = null, p = null;
  const h = setTimeout(() => J(s, "authorize.waitingLong"), i6), y = () => {
    if (!l)
      for (const g of u ? c ? [c] : [] : a())
        try {
          g.postMessage({ type: "authorization-ready", build: ye, id: r }, window.location.origin);
        } catch {
        }
  }, w = (g) => {
    if (l) return;
    l = !0, p && clearInterval(p), f && clearTimeout(f), clearTimeout(h), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const k = new AbortController(), O = u;
    if (!(!O || ("kind" in g ? g.kind === "protected-display" : g.passkey === "none" && !g.keepOpen))) {
      d({ type: "authorization-error", build: ye, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const C = !O && !("kind" in g) && g.keepOpen === !0;
    C || window.removeEventListener("message", b);
    const H = (E) => {
      const S = Ke(E, E instanceof Error && E.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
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
          } catch (x) {
            H(x);
          }
        },
        H
      );
    }, P = () => {
      u = !0, l = !1;
      const E = Eo("authorize.continuingTitle", "kind" in g ? ke("") : g.prompt.subtitle);
      E.body.classList.add("waiting"), J(E.body, "authorize.continuing"), f = setTimeout(() => {
        l = !0, p && clearInterval(p), window.removeEventListener("message", b), E.body.classList.remove("waiting"), J(E.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), s6);
      }, o6), y(), p = setInterval(y, 500);
    };
    if ("kind" in g && g.kind === "protected-display") {
      const E = Math.min(Date.now() + Ss, g.notAfter ?? Number.POSITIVE_INFINITY);
      if (E <= Date.now()) {
        H(new m("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const S = () => k.abort(new m("authorization_window_timeout", "secure window display expired", !0)), x = () => {
        Date.now() >= E && S();
      }, v = () => k.abort(new m("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(S, Math.max(0, E - Date.now()));
      window.addEventListener("pagehide", v, { once: !0 });
      for (const A of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(A, x);
      const B = L5({
        name: g.name,
        abortSignal: k.signal,
        rows: g.rows.map((A) => {
          const I = A.copyChallenge;
          return {
            label: A.label,
            value: new TextEncoder().encode(A.value),
            ...A.fieldType !== void 0 ? { fieldType: A.fieldType } : {},
            ...I ? {
              prepareCopy: async ($) => {
                await Xp({ wrapMeta: g.wrapMeta, challenge: I, abortSignals: [$, k.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", v);
        for (const A of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(A, x);
      });
      L(B, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in g) {
      if (g.kind === "protected-hd-wallet") {
        let x;
        const v = () => k.abort(new m("authorization_cancelled", "protected HD window closed", !0)), _ = setTimeout(() => k.abort(new m("authorization_window_timeout", "protected HD window expired", !0)), Ir(g));
        window.addEventListener("pagehide", v, { once: !0 });
        const B = N5(g, k.signal, e6).then((A) => {
          x = A;
        }).catch((A) => {
          throw Xy(A) || A instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(A.message) ? new m("authorization_cancelled", "protected HD operation cancelled", !0) : A;
        }).finally(() => {
          clearTimeout(_), window.removeEventListener("pagehide", v);
        });
        L(B, () => {
          if (k.signal.aborted) throw Rr(k.signal);
          if (Ir(g), !x) throw new m("authorization_result_invalid", "protected HD result is missing");
          return x;
        });
        return;
      }
      if (g.kind === "standard-reveal") {
        let x;
        try {
          x = Wt(g.context);
        } catch (I) {
          H(I);
          return;
        }
        let v;
        const _ = ng(g.context, { hideCancel: window.self === window.top }), B = () => k.abort(new m("authorization_window_closed", "authorization window closed", !0)), A = setTimeout(
          () => k.abort(new m("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          x
        );
        window.addEventListener("pagehide", B, { once: !0 }), L(
          Ft(
            _,
            k.signal,
            (I) => di({
              uiShowPending: oi,
              visibilityTarget: I,
              requireParentSurface: !0
            }),
            async () => {
              Wt(g.context), v = await QI(g.context, k.signal);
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
        let x;
        try {
          x = It(g.context);
        } catch (I) {
          H(I);
          return;
        }
        let v;
        const _ = rg(g.context, { hideCancel: window.self === window.top }), B = () => k.abort(new m("authorization_window_closed", "authorization window closed", !0)), A = setTimeout(
          () => k.abort(new m("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          x
        );
        window.addEventListener("pagehide", B, { once: !0 }), L(
          Ft(
            _,
            k.signal,
            (I) => di({
              uiShowPending: oi,
              visibilityTarget: I,
              requireParentSurface: !0
            }),
            async () => {
              It(g.context), v = await f5(g.context, k.signal, g.prfUnlock);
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
        er(g.context);
      } catch (x) {
        H(x);
        return;
      }
      let E;
      const S = Jy(g.context);
      L(
        Ft(
          S,
          k.signal,
          (x) => di({
            uiShowPending: oi,
            visibilityTarget: x,
            requireParentSurface: !0
          }),
          async () => {
            er(g.context), E = await jI(g.context, k.signal);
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
        await Xp({
          wrapMeta: g.wrapMeta,
          challenge: g.prompt.challenge,
          abortSignals: [k.signal]
        });
        return;
      }
      const E = await za(bo(g.wrapMeta), Ot(), k.signal);
      U = {
        kind: "unlock",
        prfOutput: ne(E.prfOutput),
        prfSalt: ne(E.prfSalt)
      }, E.prfOutput.fill(0);
    };
    L(Ft(Wm(g.prompt), k.signal, void 0, D), () => U);
  }, b = (g) => {
    if (g.origin !== window.location.origin) return;
    const k = g.data;
    if (!k || k.id !== r || !Gr(k.build)) return;
    if (k.type === "authorization-dismiss") {
      u && !l && g.source === c && window.close();
      return;
    }
    if (k.type !== "authorization-request" || l) return;
    const O = u ? g.source === c ? c : void 0 : a().find((T) => T === g.source);
    if (O) {
      c = O;
      try {
        w(m6(k.request));
      } catch (T) {
        const C = Ke(T, "authorization_request_invalid");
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
function e8() {
  if (window.self !== window.top || Bd().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && J(e, "sandbox.intro");
}
Be.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new m("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== ye.buildHash)
    throw new m("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = c6(t.appearance);
  r && Ga(r);
  const i = Zp ? Me() : El(t.policy === void 0 ? void 0 : kl(t.policy));
  return Zp = !0, {
    accepted: !0,
    channel: dr,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: ye,
    policy: i
  };
});
Be.register("set-appearance", (e) => (Ga(hb(e)), { accepted: !0 }));
Be.register("status", (e) => {
  const t = u6(e);
  try {
    t.wrapMeta && ct(t.wrapMeta);
    const n = ct(), r = Me();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Ke(n, "invalid_wrap_meta");
  }
});
Be.register("setup", L6);
Be.register("unlock", H6);
Be.register("lock", () => (rb(), { ...gt({ broadcast: !0, reason: "manual-lock" }), policy: Me() }));
Be.register("seal", U6);
Be.register("sealHdWallet", N6);
Be.register("reveal", D6);
Be.register("sign", z6);
Be.register("approveRelease", M6);
Be.register("deleteAuthzAssertion", X6);
Be.register("authorizeSigningPolicyDowngrade", F6);
Be.register("authorizeStandardReveal", V6);
Be.register("beginStandardUpgrade", q6);
Be.register("authorizeStandardUpgrade", G6);
Be.register("completeStandardUpgrade", Z6);
Be.register("cancelStandardUpgrade", Y6);
Pk((e) => Be.emit("vault.state", e));
yE((e) => Be.emit(e));
await Rb();
Be.start();
window.addEventListener("pagehide", () => {
  rb(), Dk();
});
J6();
Q6();
e8();
window.self !== window.top && document.body.classList.add("embedded");
const Sb = globalThis.crypto, t8 = { webcrypto: Sb }, Ab = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: t8,
  webcrypto: Sb
}, Symbol.toStringTag, { value: "Module" }));
