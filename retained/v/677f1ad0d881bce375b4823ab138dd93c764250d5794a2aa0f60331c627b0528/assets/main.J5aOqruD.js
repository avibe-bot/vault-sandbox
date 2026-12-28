const Cr = "avibe.vault.crypto";
const Re = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "677f1ad0d881bce375b4823ab138dd93c764250d5794a2aa0f60331c627b0528"
};
function _w(e) {
  if (!sd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function Ap(e) {
  if (!sd(e)) return;
  const t = _w(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function Ep(e) {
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
    const o = Ep(t);
    super(o ?? n ?? t), this.code = t, this.retryable = r, o && (this.diagnostics = Ap(i));
  }
  toPayload() {
    const t = Ep(this.code), n = t ? Ap(this.diagnostics) : void 0;
    return { code: this.code, message: t ?? this.message, retryable: this.retryable, ...n ? { diagnostics: n } : {} };
  }
}
function Ip(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Rx(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Cr && t.version === 2 && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Bx = /^[A-Za-z0-9_-]{16,128}$/;
function sd(e) {
  return typeof e == "object" && e !== null;
}
function Cx(e) {
  return sd(e) ? e.channel === Cr && e.version === 2 && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class $x {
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
        channel: Cr,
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
      channel: Cr,
      version: 2,
      build: Re,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Ip(t.origin)) return;
    if (Cx(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Rx(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Bx.test(n.authorizationWindow))) {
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
        channel: Cr,
        version: 2,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof g ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Cr, version: 2, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !sd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Ip(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Cr, version: 2, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function _u() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function Aw(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return Re.buildHash !== "dev" && (i.pathname = `/v/${Re.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function Ji(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === Re.buildHash && t.sandboxVersion === Re.sandboxVersion;
}
async function Ux() {
  if (Re.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${Re.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${Re.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (d) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
class dn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class wn extends dn {
}
class Ga extends dn {
}
class ca extends dn {
}
class Hx extends dn {
}
class Lx extends dn {
}
class zx extends dn {
}
class Nx extends dn {
}
class Mx extends dn {
}
class Dx extends dn {
}
class Kx extends dn {
}
class Au extends dn {
}
const Fx = {}, Ew = jx(globalThis, Fx);
function jx(e, t) {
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
async function Vx() {
  if (Ew !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ix);
    return e.subtle;
  } catch (e) {
    throw new Au(e);
  }
}
class Eu {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await Vx());
  }
}
const pr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Pp = {
  DhkemX25519HkdfSha256: 32
}, Iw = {
  HkdfSha256: 1
}, Iu = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, lc = 8192, Wx = 268435456, Tp = 32, ht = /* @__PURE__ */ new Uint8Array(0), gn = 0n, zi = 1n, da = 2n, qx = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Op = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Za(e) {
  return new Uint8Array(Ee(e));
}
function Ee(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class Gx extends Eu {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Iw.HkdfSha256
    }), Object.defineProperty(this, "hashSize", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: 0
    }), Object.defineProperty(this, "_suiteId", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: ht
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
    return r.set(Op, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Op, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ee(t);
    if (r.byteLength !== this.hashSize)
      throw new wn("The salt length must be the same as the hashSize");
    const i = Ee(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Ee(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = ht;
    const d = Za(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Ee(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Ee(t),
      info: Ee(r)
    }, s, i * 8);
  }
  async labeledExtract(t, n, r) {
    return await this.extract(t, this.buildLabeledIkm(n, r));
  }
  async labeledExpand(t, n, r, i) {
    return await this.expand(t, this.buildLabeledInfo(n, r, i), i);
  }
  _checkInit() {
    if (this._suiteId === ht)
      throw new Error("Not initialized. Call init()");
  }
}
class Pw extends Gx {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Iw.HkdfSha256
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
const Fo = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function ss(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function la(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function Rp(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function Zx() {
  if (typeof Ew < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ix);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function Yx(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const Xx = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), Jx = /* @__PURE__ */ new Uint8Array([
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
function Qx(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class e1 {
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
    const i = new Uint8Array(qx);
    i.set(ss(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Ee(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Ee(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Ee(t);
    if (n.byteLength > lc)
      throw new wn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Fo(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Fo(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = la(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = la(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Fo(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = Qx(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Hx(o);
    }
  }
  async decap(t) {
    const n = Ee(t.enc), r = await this._prim.deserializePublicKey(n), i = Fo(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Fo(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = la(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = la(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Lx(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(Xx, t), i = this._kdf.buildLabeledInfo(Jx, n, this.secretSize);
    return await this._kdf.extractAndExpand(ht, r, i, this.secretSize);
  }
}
const ua = ["deriveBits"], t1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), n1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class Ni {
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
class r1 {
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
      return Promise.reject(new Ga(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Ee(t), !0);
    } catch (n) {
      throw new ca(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new Ga(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Ee(t), !1);
    } catch (n) {
      throw new ca(n);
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
      throw new ca(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Ni(this._algName, t, "private", ua);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Au(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Ee(t), r = await this._hkdf.labeledExtract(ht.buffer, t1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, n1, ht, this._nSk), o = new Ni(this._algName, new Uint8Array(i), "private", ua);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Kx(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Ni(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new ca(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new Ga(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Ni(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : ua));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Ni(this._algName, Rp(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Ni(this._algName, Rp(t.d), "private", ua)));
    });
  }
}
const i1 = ["encrypt", "decrypt"];
function o1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ks(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Xn(e, t, n = "") {
  const r = o1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function uc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function s1(e, t) {
  Xn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function a1(e) {
  if (typeof e == "bigint") {
    if (!Ya(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    ks(e);
  return e;
}
function fc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const c1 = /* @__PURE__ */ new Uint32Array([287454020]), d1 = /* @__PURE__ */ new Uint8Array(c1.buffer);
d1[0];
function Ld(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function un(e, t) {
  return e << 32 - t | e >>> t;
}
const Tw = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", l1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), u1 = [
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
function f1(e) {
  if (Xn(e), Tw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += l1[e[n]];
  return t;
}
const Un = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Tl(e) {
  if (e >= Un._0 && e <= Un._9)
    return e - Un._0;
  if (e >= Un.A && e <= Un.F)
    return e - (Un.A - 10);
  if (e >= Un.a && e <= Un.f)
    return e - (Un.a - 10);
}
function p1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Tw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Tl(e.charCodeAt(o)), a = Tl(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function h1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = gn;
  for (let n = 0; n < e.length; n++) {
    const r = Tl(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | u1[r];
  }
  return t;
}
function y1(e) {
  ks(e, "numberToBigint");
  let t = e, n = gn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Bp(e) {
  return h1(f1(Ol(Xn(e)).reverse()));
}
function w1(e, t) {
  ks(t), e = a1(e);
  const n = p1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function g1(e, t) {
  return w1(e, t).reverse();
}
function Ol(e) {
  return Uint8Array.from(e);
}
function Ya(e) {
  return typeof e == "bigint" && gn <= e;
}
function m1(e, t, n) {
  return Ya(e) && Ya(t) && Ya(n) && t <= e && e < n;
}
function Cp(e, t, n, r) {
  if (!m1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function b1(e, t = {}, n = {}) {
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
async function v1(e = 32) {
  const t = await Zx(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function x1(e) {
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
function k1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  ks(e.outputLen), ks(e.blockLen);
}
function S1(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Ow = class {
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
    }), k1(t), Xn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), fc(i);
  }
  update(t) {
    return uc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    uc(this), Xn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Rw = (e, t, n) => new Ow(e, t).update(n).digest();
Rw.create = (e, t) => new Ow(e, t);
function _1(e, t, n) {
  return e & t ^ ~e & n;
}
function A1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let E1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ld(this.buffer);
  }
  update(t) {
    uc(this), Xn(t);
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
    uc(this), s1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, fc(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, y1(this.length * 8), o), this.process(r, 0);
    const a = Ld(t), c = this.outputLen;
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
const hr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), I1 = /* @__PURE__ */ Uint32Array.from([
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
]), yr = /* @__PURE__ */ new Uint32Array(64);
let P1 = class extends E1 {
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
      yr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = yr[u - 15], p = yr[u - 2], h = un(f, 7) ^ un(f, 18) ^ f >>> 3, w = un(p, 17) ^ un(p, 19) ^ p >>> 10;
      yr[u] = w + yr[u - 7] + h + yr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = un(a, 6) ^ un(a, 11) ^ un(a, 25), p = l + f + _1(a, c, d) + I1[u] + yr[u] | 0, w = (un(r, 2) ^ un(r, 13) ^ un(r, 22)) + A1(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    fc(yr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), fc(this.buffer);
  }
}, T1 = class extends P1 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hr[7] | 0
    });
  }
};
const O1 = /* @__PURE__ */ S1(
  () => new T1(),
  /* @__PURE__ */ x1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Bw(e, t) {
  const n = e % t;
  return n >= gn ? n : t + n;
}
function Wt(e, t, n) {
  let r = e;
  for (; t-- > gn; )
    r *= r, r %= n;
  return r;
}
function R1(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function B1(e) {
  return b1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function C1(e) {
  const t = B1(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || v1, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? da ** 254n : da ** 447n, h = a ? 8n * da ** 251n - zi : 4n * da ** 445n - zi, w = p + h + zi, y = (S) => Bw(S, n), m = v(u);
  function v(S) {
    return g1(y(S), l);
  }
  function k(S) {
    const b = Ol(Xn(S, l, "uCoordinate"));
    return a && (b[31] &= 127), y(Bp(b));
  }
  function x(S) {
    return Bp(i(Ol(Xn(S, l, "scalar"))));
  }
  function A(S, b) {
    const P = z(k(b), x(S));
    if (P === gn)
      throw new Error("invalid private or public key received");
    return v(P);
  }
  function $(S) {
    return A(S, m);
  }
  const H = $, L = A;
  function R(S, b, P) {
    const T = y(S * (b - P));
    return b = y(b - T), P = y(P + T), { x_2: b, x_3: P };
  }
  function z(S, b) {
    Cp("u", S, gn, n), Cp("scalar", b, p, w);
    const P = b, T = S;
    let _ = zi, O = gn, B = S, C = zi, U = gn;
    for (let N = d - 1n; N >= gn; N--) {
      const F = P >> N & zi;
      U ^= F, { x_2: _, x_3: B } = R(U, _, B), { x_2: O, x_3: C } = R(U, O, C), U = F;
      const W = _ + O, Z = y(W * W), j = _ - O, Y = y(j * j), X = Z - Y, pe = B + C, fe = B - C, Ne = y(fe * W), vt = y(pe * j), lr = Ne + vt, Li = Ne - vt;
      B = y(lr * lr), C = y(T * y(Li * Li)), _ = y(Z * Y), O = y(X * (Z + y(f * X)));
    }
    ({ x_2: _, x_3: B } = R(U, _, B)), { x_2: O, x_3: C } = R(U, O, C);
    const M = o(O);
    return y(_ * M);
  }
  const K = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, E = async (S) => (S === void 0 && (S = await c(l)), Xn(S, K.seed, "seed"), S), I = { randomSecretKey: E };
  return Object.freeze({
    keygen: R1(E, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: A,
    scalarMultBase: $,
    utils: I,
    GuBytes: m.slice(),
    lengths: K
  });
}
class $1 extends Eu {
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
    }), this._rawKey = Ee(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Ee(t),
      additionalData: Ee(r)
    };
    return await this._api.encrypt(i, this._key, Ee(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Ee(t),
      additionalData: Ee(r)
    };
    return await this._api.decrypt(i, this._key, Ee(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, i1);
  }
}
class U1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Iu.Aes128Gcm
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
    return new $1(t);
  }
}
class H1 extends U1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Iu.Aes256Gcm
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
function $p() {
  return new Promise((e, t) => {
    t(new Au("Not supported"));
  });
}
const L1 = new Uint8Array([115, 101, 99]);
class Pu {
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
    return await $p();
  }
  async open(t, n) {
    return await $p();
  }
  async export(t, n) {
    const r = Ee(t);
    if (r.byteLength > lc)
      throw new wn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, L1, new Uint8Array(r), n);
    } catch (i) {
      throw new zx(i);
    }
  }
}
class z1 extends Pu {
}
class N1 extends Pu {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Cw extends Pu {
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
    const n = ss(t.seq, t.baseNonce.byteLength);
    return Yx(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Dx("Message limit reached");
    t.seq += 1;
  }
}
var M1 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, D1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Xa;
class $w {
  constructor() {
    Xa.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = M1(this, Xa, "f");
    return D1(this, Xa, n, "f"), await r, t;
  }
}
Xa = /* @__PURE__ */ new WeakMap();
var Up = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, K1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Jo;
class F1 extends Cw {
  constructor() {
    super(...arguments), Jo.set(this, void 0);
  }
  async open(t, n = ht.buffer) {
    K1(this, Jo, Up(this, Jo, "f") ?? new $w(), "f");
    const r = await Up(this, Jo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Ee(t), Ee(n));
    } catch (o) {
      throw new Mx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Jo = /* @__PURE__ */ new WeakMap();
var Hp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, j1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Qo;
class V1 extends Cw {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), Qo.set(this, void 0), this.enc = i;
  }
  async seal(t, n = ht.buffer) {
    j1(this, Qo, Hp(this, Qo, "f") ?? new $w(), "f");
    const r = await Hp(this, Qo, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Ee(t), Ee(n));
    } catch (o) {
      throw new Nx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
Qo = /* @__PURE__ */ new WeakMap();
const W1 = new Uint8Array([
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
]), q1 = new Uint8Array([101, 120, 112]), G1 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), Z1 = new Uint8Array([107, 101, 121]), Y1 = new Uint8Array([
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
]), X1 = new Uint8Array([115, 101, 99, 114, 101, 116]), J1 = new Uint8Array([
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
class Q1 extends Eu {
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
      throw new wn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new wn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new wn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(J1), this._suiteId.set(ss(this._kem.id, 2), 4), this._suiteId.set(ss(this._kdf.id, 2), 6), this._suiteId.set(ss(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? pr.AuthPsk : pr.Psk : r = t.senderKey !== void 0 ? pr.Auth : pr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? pr.AuthPsk : pr.Psk : r = t.senderPublicKey !== void 0 ? pr.Auth : pr.Base, await this._keyScheduleR(r, n, t);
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
  async seal(t, n, r = ht.buffer) {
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
  async open(t, n, r = ht.buffer) {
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
    const i = r.psk === void 0 ? ht : Za(r.psk.id), o = await this._kdf.labeledExtract(ht, Y1, i), s = r.info === void 0 ? ht : Za(r.info), a = await this._kdf.labeledExtract(ht, G1, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? ht : Za(r.psk.key), l = this._kdf.buildLabeledIkm(X1, d), u = this._kdf.buildLabeledInfo(q1, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === Iu.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(Z1, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(W1, c, this._aead.nonceSize), y = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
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
    return o.key === void 0 ? new N1(this._api, this._kdf, o.exporterSecret, r) : new V1(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new z1(this._api, this._kdf, i.exporterSecret) : new F1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > Wx)
      throw new wn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Tp)
        throw new wn(`PSK must have at least ${Tp} bytes`);
      if (t.psk.key.byteLength > lc)
        throw new wn("Too long psk.key");
      if (t.psk.id.byteLength > lc)
        throw new wn("Too long psk.id");
    }
  }
}
class ek extends Q1 {
}
let tk = class extends Pw {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const nk = 1n, Lp = 2n, rk = 3n, ik = 5n, Uw = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function ok(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Uw, a = e * e % o * e % o, c = Wt(a, Lp, o) * a % o, d = Wt(c, nk, o) * e % o, l = Wt(d, ik, o) * d % o, u = Wt(l, t, o) * l % o, f = Wt(u, n, o) * u % o, p = Wt(f, r, o) * f % o, h = Wt(p, i, o) * p % o, w = Wt(h, i, o) * p % o, y = Wt(w, t, o) * l % o;
  return { pow_p_5_8: Wt(y, Lp, o) * e % o, b2: a };
}
function sk(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const ak = /* @__PURE__ */ (() => {
  const e = Uw;
  return C1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = ok(t);
      return Bw(Wt(n, rk, e) * r, e);
    },
    adjustScalarBytes: sk
  });
})();
class ck extends Pw {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Ee(t), i = Ee(n);
    if (r.byteLength !== this.hashSize)
      return Rw(O1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class dk extends r1 {
  constructor(t) {
    super("X25519", 32, ak, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new Ga(r));
    }
  }
}
class lk extends e1 {
  constructor() {
    const t = new ck();
    super(Pp.DhkemX25519HkdfSha256, new dk(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Pp.DhkemX25519HkdfSha256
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
function Hw(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Pn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Tn(e, t, n = "") {
  const r = Hw(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Lw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Pn(e.outputLen), Pn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function po(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function Tu(e, t) {
  Tn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function uk(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function On(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function zd(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function fn(e, t) {
  return e << 32 - t | e >>> t;
}
function fa(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const fk = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function pk(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function hk(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = pk(e[t]);
  return e;
}
const zp = fk ? (e) => e : hk, zw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", yk = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ou(e) {
  if (Tn(e), zw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += yk[e[n]];
  return t;
}
const Hn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Np(e) {
  if (e >= Hn._0 && e <= Hn._9)
    return e - Hn._0;
  if (e >= Hn.A && e <= Hn.F)
    return e - (Hn.A - 10);
  if (e >= Hn.a && e <= Hn.f)
    return e - (Hn.a - 10);
}
function Ru(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (zw)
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
    const s = Np(e.charCodeAt(o)), a = Np(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function wk(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Tn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function ad(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Bu(e = 32) {
  Pn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Nw = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
function gk(e, t, n) {
  return e & t ^ ~e & n;
}
function mk(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Cu = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = zd(this.buffer);
  }
  update(t) {
    po(this), Tn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = zd(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    po(this), Tu(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, On(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = zd(t), c = this.outputLen;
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
const wr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), ot = /* @__PURE__ */ Uint32Array.from([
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
]), pa = /* @__PURE__ */ BigInt(2 ** 32 - 1), Mp = /* @__PURE__ */ BigInt(32);
function bk(e, t = !1) {
  return t ? { h: Number(e & pa), l: Number(e >> Mp & pa) } : { h: Number(e >> Mp & pa) | 0, l: Number(e & pa) | 0 };
}
function Mw(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = bk(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Dp = (e, t, n) => e >>> n, Kp = (e, t, n) => e << 32 - n | t >>> n, Mi = (e, t, n) => e >>> n | t << 32 - n, Di = (e, t, n) => e << 32 - n | t >>> n, ha = (e, t, n) => e << 64 - n | t >>> n - 32, ya = (e, t, n) => e >>> n - 32 | t << 64 - n, vk = (e, t, n) => e << n | t >>> 32 - n, xk = (e, t, n) => t << n | e >>> 32 - n, kk = (e, t, n) => t << n - 32 | e >>> 64 - n, Sk = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Ln(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const _k = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), Ak = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, Ek = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), Ik = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, Pk = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), Tk = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, Ok = /* @__PURE__ */ Uint32Array.from([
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
class Rk extends Cu {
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
      gr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = gr[u - 15], p = gr[u - 2], h = fn(f, 7) ^ fn(f, 18) ^ f >>> 3, w = fn(p, 17) ^ fn(p, 19) ^ p >>> 10;
      gr[u] = w + gr[u - 7] + h + gr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = fn(a, 6) ^ fn(a, 11) ^ fn(a, 25), p = l + f + gk(a, c, d) + Ok[u] + gr[u] | 0, w = (fn(r, 2) ^ fn(r, 13) ^ fn(r, 22)) + mk(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    On(gr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), On(this.buffer);
  }
}
class Bk extends Rk {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = wr[0] | 0;
  B = wr[1] | 0;
  C = wr[2] | 0;
  D = wr[3] | 0;
  E = wr[4] | 0;
  F = wr[5] | 0;
  G = wr[6] | 0;
  H = wr[7] | 0;
  constructor() {
    super(32);
  }
}
const Dw = Mw([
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
].map((e) => BigInt(e))), Ck = Dw[0], $k = Dw[1], mr = /* @__PURE__ */ new Uint32Array(80), br = /* @__PURE__ */ new Uint32Array(80);
class Uk extends Cu {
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
      mr[k] = t.getUint32(n), br[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = mr[k - 15] | 0, A = br[k - 15] | 0, $ = Mi(x, A, 1) ^ Mi(x, A, 8) ^ Dp(x, A, 7), H = Di(x, A, 1) ^ Di(x, A, 8) ^ Kp(x, A, 7), L = mr[k - 2] | 0, R = br[k - 2] | 0, z = Mi(L, R, 19) ^ ha(L, R, 61) ^ Dp(L, R, 6), K = Di(L, R, 19) ^ ya(L, R, 61) ^ Kp(L, R, 6), E = Ek(H, K, br[k - 7], br[k - 16]), I = Ik(E, $, z, mr[k - 7], mr[k - 16]);
      mr[k] = I | 0, br[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = Mi(u, f, 14) ^ Mi(u, f, 18) ^ ha(u, f, 41), A = Di(u, f, 14) ^ Di(u, f, 18) ^ ya(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = Pk(v, A, H, $k[k], br[k]), R = Tk(L, m, x, $, Ck[k], mr[k]), z = L | 0, K = Mi(r, i, 28) ^ ha(r, i, 34) ^ ha(r, i, 39), E = Di(r, i, 28) ^ ya(r, i, 34) ^ ya(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Ln(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = _k(z, E, S);
      r = Ak(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = Ln(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Ln(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Ln(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Ln(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Ln(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Ln(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Ln(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Ln(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    On(mr, br);
  }
  destroy() {
    this.destroyed = !0, On(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class Hk extends Uk {
  Ah = ot[0] | 0;
  Al = ot[1] | 0;
  Bh = ot[2] | 0;
  Bl = ot[3] | 0;
  Ch = ot[4] | 0;
  Cl = ot[5] | 0;
  Dh = ot[6] | 0;
  Dl = ot[7] | 0;
  Eh = ot[8] | 0;
  El = ot[9] | 0;
  Fh = ot[10] | 0;
  Fl = ot[11] | 0;
  Gh = ot[12] | 0;
  Gl = ot[13] | 0;
  Hh = ot[14] | 0;
  Hl = ot[15] | 0;
  constructor() {
    super(64);
  }
}
const oe = /* @__PURE__ */ ad(
  () => new Bk(),
  /* @__PURE__ */ Nw(1)
), Rl = /* @__PURE__ */ ad(
  () => new Hk(),
  /* @__PURE__ */ Nw(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ge = (e, t, n) => Tn(e, t, n), Kw = Pn, G = Ou, Lt = (...e) => wk(...e), Le = (e) => Ru(e), $u = Hw, Uu = (e) => Bu(e), pc = /* @__PURE__ */ BigInt(0), Bl = /* @__PURE__ */ BigInt(1);
function Wr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Hu(e) {
  if (typeof e == "bigint") {
    if (!Ja(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Kw(e);
  return e;
}
function hc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function wa(e) {
  const t = Hu(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Fw(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? pc : BigInt("0x" + e);
}
function qs(e) {
  return Fw(Ou(e));
}
function ho(e) {
  return Fw(Ou(Cl(Tn(e)).reverse()));
}
function Lu(e, t) {
  if (Pn(t), t === 0)
    throw new RangeError("zero length");
  e = Hu(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return Ru(n.padStart(t * 2, "0"));
}
function jw(e, t) {
  return Lu(e, t).reverse();
}
function se(e, t) {
  if (e = ge(e), t = ge(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Cl(e) {
  return Uint8Array.from(ge(e));
}
function Lk(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Ja = (e) => typeof e == "bigint" && pc <= e;
function zk(e, t, n) {
  return Ja(e) && Ja(t) && Ja(n) && t <= e && e < n;
}
function yc(e, t, n, r) {
  if (!zk(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function zu(e) {
  if (e < pc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > pc; e >>= Bl, t += 1)
    ;
  return t;
}
const Nu = (e) => (Bl << BigInt(e)) - Bl;
function Nk(e, t, n) {
  if (Pn(e, "hashLen"), Pn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (y) => new Uint8Array(y), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...y) => n(d, Lt(c, ...y)), p = (y = i) => {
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
    return Lt(...m);
  };
  return (y, m) => {
    u(), p(y);
    let v;
    for (; (v = m(h())) === void 0; )
      p();
    return u(), v;
  };
}
function Bo(e, t = {}, n = {}) {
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
const Fp = () => {
  throw new Error("not implemented");
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ut = /* @__PURE__ */ BigInt(0), Ke = /* @__PURE__ */ BigInt(1), si = /* @__PURE__ */ BigInt(2), Vw = /* @__PURE__ */ BigInt(3), Ww = /* @__PURE__ */ BigInt(4), qw = /* @__PURE__ */ BigInt(5), Mk = /* @__PURE__ */ BigInt(7), Gw = /* @__PURE__ */ BigInt(8), Dk = /* @__PURE__ */ BigInt(9), Zw = /* @__PURE__ */ BigInt(16);
function Ve(e, t) {
  if (t <= ut)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= ut ? n : t + n;
}
function Ue(e, t, n) {
  if (t < ut)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > ut; )
    r *= r, r %= n;
  return r;
}
function jp(e, t) {
  if (e === ut)
    throw new Error("invert: expected non-zero number");
  if (t <= ut)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Ve(e, t), r = t, i = ut, o = Ke;
  for (; n !== ut; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Ke)
    throw new Error("invert: does not exist");
  return Ve(i, t);
}
function Mu(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Yw(e, t) {
  const n = e, r = (n.ORDER + Ke) / Ww, i = n.pow(t, r);
  return Mu(n, i, t), i;
}
function Kk(e, t) {
  const n = e, r = (n.ORDER - qw) / Gw, i = n.mul(t, si), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, si), o), c = n.mul(s, n.sub(a, n.ONE));
  return Mu(n, c, t), c;
}
function Fk(e) {
  const t = cd(e), n = Xw(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Mk) / Zw;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, w);
    const y = d.eql(d.sqr(u), c), m = d.cmov(l, u, y);
    return Mu(d, m, c), m;
  });
}
function Xw(e) {
  if (e < Vw)
    throw new Error("sqrt is not defined for small field");
  let t = e - Ke, n = 0;
  for (; t % si === ut; )
    t /= si, n++;
  let r = si;
  const i = cd(e);
  for (; Vp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Yw;
  let o = i.pow(r, t);
  const s = (t + Ke) / si;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Vp(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, s);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, y = l.sqr(p);
      for (; !l.eql(y, l.ONE); )
        if (w++, y = l.sqr(y), w === u)
          throw new Error("Cannot find square root");
      const m = Ke << BigInt(u - w - 1), v = l.pow(f, m);
      u = w, f = l.sqr(v), p = l.mul(p, f), h = l.mul(h, v);
    }
    return h;
  };
}
function jk(e) {
  return e % Ww === Vw ? Yw : e % Gw === qw ? Kk : e % Zw === Dk ? Fk(e) : Xw(e);
}
const ti = (e, t) => (Ve(e, t) & Ke) === Ke, Vk = [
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
function Wk(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = Vk.reduce((r, i) => (r[i] = "function", r), t);
  if (Bo(e, n), hc(e.BYTES, "BYTES"), hc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Ke)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function qk(e, t, n) {
  const r = e;
  if (n < ut)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === ut)
    return r.ONE;
  if (n === Ke)
    return t;
  let i = r.ONE, o = t;
  for (; n > ut; )
    n & Ke && (i = r.mul(i, o)), o = r.sqr(o), n >>= Ke;
  return i;
}
function Jw(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Vp(e, t) {
  const n = e, r = (n.ORDER - Ke) / si, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function Gk(e, t) {
  if (t !== void 0 && Kw(t), e <= ut)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = zu(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Wp = /* @__PURE__ */ new WeakMap();
class Qw {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = ut;
  ONE = Ke;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Ke)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = Gk(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Ve(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return ut <= t && t < this.ORDER;
  }
  is0(t) {
    return t === ut;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & Ke) === Ke;
  }
  neg(t) {
    return Ve(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Ve(t * t, this.ORDER);
  }
  add(t, n) {
    return Ve(t + n, this.ORDER);
  }
  sub(t, n) {
    return Ve(t - n, this.ORDER);
  }
  mul(t, n) {
    return Ve(t * n, this.ORDER);
  }
  pow(t, n) {
    return qk(this, t, n);
  }
  div(t, n) {
    return Ve(t * jp(n, this.ORDER), this.ORDER);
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
    return jp(t, this.ORDER);
  }
  sqrt(t) {
    let n = Wp.get(this);
    return n || Wp.set(this, n = jk(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? jw(t, this.BYTES) : Lu(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    ge(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? ho(t) : qs(t);
    if (a && (c = Ve(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Jw(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return Wr(r, "condition"), r ? n : t;
  }
}
Object.freeze(Qw.prototype);
function cd(e, t = {}) {
  return new Qw(e, t);
}
function eg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Ke)
    throw new Error("field order must be greater than 1");
  const t = zu(e - Ke);
  return Math.ceil(t / 8);
}
function tg(e) {
  const t = eg(e);
  return t + Math.ceil(t / 2);
}
function ng(e, t, n = !1) {
  ge(e);
  const r = e.length, i = eg(t), o = Math.max(tg(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? ho(e) : qs(e), a = Ve(s, t - Ke) + Ke;
  return n ? jw(a, i) : Lu(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const yo = /* @__PURE__ */ BigInt(0), ai = /* @__PURE__ */ BigInt(1);
function wc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function as(e, t) {
  const n = Jw(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function rg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Nd(e, t) {
  rg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Nu(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function qp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ai);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const Md = /* @__PURE__ */ new WeakMap(), ig = /* @__PURE__ */ new WeakMap();
function Dd(e) {
  return ig.get(e) || 1;
}
function Gp(e) {
  if (e !== yo)
    throw new Error("invalid wNAF");
}
let og = class {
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
    for (; n > yo; )
      n & ai && (r = r.add(i)), i = i.double(), n >>= ai;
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
    const { windows: r, windowSize: i } = Nd(n, this.bits), o = [];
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
    const s = Nd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = qp(r, a, s);
      r = c, l ? o = o.add(wc(f, n[p])) : i = i.add(wc(u, n[d]));
    }
    return Gp(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Nd(t, this.bits);
    for (let s = 0; s < o.windows && r !== yo; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = qp(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Gp(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Md.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Md.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Dd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Dd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    rg(n, this.bits), ig.set(t, n), Md.delete(t);
  }
  hasCache(t) {
    return Dd(t) !== 1;
  }
};
function Zk(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > yo || r > yo; )
    n & ai && (o = o.add(i)), r & ai && (s = s.add(i)), i = i.double(), n >>= ai, r >>= ai;
  return { p1: o, p2: s };
}
function Zp(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return Wk(t), t;
  } else
    return cd(e, { isLE: n });
}
function sg(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > yo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Zp(t.p, n.Fp, r), o = Zp(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Du(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const vr = /* @__PURE__ */ BigInt(0), Qe = /* @__PURE__ */ BigInt(1), Kd = /* @__PURE__ */ BigInt(2), Yk = /* @__PURE__ */ BigInt(8);
function Xk(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function Jk(e, t = {}) {
  const n = t, r = sg("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Bo(n, {}, { uvRatio: "function" });
  const c = Kd << BigInt(o.BYTES * 8) - Qe, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, y) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, y)) };
    } catch {
      return { isValid: !1, value: vr };
    }
  } : n.uvRatio;
  if (!Xk(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, y, m = !1) {
    const v = m ? Qe : vr;
    return yc("coordinate " + w, y, v, c), y;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Qe, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(vr, Qe, Qe, vr);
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
      return u("x", m), u("y", v), new p(m, v, Qe, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(y, m = !1) {
      const v = i.BYTES, { a: k, d: x } = s;
      y = Cl(ge(y, v, "point")), Wr(m, "zip215");
      const A = Cl(y), $ = y[v - 1];
      A[v - 1] = $ & -129;
      const H = ho(A), L = m ? c : i.ORDER;
      yc("point.y", H, vr, L);
      const R = d(H * H), z = d(R - Qe), K = d(x * R - k);
      let { isValid: E, value: I } = l(z, K);
      if (!E)
        throw new Error("bad point: invalid y coordinate");
      const S = (I & Qe) === Qe, b = ($ & 128) !== 0;
      if (!m && I === vr && b)
        throw new Error("bad point: x=0 and x_0=1");
      return b !== S && (I = d(-I)), p.fromAffine({ x: I, y: H });
    }
    static fromHex(y, m = !1) {
      return p.fromBytes(Le(y), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(y = 8, m = !0) {
      return h.createCache(this, y), m || this.multiply(Kd), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const y = this, { a: m, d: v } = s;
      if (y.is0())
        throw new Error("bad point: ZERO");
      const { X: k, Y: x, Z: A, T: $ } = y, H = d(k * k), L = d(x * x), R = d(A * A), z = d(R * R), K = d(H * m), E = d(R * d(K + L)), I = d(z + d(v * d(H * L)));
      if (E !== I)
        throw new Error("bad point: equation left != right (1)");
      const S = d(k * x), b = d(A * $);
      if (S !== b)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(y) {
      f(y);
      const { X: m, Y: v, Z: k } = this, { X: x, Y: A, Z: $ } = y, H = d(m * $), L = d(x * k), R = d(v * $), z = d(A * k);
      return H === L && R === z;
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
      const { a: y } = s, { X: m, Y: v, Z: k } = this, x = d(m * m), A = d(v * v), $ = d(Kd * d(k * k)), H = d(y * x), L = m + v, R = d(d(L * L) - x - A), z = H + A, K = z - $, E = H - A, I = d(R * K), S = d(z * E), b = d(R * E), P = d(K * z);
      return new p(I, S, P, b);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(y) {
      f(y);
      const { a: m, d: v } = s, { X: k, Y: x, Z: A, T: $ } = this, { X: H, Y: L, Z: R, T: z } = y, K = d(k * H), E = d(x * L), I = d($ * v * z), S = d(A * R), b = d((k + x) * (H + L) - K - E), P = S - I, T = S + I, _ = d(E - m * K), O = d(b * P), B = d(T * _), C = d(b * _), U = d(P * T);
      return new p(O, B, U, C);
    }
    subtract(y) {
      return f(y), this.add(y.negate());
    }
    // Constant-time multiplication.
    multiply(y) {
      if (!o.isValidNot0(y))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, y, (k) => as(p, k));
      return as(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(y) {
      if (!o.isValid(y))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return y === vr ? p.ZERO : this.is0() || y === Qe ? this : h.unsafe(this, y, (m) => as(p, m));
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
      const { X: k, Y: x, Z: A } = m, $ = m.is0();
      v == null && (v = $ ? Yk : i.inv(A));
      const H = d(k * v), L = d(x * v), R = i.mul(A, v);
      if ($)
        return { x: vr, y: Qe };
      if (R !== Qe)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === Qe ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: y, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= y & Qe ? 128 : 0, v;
    }
    toHex() {
      return G(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new og(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class Qk {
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
    Fp();
  }
  static fromHex(t) {
    Fp();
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
    return G(this.toBytes());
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
function e2(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  Bo(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (hc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? Uu : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (E) => E : i.adjustScalarBytes, p = i.domain === void 0 ? (E, I, S) => {
    if (Wr(S, "phflag"), I.length || S)
      throw new Error("Contexts/pre-hash are not supported");
    return E;
  } : i.domain;
  function h(E) {
    return c.create(ho(E));
  }
  function w(E) {
    const I = H.secretKey;
    ge(E, H.secretKey, "secretKey");
    const S = ge(r(E), 2 * I, "hashedSecretKey"), b = f(S.slice(0, I)), P = S.slice(I, 2 * I), T = h(b);
    return { head: b, prefix: P, scalar: T };
  }
  function y(E) {
    const { head: I, prefix: S, scalar: b } = w(E), P = s.multiply(b), T = P.toBytes();
    return { head: I, prefix: S, scalar: b, point: P, pointBytes: T };
  }
  function m(E) {
    return y(E).pointBytes;
  }
  function v(E = Uint8Array.of(), ...I) {
    const S = Lt(...I);
    return h(r(p(S, ge(E, void 0, "context"), !!o)));
  }
  function k(E, I, S = {}) {
    E = ge(E, void 0, "message"), o && (E = o(E));
    const { prefix: b, scalar: P, pointBytes: T } = y(I), _ = v(S.context, b, E), O = s.multiply(_).toBytes(), B = v(S.context, O, T, E), C = c.create(_ + B * P);
    if (!c.isValid(C))
      throw new Error("sign failed: invalid s");
    const U = Lt(O, c.toBytes(C));
    return ge(U, H.signature, "result");
  }
  const x = {
    zip215: i.zip215
  };
  function A(E, I, S, b = x) {
    const { context: P } = b, T = b.zip215 === void 0 ? !!x.zip215 : b.zip215, _ = H.signature;
    E = ge(E, _, "signature"), I = ge(I, void 0, "message"), S = ge(S, H.publicKey, "publicKey"), T !== void 0 && Wr(T, "zip215"), o && (I = o(I));
    const O = _ / 2, B = E.subarray(0, O), C = ho(E.subarray(O, _));
    let U, M, N;
    try {
      U = e.fromBytes(S, T), M = e.fromBytes(B, T), N = s.multiplyUnsafe(C);
    } catch {
      return !1;
    }
    if (!T && U.isSmallOrder())
      return !1;
    const F = v(P, B, S, I);
    return M.add(U.multiplyUnsafe(F)).subtract(N).clearCofactor().is0();
  }
  const $ = a.BYTES, H = {
    secretKey: $,
    publicKey: $,
    signature: 2 * $,
    seed: $
  };
  function L(E) {
    return E = E === void 0 ? u(H.seed) : E, ge(E, H.seed, "seed");
  }
  function R(E) {
    return $u(E) && E.length === H.secretKey;
  }
  function z(E, I) {
    try {
      return !!e.fromBytes(E, I === void 0 ? x.zip215 : I);
    } catch {
      return !1;
    }
  }
  const K = {
    getExtendedPublicKey: y,
    randomSecretKey: L,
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
    toMontgomery(E) {
      const { y: I } = e.fromBytes(E), S = H.publicKey, b = S === 32;
      if (!b && S !== 57)
        throw new Error("only defined for 25519 and 448");
      const P = b ? a.div(Qe + I, Qe - I) : a.div(I - Qe, I + Qe);
      return a.toBytes(P);
    },
    toMontgomerySecret(E) {
      const I = H.secretKey;
      ge(E, I);
      const S = r(E.subarray(0, I));
      return f(S).subarray(0, I);
    }
  };
  return Object.freeze(H), Object.freeze(K), Object.freeze({
    keygen: Du(L, m),
    getPublicKey: m,
    sign: k,
    verify: A,
    utils: K,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const t2 = /* @__PURE__ */ BigInt(0), cs = /* @__PURE__ */ BigInt(1), Yp = /* @__PURE__ */ BigInt(2), n2 = /* @__PURE__ */ BigInt(5), r2 = /* @__PURE__ */ BigInt(8), Ss = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), ag = {
  p: Ss,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: r2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function i2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Ss, a = e * e % o * e % o, c = Ue(a, Yp, o) * a % o, d = Ue(c, cs, o) * e % o, l = Ue(d, n2, o) * d % o, u = Ue(l, t, o) * l % o, f = Ue(u, n, o) * u % o, p = Ue(f, r, o) * f % o, h = Ue(p, i, o) * p % o, w = Ue(h, i, o) * p % o, y = Ue(w, t, o) * l % o;
  return { pow_p_5_8: Ue(y, Yp, o) * e % o, b2: a };
}
function o2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const $l = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function cg(e, t) {
  const n = Ss, r = Ve(t * t * t, n), i = Ve(r * r * t, n), o = i2(e * i).pow_p_5_8;
  let s = Ve(e * r * o, n);
  const a = Ve(t * s * s, n), c = s, d = Ve(s * $l, n), l = a === e, u = a === Ve(-e, n), f = a === Ve(-e * $l, n);
  return l && (s = c), (u || f) && (s = d), ti(s, n) && (s = Ve(-s, n)), { isValid: l || u, value: s };
}
const ci = /* @__PURE__ */ Jk(ag, { uvRatio: cg }), ni = ci.Fp, s2 = ci.Fn;
function a2(e) {
  return e2(ci, Rl, Object.assign({ adjustScalarBytes: o2, zip215: !0 }, e));
}
const gt = /* @__PURE__ */ a2({}), Xp = $l, c2 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Jp = (e) => cg(cs, e), d2 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), l2 = (e) => ni.create(ho(e) & d2);
class Pt extends Qk {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Pt(ci.BASE);
  // prettier-ignore
  static ZERO = new Pt(ci.ZERO);
  // prettier-ignore
  static Fp = ni;
  // prettier-ignore
  static Fn = s2;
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
    return new Pt(ci.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Pt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Pt(t);
  }
  static fromBytes(t) {
    Tn(t, 32);
    const { a: n, d: r } = ag, i = Ss, o = (x) => ni.create(x), s = l2(t);
    if (!se(ni.toBytes(s), t) || ti(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(cs + n * a), d = o(cs - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Jp(o(f * u)), w = o(h * d), y = o(h * w * f);
    let m = o((s + s) * w);
    ti(m, i) && (m = o(-m));
    const v = o(c * y), k = o(m * v);
    if (!p || ti(k, i) || v === t2)
      throw new Error("invalid ristretto255 encoding 2");
    return new Pt(new ci(m, v, cs, k));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Pt.fromBytes(Ru(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Ss, s = (y) => ni.create(y), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = Jp(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (ti(i * p, o)) {
      let y = s(n * Xp), m = s(t * Xp);
      t = y, n = m, h = s(u * c2);
    } else
      h = f;
    ti(t * p, o) && (n = s(-n));
    let w = s((r - n) * h);
    return ti(w, o) && (w = s(-w)), ni.toBytes(w);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => ni.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(Pt.ZERO);
  }
}
Object.freeze(Pt.BASE);
Object.freeze(Pt.ZERO);
Object.freeze(Pt.prototype);
Object.freeze(Pt);
class Qp {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Lw(t), Tn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), On(i);
  }
  update(t) {
    return po(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    po(this), Tu(t, this), this.finished = !0;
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
const Ul = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Qp(t, n).update(r).digest());
  return e.create = (t, n) => new Qp(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const eh = (e, t) => (e + (e >= 0 ? t : -t) / dg) / t;
function u2(e, t, n) {
  yc("scalar", e, mn, n);
  const [[r, i], [o, s]] = t, a = eh(s * e, n), c = eh(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < mn, f = l < mn;
  u && (d = -d), f && (l = -l);
  const p = Nu(Math.ceil(zu(n) / 2)) + zr;
  if (d < mn || d >= p || l < mn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Hl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Fd(e, t) {
  Bo(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Wr(n.lowS, "lowS"), Wr(n.prehash, "prehash"), n.format !== void 0 && Hl(n.format), n;
}
let f2 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const Gt = {
  // asn.1 DER encoding utils
  Err: f2,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Gt;
      if (hc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = wa(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? wa(i.length / 2 | 128) : "";
      return wa(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Gt;
      t = ge(t, void 0, "DER data");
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
      const { Err: t } = Gt;
      if (Hu(e), e < mn)
        throw new t("integer: negative integers are not allowed");
      let n = wa(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Gt;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return qs(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Gt, i = ge(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Gt, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(Gt._tlv);
Object.freeze(Gt._int);
Object.freeze(Gt);
const mn = /* @__PURE__ */ BigInt(0), zr = /* @__PURE__ */ BigInt(1), dg = /* @__PURE__ */ BigInt(2), ga = /* @__PURE__ */ BigInt(3), p2 = /* @__PURE__ */ BigInt(4);
function h2(e, t = {}) {
  const n = sg("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Bo(t, {}, {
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
  const l = ug(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(K, E, I) {
    if (d && E.is0())
      return Uint8Array.of(0);
    const { x: S, y: b } = E.toAffine(), P = r.toBytes(S);
    if (Wr(I, "isCompressed"), I) {
      u();
      const T = !r.isOdd(b);
      return Lt(lg(T), P);
    } else
      return Lt(Uint8Array.of(4), P, r.toBytes(b));
  }
  function p(K) {
    ge(K, void 0, "Point");
    const { publicKey: E, publicKeyUncompressed: I } = l, S = K.length, b = K[0], P = K.subarray(1);
    if (d && S === 1 && b === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (S === E && (b === 2 || b === 3)) {
      const T = r.fromBytes(P);
      if (!r.isValid(T))
        throw new Error("bad point: is not on curve, wrong x");
      const _ = y(T);
      let O;
      try {
        O = r.sqrt(_);
      } catch (U) {
        const M = U instanceof Error ? ": " + U.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + M);
      }
      u();
      const B = r.isOdd(O);
      return (b & 1) === 1 !== B && (O = r.neg(O)), { x: T, y: O };
    } else if (S === I && b === 4) {
      const T = r.BYTES, _ = r.fromBytes(P.subarray(0, T)), O = r.fromBytes(P.subarray(T, T * 2));
      if (!m(_, O))
        throw new Error("bad point: is not on curve");
      return { x: _, y: O };
    } else
      throw new Error(`bad point: got length ${S}, expected compressed=${E} or uncompressed=${I}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function y(K) {
    const E = r.sqr(K), I = r.mul(E, K);
    return r.add(r.add(I, r.mul(K, o.a)), o.b);
  }
  function m(K, E) {
    const I = r.sqr(E), S = y(K);
    return r.eql(I, S);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, ga), p2), k = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, k)))
    throw new Error("bad curve params: a or b");
  function x(K, E, I = !1) {
    if (!r.isValid(E) || I && r.is0(E))
      throw new Error(`bad point coordinate ${K}`);
    return E;
  }
  function A(K) {
    if (!(K instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function $(K) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return u2(K, c.basises, i.ORDER);
  }
  function H(K, E, I, S, b) {
    return I = new L(r.mul(I.X, K), I.Y, I.Z), E = wc(S, E), I = wc(b, I), E.add(I);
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
    constructor(E, I, S) {
      this.X = x("x", E), this.Y = x("y", I, !0), this.Z = x("z", S), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(E) {
      const { x: I, y: S } = E || {};
      if (!E || !r.isValid(I) || !r.isValid(S))
        throw new Error("invalid affine point");
      if (E instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(I) && r.is0(S) ? L.ZERO : new L(I, S, r.ONE);
    }
    static fromBytes(E) {
      const I = L.fromAffine(w(ge(E, void 0, "point")));
      return I.assertValidity(), I;
    }
    static fromHex(E) {
      return L.fromBytes(Le(E));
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
    precompute(E = 8, I = !0) {
      return z.createCache(this, E), I || this.multiply(ga), this;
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
      const { x: I, y: S } = E.toAffine();
      if (!r.isValid(I) || !r.isValid(S))
        throw new Error("bad point: x or y not field elements");
      if (!m(I, S))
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
      A(E);
      const { X: I, Y: S, Z: b } = this, { X: P, Y: T, Z: _ } = E, O = r.eql(r.mul(I, _), r.mul(P, b)), B = r.eql(r.mul(S, _), r.mul(T, b));
      return O && B;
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
      const { a: E, b: I } = o, S = r.mul(I, ga), { X: b, Y: P, Z: T } = this;
      let _ = r.ZERO, O = r.ZERO, B = r.ZERO, C = r.mul(b, b), U = r.mul(P, P), M = r.mul(T, T), N = r.mul(b, P);
      return N = r.add(N, N), B = r.mul(b, T), B = r.add(B, B), _ = r.mul(E, B), O = r.mul(S, M), O = r.add(_, O), _ = r.sub(U, O), O = r.add(U, O), O = r.mul(_, O), _ = r.mul(N, _), B = r.mul(S, B), M = r.mul(E, M), N = r.sub(C, M), N = r.mul(E, N), N = r.add(N, B), B = r.add(C, C), C = r.add(B, C), C = r.add(C, M), C = r.mul(C, N), O = r.add(O, C), M = r.mul(P, T), M = r.add(M, M), C = r.mul(M, N), _ = r.sub(_, C), B = r.mul(M, U), B = r.add(B, B), B = r.add(B, B), new L(_, O, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(E) {
      A(E);
      const { X: I, Y: S, Z: b } = this, { X: P, Y: T, Z: _ } = E;
      let O = r.ZERO, B = r.ZERO, C = r.ZERO;
      const U = o.a, M = r.mul(o.b, ga);
      let N = r.mul(I, P), F = r.mul(S, T), W = r.mul(b, _), Z = r.add(I, S), j = r.add(P, T);
      Z = r.mul(Z, j), j = r.add(N, F), Z = r.sub(Z, j), j = r.add(I, b);
      let Y = r.add(P, _);
      return j = r.mul(j, Y), Y = r.add(N, W), j = r.sub(j, Y), Y = r.add(S, b), O = r.add(T, _), Y = r.mul(Y, O), O = r.add(F, W), Y = r.sub(Y, O), C = r.mul(U, j), O = r.mul(M, W), C = r.add(O, C), O = r.sub(F, C), C = r.add(F, C), B = r.mul(O, C), F = r.add(N, N), F = r.add(F, N), W = r.mul(U, W), j = r.mul(M, j), F = r.add(F, W), W = r.sub(N, W), W = r.mul(U, W), j = r.add(j, W), N = r.mul(F, j), B = r.add(B, N), N = r.mul(Y, j), O = r.mul(Z, O), O = r.sub(O, N), N = r.mul(Z, F), C = r.mul(Y, C), C = r.add(C, N), new L(O, B, C);
    }
    subtract(E) {
      return A(E), this.add(E.negate());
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
      const { endo: I } = t;
      if (!i.isValidNot0(E))
        throw new RangeError("invalid scalar: out of range");
      let S, b;
      const P = (T) => z.cached(this, T, (_) => as(L, _));
      if (I) {
        const { k1neg: T, k1: _, k2neg: O, k2: B } = $(E), { p: C, f: U } = P(_), { p: M, f: N } = P(B);
        b = U.add(N), S = H(I.beta, C, M, T, O);
      } else {
        const { p: T, f: _ } = P(E);
        S = T, b = _;
      }
      return as(L, [S, b])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(E) {
      const { endo: I } = t, S = this, b = E;
      if (!i.isValid(b))
        throw new RangeError("invalid scalar: out of range");
      if (b === mn || S.is0())
        return L.ZERO;
      if (b === zr)
        return S;
      if (z.hasCache(this))
        return this.multiply(b);
      if (I) {
        const { k1neg: P, k1: T, k2neg: _, k2: O } = $(b), { p1: B, p2: C } = Zk(L, S, T, O);
        return H(I.beta, B, C, P, _);
      } else
        return z.unsafe(S, b);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(E) {
      const I = this;
      let S = E;
      const { X: b, Y: P, Z: T } = I;
      if (r.eql(T, r.ONE))
        return { x: b, y: P };
      const _ = I.is0();
      S == null && (S = _ ? r.ONE : r.inv(T));
      const O = r.mul(b, S), B = r.mul(P, S), C = r.mul(T, S);
      if (_)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(C, r.ONE))
        throw new Error("invZ was invalid");
      return { x: O, y: B };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: E } = t;
      return s === zr ? !0 : E ? E(L, this) : z.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: E } = t;
      return s === zr ? this : E ? E(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === zr ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(E = !0) {
      return Wr(E, "isCompressed"), this.assertValidity(), h(L, this, E);
    }
    toHex(E = !0) {
      return G(this.toBytes(E));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const R = i.BITS, z = new og(L, t.endo ? Math.ceil(R / 2) : R);
  return R >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function lg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function ug(e, t) {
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
function y2(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Uu : t.randomBytes, i = Object.assign(ug(e.Fp, n), {
    seed: Math.max(tg(n.ORDER), 16)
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
    return p = p === void 0 ? r(i.seed) : p, ng(ge(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: w, publicKeyUncompressed: y } = i, m = n._lengths;
    if (!$u(p))
      return;
    const v = ge(p, void 0, "key").length, k = v === w || v === y, x = v === h || !!m?.includes(v);
    if (!(k && x))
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
  }, f = Du(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function w2(e, t, n = {}) {
  const r = t;
  Lw(r), Bo(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Uu : n.randomBytes, o = n.hmac === void 0 ? (b, P) => Ul(r, b, P) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = y2(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, y = c * dg + zr < s.ORDER;
  function m(b) {
    const P = c >> zr;
    return b > P;
  }
  function v(b, P) {
    if (!a.isValidNot0(P))
      throw new Error(`invalid signature ${b}: out of range 1..Point.Fn.ORDER`);
    return P;
  }
  function k() {
    if (y)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function x(b, P) {
    Hl(P);
    const T = h.signature, _ = P === "compact" ? T : P === "recovered" ? T + 1 : void 0;
    return ge(b, _);
  }
  class A {
    r;
    s;
    recovery;
    constructor(P, T, _) {
      if (this.r = v("r", P), this.s = v("s", T), _ != null) {
        if (k(), ![0, 1, 2, 3].includes(_))
          throw new Error("invalid recovery id");
        this.recovery = _;
      }
      Object.freeze(this);
    }
    static fromBytes(P, T = w.format) {
      x(P, T);
      let _;
      if (T === "der") {
        const { r: U, s: M } = Gt.toSig(ge(P));
        return new A(U, M);
      }
      T === "recovered" && (_ = P[0], T = "compact", P = P.subarray(1));
      const O = h.signature / 2, B = P.subarray(0, O), C = P.subarray(O, O * 2);
      return new A(a.fromBytes(B), a.fromBytes(C), _);
    }
    static fromHex(P, T) {
      return this.fromBytes(Le(P), T);
    }
    assertRecovery() {
      const { recovery: P } = this;
      if (P == null)
        throw new Error("invalid recovery id: must be present");
      return P;
    }
    addRecoveryBit(P) {
      return new A(this.r, this.s, P);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(P) {
      const { r: T, s: _ } = this, O = this.assertRecovery(), B = O === 2 || O === 3 ? T + c : T;
      if (!s.isValid(B))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const C = s.toBytes(B), U = e.fromBytes(Lt(lg((O & 1) === 0), C)), M = a.inv(B), N = H(ge(P, void 0, "msgHash")), F = a.create(-N * M), W = a.create(_ * M), Z = e.BASE.multiplyUnsafe(F).add(U.multiplyUnsafe(W));
      if (Z.is0())
        throw new Error("invalid recovery: point at infinify");
      return Z.assertValidity(), Z;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(P = w.format) {
      if (Hl(P), P === "der")
        return Le(Gt.hexFromSig(this));
      const { r: T, s: _ } = this, O = a.toBytes(T), B = a.toBytes(_);
      return P === "recovered" ? (k(), Lt(Uint8Array.of(this.assertRecovery()), O, B)) : Lt(O, B);
    }
    toHex(P) {
      return G(this.toBytes(P));
    }
  }
  Object.freeze(A.prototype), Object.freeze(A);
  const $ = n.bits2int === void 0 ? function(P) {
    if (P.length > 8192)
      throw new Error("input is too large");
    const T = qs(P), _ = P.length * 8 - d;
    return _ > 0 ? T >> BigInt(_) : T;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(P) {
    return a.create($(P));
  } : n.bits2int_modN, L = Nu(d);
  function R(b) {
    return yc("num < 2^" + d, b, mn, L), a.toBytes(b);
  }
  function z(b, P) {
    return ge(b, void 0, "message"), P ? ge(r(b), void 0, "prehashed message") : b;
  }
  function K(b, P, T) {
    const { lowS: _, prehash: O, extraEntropy: B } = Fd(T, w);
    b = z(b, O);
    const C = H(b), U = a.fromBytes(P);
    if (!a.isValidNot0(U))
      throw new Error("invalid private key");
    const M = [R(U), R(C)];
    if (B != null && B !== !1) {
      const Z = B === !0 ? i(h.secretKey) : B;
      M.push(ge(Z, void 0, "extraEntropy"));
    }
    const N = Lt(...M), F = C;
    function W(Z) {
      const j = $(Z);
      if (!a.isValidNot0(j))
        return;
      const Y = a.inv(j), X = e.BASE.multiply(j).toAffine(), pe = a.create(X.x);
      if (pe === mn)
        return;
      const fe = a.create(Y * a.create(F + pe * U));
      if (fe === mn)
        return;
      let Ne = (X.x === pe ? 0 : 2) | Number(X.y & zr), vt = fe;
      return _ && m(fe) && (vt = a.neg(fe), Ne ^= 1), new A(pe, vt, y ? void 0 : Ne);
    }
    return { seed: N, k2sig: W };
  }
  function E(b, P, T = {}) {
    const { seed: _, k2sig: O } = K(b, P, T);
    return Nk(r.outputLen, a.BYTES, o)(_, O).toBytes(T.format);
  }
  function I(b, P, T, _ = {}) {
    const { lowS: O, prehash: B, format: C } = Fd(_, w);
    if (T = ge(T, void 0, "publicKey"), P = z(P, B), !$u(b)) {
      const U = b instanceof A ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + U);
    }
    x(b, C);
    try {
      const U = A.fromBytes(b, C), M = e.fromBytes(T);
      if (O && U.hasHighS())
        return !1;
      const { r: N, s: F } = U, W = H(P), Z = a.inv(F), j = a.create(W * Z), Y = a.create(N * Z), X = e.BASE.multiplyUnsafe(j).add(M.multiplyUnsafe(Y));
      return X.is0() ? !1 : a.create(X.x) === N;
    } catch {
      return !1;
    }
  }
  function S(b, P, T = {}) {
    const { prehash: _ } = Fd(T, w);
    return P = z(P, _), A.fromBytes(b, "recovered").recoverPublicKey(P).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: E,
    verify: I,
    recoverPublicKey: S,
    Signature: A,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const dd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, g2 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, m2 = /* @__PURE__ */ BigInt(0), Ll = /* @__PURE__ */ BigInt(2);
function b2(e) {
  const t = dd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Ue(l, n, t) * l % t, f = Ue(u, n, t) * l % t, p = Ue(f, Ll, t) * d % t, h = Ue(p, i, t) * p % t, w = Ue(h, o, t) * h % t, y = Ue(w, a, t) * w % t, m = Ue(y, c, t) * y % t, v = Ue(m, a, t) * w % t, k = Ue(v, n, t) * l % t, x = Ue(k, s, t) * h % t, A = Ue(x, r, t) * d % t, $ = Ue(A, Ll, t);
  if (!gc.eql(gc.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const gc = cd(dd.p, { sqrt: b2 }), Ri = /* @__PURE__ */ h2(dd, {
  Fp: gc,
  endo: g2
}), be = /* @__PURE__ */ w2(Ri, oe), th = {};
function mc(e, ...t) {
  let n = th[e];
  if (n === void 0) {
    const r = oe(Lk(e));
    n = Lt(r, r), th[e] = n;
  }
  return oe(Lt(n, ...t));
}
const ld = (e) => e.toBytes(!0).slice(1), ud = (e) => e % Ll === m2;
function fg(e) {
  const { Fn: t, BASE: n } = Ri, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: ud(i.y) ? r : t.neg(r), bytes: ld(i) };
}
function pg(e) {
  const t = gc;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  ud(i) || (i = t.neg(i));
  const o = Ri.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const oo = qs;
function hg(...e) {
  return Ri.Fn.create(oo(mc("BIP0340/challenge", ...e)));
}
function nh(e) {
  return fg(e).bytes;
}
function v2(e, t, n = Bu(32)) {
  const { Fn: r, BASE: i } = Ri, o = ge(e, void 0, "message"), { bytes: s, scalar: a } = fg(t), c = ge(n, 32, "auxRand"), d = r.toBytes(a ^ oo(mc("BIP0340/aux", c))), l = mc("BIP0340/nonce", d, s, o), u = r.create(oo(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = ud(f.y) ? u : r.neg(u), h = ld(f), w = hg(h, s, o), y = new Uint8Array(64);
  if (y.set(h, 0), y.set(r.toBytes(r.create(p + w * a)), 32), !yg(y, o, s))
    throw new Error("sign: Invalid signature produced");
  return y;
}
function yg(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Ri, s = ge(e, 64, "signature"), a = ge(t, void 0, "message"), c = ge(n, 32, "publicKey");
  try {
    const d = pg(oo(c)), l = oo(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = oo(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = hg(i.toBytes(l), ld(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: w } = p.toAffine();
    return !(p.is0() || !ud(w) || h !== l);
  } catch {
    return !1;
  }
}
const Rr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Bu(48) : r, ng(r, dd.n));
  return Object.freeze({
    keygen: Du(n, nh),
    getPublicKey: nh,
    sign: v2,
    verify: yg,
    Point: Ri,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: mc,
      lift_x: pg,
      pointToBytes: ld
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), x2 = /* @__PURE__ */ Uint8Array.from([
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
]), wg = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), k2 = wg.map((e) => (9 * e + 5) % 16), gg = /* @__PURE__ */ (() => {
  const n = [[wg], [k2]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => x2[o]));
  return n;
})(), mg = gg[0], bg = gg[1], vg = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), S2 = /* @__PURE__ */ mg.map((e, t) => e.map((n) => vg[t][n])), _2 = /* @__PURE__ */ bg.map((e, t) => e.map((n) => vg[t][n])), A2 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), E2 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function rh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const ma = /* @__PURE__ */ new Uint32Array(16);
class I2 extends Cu {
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
      ma[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = A2[p], y = E2[p], m = mg[p], v = bg[p], k = S2[p], x = _2[p];
      for (let A = 0; A < 16; A++) {
        const $ = fa(r + rh(p, o, a, d) + ma[m[A]] + w, k[A]) + u | 0;
        r = u, u = d, d = fa(a, 10) | 0, a = o, o = $;
      }
      for (let A = 0; A < 16; A++) {
        const $ = fa(i + rh(h, s, c, l) + ma[v[A]] + y, x[A]) + f | 0;
        i = f, f = l, l = fa(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    On(ma);
  }
  destroy() {
    this.destroyed = !0, On(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Ku = /* @__PURE__ */ ad(() => new I2()), P2 = BigInt(0), jo = BigInt(1), T2 = BigInt(2), O2 = BigInt(7), R2 = BigInt(256), B2 = BigInt(113), xg = [], kg = [], Sg = [];
for (let e = 0, t = jo, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], xg.push(2 * (5 * r + n)), kg.push((e + 1) * (e + 2) / 2 % 64);
  let i = P2;
  for (let o = 0; o < 7; o++)
    t = (t << jo ^ (t >> O2) * B2) % R2, t & T2 && (i ^= jo << (jo << BigInt(o)) - jo);
  Sg.push(i);
}
const _g = Mw(Sg, !0), C2 = _g[0], $2 = _g[1], ih = (e, t, n) => n > 32 ? kk(e, t, n) : vk(e, t, n), oh = (e, t, n) => n > 32 ? Sk(e, t, n) : xk(e, t, n);
function U2(e, t = 24) {
  if (Pn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = ih(d, l, 1) ^ n[a], f = oh(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = kg[s], c = ih(i, o, a), d = oh(i, o, a), l = xg[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= C2[r], e[1] ^= $2[r];
  }
  On(n);
}
let H2 = class Ag {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Pn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = uk(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    zp(this.state32), U2(this.state32, this.rounds), zp(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    po(this), Tn(t);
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
    po(this, !1), Tn(t), this.finish();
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
    return Pn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (Tu(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, On(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new Ag(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const L2 = (e, t, n, r = {}) => ad(() => new H2(t, e, n), r), bc = /* @__PURE__ */ L2(1, 136, 32), z2 = 1024 * 1024, Eg = Object.getPrototypeOf(Uint8Array.prototype), N2 = Object.getOwnPropertyDescriptor(Eg, Symbol.toStringTag).get, M2 = Object.getOwnPropertyDescriptor(Eg, "byteLength").get, D2 = Uint8Array.prototype.set;
function Ig(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > z2) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Pg(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Ig(Math.ceil((e.length - t) / 2));
}
function Fu(e) {
  if (typeof e == "string")
    return Pg(e), Le(e.startsWith("0x") ? e.slice(2) : e);
  if (N2.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = M2.call(e);
  Ig(t);
  const n = new Uint8Array(t);
  return D2.call(n, e), n;
}
const Ki = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function fd(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function zl(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Tt(e, ...t) {
  if (!fd(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Tg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  zl(e.outputLen), zl(e.blockLen);
}
function vc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function K2(e, t) {
  Tt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function qr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function so(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function pn(e, t) {
  return e << 32 - t | e >>> t;
}
function ba(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Og = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", F2 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function bi(e) {
  if (Tt(e), Og)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += F2[e[n]];
  return t;
}
const zn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function sh(e) {
  if (e >= zn._0 && e <= zn._9)
    return e - zn._0;
  if (e >= zn.A && e <= zn.F)
    return e - (zn.A - 10);
  if (e >= zn.a && e <= zn.f)
    return e - (zn.a - 10);
}
function _s(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Og)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = sh(e.charCodeAt(o)), a = sh(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Rg(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function ju(e) {
  return typeof e == "string" && (e = Rg(e)), Tt(e), e;
}
function Ut(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Tt(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
let Bg = class {
};
function Vu(e) {
  const t = (r) => e().update(ju(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Cg(e = 32) {
  if (Ki && typeof Ki.getRandomValues == "function")
    return Ki.getRandomValues(new Uint8Array(e));
  if (Ki && typeof Ki.randomBytes == "function")
    return Uint8Array.from(Ki.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Wu = /* @__PURE__ */ BigInt(0), Nl = /* @__PURE__ */ BigInt(1);
function xc(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function di(e, t, n = "") {
  const r = fd(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function va(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function $g(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Wu : BigInt("0x" + e);
}
function pd(e) {
  return $g(bi(e));
}
function Ug(e) {
  return Tt(e), $g(bi(Uint8Array.from(e).reverse()));
}
function qu(e, t) {
  return _s(e.toString(16).padStart(t * 2, "0"));
}
function Hg(e, t) {
  return qu(e, t).reverse();
}
function xt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = _s(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (fd(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const jd = (e) => typeof e == "bigint" && Wu <= e;
function j2(e, t, n) {
  return jd(e) && jd(t) && jd(n) && t <= e && e < n;
}
function V2(e, t, n, r) {
  if (!j2(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Lg(e) {
  let t;
  for (t = 0; e > Wu; e >>= Nl, t += 1)
    ;
  return t;
}
const Gs = (e) => (Nl << BigInt(e)) - Nl;
function W2(e, t, n) {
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
    return Ut(...h);
  };
  return (p, h) => {
    c(), l(p);
    let w;
    for (; !(w = h(u())); )
      l();
    return c(), w;
  };
}
function Gu(e, t, n = {}) {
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
function ah(e) {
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
const _t = BigInt(0), mt = BigInt(1), li = /* @__PURE__ */ BigInt(2), zg = /* @__PURE__ */ BigInt(3), Ng = /* @__PURE__ */ BigInt(4), Mg = /* @__PURE__ */ BigInt(5), q2 = /* @__PURE__ */ BigInt(7), Dg = /* @__PURE__ */ BigInt(8), G2 = /* @__PURE__ */ BigInt(9), Kg = /* @__PURE__ */ BigInt(16);
function $t(e, t) {
  const n = e % t;
  return n >= _t ? n : t + n;
}
function Rt(e, t, n) {
  let r = e;
  for (; t-- > _t; )
    r *= r, r %= n;
  return r;
}
function ch(e, t) {
  if (e === _t)
    throw new Error("invert: expected non-zero number");
  if (t <= _t)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = $t(e, t), r = t, i = _t, o = mt;
  for (; n !== _t; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== mt)
    throw new Error("invert: does not exist");
  return $t(i, t);
}
function Zu(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Fg(e, t) {
  const n = (e.ORDER + mt) / Ng, r = e.pow(t, n);
  return Zu(e, r, t), r;
}
function Z2(e, t) {
  const n = (e.ORDER - Mg) / Dg, r = e.mul(t, li), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, li), i), a = e.mul(o, e.sub(s, e.ONE));
  return Zu(e, a, t), a;
}
function Y2(e) {
  const t = Zs(e), n = jg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + q2) / Kg;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const w = a.eql(a.sqr(l), c), y = a.cmov(d, l, w);
    return Zu(a, y, c), y;
  };
}
function jg(e) {
  if (e < zg)
    throw new Error("sqrt is not defined for small field");
  let t = e - mt, n = 0;
  for (; t % li === _t; )
    t /= li, n++;
  let r = li;
  const i = Zs(e);
  for (; dh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Fg;
  let o = i.pow(r, t);
  const s = (t + mt) / li;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (dh(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (h++, w = c.sqr(w), h === l)
          throw new Error("Cannot find square root");
      const y = mt << BigInt(l - h - 1), m = c.pow(u, y);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function X2(e) {
  return e % Ng === zg ? Fg : e % Dg === Mg ? Z2 : e % Kg === G2 ? Y2(e) : jg(e);
}
const J2 = [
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
function Q2(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = J2.reduce((r, i) => (r[i] = "function", r), t);
  return Gu(e, n), e;
}
function eS(e, t, n) {
  if (n < _t)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === _t)
    return e.ONE;
  if (n === mt)
    return t;
  let r = e.ONE, i = t;
  for (; n > _t; )
    n & mt && (r = e.mul(r, i)), i = e.sqr(i), n >>= mt;
  return r;
}
function Vg(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function dh(e, t) {
  const n = (e.ORDER - mt) / li, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Wg(e, t) {
  t !== void 0 && zl(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Zs(e, t, n = !1, r = {}) {
  if (e <= _t)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Wg(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Gs(c),
    ZERO: _t,
    ONE: mt,
    allowedLengths: a,
    create: (f) => $t(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return _t <= f && f < e;
    },
    is0: (f) => f === _t,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & mt) === mt,
    neg: (f) => $t(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => $t(f * f, e),
    add: (f, p) => $t(f + p, e),
    sub: (f, p) => $t(f - p, e),
    mul: (f, p) => $t(f * p, e),
    pow: (f, p) => eS(u, f, p),
    div: (f, p) => $t(f * ch(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => ch(f, e),
    sqrt: o || ((f) => (l || (l = X2(e)), l(u, f))),
    toBytes: (f) => n ? Hg(f, d) : qu(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Ug(f) : pd(f);
      if (s && (h = $t(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Vg(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function qg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Gg(e) {
  const t = qg(e);
  return t + Math.ceil(t / 2);
}
function tS(e, t, n = !1) {
  const r = e.length, i = qg(t), o = Gg(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Ug(e) : pd(e), a = $t(s, t - mt) + mt;
  return n ? Hg(a, i) : qu(a, i);
}
function nS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function rS(e, t, n) {
  return e & t ^ ~e & n;
}
function iS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Yu = class extends Bg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = so(this.buffer);
  }
  update(t) {
    vc(this), t = ju(t), Tt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = so(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    vc(this), K2(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, qr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    nS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = so(t), c = this.outputLen;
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
const xr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), st = /* @__PURE__ */ Uint32Array.from([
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
]), xa = /* @__PURE__ */ BigInt(2 ** 32 - 1), lh = /* @__PURE__ */ BigInt(32);
function oS(e, t = !1) {
  return t ? { h: Number(e & xa), l: Number(e >> lh & xa) } : { h: Number(e >> lh & xa) | 0, l: Number(e & xa) | 0 };
}
function sS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = oS(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const uh = (e, t, n) => e >>> n, fh = (e, t, n) => e << 32 - n | t >>> n, Fi = (e, t, n) => e >>> n | t << 32 - n, ji = (e, t, n) => e << 32 - n | t >>> n, ka = (e, t, n) => e << 64 - n | t >>> n - 32, Sa = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Nn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const aS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), cS = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, dS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), lS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, uS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), fS = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, pS = /* @__PURE__ */ Uint32Array.from([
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
]), kr = /* @__PURE__ */ new Uint32Array(64);
let hS = class extends Yu {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = xr[0] | 0, this.B = xr[1] | 0, this.C = xr[2] | 0, this.D = xr[3] | 0, this.E = xr[4] | 0, this.F = xr[5] | 0, this.G = xr[6] | 0, this.H = xr[7] | 0;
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
      kr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = kr[u - 15], p = kr[u - 2], h = pn(f, 7) ^ pn(f, 18) ^ f >>> 3, w = pn(p, 17) ^ pn(p, 19) ^ p >>> 10;
      kr[u] = w + kr[u - 7] + h + kr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = pn(a, 6) ^ pn(a, 11) ^ pn(a, 25), p = l + f + rS(a, c, d) + pS[u] + kr[u] | 0, w = (pn(r, 2) ^ pn(r, 13) ^ pn(r, 22)) + iS(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    qr(kr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), qr(this.buffer);
  }
};
const Zg = sS([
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
].map((e) => BigInt(e))), yS = Zg[0], wS = Zg[1], Sr = /* @__PURE__ */ new Uint32Array(80), _r = /* @__PURE__ */ new Uint32Array(80);
let gS = class extends Yu {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = st[0] | 0, this.Al = st[1] | 0, this.Bh = st[2] | 0, this.Bl = st[3] | 0, this.Ch = st[4] | 0, this.Cl = st[5] | 0, this.Dh = st[6] | 0, this.Dl = st[7] | 0, this.Eh = st[8] | 0, this.El = st[9] | 0, this.Fh = st[10] | 0, this.Fl = st[11] | 0, this.Gh = st[12] | 0, this.Gl = st[13] | 0, this.Hh = st[14] | 0, this.Hl = st[15] | 0;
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
      Sr[k] = t.getUint32(n), _r[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = Sr[k - 15] | 0, A = _r[k - 15] | 0, $ = Fi(x, A, 1) ^ Fi(x, A, 8) ^ uh(x, A, 7), H = ji(x, A, 1) ^ ji(x, A, 8) ^ fh(x, A, 7), L = Sr[k - 2] | 0, R = _r[k - 2] | 0, z = Fi(L, R, 19) ^ ka(L, R, 61) ^ uh(L, R, 6), K = ji(L, R, 19) ^ Sa(L, R, 61) ^ fh(L, R, 6), E = dS(H, K, _r[k - 7], _r[k - 16]), I = lS(E, $, z, Sr[k - 7], Sr[k - 16]);
      Sr[k] = I | 0, _r[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = Fi(u, f, 14) ^ Fi(u, f, 18) ^ ka(u, f, 41), A = ji(u, f, 14) ^ ji(u, f, 18) ^ Sa(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = uS(v, A, H, wS[k], _r[k]), R = fS(L, m, x, $, yS[k], Sr[k]), z = L | 0, K = Fi(r, i, 28) ^ ka(r, i, 34) ^ ka(r, i, 39), E = ji(r, i, 28) ^ Sa(r, i, 34) ^ Sa(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Nn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = aS(z, E, S);
      r = cS(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = Nn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Nn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Nn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Nn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Nn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Nn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Nn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Nn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    qr(Sr, _r);
  }
  destroy() {
    qr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Xu = /* @__PURE__ */ Vu(() => new hS()), ph = /* @__PURE__ */ Vu(() => new gS());
let Yg = class extends Bg {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Tg(t);
    const r = ju(n);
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
    this.oHash.update(o), qr(o);
  }
  update(t) {
    return vc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    vc(this), Tt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const kc = (e, t, n) => new Yg(e, t).update(n).digest();
kc.create = (e, t) => new Yg(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const wo = BigInt(0), ui = BigInt(1);
function Sc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Vd(e, t) {
  const n = Vg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Xg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Wd(e, t) {
  Xg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Gs(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function hh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ui);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function mS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function bS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const qd = /* @__PURE__ */ new WeakMap(), Jg = /* @__PURE__ */ new WeakMap();
function Gd(e) {
  return Jg.get(e) || 1;
}
function yh(e) {
  if (e !== wo)
    throw new Error("invalid wNAF");
}
class vS {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > wo; )
      n & ui && (r = r.add(i)), i = i.double(), n >>= ui;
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
    const { windows: r, windowSize: i } = Wd(n, this.bits), o = [];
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
    const s = Wd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = hh(r, a, s);
      r = c, l ? o = o.add(Sc(f, n[p])) : i = i.add(Sc(u, n[d]));
    }
    return yh(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Wd(t, this.bits);
    for (let s = 0; s < o.windows && r !== wo; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = hh(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return yh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = qd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), qd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Gd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Gd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Xg(n, this.bits), Jg.set(t, n), qd.delete(t);
  }
  hasCache(t) {
    return Gd(t) !== 1;
  }
}
function xS(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > wo || r > wo; )
    n & ui && (o = o.add(i)), r & ui && (s = s.add(i)), i = i.double(), n >>= ui, r >>= ui;
  return { p1: o, p2: s };
}
function kS(e, t, n, r) {
  mS(n, e), bS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = Lg(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = Gs(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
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
function wh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return Q2(t), t;
  } else
    return Zs(e, { isLE: n });
}
function SS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > wo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = wh(t.p, n.Fp, r), o = wh(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const gh = (e, t) => (e + (e >= 0 ? t : -t) / Qg) / t;
function _S(e, t, n) {
  const [[r, i], [o, s]] = t, a = gh(s * e, n), c = gh(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Zn, f = l < Zn;
  u && (d = -d), f && (l = -l);
  const p = Gs(Math.ceil(Lg(n) / 2)) + ao;
  if (d < Zn || d >= p || l < Zn || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Ml(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Zd(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return xc(n.lowS, "lowS"), xc(n.prehash, "prehash"), n.format !== void 0 && Ml(n.format), n;
}
class AS extends Error {
  constructor(t = "") {
    super(t);
  }
}
const Vn = {
  // asn.1 DER encoding utils
  Err: AS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Vn;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = va(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? va(i.length / 2 | 128) : "";
      return va(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Vn;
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
      const { Err: t } = Vn;
      if (e < Zn)
        throw new t("integer: negative integers are not allowed");
      let n = va(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Vn;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return pd(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Vn, i = xt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Vn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, Zn = BigInt(0), ao = BigInt(1), Qg = BigInt(2), _a = BigInt(3), ES = BigInt(4);
function Qi(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = xt("private key", t);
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
function IS(e, t = {}) {
  const n = SS("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Gu(t, {}, {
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
  const d = tm(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(E, I, S) {
    const { x: b, y: P } = I.toAffine(), T = r.toBytes(b);
    if (xc(S, "isCompressed"), S) {
      l();
      const _ = !r.isOdd(P);
      return Ut(em(_), T);
    } else
      return Ut(Uint8Array.of(4), T, r.toBytes(P));
  }
  function f(E) {
    di(E, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: S } = d, b = E.length, P = E[0], T = E.subarray(1);
    if (b === I && (P === 2 || P === 3)) {
      const _ = r.fromBytes(T);
      if (!r.isValid(_))
        throw new Error("bad point: is not on curve, wrong x");
      const O = w(_);
      let B;
      try {
        B = r.sqrt(O);
      } catch (M) {
        const N = M instanceof Error ? ": " + M.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + N);
      }
      l();
      const C = r.isOdd(B);
      return (P & 1) === 1 !== C && (B = r.neg(B)), { x: _, y: B };
    } else if (b === S && P === 4) {
      const _ = r.BYTES, O = r.fromBytes(T.subarray(0, _)), B = r.fromBytes(T.subarray(_, _ * 2));
      if (!y(O, B))
        throw new Error("bad point: is not on curve");
      return { x: O, y: B };
    } else
      throw new Error(`bad point: got length ${b}, expected compressed=${I} or uncompressed=${S}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function w(E) {
    const I = r.sqr(E), S = r.mul(I, E);
    return r.add(r.add(S, r.mul(E, o.a)), o.b);
  }
  function y(E, I) {
    const S = r.sqr(I), b = w(E);
    return r.eql(S, b);
  }
  if (!y(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, _a), ES), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function k(E, I, S = !1) {
    if (!r.isValid(I) || S && r.is0(I))
      throw new Error(`bad point coordinate ${E}`);
    return I;
  }
  function x(E) {
    if (!(E instanceof R))
      throw new Error("ProjectivePoint expected");
  }
  function A(E) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return _S(E, c.basises, i.ORDER);
  }
  const $ = ah((E, I) => {
    const { X: S, Y: b, Z: P } = E;
    if (r.eql(P, r.ONE))
      return { x: S, y: b };
    const T = E.is0();
    I == null && (I = T ? r.ONE : r.inv(P));
    const _ = r.mul(S, I), O = r.mul(b, I), B = r.mul(P, I);
    if (T)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(B, r.ONE))
      throw new Error("invZ was invalid");
    return { x: _, y: O };
  }), H = ah((E) => {
    if (E.is0()) {
      if (t.allowInfinityPoint && !r.is0(E.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: I, y: S } = E.toAffine();
    if (!r.isValid(I) || !r.isValid(S))
      throw new Error("bad point: x or y not field elements");
    if (!y(I, S))
      throw new Error("bad point: equation left != right");
    if (!E.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(E, I, S, b, P) {
    return S = new R(r.mul(S.X, E), S.Y, S.Z), I = Sc(b, I), S = Sc(P, S), I.add(S);
  }
  class R {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(I, S, b) {
      this.X = k("x", I), this.Y = k("y", S, !0), this.Z = k("z", b), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: S, y: b } = I || {};
      if (!I || !r.isValid(S) || !r.isValid(b))
        throw new Error("invalid affine point");
      if (I instanceof R)
        throw new Error("projective point not allowed");
      return r.is0(S) && r.is0(b) ? R.ZERO : new R(S, b, r.ONE);
    }
    static fromBytes(I) {
      const S = R.fromAffine(h(di(I, void 0, "point")));
      return S.assertValidity(), S;
    }
    static fromHex(I) {
      return R.fromBytes(xt("pointHex", I));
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
    precompute(I = 8, S = !0) {
      return K.createCache(this, I), S || this.multiply(_a), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      H(this);
    }
    hasEvenY() {
      const { y: I } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(I);
    }
    /** Compare one point to another. */
    equals(I) {
      x(I);
      const { X: S, Y: b, Z: P } = this, { X: T, Y: _, Z: O } = I, B = r.eql(r.mul(S, O), r.mul(T, P)), C = r.eql(r.mul(b, O), r.mul(_, P));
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
      const { a: I, b: S } = o, b = r.mul(S, _a), { X: P, Y: T, Z: _ } = this;
      let O = r.ZERO, B = r.ZERO, C = r.ZERO, U = r.mul(P, P), M = r.mul(T, T), N = r.mul(_, _), F = r.mul(P, T);
      return F = r.add(F, F), C = r.mul(P, _), C = r.add(C, C), O = r.mul(I, C), B = r.mul(b, N), B = r.add(O, B), O = r.sub(M, B), B = r.add(M, B), B = r.mul(O, B), O = r.mul(F, O), C = r.mul(b, C), N = r.mul(I, N), F = r.sub(U, N), F = r.mul(I, F), F = r.add(F, C), C = r.add(U, U), U = r.add(C, U), U = r.add(U, N), U = r.mul(U, F), B = r.add(B, U), N = r.mul(T, _), N = r.add(N, N), U = r.mul(N, F), O = r.sub(O, U), C = r.mul(N, M), C = r.add(C, C), C = r.add(C, C), new R(O, B, C);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      x(I);
      const { X: S, Y: b, Z: P } = this, { X: T, Y: _, Z: O } = I;
      let B = r.ZERO, C = r.ZERO, U = r.ZERO;
      const M = o.a, N = r.mul(o.b, _a);
      let F = r.mul(S, T), W = r.mul(b, _), Z = r.mul(P, O), j = r.add(S, b), Y = r.add(T, _);
      j = r.mul(j, Y), Y = r.add(F, W), j = r.sub(j, Y), Y = r.add(S, P);
      let X = r.add(T, O);
      return Y = r.mul(Y, X), X = r.add(F, Z), Y = r.sub(Y, X), X = r.add(b, P), B = r.add(_, O), X = r.mul(X, B), B = r.add(W, Z), X = r.sub(X, B), U = r.mul(M, Y), B = r.mul(N, Z), U = r.add(B, U), B = r.sub(W, U), U = r.add(W, U), C = r.mul(B, U), W = r.add(F, F), W = r.add(W, F), Z = r.mul(M, Z), Y = r.mul(N, Y), W = r.add(W, Z), Z = r.sub(F, Z), Z = r.mul(M, Z), Y = r.add(Y, Z), F = r.mul(W, Y), C = r.add(C, F), F = r.mul(X, Y), B = r.mul(j, B), B = r.sub(B, F), F = r.mul(j, W), U = r.mul(X, U), U = r.add(U, F), new R(B, C, U);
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
      const { endo: S } = t;
      if (!i.isValidNot0(I))
        throw new Error("invalid scalar: out of range");
      let b, P;
      const T = (_) => K.cached(this, _, (O) => Vd(R, O));
      if (S) {
        const { k1neg: _, k1: O, k2neg: B, k2: C } = A(I), { p: U, f: M } = T(O), { p: N, f: F } = T(C);
        P = M.add(F), b = L(S.beta, U, N, _, B);
      } else {
        const { p: _, f: O } = T(I);
        b = _, P = O;
      }
      return Vd(R, [b, P])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: S } = t, b = this;
      if (!i.isValid(I))
        throw new Error("invalid scalar: out of range");
      if (I === Zn || b.is0())
        return R.ZERO;
      if (I === ao)
        return b;
      if (K.hasCache(this))
        return this.multiply(I);
      if (S) {
        const { k1neg: P, k1: T, k2neg: _, k2: O } = A(I), { p1: B, p2: C } = xS(R, b, T, O);
        return L(S.beta, B, C, P, _);
      } else
        return K.unsafe(b, I);
    }
    multiplyAndAddUnsafe(I, S, b) {
      const P = this.multiplyUnsafe(S).add(I.multiplyUnsafe(b));
      return P.is0() ? void 0 : P;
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
      return s === ao ? !0 : I ? I(R, this) : K.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return s === ao ? this : I ? I(R, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(I = !0) {
      return xc(I, "isCompressed"), this.assertValidity(), p(R, this, I);
    }
    toHex(I = !0) {
      return bi(this.toBytes(I));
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
      return Vd(R, I);
    }
    static msm(I, S) {
      return kS(R, i, I, S);
    }
    static fromPrivateKey(I) {
      return R.BASE.multiply(Qi(i, I));
    }
  }
  R.BASE = new R(o.Gx, o.Gy, r.ONE), R.ZERO = new R(r.ZERO, r.ONE, r.ZERO), R.Fp = r, R.Fn = i;
  const z = i.BITS, K = new vS(R, t.endo ? Math.ceil(z / 2) : z);
  return R.BASE.precompute(8), R;
}
function em(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function tm(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function PS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Cg, i = Object.assign(tm(e.Fp, n), { seed: Gg(n.ORDER) });
  function o(p) {
    try {
      return !!Qi(n, p);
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
    return tS(di(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(Qi(n, p)).toBytes(h);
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
    const m = xt("key", p).length;
    return m === w || m === y;
  }
  function u(p, h, w = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const y = Qi(n, p);
    return e.fromHex(h).multiply(y).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => Qi(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function TS(e, t, n = {}) {
  Tg(t), Gu(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Cg, i = n.hmac || ((S, ...b) => kc(t, S, Ut(...b))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = PS(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function y(S) {
    const b = a >> ao;
    return S > b;
  }
  function m(S, b) {
    if (!s.isValidNot0(b))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return b;
  }
  function v(S, b) {
    Ml(b);
    const P = p.signature, T = b === "compact" ? P : b === "recovered" ? P + 1 : void 0;
    return di(S, T, `${b} signature`);
  }
  class k {
    constructor(b, P, T) {
      this.r = m("r", b), this.s = m("s", P), T != null && (this.recovery = T), Object.freeze(this);
    }
    static fromBytes(b, P = w) {
      v(b, P);
      let T;
      if (P === "der") {
        const { r: C, s: U } = Vn.toSig(di(b));
        return new k(C, U);
      }
      P === "recovered" && (T = b[0], P = "compact", b = b.subarray(1));
      const _ = s.BYTES, O = b.subarray(0, _), B = b.subarray(_, _ * 2);
      return new k(s.fromBytes(O), s.fromBytes(B), T);
    }
    static fromHex(b, P) {
      return this.fromBytes(_s(b), P);
    }
    addRecoveryBit(b) {
      return new k(this.r, this.s, b);
    }
    recoverPublicKey(b) {
      const P = o.ORDER, { r: T, s: _, recovery: O } = this;
      if (O == null || ![0, 1, 2, 3].includes(O))
        throw new Error("recovery id invalid");
      if (a * Qg < P && O > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const C = O === 2 || O === 3 ? T + a : T;
      if (!o.isValid(C))
        throw new Error("recovery id 2 or 3 invalid");
      const U = o.toBytes(C), M = e.fromBytes(Ut(em((O & 1) === 0), U)), N = s.inv(C), F = A(xt("msgHash", b)), W = s.create(-F * N), Z = s.create(_ * N), j = e.BASE.multiplyUnsafe(W).add(M.multiplyUnsafe(Z));
      if (j.is0())
        throw new Error("point at infinify");
      return j.assertValidity(), j;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return y(this.s);
    }
    toBytes(b = w) {
      if (Ml(b), b === "der")
        return _s(Vn.hexFromSig(this));
      const P = s.toBytes(this.r), T = s.toBytes(this.s);
      if (b === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Ut(Uint8Array.of(this.recovery), P, T);
      }
      return Ut(P, T);
    }
    toHex(b) {
      return bi(this.toBytes(b));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(b) {
      return k.fromBytes(xt("sig", b), "compact");
    }
    static fromDER(b) {
      return k.fromBytes(xt("sig", b), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new k(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return bi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return bi(this.toBytes("compact"));
    }
  }
  const x = n.bits2int || function(b) {
    if (b.length > 8192)
      throw new Error("input is too large");
    const P = pd(b), T = b.length * 8 - c;
    return T > 0 ? P >> BigInt(T) : P;
  }, A = n.bits2int_modN || function(b) {
    return s.create(x(b));
  }, $ = Gs(c);
  function H(S) {
    return V2("num < 2^" + c, S, Zn, $), s.toBytes(S);
  }
  function L(S, b) {
    return di(S, void 0, "message"), b ? di(t(S), void 0, "prehashed message") : S;
  }
  function R(S, b, P) {
    if (["recovered", "canonical"].some((W) => W in P))
      throw new Error("sign() legacy options not supported");
    const { lowS: T, prehash: _, extraEntropy: O } = Zd(P, h);
    S = L(S, _);
    const B = A(S), C = Qi(s, b), U = [H(C), H(B)];
    if (O != null && O !== !1) {
      const W = O === !0 ? r(p.secretKey) : O;
      U.push(xt("extraEntropy", W));
    }
    const M = Ut(...U), N = B;
    function F(W) {
      const Z = x(W);
      if (!s.isValidNot0(Z))
        return;
      const j = s.inv(Z), Y = e.BASE.multiply(Z).toAffine(), X = s.create(Y.x);
      if (X === Zn)
        return;
      const pe = s.create(j * s.create(N + X * C));
      if (pe === Zn)
        return;
      let fe = (Y.x === X ? 0 : 2) | Number(Y.y & ao), Ne = pe;
      return T && y(pe) && (Ne = s.neg(pe), fe ^= 1), new k(X, Ne, fe);
    }
    return { seed: M, k2sig: F };
  }
  function z(S, b, P = {}) {
    S = xt("message", S);
    const { seed: T, k2sig: _ } = R(S, b, P);
    return W2(t.outputLen, s.BYTES, i)(T, _);
  }
  function K(S) {
    let b;
    const P = typeof S == "string" || fd(S), T = !P && S !== null && typeof S == "object" && typeof S.r == "bigint" && typeof S.s == "bigint";
    if (!P && !T)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (T)
      b = new k(S.r, S.s);
    else if (P) {
      try {
        b = k.fromBytes(xt("sig", S), "der");
      } catch (_) {
        if (!(_ instanceof Vn.Err))
          throw _;
      }
      if (!b)
        try {
          b = k.fromBytes(xt("sig", S), "compact");
        } catch {
          return !1;
        }
    }
    return b || !1;
  }
  function E(S, b, P, T = {}) {
    const { lowS: _, prehash: O, format: B } = Zd(T, h);
    if (P = xt("publicKey", P), b = L(xt("message", b), O), "strict" in T)
      throw new Error("options.strict was renamed to lowS");
    const C = B === void 0 ? K(S) : k.fromBytes(xt("sig", S), B);
    if (C === !1)
      return !1;
    try {
      const U = e.fromBytes(P);
      if (_ && C.hasHighS())
        return !1;
      const { r: M, s: N } = C, F = A(b), W = s.inv(N), Z = s.create(F * W), j = s.create(M * W), Y = e.BASE.multiplyUnsafe(Z).add(U.multiplyUnsafe(j));
      return Y.is0() ? !1 : s.create(Y.x) === M;
    } catch {
      return !1;
    }
  }
  function I(S, b, P = {}) {
    const { prehash: T } = Zd(P, h);
    return b = L(b, T), k.fromBytes(S, "recovered").recoverPublicKey(b).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: l,
    getSharedSecret: u,
    utils: f,
    lengths: p,
    Point: e,
    sign: z,
    verify: E,
    recoverPublicKey: I,
    Signature: k,
    hash: t
  });
}
function OS(e) {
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
  const i = Zs(t.n, {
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
function RS(e) {
  const { CURVE: t, curveOpts: n } = OS(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function BS(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Wg(n.Fn.ORDER, n.Fn.BITS))
  });
}
function CS(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = RS(e), o = IS(t, n), s = TS(o, r, i);
  return BS(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function $S(e, t) {
  const n = (r) => CS({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ju = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, US = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, mh = /* @__PURE__ */ BigInt(2);
function HS(e) {
  const t = Ju.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Rt(l, n, t) * l % t, f = Rt(u, n, t) * l % t, p = Rt(f, mh, t) * d % t, h = Rt(p, i, t) * p % t, w = Rt(h, o, t) * h % t, y = Rt(w, a, t) * w % t, m = Rt(y, c, t) * y % t, v = Rt(m, a, t) * w % t, k = Rt(v, n, t) * l % t, x = Rt(k, s, t) * h % t, A = Rt(x, r, t) * d % t, $ = Rt(A, mh, t);
  if (!Dl.eql(Dl.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const Dl = Zs(Ju.p, { sqrt: HS }), Kn = $S({ ...Ju, Fp: Dl, lowS: !0, endo: US }, Xu), LS = /* @__PURE__ */ Uint8Array.from([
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
]), nm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), zS = nm.map((e) => (9 * e + 5) % 16), rm = /* @__PURE__ */ (() => {
  const n = [[nm], [zS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => LS[o]));
  return n;
})(), im = rm[0], om = rm[1], sm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), NS = /* @__PURE__ */ im.map((e, t) => e.map((n) => sm[t][n])), MS = /* @__PURE__ */ om.map((e, t) => e.map((n) => sm[t][n])), DS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), KS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function bh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Aa = /* @__PURE__ */ new Uint32Array(16);
class FS extends Yu {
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
      Aa[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = DS[p], y = KS[p], m = im[p], v = om[p], k = NS[p], x = MS[p];
      for (let A = 0; A < 16; A++) {
        const $ = ba(r + bh(p, o, a, d) + Aa[m[A]] + w, k[A]) + u | 0;
        r = u, u = d, d = ba(a, 10) | 0, a = o, o = $;
      }
      for (let A = 0; A < 16; A++) {
        const $ = ba(i + bh(h, s, c, l) + Aa[v[A]] + y, x[A]) + f | 0;
        i = f, f = l, l = ba(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    qr(Aa);
  }
  destroy() {
    this.destroyed = !0, qr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const jS = /* @__PURE__ */ Vu(() => new FS());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function As(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function am(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function cm(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function go(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function Co(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function _c(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function Ac(e, t) {
  if (!am(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Qu(e, t) {
  if (!am(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function hd(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function ef(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  Ac("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (_c(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (_c(i), i.map((o) => {
      go("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function tf(e = "") {
  return go("join", e), {
    encode: (t) => (Ac("join.decode", t), t.join(e)),
    decode: (t) => (go("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function VS(e, t = "=") {
  return Co(e), go("padding", t), {
    encode(n) {
      for (Ac("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      Ac("padding.decode", n);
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
function Kl(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (_c(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (Co(a), a < 0 || a >= t)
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
const dm = (e, t) => t === 0 ? e : dm(t, e % t), Ec = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - dm(e, t)), Qa = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function Ic(e, t, n, r) {
  if (_c(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ Ec(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ Ec(t, n)}`);
  let i = 0, o = 0;
  const s = Qa[t], a = Qa[n] - 1, c = [];
  for (const d of e) {
    if (Co(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = Qa[o];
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
function lm(e) {
  Co(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!As(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Kl(Array.from(n), t, e);
    },
    decode: (n) => (Qu("radix.decode", n), Uint8Array.from(Kl(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function um(e, t = !1) {
  if (Co(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ Ec(8, e) > 32 || /* @__PURE__ */ Ec(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!As(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return Ic(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Qu("radix2.decode", n), Uint8Array.from(Ic(n, e, 8, t)))
  };
}
function vh(e) {
  return cm(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function fm(e, t) {
  return Co(e), cm(t), {
    encode(n) {
      if (!As(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!As(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Ea = {
  alphabet: ef,
  chain: hd,
  checksum: fm,
  convertRadix: Kl,
  convertRadix2: Ic,
  radix: lm,
  radix2: um,
  join: tf,
  padding: VS
}, WS = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ hd(/* @__PURE__ */ lm(58), /* @__PURE__ */ ef(e), /* @__PURE__ */ tf("")), pm = /* @__PURE__ */ WS("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), hm = (e) => /* @__PURE__ */ hd(fm(4, (t) => e(e(t))), pm), qS = hm, Fl = /* @__PURE__ */ hd(/* @__PURE__ */ ef("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ tf("")), xh = [996825010, 642813549, 513874426, 1027748829, 705979059];
function Vo(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < xh.length; r++)
    (t >> r & 1) === 1 && (n ^= xh[r]);
  return n;
}
function kh(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = Vo(i) ^ s >> 5;
  }
  i = Vo(i);
  for (let o = 0; o < r; o++)
    i = Vo(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = Vo(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = Vo(i);
  return i ^= n, Fl.encode(Ic([i % Qa[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function ym(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ um(5), r = n.decode, i = n.encode, o = vh(r);
  function s(u, f, p = 90) {
    go("bech32.encode prefix", u), As(f) && (f = Array.from(f)), Qu("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const w = h + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const y = u.toLowerCase(), m = kh(y, f, t);
    return `${y}1${Fl.encode(f)}${m}`;
  }
  function a(u, f = 90) {
    go("bech32.decode input", u);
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
    const v = Fl.decode(m).slice(0, -6), k = kh(y, v, t);
    if (!m.endsWith(k))
      throw new Error(`Invalid checksum in ${u}: expected "${k}"`);
    return { prefix: y, words: v };
  }
  const c = vh(a);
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
const Sh = /* @__PURE__ */ ym("bech32"), _h = /* @__PURE__ */ ym("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Ia = Kn.ProjectivePoint, Yd = hm(Xu);
function Ah(e) {
  Tt(e);
  const t = e.length === 0 ? "0" : bi(e);
  return BigInt("0x" + t);
}
function GS(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return _s(e.toString(16).padStart(64, "0"));
}
const ZS = Rg("Bitcoin seed"), Xd = { private: 76066276, public: 76067358 }, Jd = 2147483648, YS = (e) => jS(Xu(e)), XS = (e) => so(e).getUint32(0, !1), Pa = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return so(t).setUint32(0, e, !1), t;
};
class $r {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return XS(this.pubHash);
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
    return Yd.encode(this.serialize(this.versions.private, Ut(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Yd.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Xd) {
    if (Tt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = kc(ph, ZS, t);
    return new $r({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Xd) {
    const r = Yd.decode(t), i = so(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new $r({ ...s, privateKey: a.slice(1) }) : new $r({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return $r.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Xd, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!Kn.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Ah(t.privateKey), this.privKeyBytes = GS(this.privKey), this.pubKey = Kn.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = Ia.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = YS(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= Jd)
        throw new Error("Invalid index");
      o[2] === "'" && (a += Jd), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = Pa(t);
    if (t >= Jd) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = Ut(new Uint8Array([0]), a, n);
    } else
      n = Ut(this.pubKey, n);
    const r = kc(ph, this.chainCode, n), i = Ah(r.slice(0, 32)), o = r.slice(32);
    if (!Kn.utils.isValidPrivateKey(i))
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
        const a = $t(this.privKey + i, Kn.CURVE.n);
        if (!Kn.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = Ia.fromHex(this.pubKey).add(Ia.fromPrivateKey(i));
        if (a.equals(Ia.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new $r(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Tt(t, 32), Kn.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Tt(t, 32), Tt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = Kn.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return Kn.verify(r, t, this.publicKey);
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
    return Tt(n, 33), Ut(Pa(t), new Uint8Array([this.depth]), Pa(this.parentFingerprint), Pa(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function JS(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ds(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function $o(e, ...t) {
  if (!JS(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function wm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  ds(e.outputLen), ds(e.blockLen);
}
function Pc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function QS(e, t) {
  $o(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Ii(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ec(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function hn(e, t) {
  return e << 32 - t | e >>> t;
}
function gm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function nf(e) {
  return typeof e == "string" && (e = gm(e)), $o(e), e;
}
function Eh(e) {
  return typeof e == "string" && (e = gm(e)), $o(e), e;
}
function e_(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let mm = class {
};
function bm(e) {
  const t = (r) => e().update(nf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class vm extends mm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, wm(t);
    const r = nf(n);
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
    this.oHash.update(o), Ii(o);
  }
  update(t) {
    return Pc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Pc(this), $o(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const xm = (e, t, n) => new vm(e, t).update(n).digest();
xm.create = (e, t) => new vm(e, t);
function t_(e, t, n, r) {
  wm(e);
  const i = e_({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (ds(o), ds(s), ds(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Eh(t), d = Eh(n), l = new Uint8Array(s), u = xm.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function n_(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Ii(i), n;
}
function r_(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = t_(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = ec(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const w = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let y = 1; y < i; y++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < w.length; m++)
        w[m] ^= f[m];
    }
  }
  return n_(a, c, s, d, f);
}
function i_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function o_(e, t, n) {
  return e & t ^ ~e & n;
}
function s_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let km = class extends mm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ec(this.buffer);
  }
  update(t) {
    Pc(this), t = nf(t), $o(t);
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
    Pc(this), QS(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ii(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    i_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ec(t), c = this.outputLen;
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
const Ar = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), at = /* @__PURE__ */ Uint32Array.from([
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
]), Ta = /* @__PURE__ */ BigInt(2 ** 32 - 1), Ih = /* @__PURE__ */ BigInt(32);
function a_(e, t = !1) {
  return t ? { h: Number(e & Ta), l: Number(e >> Ih & Ta) } : { h: Number(e >> Ih & Ta) | 0, l: Number(e & Ta) | 0 };
}
function c_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = a_(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Ph = (e, t, n) => e >>> n, Th = (e, t, n) => e << 32 - n | t >>> n, Vi = (e, t, n) => e >>> n | t << 32 - n, Wi = (e, t, n) => e << 32 - n | t >>> n, Oa = (e, t, n) => e << 64 - n | t >>> n - 32, Ra = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Mn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const d_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), l_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, u_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), f_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, p_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), h_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, y_ = /* @__PURE__ */ Uint32Array.from([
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
]), Er = /* @__PURE__ */ new Uint32Array(64);
let w_ = class extends km {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Ar[0] | 0, this.B = Ar[1] | 0, this.C = Ar[2] | 0, this.D = Ar[3] | 0, this.E = Ar[4] | 0, this.F = Ar[5] | 0, this.G = Ar[6] | 0, this.H = Ar[7] | 0;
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
      Er[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Er[u - 15], p = Er[u - 2], h = hn(f, 7) ^ hn(f, 18) ^ f >>> 3, w = hn(p, 17) ^ hn(p, 19) ^ p >>> 10;
      Er[u] = w + Er[u - 7] + h + Er[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = hn(a, 6) ^ hn(a, 11) ^ hn(a, 25), p = l + f + o_(a, c, d) + y_[u] + Er[u] | 0, w = (hn(r, 2) ^ hn(r, 13) ^ hn(r, 22)) + s_(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Ii(Er);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ii(this.buffer);
  }
};
const Sm = c_([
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
].map((e) => BigInt(e))), g_ = Sm[0], m_ = Sm[1], Ir = /* @__PURE__ */ new Uint32Array(80), Pr = /* @__PURE__ */ new Uint32Array(80);
class b_ extends km {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = at[0] | 0, this.Al = at[1] | 0, this.Bh = at[2] | 0, this.Bl = at[3] | 0, this.Ch = at[4] | 0, this.Cl = at[5] | 0, this.Dh = at[6] | 0, this.Dl = at[7] | 0, this.Eh = at[8] | 0, this.El = at[9] | 0, this.Fh = at[10] | 0, this.Fl = at[11] | 0, this.Gh = at[12] | 0, this.Gl = at[13] | 0, this.Hh = at[14] | 0, this.Hl = at[15] | 0;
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
      Ir[k] = t.getUint32(n), Pr[k] = t.getUint32(n += 4);
    for (let k = 16; k < 80; k++) {
      const x = Ir[k - 15] | 0, A = Pr[k - 15] | 0, $ = Vi(x, A, 1) ^ Vi(x, A, 8) ^ Ph(x, A, 7), H = Wi(x, A, 1) ^ Wi(x, A, 8) ^ Th(x, A, 7), L = Ir[k - 2] | 0, R = Pr[k - 2] | 0, z = Vi(L, R, 19) ^ Oa(L, R, 61) ^ Ph(L, R, 6), K = Wi(L, R, 19) ^ Ra(L, R, 61) ^ Th(L, R, 6), E = u_(H, K, Pr[k - 7], Pr[k - 16]), I = f_(E, $, z, Ir[k - 7], Ir[k - 16]);
      Ir[k] = I | 0, Pr[k] = E | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: y, Hh: m, Hl: v } = this;
    for (let k = 0; k < 80; k++) {
      const x = Vi(u, f, 14) ^ Vi(u, f, 18) ^ Oa(u, f, 41), A = Wi(u, f, 14) ^ Wi(u, f, 18) ^ Ra(u, f, 41), $ = u & p ^ ~u & w, H = f & h ^ ~f & y, L = p_(v, A, H, m_[k], Pr[k]), R = h_(L, m, x, $, g_[k], Ir[k]), z = L | 0, K = Vi(r, i, 28) ^ Oa(r, i, 34) ^ Oa(r, i, 39), E = Wi(r, i, 28) ^ Ra(r, i, 34) ^ Ra(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = w | 0, v = y | 0, w = p | 0, y = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Mn(d | 0, l | 0, R | 0, z | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const b = d_(z, E, S);
      r = l_(b, R, K, I), i = b | 0;
    }
    ({ h: r, l: i } = Mn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Mn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Mn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Mn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Mn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Mn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: y } = Mn(this.Gh | 0, this.Gl | 0, w | 0, y | 0), { h: m, l: v } = Mn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, y, m, v);
  }
  roundClean() {
    Ii(Ir, Pr);
  }
  destroy() {
    Ii(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const v_ = /* @__PURE__ */ bm(() => new w_()), x_ = /* @__PURE__ */ bm(() => new b_());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const k_ = (e) => e[0] === "あいこくしん";
function _m(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Am(e) {
  const t = _m(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Em(e) {
  $o(e, 16, 20, 24, 28, 32);
}
const S_ = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([v_(e)[0] >> t << t]);
};
function Im(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Ea.chain(Ea.checksum(1, S_), Ea.radix2(11, !0), Ea.alphabet(e));
}
function Pm(e, t) {
  const { words: n } = Am(e), r = Im(t).decode(n);
  return Em(r), r;
}
function __(e, t) {
  return Em(e), Im(t).encode(e).join(k_(t) ? "　" : " ");
}
function A_(e, t) {
  try {
    Pm(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const E_ = (e) => _m("mnemonic" + e);
function I_(e, t = "") {
  return r_(x_, Am(e).nfkd, E_(t), { c: 2048, dkLen: 64 });
}
const Uo = `abandon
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
`), mo = "bitcoin-address-types-v1", sr = 20, Tm = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), fi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Om = [16, 20, 24, 28, 32], P_ = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function nn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Sn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function rf(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= sr) throw new Error("invalid protected HD account");
  return e;
}
function Rm(e) {
  const t = nn(e), n = rf(t.account);
  if (t.chain === "bitcoin") {
    if (Sn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Sn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Es(e, t, n = "p2tr") {
  if (rf(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function qn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Le(e);
  if (t ? !gt.utils.isValidPublicKey(n, !1) : !be.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Bi(e) {
  const t = nn(e);
  if (Sn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== mo || !Array.isArray(t.accounts) || t.accounts.length !== sr) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: mo, accounts: t.accounts.map((n, r) => {
    const i = nn(n);
    if (Sn(i, P_), rf(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: qn(i.evm), bitcoin: qn(i.bitcoin), solana: qn(i.solana, !0), bitcoin_p2pkh: qn(i.bitcoin_p2pkh), bitcoin_p2wpkh: qn(i.bitcoin_p2wpkh) };
  }) };
}
function T_(e) {
  if (!Om.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Tm), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Bm(e) {
  const t = e[29];
  if (!Om.includes(t) || e.length !== 95 + t || Tm.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function O_(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(fi.length + 64);
  return t.set(fi), t.set(e, fi.length), t;
}
function Cm(e) {
  if (e.length === fi.length + 64 && fi.every((n, r) => n === e[r]))
    return e.slice(fi.length, fi.length + 64);
  const t = Bm(e);
  return t.entropy.fill(0), t.seed;
}
function jl(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function $m(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function R_(e) {
  return __(e, Uo);
}
function Um(e, t) {
  const n = $m(e), r = Pm(n, Uo);
  try {
    return { entropy: r, seed: I_(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Hm(e, t) {
  let n = Ul(Rl, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Ul(Rl, n.subarray(32), i);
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
function B_(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = $r.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Oh(e, t, n) {
  const r = Rm(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return B_(e, Es(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Hm(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function Is(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = $r.fromMasterSeed(e);
  try {
    return Array.from({ length: sr }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return G(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = Hm(e, r);
      try {
        return { account: r, evm: i(Es("evm", r)), bitcoin: i(Es("bitcoin", r)), solana: G(gt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function yd(e) {
  const t = Le(qn(e.evm)), n = G(bc(be.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = G(bc(new TextEncoder().encode(n))), i = (d) => Ku(oe(Le(qn(d)))), o = Le(qn(e.bitcoin)).slice(1), s = BigInt(`0x${G(Rr.utils.taggedHash("TapTweak", o))}`);
  if (s >= be.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = be.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(be.Point.BASE.multiply(s));
  if (c.equals(be.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: qS(oe).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Sh.encode("bc", [0, ...Sh.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: _h.encode("bc", [1, ..._h.toWords(c.toBytes(!0).slice(1))]),
    solana: pm.encode(Le(qn(e.solana, !0)))
  };
}
function of(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return G(oe(new TextEncoder().encode(t)));
}
function Tc(e) {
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
  return r(t, 1), nn(t);
}
function pi(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function C_(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  pi(e.nonce, [12]), pi(e.ciphertext, [112, 127, 131, 135, 139, 143]), pi(t.dek_nonce, [12]), pi(t.wrapped_dek, [48]);
}
const Rh = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function $_(e) {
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
          if (!Object.hasOwn(Rh, u)) return !1;
          l = Rh[u];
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
const bo = "hpke-x25519-hkdfsha256-aes256gcm-v1", Lm = "avault:blind-box:v1", U_ = "avault:blind-box:aad:v1", Ps = "machine-aesgcm-v1", wd = 1, sf = 2, H_ = "avault:passkey-probe-salt:v1\0", L_ = "avault:passkey-probe-fp:v1\0", gd = "ecdsa-secp256k1-recoverable", Ts = "ed25519", Oc = "ecdsa-secp256k1-der", af = "schnorr-secp256k1-bip340", Os = "schnorr-secp256k1-bip341-keypath", ve = 32, _n = 12, sn = 32, z_ = "avault:protected-vmk:kek-passkey:v1", N_ = /^[A-Za-z_][A-Za-z0-9_]*$/, M_ = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, D_ = "avault:protected-root-meta:v1", K_ = new TextEncoder(), F_ = new TextDecoder();
function cf(e) {
  switch (e) {
    case Ts:
    case gd:
    case Oc:
    case af:
    case Os:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function ar(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function df(e) {
  if (cf(e), e === Ts) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function ye(e, t = "bytes") {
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
  const t = ye(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function De(e) {
  return K_.encode(e);
}
function Rc(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Rc).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Rc(t[n])}`).join(",")}}`;
}
function An(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = ye(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function V(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function zt(e) {
  return Le(e.startsWith("0x") ? e.slice(2) : e);
}
function Bh(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? zt(e) : V(e);
}
function j_(e) {
  return G(ye(e));
}
function Ys(e, t = "bytes") {
  return ye(e, t);
}
function ue(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Qt(e) {
  e && new Uint8Array(e).fill(0);
}
async function Rs(e, t, n, r) {
  let i, o, s, a;
  try {
    i = rt(e), o = rt(t), s = rt(n), a = r ? rt(r) : void 0;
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
    Qt(i), Qt(o), Qt(s), Qt(a);
  }
}
async function Xs(e, t, n, r) {
  let i, o, s, a;
  try {
    i = rt(e), o = rt(t), s = rt(n), a = r ? rt(r) : void 0;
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
    Qt(i), Qt(o), Qt(s), Qt(a);
  }
}
async function V_(e, t, n, r) {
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
    Qt(i), Qt(o), Qt(s);
  }
}
async function zm(e, t) {
  const n = ye(e, "passkey PRF output");
  try {
    const r = ye(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return ue(r, sn, "passkey PRF salt"), await V_(n, r, De(z_), ve);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function Bs() {
  return An(ve);
}
function Nm() {
  return An(sn);
}
function lf(e) {
  const t = ye(e, "passkey PRF salt");
  try {
    return ue(t, sn, "passkey PRF salt"), { prf: { eval: { first: rt(t) } } };
  } finally {
    t.fill(0);
  }
}
function W_(e) {
  const t = e.filter(
    (o) => typeof o == "object" && o !== null && o.kind === "passkey"
  );
  if (t.length > sf)
    throw new Error("too many protected VMK copies");
  if (t.length <= 1) return;
  let n;
  const r = [], i = [];
  for (const o of t) {
    if (typeof o.prf_salt != "string" || typeof o.nonce != "string")
      throw new Error("invalid protected passkey copy");
    const s = V(o.prf_salt);
    if (ue(s, sn, "passkey PRF salt"), !n)
      n = s;
    else if (!se(s, n))
      throw new Error("mismatched passkey PRF salt across copies");
    const a = V(o.nonce);
    if (ue(a, _n, "passkey copy nonce"), r.some((c) => se(c, a)))
      throw new Error("duplicate passkey nonce across copies");
    if (r.push(a), o.credential_id !== void 0) {
      if (typeof o.credential_id != "string" || o.credential_id.length === 0)
        throw new Error("invalid passkey credential_id");
      const c = V(o.credential_id);
      if (c.length === 0) throw new Error("invalid passkey credential_id");
      if (i.some((d) => se(d, c)))
        throw new Error("duplicate passkey credential_id across copies");
      i.push(c);
    }
  }
}
function Je(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== wd || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return W_(t.copies), t;
}
async function ls(e, t, n) {
  let r, i, o;
  try {
    r = ye(e, "VMK"), ue(r, ve, "VMK");
    const s = (n?.forbiddenNonces ?? []).map((d) => ye(d, "forbidden nonce"));
    let a = An(_n);
    if (s.some((d) => se(d, a)) && (a = An(_n)), s.some((d) => se(d, a)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = ye(t.prfSalt, "passkey PRF salt"), ue(o, sn, "passkey PRF salt"), i = await zm(t.prfOutput, o);
    const c = await Rs(i, a, r);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: J(o),
      nonce: J(a),
      wrapped: J(c),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), r?.fill(0);
  }
}
async function Vl(e, t) {
  const n = ye(e, "VMK");
  try {
    if (ue(n, ve, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > sf)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = ye(t[0].prfSalt, "passkey PRF salt");
      ue(o, sn, "passkey PRF salt");
      const s = [];
      for (const a of t) {
        const c = ye(a.prfSalt, "passkey PRF salt");
        if (ue(c, sn, "passkey PRF salt"), !se(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (a.credentialId !== void 0) {
          const d = V(a.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (s.some((l) => se(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          s.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const s = await ls(n, o, { forbiddenNonces: i });
      i.push(V(s.nonce)), r.push(s);
    }
    return JSON.stringify({ v: wd, copies: r });
  } finally {
    n.fill(0);
  }
}
class Wl extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function Ch(e, t) {
  const n = V(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = V(e.nonce), i = V(e.wrapped), o = await zm(t.prfOutput, n);
  try {
    return await Xs(o, r, i);
  } catch (s) {
    throw typeof s == "object" && s !== null && s.name === "OperationError" ? new Wl() : s;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function $h(e) {
  try {
    return V(e.prf_salt).length === sn && V(e.nonce).length === _n && V(e.wrapped).length === ve + 16;
  } catch {
    return !1;
  }
}
function Uh(e, t) {
  if (!(!e.credential_id || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = V(e.credential_id), r = t.credentialIdBytes !== void 0 ? ye(t.credentialIdBytes, "credentialId") : V(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : se(r, n);
    } catch {
      return;
    }
}
async function Mm(e, t) {
  const n = Je(e);
  let r = null;
  for (const [c, d] of n.copies.entries())
    if (d.kind === "passkey" && Uh(d, t) === !0) {
      r = c;
      break;
    }
  if (r !== null) {
    const c = n.copies[r];
    try {
      const d = await Ch(c, t);
      try {
        return ue(d, ve, "VMK"), {
          vmk: d,
          copyIndex: r,
          ...c.credential_id ? { credentialId: c.credential_id } : {}
        };
      } catch (l) {
        throw d.fill(0), l;
      }
    } catch (d) {
      if (d instanceof Wl && $h(c)) {
        const l = {
          ...t.authFlags ? { auth_flags: t.authFlags } : {},
          factor_match: "matched",
          copy_index: r
        }, u = (t.authFlags?.uv ?? t.uv) === !1 ? "passkey_uv_missing" : "passkey_prf_mismatch";
        throw new g(u, void 0, !1, l);
      }
      throw new Error("no protected VMK copy could be unwrapped");
    }
  }
  const i = [], o = [];
  for (const [c, d] of n.copies.entries())
    d.kind === "passkey" && (d.credential_id ? o.push(c) : i.push(c));
  let s = !1, a = !1;
  for (const c of [...i, ...o]) {
    const d = n.copies[c];
    try {
      const l = await Ch(d, t);
      try {
        return ue(l, ve, "VMK"), {
          vmk: l,
          copyIndex: c,
          ...d.credential_id ? { credentialId: d.credential_id } : {}
        };
      } catch (u) {
        throw l.fill(0), u;
      }
    } catch (l) {
      l instanceof Wl && $h(d) && (s = !0, Uh(d, t) !== void 0 && (a = !0));
    }
  }
  if (s) {
    const c = {
      ...t.authFlags ? { auth_flags: t.authFlags } : {},
      factor_match: a ? "unmatched" : "unknown"
    }, d = c.factor_match === "unmatched" ? "passkey_wrong_credential" : (t.authFlags?.uv ?? t.uv) === !1 ? "passkey_uv_missing" : "passkey_prf_mismatch";
    throw new g(d, void 0, !1, c);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
async function Gn(e, t) {
  return (await Mm(e, t)).vmk;
}
function Dm(e, t) {
  const n = ye(e, "passkey probe salt");
  let r;
  try {
    ue(n, sn, "passkey probe salt");
    const i = De(H_), o = new Uint8Array(i.length + n.length);
    let s;
    try {
      o.set(i, 0), o.set(n, i.length), s = oe(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = ye(t, "VMK PRF salt"), ue(r, sn, "VMK PRF salt"), se(n, r) || se(s, r)))
      throw s.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return s;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function q_(e, t, n) {
  const r = typeof e == "string" ? V(e) : ye(e, "credentialId"), i = ye(t, "evalProbe"), o = ye(n, "prfProbeOut"), s = De(L_);
  let a;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (ue(i, sn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    a = new Uint8Array(s.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return a.set(s, c), c += s.length, new DataView(a.buffer, a.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, a.set(r, c), c += r.length, a.set(i, c), c += i.length, a.set(o, c), G(oe(a));
  } finally {
    a?.fill(0), o.fill(0), i.fill(0);
  }
}
function G_(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = q_(t, n, r);
    return se(Le(i), Le(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function Yn(e) {
  return Je(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: V(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function us(e, t) {
  const n = Je(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function uf(e) {
  const t = Je(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function ff(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Bi(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = ar(e.curve);
  if (e.kind === "static") {
    if (e.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (e.kind === "keypair") {
    if (typeof e.publicKey != "string" || e.publicKey.length === 0)
      throw new Error("keypair protected record requires a public key");
    return t === "ed25519" && wf(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function Z_(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Bi(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return ff({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function ln(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Bi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function md(e) {
  return De(
    Rc({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Nr(e.name) : ir(e.name),
      scheme: e.scheme ?? Ps,
      version: e.version ?? wd,
      record: ff(e) ?? null
    })
  );
}
async function vi(e, t, n) {
  const r = ye(t, "VMK"), i = An(ve);
  let o;
  try {
    ue(r, ve, "VMK"), o = ye(e, "value");
    const s = md(n), a = An(_n), c = await Rs(i, a, o, s), d = An(_n), l = await Rs(r, d, i, s);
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
async function pf(e, t, n) {
  const r = ye(t, "VMK");
  try {
    ue(r, ve, "VMK");
    const i = await Xs(
      r,
      V(e.dek_nonce),
      V(e.wrapped_dek),
      md(n)
    );
    try {
      return ue(i, ve, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function Y_(e, t, n, r) {
  let i, o, s;
  try {
    i = ye(t, "old VMK"), o = ye(n, "new VMK"), ue(i, ve, "old VMK"), ue(o, ve, "new VMK");
    const a = V(e.dek_nonce);
    ue(a, _n, "DEK nonce");
    const c = V(e.wrapped_dek);
    ue(c, ve + 16, "wrapped DEK");
    const d = md(r);
    s = await Xs(i, a, c, d), ue(s, ve, "DEK");
    let l = An(_n);
    if (se(l, a) && (l = An(_n)), se(l, a))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await Rs(o, l, s, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    s?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Mt(e, t, n) {
  const r = await pf(e, t, n);
  try {
    return await Xs(
      r,
      V(e.nonce),
      V(e.ciphertext),
      md(n)
    );
  } finally {
    r.fill(0);
  }
}
function xi(e, t, n) {
  const r = Je(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Ps)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? ff(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Ps,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function bt(e) {
  const t = $_(e.wrap_meta), n = Je(t ? Tc(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : Tc(e.wrap_meta);
    C_(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = Z_(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function Km(e) {
  const t = { ...Je(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, De(Rc({ domain: D_, vault: t }));
}
async function fs(e, t, n) {
  const r = An(_n), i = De(JSON.stringify(t));
  try {
    const o = await Rs(e, r, i, Km(n));
    return { v: 1, nonce: J(r), ciphertext: J(o) };
  } finally {
    i.fill(0);
  }
}
async function Jn(e, t) {
  const n = Je(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Xs(t, V(n.nonce), V(n.ciphertext), Km(e));
  try {
    const i = JSON.parse(F_.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function ps(e, t) {
  const n = Je(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function Fm() {
  return new ek({
    kem: new lk(),
    kdf: new tk(),
    aead: new H1()
  });
}
function hf(e) {
  return V(typeof e == "string" ? e : e.public_key);
}
async function jm(e) {
  const t = await crypto.subtle.digest("SHA-256", rt(e));
  return G(new Uint8Array(t));
}
async function X_(e) {
  return jm(hf(e));
}
function J_(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function Q_(e) {
  const t = J_(e), n = hf(t);
  if (ue(n, ve, "avault public key"), await jm(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function eA(e, t, n) {
  const r = Fm(), i = hf(t);
  if (ue(i, ve, "avault public key"), typeof t != "string" && t.fingerprint && await X_(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? De(e) : ye(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: De(Lm) },
      s,
      qm(n)
    );
    return {
      scheme: bo,
      enc: J(new Uint8Array(a.enc)),
      ct: J(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function Vm() {
  const e = Fm(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  ue(r, ve, "standard upgrade public key");
  const i = J(r), o = G(new Uint8Array(await crypto.subtle.digest("SHA-256", rt(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== bo)
      throw new Error("unsupported blind-box scheme");
    const d = V(a.enc), l = V(a.ct), u = await e.open(
      {
        recipientKey: n,
        enc: rt(d),
        info: De(Lm)
      },
      rt(l),
      rt(qm(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const l = await cA(c, d, r);
      return s(a, l);
    },
    async openKeypairRaw(a, c, d, l, u) {
      const f = await lA(
        c,
        d,
        l,
        u,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, l) {
      const u = await fA(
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
function Nr(e) {
  if (typeof e != "string" || !N_.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function ir(e) {
  if (typeof e != "string" || !M_.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Zt(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function yf(e) {
  const t = typeof e == "string" ? zt(e) : ye(e, "digest");
  return ue(t, ve, "digest"), t;
}
function tA(e) {
  const t = typeof e == "string" ? zt(e) : ye(e, "private key");
  try {
    if (ue(t, ve, "private key"), !be.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Mr(e, t) {
  return typeof e == "string" ? zt(e) : ye(e, t);
}
function Ur(e) {
  const t = Mr(e, "operation hash");
  return ue(t, ve, "operation hash"), t;
}
function Bc(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Wm(e, t) {
  const n = Bc(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function nA(e) {
  return Wm(e, "approval expiry");
}
function Hh(e) {
  const t = ye(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: Bc(e.expiresAtUnix, "approval expiry") };
}
function Ct(e, t) {
  const n = ye(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function rA(e) {
  switch (e.purpose) {
    case "seal":
      return iA(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: ir(e.name),
        requestId: Zt(e.requestId, "request id"),
        operationHash: Ur(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Nr(e.name),
        requestId: Zt(e.requestId, "request id"),
        curve: ar(e.curve),
        operationHash: Ur(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Nr(e.name),
        requestId: Zt(e.requestId, "request id"),
        operationHash: Ur(e.operationHash)
      };
    case "agent-deliver": {
      const t = Hh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: ir(e.name),
        grantId: Zt(e.grantId, "grant id"),
        ttlSecs: Bc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Ur(e.operationHash)
      };
    }
    case "agent-sign": {
      df(e.signScheme);
      const t = Hh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Nr(e.name),
        grantId: Zt(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: yf(e.digest),
        ttlSecs: Bc(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Ur(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function iA(e) {
  return { purpose: "seal", name: ir(e) };
}
async function oA(e) {
  const t = Ur(e.operationHash), n = await sA(e.name, e.ttlSecs);
  if (G(t) !== G(n))
    throw new Error("operation hash does not match release operation fields");
}
async function bd(e) {
  const t = [];
  for (const n of e)
    Ct(t, typeof n == "string" ? De(n) : ye(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function sA(e, t) {
  return bd(["agent-deliver", ir(e), Wm(t, "ttl seconds")]);
}
async function aA(e, t, n) {
  const r = typeof n == "string" ? V(n) : ye(n, "recipient public key");
  return ue(r, ve, "recipient public key"), bd([
    "standard-reveal",
    Zt(e, "request id"),
    ir(t),
    r
  ]);
}
async function cA(e, t, n) {
  const r = ir(t), i = Zt(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await aA(
      i,
      r,
      n
    )
  };
}
async function dA(e, t, n, r, i) {
  const o = ar(n), s = Mr(r, "expected public key");
  ue(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? V(i) : ye(i, "recipient public key");
  return ue(a, ve, "recipient public key"), bd([
    "standard-upgrade-keypair",
    Zt(e, "request id"),
    Nr(t),
    o,
    s,
    a
  ]);
}
async function lA(e, t, n, r, i) {
  const o = Nr(t), s = Zt(e, "request id"), a = ar(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await dA(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function uA(e, t, n, r) {
  const i = Mr(n.evm, "expected account0 evm public key"), o = Mr(n.bitcoin, "expected account0 bitcoin public key"), s = Mr(n.solana, "expected account0 solana public key");
  ue(i, 33, "expected account0 evm public key"), ue(o, 33, "expected account0 bitcoin public key"), ue(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? V(r) : ye(r, "recipient public key");
  return ue(a, ve, "recipient public key"), bd([
    "standard-upgrade-hd-seed",
    Zt(e, "request id"),
    Nr(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function fA(e, t, n, r) {
  const i = Nr(t), o = Zt(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await uA(
      o,
      i,
      n,
      r
    )
  };
}
function qm(e) {
  const t = rA(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...De(U_)];
  return Ct(o, De(t.purpose)), Ct(o, De(t.name)), Ct(o, De(Ps)), Ct(o, new Uint8Array([wd])), Ct(o, n ? De(n.grantId) : r ? De(r.requestId) : i), Ct(o, i), Ct(
    o,
    t.purpose === "agent-sign" ? De(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? De(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? De("hd-seed") : i
  ), Ct(o, t.purpose === "agent-sign" ? yf(t.digest) : i), Ct(o, n ? ye(n.approvalNonce, "approval nonce") : i), Ct(o, n ? nA(n.approvalExpiresAtUnix) : i), Ct(
    o,
    n ? Ur(n.operationHash) : r ? Ur(r.operationHash) : i
  ), new Uint8Array(o);
}
async function pA(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (ir(r.name) !== ir(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await oA(i);
  const o = await Q_(n), s = await pf(e, t, r);
  try {
    return await eA(s, o, i);
  } finally {
    s.fill(0);
  }
}
function hA(e = "secp256k1") {
  if (ar(e) === "ed25519") {
    const n = gt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: G(gt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = be.utils.randomSecretKey();
  return { privateKey: t, publicKey: G(be.getPublicKey(t, !0)) };
}
function Lh(e) {
  return zt(e.toString(16).padStart(ve * 2, "0"));
}
function Cs(e, t, n, r = {}) {
  if (df(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = tA(e);
  let o;
  try {
    const s = yf(t);
    if (n === gd) {
      const a = be.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: G(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === Oc)
      return {
        scheme: n,
        signature: G(be.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === af) {
      o = r.schnorrAuxRand !== void 0 ? Mr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), ue(o, ve, "schnorr aux randomness");
      const a = Rr.sign(s, i, o);
      if (!Rr.verify(a, s, Rr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: G(a), recovery_id: null };
    }
    if (n === Os) {
      const a = be.getPublicKey(i, !0), c = gf(a.slice(1));
      let d = BigInt(`0x${G(i)}`);
      a[0] === 3 && (d = es - d);
      const l = BigInt(`0x${G(Rr.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= es) throw new Error("invalid taproot tweak");
      let u = (d + l) % es;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = Lh(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = es - u, f.fill(0), f = Lh(u)), o = r.schnorrAuxRand !== void 0 ? Mr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ve)), ue(o, ve, "schnorr aux randomness");
        const p = Rr.sign(s, f, o);
        if (!Rr.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: G(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function yA(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (df(i), ar(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await Mt(e, t, n);
  try {
    if (G(be.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Cs(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function Cc(e, t) {
  const n = Fu(t), r = Mr(e, "Ed25519 seed");
  try {
    ue(r, ve, "Ed25519 seed");
    const i = gt.sign(n, r);
    if (!gt.verify(i, n, gt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Ts, signature: G(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function wf(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = zt(e);
  if (!gt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function wA(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Fu(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  wf(n.publicKey);
  const o = await Mt(e, t, n);
  try {
    if (ue(o, ve, "Ed25519 seed"), G(gt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Cc(o, i);
  } finally {
    o.fill(0);
  }
}
function $c(e) {
  return Xm(wf(e));
}
function Gm(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return gt.verify(Bh(e.signature), De(e.message), Bh(t.publicKey));
}
function Zm(e) {
  const t = zt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && be.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && be.utils.isValidPublicKey(t))
    return be.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const gA = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", mA = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", bA = 1, vA = 734539939, es = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function xA(e) {
  return Ku(oe(e));
}
function Ym(e) {
  const t = oe(oe(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Xm(n);
}
function Xm(e) {
  let t = BigInt(`0x${G(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = gA[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function kA(e) {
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
function SA(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function _A(e, t, n) {
  const r = SA(e).concat(t), i = kA(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function AA(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function ql(e, t, n) {
  const r = t === 0 ? bA : vA, i = [t].concat(AA(n, 8, 5));
  return `${e}1${i.concat(_A(e, i, r)).map((o) => mA[o]).join("")}`;
}
function Jm(e) {
  const t = e.toLowerCase(), n = G(bc(De(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function gf(e) {
  const t = BigInt(`0x${G(Rr.utils.taggedHash("TapTweak", e))}`);
  if (t >= es) throw new Error("invalid taproot tweak");
  const n = be.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(be.Point.BASE.multiply(t));
  if (r.equals(be.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function Qm(e) {
  return gf(Zm(e).slice(1)).toBytes(!0).slice(1);
}
function Dr(e) {
  const t = Zm(e), n = be.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = bc(r), o = xA(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = gf(a);
  return {
    eth: `0x${Jm(G(i.slice(-20)))}`,
    btc_legacy: Ym(s),
    btc_segwit: ql("bc", 0, o),
    btc_taproot: ql("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const mf = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Gl = { ...mf };
function EA(e) {
  return e === 300 || e === 600 || e === 1800 ? e : mf.windowSeconds;
}
function IA(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new g("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function bf(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new g("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new g("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: IA(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function PA(e) {
  if (typeof e != "object" || e === null) return { ...mf };
  const t = e;
  return {
    windowSeconds: EA(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function vf(e) {
  return Gl = PA(e), Gl;
}
function it() {
  return { ...Gl };
}
const TA = "avibe-vault-lock:v1:", q = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Qn = null, vo = null, ki = null, $s = null, Zl = null, or = 0;
const Uc = /* @__PURE__ */ new Set(), hs = /* @__PURE__ */ new Set();
let eo = 0, eb = null;
const Yl = /* @__PURE__ */ new Set();
function vd(e) {
  return Yl.add(e), () => {
    Yl.delete(e);
  };
}
function tb(e) {
  for (const t of Yl)
    try {
      t(e);
    } catch {
    }
}
function OA(e) {
  eb = e;
}
function zh() {
  return q.vmk ? "unlocked" : q.wrapMeta ? "locked" : "needs-setup";
}
function nb(e) {
  eb?.({
    state: zh(),
    ...Qn !== null && zh() === "unlocked" ? { expiresAt: Qn } : {},
    reason: e
  });
}
function xf() {
  ki !== null && (clearTimeout(ki), ki = null);
}
function xo() {
  $s?.close(), $s = null, Zl = null;
}
function RA(e) {
  const t = { scopeId: e };
  hs.add(t), xd(e);
  let n = !1;
  return () => {
    n || (n = !0, hs.delete(t), !q.vmk && kt.size === 0 && hs.size === 0 && xo());
  };
}
function rb(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function BA(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function kf(e) {
  const t = Je(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? rb(t.vault_user_handle) : `wrap-${BA(e)}`;
}
function CA(e) {
  return rb(e);
}
function xd(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    xo();
    return;
  }
  const t = `${TA}${e}`;
  Zl !== t && (xo(), Zl = t, $s = new BroadcastChannel(t), $s.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && It({ broadcast: !1, reason: "manual-lock" });
  });
}
function $A() {
  q.scopeId && (xd(q.scopeId), $s?.postMessage({ type: "lock", scopeId: q.scopeId }));
}
function bn() {
  return new Error("vault-operation-aborted");
}
function ib(e = {}) {
  or += 1;
  for (const t of Uc)
    t.abort(bn());
  Uc.clear();
  for (const [t, n] of kt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(bn()), kt.delete(t));
}
function yt(e) {
  const t = { ...Je(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function xn(e, t) {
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
function Gr(e, t) {
  return xn(yt(e), yt(t));
}
function co(e) {
  return Us(), !q.vmk || !q.wrapMeta ? !1 : Gr(q.wrapMeta, e);
}
const kt = /* @__PURE__ */ new Map();
function ob(e) {
  if (kt.size === 0) return;
  const t = yt(e);
  for (const [n, r] of kt)
    xn(r.root, t) || n.abort(bn());
}
function Ho(e, t = {}) {
  Us();
  const n = yt(e);
  if (q.wrapMeta && !xn(yt(q.wrapMeta), n) || (Kt(e), !q.wrapMeta || !xn(yt(q.wrapMeta), n))) throw bn();
  for (const d of kt.keys()) d.abort(bn());
  kt.clear();
  const r = ++eo, i = or, o = t.surviveAutoLock === !0, s = o ? Nh() : Xl(), a = Nh(), c = new AbortController();
  return kt.set(c, { root: n, surviveAutoLock: o }), xd(q.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (Us(), c.signal.aborted || r !== eo || !o && i !== or || !o && s !== Xl() || !q.wrapMeta || !xn(yt(q.wrapMeta), n)) throw bn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== eo ? !1 : sb(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === eo && a && !q.vmk && q.freshSetup && q.wrapMeta !== null && xn(yt(q.wrapMeta), n);
      kt.delete(c), c.abort(bn()), l && ab(), !q.vmk && kt.size === 0 && hs.size === 0 && xo();
    }
  };
}
function sb(e, t, n = {}) {
  return e !== or || !q.vmk || !q.wrapMeta || !xn(yt(q.wrapMeta), t) ? !1 : (It(n), !0);
}
function ab() {
  q.wrapMeta = null, q.freshSetup = !1, q.scopeId = null;
}
function UA(e = {}) {
  q.vmk?.fill(0), q.vmk = null, Qn = null, vo = null, xf(), !e.preserveLockChannel && hs.size === 0 && xo(), q.freshSetup && !e.preserveFreshSetupRoot && ab();
}
function HA() {
  return Qn !== null && Date.now() >= Qn;
}
function Us() {
  return q.vmk && HA() ? (It({ broadcast: !1, reason: "auto-lock" }), !1) : q.vmk !== null;
}
function cb(e) {
  const t = setTimeout(() => {
    ki !== t || vo !== e || e.epoch !== or || !q.vmk || (ki = null, It({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  ki = t;
}
function db(e, t = it()) {
  if (!q.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Qn = Date.now() + n, vo = { epoch: or, expiresAt: Qn, pendingCommits: 0 }, xf(), cb(vo), nb(e), Qn;
}
function LA() {
  const e = vo;
  if (!q.vmk || !e) return () => {
  };
  e.pendingCommits += 1, xf();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(vo !== e || e.epoch !== or || !q.vmk || e.pendingCommits !== 0 || ki !== null))) {
      if (e.expiresAt <= Date.now()) {
        It({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      cb(e);
    }
  };
}
function zA(e) {
  if (e instanceof g && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function NA(e) {
  if (e.signal.aborted || e.epoch !== or || !q.vmk)
    throw bn();
}
async function Ci(e, t = {}) {
  if (!Us() || !q.vmk || !q.wrapMeta)
    throw new Error("vault-locked");
  const n = q.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : yt(t.expectedWrapMeta);
  if (r !== void 0 && !xn(yt(n), r)) throw bn();
  const i = new Uint8Array(q.vmk), o = or, s = eo, a = new AbortController();
  Uc.add(a), r !== void 0 && kt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => NA(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && db("renew"), c.assertCurrent(), t.beforeSuccess && (d = LA(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw zA(l) || (r !== void 0 ? !a.signal.aborted && s === eo && sb(o, r, { broadcast: !0, reason: "manual-lock" }) : It({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), Uc.delete(a), kt.delete(a), i.fill(0);
  }
}
function Xl() {
  return q.vmk !== null && q.freshSetup;
}
function Nh() {
  return q.freshSetup && q.wrapMeta !== null;
}
function lb(e) {
  ib(), tb({ kind: "commit", wrapMeta: e.wrapMeta }), q.vmk?.fill(0), q.vmk = e.vmk, q.wrapMeta = e.wrapMeta, q.freshSetup = e.freshSetup, q.scopeId = e.scopeId, xd(e.scopeId);
  const t = { state: "unlocked", expiresAt: db("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Ho(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function ub(e, t) {
  e.broadcast && $A();
  const n = e.reason === "auto-lock", r = n && q.freshSetup && [...kt.values()].some((i) => i.surviveAutoLock);
  return ib({ preserveAutoLockOperations: n }), tb(t), UA({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && kt.size > 0
  }), nb(e.reason ?? "manual-lock"), { state: "locked" };
}
function It(e = {}) {
  return ub(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Kt(e) {
  Us();
  const t = e ? uf(e) : void 0;
  if (t && ob(t), q.vmk)
    return {
      state: "unlocked",
      expiresAt: Qn ?? void 0,
      ...q.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = q.wrapMeta !== null && xn(yt(q.wrapMeta), yt(t));
    q.freshSetup && !n && (q.freshSetup = !1), q.wrapMeta = t, q.scopeId = kf(t);
  }
  return q.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Sf(e) {
  const t = uf(e), n = kf(t), r = q.wrapMeta !== null && xn(yt(q.wrapMeta), yt(t));
  return ob(t), q.freshSetup && !r && (q.freshSetup = !1), q.vmk && !r && ub({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), q.wrapMeta = t, q.scopeId = n, { wrapMeta: t, scopeId: n };
}
function MA() {
  It({ broadcast: !1, reason: "unload" }), xo();
}
const Ba = "Avibe Vault", Mh = "avibe-vault";
function Pi(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function rn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function fb() {
  return rn(crypto.getRandomValues(new Uint8Array(32)));
}
function pb(e) {
  try {
    return V(e);
  } catch {
    return null;
  }
}
function kd(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return rn(Ys(e));
  if (typeof e == "string") {
    const n = pb(e);
    return rn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return rn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Qd(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function DA(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = pb(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return rn(n);
}
function KA(e) {
  const t = kd(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Hc(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Pi(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: kd(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Dh(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Pi(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Kh(e) {
  return {
    ...Pi(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Fh(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function jh(e, t) {
  const n = Pi(e) ?? {}, r = Pi(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: rn(t) } } : r
  };
}
function Xe() {
  return window.location.hostname;
}
function _f(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Qd(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Qd(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Pi(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: Ba, id: e.rpId },
        user: {
          id: KA(e.vaultUserHandle),
          name: e.vaultUserHandle || Mh,
          displayName: e.displayName || Ba
        },
        challenge: fb(),
        pubKeyCredParams: Dh(void 0),
        authenticatorSelection: Kh(void 0),
        extensions: jh(void 0, e.prfSalt)
      }
    };
  const s = Qd(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : Ba,
        id: e.rpId
      },
      user: {
        id: DA(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || Mh,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || Ba
      },
      challenge: kd(n.challenge),
      pubKeyCredParams: Dh(n.pubKeyCredParams),
      authenticatorSelection: Kh(n.authenticatorSelection),
      extensions: jh(n.extensions, e.prfSalt),
      ...Hc(n.excludeCredentials) ? { excludeCredentials: Hc(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Fh(n.attestation) ? { attestation: Fh(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function FA(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > sf) throw new Error("passkey-multiple-not-supported");
  const t = e[0].prfSalt;
  if (t.byteLength !== 32) throw new Error("passkey PRF salt must be 32 bytes");
  const n = [];
  for (let r = 0; r < e.length; r++) {
    const i = e[r].prfSalt;
    if (i.byteLength !== 32 || !se(i, t))
      throw new Error("passkey-prf-salt-mismatch");
    if (e[r].credentialId !== void 0) {
      const o = V(e[r].credentialId);
      if (o.byteLength === 0) throw new Error("invalid passkey credential_id");
      if (n.some((s) => se(s, o)))
        throw new Error("duplicate passkey credential_id");
      n.push(o);
    }
  }
  return { prfSalt: t, entries: e };
}
function Js(e, t) {
  try {
    const n = V(e), r = V(t);
    return n.byteLength > 0 && se(n, r);
  } catch {
    return !1;
  }
}
function hb(e, t, n, r) {
  const { prfSalt: i } = FA(e), o = {
    challenge: n ? rn(n) : fb(),
    rpId: t,
    userVerification: "required",
    extensions: lf(i)
  };
  if (r !== void 0) {
    if (!e.find((a) => a.credentialId !== void 0 && Js(a.credentialId, r)))
      throw new Error("passkey-preferred-credential-not-found");
    o.allowCredentials = [
      {
        type: "public-key",
        id: rn(V(r))
      }
    ];
  } else {
    const s = e.filter((a) => a.credentialId).map((a) => ({
      type: "public-key",
      id: rn(V(a.credentialId))
    }));
    s.length > 0 && (o.allowCredentials = s);
  }
  return o;
}
function jA(e, t, n) {
  const r = {
    challenge: rn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: rn(V(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function VA(e, t = Xe()) {
  const n = Pi(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: kd(n.challenge),
    rpId: t,
    userVerification: "required",
    ...Hc(n.allowCredentials) ? { allowCredentials: Hc(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function Af(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function yb(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function wb(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...yb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function Lo(e) {
  const t = e.response;
  return {
    ...yb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function gb(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = Ys(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function mb(e) {
  const t = gb(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const WA = /^[0-9a-f]{64}$/;
function tc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new g("invalid_payload", `${r} must be canonical base64`);
  const i = V(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new g("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function Jl(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new g("invalid_payload", `${t} must be a plain object`);
  return e;
}
function Lc(e, t) {
  const n = Jl(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new g("invalid_payload", "prfProbe has missing or unexpected fields");
  const s = tc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let a;
  n.vmkPrfSalt !== void 0 && (a = tc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Dm(s, a);
  } catch {
    throw new g("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    s.fill(0), a?.fill(0), c?.fill(0);
  }
  const d = Jl(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new g("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (tc(f, 1, 1023, "prfProbe credentialId"), !t.some((h) => Js(h, f)))
      throw new g("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !WA.test(p))
      throw new g("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function bb(e) {
  return Dm(
    V(e.probeSalt),
    e.vmkPrfSalt ? V(e.vmkPrfSalt) : void 0
  );
}
function vb(e, t, n, r) {
  const i = kb(e) ?? zo(t).authFlags;
  if (i?.uv === !1)
    throw new g("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => Js(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const s = gb(e);
  return s ? { status: G_(o[1], t.rawId, r, s) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function qA(e) {
  const t = Jl(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new g("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new g("authorization_result_invalid", "prfProbe status is invalid");
  return tc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function xb(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function kb(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : xb(Ys(t));
  } catch {
    return;
  }
}
function zo(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? xb(V(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function ko(e, t, n, r) {
  const i = await navigator.credentials.get(
    Af(hb(e, t, void 0, r), n)
  );
  if (!i) throw new Error("passkey-cancelled");
  const o = mb(i);
  try {
    const s = J(i.rawId), a = kb(i), c = e.find((d) => d.credentialId !== void 0 && Js(d.credentialId, s));
    return {
      prfOutput: o,
      prfSalt: c?.prfSalt ?? e[0].prfSalt,
      credentialId: s,
      ...a ? { authFlags: a, uv: a.uv } : {}
    };
  } catch (s) {
    throw o.fill(0), s;
  }
}
async function zc(e, t, n, r, i, o) {
  const s = hb(e, t, n, o);
  i !== void 0 && (s.timeout = i);
  const a = await navigator.credentials.get(
    Af(s, r)
  );
  if (!a) throw new Error("passkey-cancelled");
  const c = Lo(a), d = e.find((l) => l.credentialId !== void 0 && Js(l.credentialId, c.rawId));
  return {
    prfOutput: mb(a),
    prfSalt: d?.prfSalt ?? e[0].prfSalt,
    ...zo(c),
    assertion: c
  };
}
async function GA(e, t, n, r) {
  const i = Af(jA(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (s) {
    throw new Error(If(s) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function ZA(e) {
  const t = await navigator.credentials.get({
    publicKey: VA(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return Lo(t);
}
const YA = /ancestor|not the same as its|cross-?origin|different origin/i;
function Ef(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function XA(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function Sb(e) {
  const t = Ef(e);
  return t === "SecurityError" || t === "NotSupportedError" || YA.test(XA(e));
}
function If(e) {
  return Ef(e) === "NotAllowedError" && !Sb(e);
}
function JA(e) {
  return Ef(e) === "InvalidStateError";
}
function Pf(e) {
  const { options: t, challengeId: n } = _f(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), s = wb(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
async function QA(e) {
  const { options: t, challengeId: n } = _f({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (l) {
    throw JA(l) ? new g(
      "passkey_same_store",
      "a passkey for this vault already exists in this authenticator"
    ) : l;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId), o = wb(r), s = n ? { challenge_id: n, credential: o } : o, a = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = a?.prf?.results?.first;
  if (c) {
    const l = Ys(c, "passkey PRF output");
    if (l.byteLength === 0) throw new Error("passkey-prf-unavailable");
    return { credentialId: i, authzRegistration: s, prfOutput: l, prfSalt: e.prfSalt };
  }
  if (a?.prf?.enabled === !1)
    throw new Error("passkey-prf-unavailable");
  const d = await ko([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
  return { credentialId: i, authzRegistration: s, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
}
const Ql = {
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
let Nc = "en";
function eE(e) {
  return e === "zh" ? "zh" : "en";
}
function tE(e) {
  const t = eE(e);
  return t === Nc ? !1 : (Nc = t, !0);
}
function nE() {
  return Nc;
}
function rE(e) {
  return typeof e == "string" && Object.hasOwn(Ql.en, e);
}
function ee(e, t = {}) {
  const n = Ql[Nc], r = Ql.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function iE(e) {
  return JSON.stringify(e ?? {});
}
function Vh(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function Pe(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = iE(n), e.textContent = ee(t, n);
}
function Ie(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function oE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ee(n, Vh(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ee(n, Vh(t.dataset.i18nPlaceholderParams)));
  });
}
function _b(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function vn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Bt(e, t, n = "mono") {
  const r = vn("div", "review-field"), i = vn("span", "review-label");
  Pe(i, e);
  const o = vn("div", "review-value"), s = vn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? Ie(s, t) : Pe(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function Ca(e, t) {
  const n = vn("p", t);
  return Pe(n, e), n;
}
function sE(e, t) {
  Ie(e, "");
  const { target: n } = t, r = vn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? Ca("policyDowngrade.standardWarning", "review-warning") : Ca("policyDowngrade.protectedNotice", "review-info"));
  const i = vn("div", "review-summary");
  i.append(
    Bt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Bt("policyDowngrade.key", n.name),
    Bt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Bt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Bt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, Ca("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = vn("details", "review-details"), s = vn("summary", "review-details-toggle");
  Pe(s, "policyDowngrade.details");
  const a = vn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(Ca("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(Bt(l, u)) : n.signerKind === "hd-seed" && a.append(Bt(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Bt("policyDowngrade.recordId", n.secretId),
    Bt("policyDowngrade.identity", n.identitySha256),
    Bt("policyDowngrade.revision", t.change.revision),
    Bt("policyDowngrade.expires", t.expiresAt),
    Bt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const Ab = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Tf = /^(?:0|[1-9][0-9]*)$/;
function Eb(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Wh(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Ab[t];
  if (!Tf.test(e) || n === "base") return `${e} ${i}`;
  const s = `${Eb(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const aE = 253402300799n;
function cE(e) {
  if (!Tf.test(e) || e.length > 12 || BigInt(e) > aE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Mc = 8, Dc = 6, qh = 28;
function Gh(e, t) {
  if (!t || e.length <= Mc + Dc + 2) {
    const r = we("span", "review-mono");
    return Ie(r, e), r;
  }
  const n = we("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, Ie(n, `${e.slice(0, Mc)}…${e.slice(-Dc)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), Ie(n, e));
  }), n;
}
function we(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const dE = "http://www.w3.org/2000/svg";
function $a(e, t) {
  const n = document.createElementNS(dE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Zh() {
  const e = $a("svg", {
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
    $a("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    $a("path", { d: "M12 9v4.5" }),
    $a("path", { d: "M12 17h.01" })
  ), e;
}
function lE(e) {
  if (!e.notes?.length) return null;
  const t = we("span", "review-notes");
  for (const n of e.notes) {
    const r = we("span", "review-note");
    typeof n == "string" ? Pe(r, n) : Pe(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function el(e, t = "review-label") {
  const n = we(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return Pe(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function uE(e, t) {
  const n = we("button", "review-copy");
  return n.type = "button", Pe(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), Pe(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => Pe(n, "review.copied"), r);
  }), n;
}
function Ua(e, t = !1) {
  if (e.heading) return el(e, "review-subheading");
  const n = we("div", e.raw ? "review-field review-field-raw" : "review-field"), r = lE(e);
  if (e.raw) {
    const c = we("div", "review-raw-head"), d = we("pre", "review-raw");
    return Ie(d, e.value), c.append(el(e)), r && c.append(r), c.append(uE(d, e.value)), n.append(c, d), n;
  }
  const i = we("div", "review-value"), o = e.decimals !== void 0 && Tf.test(e.value) ? Eb(e.value, e.decimals) : null, s = e.time ? cE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Wh(e.value, e.native, e.unit).length : o !== null || e.time ? qh + 1 : t && e.elide && e.value.length > Mc + Dc + 2 ? Mc + Dc + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= qh && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = we("span", "review-word");
    Pe(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = we("span", "review-mono");
    Ie(c, Wh(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = we("span", "review-mono");
    Ie(c, o);
    const d = we("span", "review-exact");
    Pe(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = we("span", "review-mono");
    Ie(c, s ?? e.value);
    const d = we("span", "review-exact");
    s === null ? Pe(d, "review.time.noDate") : Pe(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Gh(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = we("span", "review-mono review-secondary");
    Ie(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = we("span", "review-arrow");
    Ie(c, "→"), i.append(c, Gh(e.to, t));
  }
  return r && i.append(r), n.append(el(e), i), n;
}
function Yh(e, t, n) {
  const r = we("section", "review-group"), i = we("h2", "review-group-title");
  return Pe(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function fE(e, t, n = {}) {
  Ie(e, "");
  const r = we("div", "review"), i = we("div", "review-heading"), o = we("p", "review-kind");
  if (Pe(o, t.kind), i.append(o), n.session) {
    const l = we("p", "review-session"), u = we("span", "review-session-label");
    Pe(u, "context.session");
    const f = we("span", "review-session-value");
    Ie(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = we("p", "review-warning"), f = we("span", "review-warning-text");
    Pe(f, l), u.append(Zh(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = we("p", "review-notice"), u = we("span", "review-notice-text");
    Pe(u, "sign.blindNotice"), l.append(Zh(), u), r.append(l);
  }
  const s = we("div", "review-summary");
  s.append(...t.summary.map((l) => Ua(l, !0)), Ua(t.signer, !0)), r.append(s);
  const a = we("details", "review-details"), c = we("summary", "review-details-toggle");
  Pe(c, "review.details");
  const d = we("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => Ua(p));
    d.append(Yh(l.title, l.index, u === 0 ? [Ua(t.signer), ...f] : f));
  }), n.rows && d.append(Yh("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function Ge(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function Kc(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Ge(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Ge(`${n}.${i} is not a review field`);
  return r;
}
function hi(e, t, n) {
  return (!rE(e) || !e.startsWith(`${t}.`)) && Ge(`${n} must be a ${t} translation key`), e;
}
function eu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Ge(`${t} must be a non-negative integer`), e;
}
function ts(e, t) {
  return Array.isArray(e) || Ge(`${t} must be a list`), e;
}
const pE = 4096, hE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function tl(e, t) {
  const n = Kc(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = eu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > pE : !hE.test(n.name))) && Ge(`${t}.name is not a valid field name`), typeof n.value != "string" && Ge(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Ab, n.native) && Ge(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Ge(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Ge(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Ge(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Ge(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Ge(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Ge(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : hi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Ge(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Ge(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Ge(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : ts(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return hi(s, "review.note", c);
    const d = Kc(s, ["key", "count"], c), l = eu(d.count, `${c}.count`);
    return l === void 0 && Ge(`${c}.count is required`), { key: hi(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: hi(n.label, "review.field", `${t}.label`),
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
function Ib(e) {
  const t = Kc(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Ge("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : ts(t.warnings, "review.warnings").map((r, i) => hi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: hi(t.kind, "review.kind", "review.kind"),
    signer: tl(t.signer, "review.signer"),
    summary: ts(t.summary, "review.summary").map((r, i) => tl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: ts(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = Kc(r, ["title", "index", "fields"], o), a = eu(s.index, `${o}.index`);
      return {
        title: hi(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: ts(s.fields, `${o}.fields`).map((c, d) => tl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Pb(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function yE(e, t) {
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
function Tb(e, t = {}) {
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
  s.className = "compact-field-chip", Pe(s, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(s), n.append(o), e.append(n);
}
function jt(e) {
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
const gE = 512, Ob = "avibe-vault-signed-context-replay:v2", mE = "avibe-vault-signed-context-replay:v2", bE = "avibe-vault-signed-context-replay:v2", en = /* @__PURE__ */ new Map();
let Xh = !1, ns = null;
function qt(e) {
  return typeof e == "object" && e !== null;
}
function jn(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Wo(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function nl(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new g("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function vE(e, t) {
  if (e !== "static" && e !== "keypair") throw new g("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function xE(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new g("invalid_payload", "context purpose is invalid");
  return e;
}
function tu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new g("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function kE(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new g("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function Of(e, t) {
  if (!qt(e)) throw new g(t, "agent delivery context.release must be an object");
  return {
    name: jn(e.name, "context.release.name"),
    ttlSecs: tu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: kE(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: tu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: jn(e.operationHash, "context.release.operationHash")
  };
}
function re(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(re).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${re(t[n])}`).join(",")}}`;
}
function Rf(e) {
  const t = qt(e) ? e : null;
  if (!t) throw new g("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new g("invalid_payload", "context version must be 2");
  const n = xE(t.purpose);
  jn(t.requestId, "context.requestId"), t.grantId !== void 0 && Wo(t.grantId, "context.grantId");
  const r = qt(t.display) ? t.display : null;
  if (!r) throw new g("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new g("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!qt(c)) throw new g("invalid_payload", `context.display.secrets[${d}] must be an object`);
    jn(c.name, `context.display.secrets[${d}].name`), vE(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && Wo(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && Wo(r.command, "context.display.command"), r.egress !== void 0 && Wo(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!qt(i)) throw new g("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && nl(i.env, "context.display.source.env"), i.tags !== void 0 && nl(i.tags, "context.display.source.tags"), i.skills !== void 0 && nl(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && tu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = qt(t.signature) ? t.signature : null;
  if (!o) throw new g("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new g("invalid_payload", "context signature alg must be ed25519");
  jn(o.keyId, "context.signature.keyId"), jn(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!qt(s)) throw new g("invalid_payload", "context.agent must be an object");
    const c = qt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new g("invalid_payload", "context.agent.publicKey must be an object");
    jn(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && Wo(c.fingerprint, "context.agent.publicKey.fingerprint"), jn(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = Of(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new g("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new g("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !qt(a))
    throw new g("invalid_payload", "context.release must be an object");
  return jn(t.expiresAt, "context.expiresAt"), t;
}
function Sd(e) {
  const { signature: t, ...n } = e;
  return re(n);
}
function Bf(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new g("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Fc(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new g("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new g("context_expired", "signed context is expired", !0);
  if (!Gm({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: Sd(e.context)
  })) throw new g("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && Of(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new g("context_expired", "signed release approval is expired", !0);
}
function Cf(e) {
  for (const [t, n] of en)
    n <= e && en.delete(t);
}
function SE() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function So() {
  return typeof window < "u";
}
function $f() {
  return new g("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function Rb(e) {
  const t = SE();
  if (!t && e && So()) throw $f();
  return t;
}
function Bb(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!qt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Uf(e = Date.now(), t = !1) {
  Cf(e);
  const n = Rb(t);
  if (n)
    try {
      n.setItem(Ob, JSON.stringify({ version: 2, entries: [...en] }));
    } catch {
      if (t && So()) throw $f();
    }
}
function Cb(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && en.set(r, Math.max(en.get(r) ?? 0, i));
  n && Uf(t);
}
function Hf() {
  if (!(ns || typeof BroadcastChannel > "u"))
    try {
      ns = new BroadcastChannel(mE), ns.addEventListener("message", (e) => {
        const t = qt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || Cb(Bb({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      ns = null;
    }
}
function _E(e = Date.now()) {
  Xh || (Hf(), $b(e, So()), Xh = !0);
}
function $b(e = Date.now(), t = !1) {
  Hf();
  const n = Rb(t);
  if (n)
    try {
      Cb(Bb(JSON.parse(n.getItem(Ob) ?? "null"), e), e, !1), Cf(e);
    } catch {
      if (t && So()) throw $f();
      Uf(e);
    }
}
function AE(e) {
  Hf();
  try {
    ns?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function EE() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function IE(e) {
  const t = EE();
  if (t) return await t.request(bE, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new g("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function Ub(e, t) {
  _E(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new g("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  Cf(t);
  for (const r of n.keys())
    if (en.has(r))
      throw new g("context_replayed", "signed context requestId was already used", !0);
  if (en.size + n.size > gE)
    throw new g("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function _o(e, t = Date.now()) {
  Ub(e, t);
}
async function Hs(e, t = Date.now()) {
  const n = [...e];
  await IE(() => {
    $b(t, So());
    const r = Ub(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, en.get(o));
    for (const [o, s] of r) en.set(o, s);
    try {
      Uf(t, So());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? en.delete(s) : en.set(s, a);
      throw o;
    }
    AE([...r]);
  });
}
async function PE(e, t) {
  if (e.purpose !== "agent-deliver") throw new g("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  const n = Of(e.release, "invalid_context");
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
function TE(e) {
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new g("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function OE(e) {
  const t = e.map((n) => Sd(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(re(t))));
}
function Jh(e) {
  return re(e.display);
}
function Lf(e, t) {
  try {
    const n = Rm(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== of(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Es(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new g("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function _d(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Mt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Cm(n), Oh(r, e.identity.selection, (i) => {
      const o = G(e.identity.selection.chain === "solana" ? gt.getPublicKey(i) : be.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new g("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new g("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && Oh(r, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (G(be.getPublicKey(d, !0)) !== a[c]) throw new g("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function RE(e) {
  return _d(e, (t) => e.payload.kind === "message" ? Cc(t, e.payload.messageHex) : Cs(t, e.payload.digest, e.request.scheme));
}
const Qh = "vault-standard-upgrade-key", BE = `avibe:vault:standard-upgrade-key:v1
`, ey = "vault-standard-upgrade-key-verify", CE = "avibe:vault-standard-upgrade:key-proof:v1\0", yi = 131072, $E = 300 * 1e3, nu = /^[A-Za-z0-9_-]{1,80}$/, Ls = /^[0-9a-f]{64}$/, UE = /^(02|03)[0-9a-f]{64}$/, HE = /^[0-9a-f]{64}$/, LE = /[\u0000-\u001f\u007f]/, ys = /^[A-Za-z_][A-Za-z0-9_]*$/, zE = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Te = null;
const Ao = /* @__PURE__ */ new Map();
let Zr = 0;
function ei(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Dt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Te === e && (Te = null), Ao.get(e.id) === e && Ao.delete(e.id);
  }
}
function zf(e = "upgrade key session cancelled") {
  for (const t of [...Ao.values()])
    Dt(t, e);
}
vd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Te && (Te.unlockingWrapMeta === null || !Gr(Te.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Dt(Te, "vault root changed"));
    for (const r of [...Ao.values()])
      (!r.authorized || !Gr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Dt(r, "vault root changed"));
    n && (Zr += 1);
    return;
  }
  Zr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Te && Dt(Te, t), zf(t);
});
function Q(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function nt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Q(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Q(`${n} has missing or unknown fields`), r;
}
function ws(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || LE.test(e)) && Q(`${t} must be a valid nonempty label`), e;
}
function Yt(e, t) {
  return (typeof e != "string" || !nu.test(e)) && Q(`${t} is not a valid ID`), e;
}
function Xt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Q("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Q("base64 length or padding is invalid"), r;
}
function ru(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function gs(e, t) {
  return (typeof e != "string" || !UE.test(e)) && Q(`${t} must be 66 lowercase hex compressed secp256k1`), be.utils.isValidPublicKey(Le(e)) || Q(`${t} is not a valid secp256k1 point`), e;
}
function jc(e, t) {
  return (typeof e != "string" || !HE.test(e)) && Q(`${t} must be 64 lowercase hex ed25519`), gt.utils.isValidPublicKey(Le(e), !1) || Q(`${t} is not a valid ed25519 point`), e;
}
function Hb(e) {
  const t = ws(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Q("upgrade expiry must be an exact UTC millisecond date"), t;
}
function Wn(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function Lb(e) {
  const t = new TextEncoder(), n = [];
  return Wn(n, t.encode(e.ciphertext)), Wn(n, t.encode(e.nonce)), Wn(n, t.encode(e.wrap_meta)), G(oe(new Uint8Array(n)));
}
function NE(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function ME(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = Dr(gs(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: $c(jc(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== sr) && Q("context.expectedAccounts must have 20 accounts");
  const t = yd(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function zb(e, t) {
  const n = bt(e);
  if (V(e.nonce).length !== 12)
    throw new g("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = V(e.ciphertext);
  if (i.length < 16)
    throw new g("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = ln(t.name, n.recordMetadata);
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
  const s = Bi(n.recordMetadata);
  for (let a = 0; a < sr; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new g("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function rl(e) {
  nu.test(e.verifyChallengeId) || Q("invalid verifyChallengeId for proof message"), nu.test(e.secretId) || Q("invalid secretId for proof message"), ys.test(e.name) || Q("invalid secret name for proof message"), Ls.test(e.proofNonceHex) || Q("invalid proofNonce for proof message"), Ls.test(e.actualEnvelopeSha256Hex) || Q("invalid envelope digest for proof message"), NE(e.slot) || Q("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(CE), r = Array.from(n);
  return Wn(r, t.encode(e.verifyChallengeId)), Wn(r, t.encode(e.secretId)), Wn(r, t.encode(e.name)), Wn(r, Le(e.proofNonceHex)), Wn(r, Le(e.actualEnvelopeSha256Hex)), Wn(r, t.encode(e.slot)), new Uint8Array(r);
}
function DE(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > sr) && Q("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function KE(e) {
  return BE + re(e);
}
function Nf(e) {
  return oe(new TextEncoder().encode(KE(e)));
}
function et(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Q("invalid upgrade expiry"), r <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function Nb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > yi) && Q("upgrade key context exceeds its size bound"), jt(e);
    const i = nt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Qh) && Q("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Q("upgrade origin or RP does not match this sandbox");
    const o = Hb(i.expiresAt);
    Xt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !Ls.test(i.recipientPublicKeySha256)) && Q("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && Q("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Yt(p.secretId, "target.secretId"), w = ws(p.name, "target.name", 256);
      ys.test(w) || Q("target.name must be a valid vault secret name");
      const y = gs(p.expectedPublicKey, "target.expectedPublicKey"), m = Dr(y);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && Q("derived secp256k1 addresses are incomplete");
      const v = nt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && Q("target.addresses disagree with derived secp256k1 addresses"), c = {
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
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Yt(p.secretId, "target.secretId"), w = ws(p.name, "target.name", 256);
      ys.test(w) || Q("target.name must be a valid vault secret name");
      const y = jc(p.expectedPublicKey, "target.expectedPublicKey"), m = $c(y);
      nt(p.addresses, ["solana"], "target.addresses").solana !== m && Q("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: w, mode: a, expectedPublicKey: y, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = nt(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = Yt(p.secretId, "target.secretId"), w = ws(p.name, "target.name", 256);
      ys.test(w) || Q("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > sr) && Q("target.enabledAccountCount must be an integer 1..20");
      const y = nt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = gs(y.evm, "target.expectedAccount0.evm"), v = gs(y.bitcoin, "target.expectedAccount0.bitcoin"), k = jc(y.solana, "target.expectedAccount0.solana"), x = Dr(m).eth, A = Dr(v).btc_taproot;
      (!x || !A) && Q("derived account-0 addresses are incomplete");
      const $ = $c(k), H = nt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (H.eth !== x || H.btc_taproot !== A || H.solana !== $) && Q("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: k },
        account0Addresses: { eth: x, btc_taproot: A, solana: $ }
      };
    } else
      Q("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && Q("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = nt(p, ["factorId", "credentialId"], "factor"), w = Yt(h.factorId, "factorId");
      Xt(h.credentialId, 1, 1023);
      const y = h.credentialId;
      return (w <= l || d.has(y)) && Q("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(y), { factorId: w, credentialId: y };
    }), f = {
      v: 1,
      purpose: Qh,
      challengeId: Yt(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(re(f)).length > yi && Q("upgrade key context exceeds its UTF-8 size bound"), et(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof g) throw r;
    Q("upgrade key context is not canonical JSON");
  }
}
function FE(e, t, n = Date.now()) {
  const r = nt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Yt(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Nb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function jE(e) {
  const t = nt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = Yt(t.upgradeSessionId, "upgradeSessionId"), r = Yt(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const i = nt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== bo)
    throw new g("invalid_payload", "blindBox has unsupported scheme");
  return Xt(i.enc, 32, 32), Xt(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: bo, enc: i.enc, ct: i.ct }
  };
}
function VE(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Yt(t.upgradeSessionId, "upgradeSessionId") };
}
function Mb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > yi) && Q("verify payload exceeds size bound"), jt(e);
    const i = nt(e, ["context", "stagedEnvelope"], "payload"), o = nt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && Q("stagedEnvelope fields must be non-empty strings");
    const s = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, a = i.context;
    (!a || typeof a != "object" || Array.isArray(a)) && Q("context must be an object");
    const c = a.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && Q("unsupported verify key mode");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = nt(a, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== ey) && Q("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Q("verify origin or RP does not match this sandbox");
    const f = Yt(u.verifyChallengeId, "context.verifyChallengeId"), p = Yt(u.secretId, "context.secretId"), h = ws(u.name, "context.name", 256);
    ys.test(h) || Q("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !Ls.test(u.proofNonce)) && Q("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !Ls.test(u.stagedEnvelopeSha256)) && Q("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = Hb(u.expiresAt);
    if (et(w, n, 33e4), Lb(s) !== u.stagedEnvelopeSha256)
      throw new g("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, k;
    c === "keypair-secp256k1" ? m = gs(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = jc(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > sr) && Q("context.enabledAccountCount must be an integer 1..20"), k = u.enabledAccountCount, v = Bi({ kind: "hd-seed", profile: mo, accounts: u.expectedAccounts }).accounts);
    const x = DE(c, k), A = u.slots;
    (!Array.isArray(A) || A.length !== x.length || !x.every((H, L) => A[L] === H)) && Q("context.slots do not match the closed verification slot allowlist for this key");
    const $ = {
      v: 1,
      purpose: ey,
      verifyChallengeId: f,
      secretId: p,
      name: h,
      mode: c,
      proofNonce: u.proofNonce,
      stagedEnvelopeSha256: u.stagedEnvelopeSha256,
      expiresAt: w,
      rpId: u.rpId,
      origin: u.origin,
      slots: [...x],
      ...m !== void 0 ? { expectedPublicKey: m } : {},
      ...v !== void 0 ? { expectedAccounts: v } : {},
      ...k !== void 0 ? { enabledAccountCount: k } : {}
    };
    return zb(s, $), {
      context: $,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof g) throw r;
    Q("verify payload is not canonical JSON");
  }
}
function WE(e) {
  const t = et(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Nf(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Xt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function ms(e, t) {
  try {
    const n = nt(e, ["id", "rawId", "type", "response"], "assertion"), r = Xt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== ru(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Q("assertion does not identify a frozen factor");
    const i = nt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Xt(i.clientDataJSON, 1, yi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== ru(Nf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Q("assertion client data does not bind this upgrade key context");
    const a = Xt(i.authenticatorData, 37, yi), c = oe(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Q("assertion RP or UP/UV flags are invalid"), Xt(i.signature, 1, yi), i.userHandle !== null && Xt(i.userHandle, 0, yi), et(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function qE(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: WE(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: ms(Lo(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = et(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = Xt(n.prfSalt, 16, 128), a = await zc(
    r.map((c) => ({ credentialId: c, prfSalt: s })),
    e.rpId,
    Nf(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: ms(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function GE() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${ru(e)}`;
}
function Qs() {
  Zr += 1, Te && Dt(Te, "vault locked"), zf("vault locked");
}
async function ZE(e = Date.now()) {
  const t = ++Zr;
  Te && Dt(Te, "upgrade key session superseded");
  const n = await Vm();
  if (Zr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Te && Dt(Te, "upgrade key session superseded");
  const r = GE();
  return Te = {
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
function ea(e, t = Date.now()) {
  if (!Te || Te.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Te.createdAt > $E)
    throw Zr += 1, Dt(Te, "upgrade key session expired"), new g("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Te;
}
function YE(e, t = Date.now()) {
  return ea(e, t).controller.signal;
}
async function XE(e, t, n, r = Date.now()) {
  const i = ea(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ha(e, t, n = Date.now()) {
  const r = ea(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function JE(e, t, n, r = Date.now()) {
  const i = ea(e, r);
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
async function QE(e) {
  const t = ea(e.upgradeSessionId, e.now);
  Te = null, Ao.set(t.id, t);
  try {
    ei(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!Gr(e.wrapMeta, n.wrapMeta))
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
        ), ei(t), i.length !== 32 || !be.utils.isValidSecretKey(i))
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = G(be.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await vi(i, e.vmk, u);
        ei(t);
        const p = xi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), ei(t), i.length !== 32)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = G(gt.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new g("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await vi(i, e.vmk, u);
        ei(t);
        const p = xi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), ei(t), i.length !== 64)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const s = Is(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new g("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = O_(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: mo, accounts: s }
      }, c = await vi(o, e.vmk, a);
      ei(t);
      const d = xi(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Dt(t, "upgrade key session completed");
  }
}
function Db(e) {
  if (e === void 0) {
    Zr += 1, Te && Dt(Te, "upgrade key session cancelled"), zf("upgrade key session cancelled");
    return;
  }
  const t = Te && Te.id === e ? Te : null, n = Ao.get(e) ?? null;
  !t && !n || (Zr += 1, t && Dt(t, "upgrade key session cancelled"), n && n !== t && Dt(n, "upgrade key session cancelled"));
}
function eI(e) {
  const t = zE.exec(e);
  t || Q(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function tI(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = Lb(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new g("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = zb(n, t);
  if (!Gr(s.vmkWrapMeta, i))
    throw new g("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = ln(t.name, s.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await Mt(s.sealed, r, a);
    try {
      if (p.length !== 32 || !be.utils.isValidSecretKey(p))
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (G(be.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:secp256k1:ecdsa" && y !== "local:secp256k1:taproot" && Q(`unsupported secp256k1 verification slot ${y}`);
        const m = rl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        }), v = G(oe(m)), k = y === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[y] = Cs(p, v, k);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await Mt(s.sealed, r, a);
    try {
      if (p.length !== 32)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (G(gt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new g("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const y of t.slots) {
        y !== "local:ed25519" && Q(`unsupported ed25519 verification slot ${y}`);
        const m = rl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        });
        w[y] = Cc(p, G(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new g("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = Bi(s.recordMetadata), l = await Mt(s.sealed, r, a);
  let u;
  try {
    u = Cm(l);
    const p = Is(u);
    for (let h = 0; h < sr; h += 1) {
      const w = p[h], y = d.accounts[h], m = c[h];
      if (w.evm !== y.evm || w.bitcoin !== y.bitcoin || w.bitcoin_p2pkh !== y.bitcoin_p2pkh || w.bitcoin_p2wpkh !== y.bitcoin_p2wpkh || w.solana !== y.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new g("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  of(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: w } = eI(p), y = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? y.bitcoin_p2pkh : m === "p2wpkh" ? y.bitcoin_p2wpkh : y[h.chain], k = {
      selection: h,
      publicKey: v,
      path: Es(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: y.bitcoin_p2pkh, p2wpkh: y.bitcoin_p2wpkh, p2tr: y.bitcoin } } : {}
    }, x = rl({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await _d(
      { sealed: s.sealed, vmk: r, context: a, identity: k },
      (A) => w === "ed25519" ? Cc(A, G(x)) : Cs(A, G(oe(x)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function nI(e) {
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
function rI(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: ME(e)
  };
}
function Kb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: nI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Fb(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: rI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function il(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", Ie(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", Ie(o, n), r.append(i, o), e.append(r);
}
function iI(e, t) {
  Ie(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", Ie(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", Pe(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const a = document.createElement("span");
    a.className = "compact-field-chip", Pe(
      a,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(a);
  }
  n.append(i);
  const s = document.createElement("div");
  s.className = "compact-address-list", t.addresses.eth && il(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && il(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && il(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
function jb(e, t = {}) {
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
function Vb(e, t = {}) {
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
function Wb(e, t = {}) {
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
function oI() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function La(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", Pe(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? Ie(o, n.raw) : Pe(o, n.key, n.params), r.append(i, o), e.append(r);
}
function sI(e, t) {
  Ie(e, "");
  const n = document.createElement("dl");
  n.className = "compact-facts", La(n, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? La(n, "passkeyRotate.tap1ProtectedItems", {
    key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
    params: { count: t.protectedCount }
  }) : t.stage === "create" ? La(n, "passkeyRotate.tap2OldPasskey", {
    key: "passkeyRotate.tap2OldPasskeyValue"
  }) : La(n, "passkeyRotate.tap3AfterVerify", {
    key: "passkeyRotate.tap3AfterVerifyValue"
  }), e.append(n);
}
let Mf = null, Df = 0;
function aI(e) {
  Mf = e;
}
function dt() {
  return Date.now() < Df;
}
function cI() {
  Df = Date.now() + 150, Mf?.("ui.show");
}
function dI() {
  Df = 0, Mf?.("ui.hide");
}
function lI() {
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
function qb(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function He(e) {
  return { text: e };
}
function Ye(e, t) {
  return { key: e, params: t };
}
function ne(e, t) {
  if (typeof t == "string") {
    Pe(e, t);
    return;
  }
  if ("text" in t) {
    Ie(e, t.text);
    return;
  }
  Pe(e, t.key, t.params);
}
function Eo(e, t, n) {
  const r = lI();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), cI(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : Ie(r.body, ""), qb(r.card), r;
}
function Ad() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), qb(e)), dI();
}
function de(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function ty(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function uI(e) {
  const t = document.createElement("div");
  if (t.className = "detail-value", e.variant === "chips") {
    t.classList.add("detail-chips");
    for (const r of e.values) {
      const i = document.createElement("span");
      i.className = `detail-chip${e.tone === "warning" ? " detail-chip-warning" : ""}`, ne(i, r), t.append(i);
    }
    return t;
  }
  const n = document.createElement(e.variant === "command" ? "code" : "span");
  return n.className = e.variant === "command" ? "detail-command" : e.variant === "mono" ? "detail-mono" : "detail-text", ne(n, e.value), e.variant === "mono" && (n.title = n.textContent ?? ""), t.append(n), t;
}
function Gb(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, uI(n)), t.append(r);
  }
  return t;
}
function fI(e, t, n) {
  if (Ie(e, ""), e.append(Gb(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function Ht(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function Vc(e = He("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let za = null;
const iu = /* @__PURE__ */ new Set();
function pI(e) {
  return iu.add(e), () => iu.delete(e);
}
function Zb() {
  return new Error("operation-superseded");
}
function hI(e) {
  const t = e.reason;
  return t instanceof Error ? t : Zb();
}
function ft(e, t = {}) {
  for (const r of iu) r(t);
  za?.abort(Zb());
  const n = new AbortController();
  return za = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    za === n && (za = null);
  });
}
function je(e, t, n, r) {
  const i = Eo(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? yE(i.body, e.standardReveal) : e.standardUpgrade ? wE(i.body, e.standardUpgrade) : e.standardUpgradeKey ? iI(i.body, e.standardUpgradeKey) : e.passkeyRotate ? sI(i.body, e.passkeyRotate) : e.policyDowngrade ? sE(i.body, e.policyDowngrade) : e.review ? fE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && Gb(e.details)
  }) : e.details && fI(i.body, e.details, e.body);
  const o = Ht(e.confirmLabel), s = e.hideCancel ? null : Ht("common.cancel");
  return s && (s.classList.add("secondary"), ty(i.card, s)), ty(i.card, o), o.disabled = !0, new Promise((a, c) => {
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
      h(() => c(hI(t)));
    }, p = (w) => {
      w.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), Ad(), w());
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
function Wc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function yI(e) {
  return new Promise((t, n) => {
    const r = () => n(Wc(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function ny(e) {
  if (e?.aborted) throw Wc(e);
}
async function Yb(e) {
  const t = Sf(e.wrapMeta), n = Yn(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      ko(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Wc(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Wc(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [yI(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await ta({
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
async function ta(e) {
  const t = Sf(e.wrapMeta);
  let n;
  try {
    ny(e.abortSignal);
    const r = await Mm(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, ny(e.abortSignal);
    const i = lb({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    return n = void 0, {
      state: i.state,
      rpId: e.currentRpId,
      expiresAt: i.expiresAt,
      copyIndex: r.copyIndex,
      ...r.credentialId ? { credentialId: r.credentialId } : {}
    };
  } finally {
    e.assertion.prfOutput.fill(0), n?.fill(0);
  }
}
function wI(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function gI(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ry(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function mI(e) {
  const t = wI(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new g("invalid_payload", "kind must be static or keypair");
  const r = ry(t.name, "name");
  if (t.rootMetadata !== void 0) throw new g("invalid_payload", "seal cannot set vault root metadata");
  const i = gI(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new g("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new g("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: ry(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new g("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new g("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = ar(t.curve);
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
const bI = "1.2.3";
let Vt = class ou extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ou ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ou && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${bI}`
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
function cr(e, t) {
  return e.exec(t)?.groups;
}
const Xb = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Jb = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, Qb = /^\(.+?\).*?$/, iy = /^tuple(?<array>(\[(\d*)\])*)$/;
function su(e) {
  let t = e.type;
  if (iy.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += su(o), i < n - 1 && (t += ", ");
    }
    const r = cr(iy, e.type);
    return t += `)${r?.array || ""}`, su({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function qo(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += su(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function vI(e) {
  return e.type === "function" ? `function ${e.name}(${qo(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${qo(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${qo(e.inputs)})` : e.type === "error" ? `error ${e.name}(${qo(e.inputs)})` : e.type === "constructor" ? `constructor(${qo(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const e0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function xI(e) {
  return e0.test(e);
}
function kI(e) {
  return cr(e0, e);
}
const t0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function SI(e) {
  return t0.test(e);
}
function _I(e) {
  return cr(t0, e);
}
const n0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function AI(e) {
  return n0.test(e);
}
function EI(e) {
  return cr(n0, e);
}
const r0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function i0(e) {
  return r0.test(e);
}
function II(e) {
  return cr(r0, e);
}
const o0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function PI(e) {
  return o0.test(e);
}
function TI(e) {
  return cr(o0, e);
}
const s0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function OI(e) {
  return s0.test(e);
}
function RI(e) {
  return cr(s0, e);
}
const BI = /^receive\(\) external payable$/;
function CI(e) {
  return BI.test(e);
}
const $I = /* @__PURE__ */ new Set(["indexed"]), au = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class UI extends Vt {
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
class HI extends Vt {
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
class LI extends Vt {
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
class zI extends Vt {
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
class NI extends Vt {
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
class MI extends Vt {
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
class DI extends Vt {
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
class No extends Vt {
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
class KI extends Vt {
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
class FI extends Vt {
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
class jI extends Vt {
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
class VI extends Vt {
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
function WI(e, t, n) {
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
const ol = /* @__PURE__ */ new Map([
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
function qI(e, t = {}) {
  if (AI(e))
    return GI(e, t);
  if (SI(e))
    return ZI(e, t);
  if (xI(e))
    return YI(e, t);
  if (PI(e))
    return XI(e, t);
  if (OI(e))
    return JI(e);
  if (CI(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new KI({ signature: e });
}
function GI(e, t = {}) {
  const n = EI(e);
  if (!n)
    throw new No({ signature: e, type: "function" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Ti(r[a], {
      modifiers: au,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = Jt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(Ti(a[d], {
        modifiers: au,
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
function ZI(e, t = {}) {
  const n = _I(e);
  if (!n)
    throw new No({ signature: e, type: "event" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Ti(r[s], {
      modifiers: $I,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function YI(e, t = {}) {
  const n = kI(e);
  if (!n)
    throw new No({ signature: e, type: "error" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Ti(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function XI(e, t = {}) {
  const n = TI(e);
  if (!n)
    throw new No({ signature: e, type: "constructor" });
  const r = Jt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Ti(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function JI(e) {
  const t = RI(e);
  if (!t)
    throw new No({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const QI = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, e5 = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, t5 = /^u?int$/;
function Ti(e, t) {
  const n = WI(e, t?.type, t?.structs);
  if (ol.has(n))
    return ol.get(n);
  const r = Qb.test(e), i = cr(r ? e5 : QI, e);
  if (!i)
    throw new LI({ param: e });
  if (i.name && r5(i.name))
    throw new zI({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = Jt(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Ti(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (t5.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !a0(c))
    throw new HI({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new NI({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (au.has(i.modifier) && !i5(c, !!i.array))
      throw new MI({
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
  return ol.set(n, l), l;
}
function Jt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? Jt(a, [...t, n.trim()]) : Jt(a, t, `${n}${s}`, r);
      case "(":
        return Jt(a, t, `${n}${s}`, r + 1);
      case ")":
        return Jt(a, t, `${n}${s}`, r - 1);
      default:
        return Jt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new VI({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function a0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || Xb.test(e) || Jb.test(e);
}
const n5 = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function r5(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || Xb.test(e) || Jb.test(e) || n5.test(e);
}
function i5(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function o5(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!i0(a))
      continue;
    const c = II(a);
    if (!c)
      throw new No({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const w = Ti(h, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new FI({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = c0(c, t);
  }
  return r;
}
const s5 = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function c0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (Qb.test(s.type))
      r.push(s);
    else {
      const c = cr(s5, s.type);
      if (!c?.type)
        throw new DI({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new jI({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: c0(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (a0(l))
        r.push(s);
      else
        throw new UI({ type: l });
    }
  }
  return r;
}
function a5(e) {
  const t = o5(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    i0(o) || n.push(qI(o, t));
  }
  return n;
}
function d0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => c5(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function c5(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${d0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function na(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function qe(e) {
  return na(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const l0 = "2.54.6";
let sl = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${l0}`
};
class ce extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ce ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ce && n.cause.docsPath || n.docsPath, o = sl.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...sl.version ? [`Version: ${sl.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = l0;
  }
  walk(t) {
    return u0(this, t);
  }
}
function u0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? u0(e.cause, t) : t ? null : e;
}
class d5 extends ce {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${d0(n, { includeName: !0 })})`,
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
class l5 extends ce {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class u5 extends ce {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class f5 extends ce {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${qe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class p5 extends ce {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class h5 extends ce {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class y5 extends ce {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class w5 extends ce {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class g5 extends ce {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class f0 extends ce {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class p0 extends ce {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Mo(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Kr(e, { dir: t, size: n }) : m5(e, { dir: t, size: n });
}
function Kr(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new p0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function m5(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new p0({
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
class Kf extends ce {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class b5 extends ce {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class v5 extends ce {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function zs(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function $n(e, { size: t }) {
  if (qe(e) > t)
    throw new v5({
      givenSize: qe(e),
      maxSize: t
    });
}
function h0(e, t = {}) {
  const { signed: n } = t;
  t.size && $n(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Ff(e, t = {}) {
  const n = h0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Kf({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const x5 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Ns(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? ae(e, t) : typeof e == "string" ? w0(e, t) : typeof e == "boolean" ? y0(e, t) : Et(e, t);
}
function y0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? ($n(n, { size: t.size }), Mo(n, { size: t.size })) : n;
}
function Et(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += x5[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? ($n(r, { size: t.size }), Mo(r, { dir: "right", size: t.size })) : r;
}
function ae(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Kf({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Mo(a, { size: r }) : a;
}
const k5 = /* @__PURE__ */ new TextEncoder();
function w0(e, t = {}) {
  const n = k5.encode(e);
  return Et(n, t);
}
const S5 = /* @__PURE__ */ new TextEncoder();
function jf(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? A5(e, t) : typeof e == "boolean" ? _5(e, t) : na(e) ? Yr(e, t) : g0(e, t);
}
function _5(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? ($n(n, { size: t.size }), Mo(n, { size: t.size })) : n;
}
const Dn = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function oy(e) {
  if (e >= Dn.zero && e <= Dn.nine)
    return e - Dn.zero;
  if (e >= Dn.A && e <= Dn.F)
    return e - (Dn.A - 10);
  if (e >= Dn.a && e <= Dn.f)
    return e - (Dn.a - 10);
}
function Yr(e, t = {}) {
  let n = e;
  t.size && ($n(n, { size: t.size }), n = Mo(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = oy(r.charCodeAt(a++)), d = oy(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ce(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function A5(e, t) {
  const n = ae(e, t);
  return Yr(n);
}
function g0(e, t = {}) {
  const n = S5.encode(e);
  return typeof t.size == "number" ? ($n(n, { size: t.size }), Mo(n, { dir: "right", size: t.size })) : n;
}
const Na = /* @__PURE__ */ BigInt(2 ** 32 - 1), sy = /* @__PURE__ */ BigInt(32);
function E5(e, t = !1) {
  return t ? { h: Number(e & Na), l: Number(e >> sy & Na) } : { h: Number(e >> sy & Na) | 0, l: Number(e & Na) | 0 };
}
function I5(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = E5(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const P5 = (e, t, n) => e << n | t >>> 32 - n, T5 = (e, t, n) => t << n | e >>> 32 - n, O5 = (e, t, n) => t << n - 32 | e >>> 64 - n, R5 = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function B5(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ay(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Ms(e, ...t) {
  if (!B5(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function qc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function m0(e, t) {
  Ms(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function C5(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Ds(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function al(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function yn(e, t) {
  return e << 32 - t | e >>> t;
}
const $5 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function U5(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function H5(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = U5(e[t]);
  return e;
}
const cy = $5 ? (e) => e : H5;
function L5(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Vf(e) {
  return typeof e == "string" && (e = L5(e)), Ms(e), e;
}
class b0 {
}
function v0(e) {
  const t = (r) => e().update(Vf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const z5 = BigInt(0), Go = BigInt(1), N5 = BigInt(2), M5 = BigInt(7), D5 = BigInt(256), K5 = BigInt(113), x0 = [], k0 = [], S0 = [];
for (let e = 0, t = Go, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], x0.push(2 * (5 * r + n)), k0.push((e + 1) * (e + 2) / 2 % 64);
  let i = z5;
  for (let o = 0; o < 7; o++)
    t = (t << Go ^ (t >> M5) * K5) % D5, t & N5 && (i ^= Go << (Go << /* @__PURE__ */ BigInt(o)) - Go);
  S0.push(i);
}
const _0 = I5(S0, !0), F5 = _0[0], j5 = _0[1], dy = (e, t, n) => n > 32 ? O5(e, t, n) : P5(e, t, n), ly = (e, t, n) => n > 32 ? R5(e, t, n) : T5(e, t, n);
function V5(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = dy(d, l, 1) ^ n[a], f = ly(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = k0[s], c = dy(i, o, a), d = ly(i, o, a), l = x0[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= F5[r], e[1] ^= j5[r];
  }
  Ds(n);
}
class Wf extends b0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, ay(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = C5(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    cy(this.state32), V5(this.state32, this.rounds), cy(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    qc(this), t = Vf(t), Ms(t);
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
    qc(this, !1), Ms(t), this.finish();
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
    return ay(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (m0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Ds(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Wf(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const W5 = (e, t, n) => v0(() => new Wf(t, e, n)), q5 = W5(1, 136, 256 / 8);
function kn(e, t) {
  const n = t || "hex", r = q5(na(e, { strict: !1 }) ? jf(e) : e);
  return n === "bytes" ? r : Ns(r);
}
const G5 = (e) => kn(jf(e));
function Z5(e) {
  return G5(e);
}
function Y5(e) {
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
    throw new ce("Unable to normalize signature.");
  return i;
}
const X5 = (e) => {
  const t = typeof e == "string" ? e : vI(e);
  return Y5(t);
};
function J5(e) {
  return Z5(X5(e));
}
class $i extends ce {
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
class A0 extends Map {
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
const cl = /* @__PURE__ */ new A0(8192);
function E0(e, t) {
  if (cl.has(`${e}.${t}`))
    return cl.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = kn(g0(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return cl.set(`${e}.${t}`, o), o;
}
const Q5 = /^0x[a-fA-F0-9]{40}$/, dl = /* @__PURE__ */ new A0(8192);
function Ui(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (dl.has(r))
    return dl.get(r);
  const i = Q5.test(e) ? e.toLowerCase() === e ? !0 : n ? E0(e) === e : !0 : !1;
  return dl.set(r, i), i;
}
function e6(e) {
  return typeof e[0] == "string" ? an(e) : t6(e);
}
function t6(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function an(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function qf(e, t, n, { strict: r } = {}) {
  return na(e, { strict: !1 }) ? O0(e, t, n, {
    strict: r
  }) : T0(e, t, n, {
    strict: r
  });
}
function I0(e, t) {
  if (typeof t == "number" && t > 0 && t > qe(e) - 1)
    throw new f0({
      offset: t,
      position: "start",
      size: qe(e)
    });
}
function P0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && qe(e) !== n - t)
    throw new f0({
      offset: n,
      position: "end",
      size: qe(e)
    });
}
function T0(e, t, n, { strict: r } = {}) {
  I0(e, t);
  const i = e.slice(t, n);
  return r && P0(i, t, n), i;
}
function O0(e, t, n, { strict: r } = {}) {
  I0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && P0(i, t, n), i;
}
const n6 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, R0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Gf(e, t) {
  if (e.length !== t.length)
    throw new p5({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = r6({
    params: e,
    values: t
  });
  return Yf(n);
}
function r6({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Zf({ param: e[r], value: t[r] }));
  return n;
}
function Zf({ param: e, value: t }) {
  const n = Ed(e.type);
  if (n) {
    const [r, i] = n;
    return o6(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return l6(t, {
      param: e
    });
  if (e.type === "address")
    return i6(t);
  if (e.type === "bool")
    return a6(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = R0.exec(e.type) ?? [];
    return c6(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return s6(t, { param: e });
  if (e.type === "string")
    return d6(t);
  throw new y5(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Yf(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += qe(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(ae(t + i, { size: 32 })), r.push(a), i += qe(a)) : n.push(a);
  }
  return an([...n, ...r]);
}
function i6(e) {
  if (!Ui(e))
    throw new $i({ address: e });
  return { dynamic: !1, encoded: Kr(e.toLowerCase()) };
}
function o6(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new g5(e);
  if (!r && e.length !== t)
    throw new u5({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && cu(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Zf({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = Yf(o);
    if (r) {
      const a = ae(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: an([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: an(o.map(({ encoded: s }) => s))
  };
}
function s6(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = qe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Kr(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: an([
        Kr(ae(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new f5({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Kr(e, { dir: "right" }) };
}
function a6(e) {
  if (typeof e != "boolean")
    throw new ce(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Kr(y0(e)) };
}
function c6(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Kf({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: ae(e, {
      size: 32,
      signed: t
    })
  };
}
function d6(e) {
  const t = w0(e), n = Math.ceil(qe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Kr(qf(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: an([
      Kr(ae(qe(t), { size: 32 })),
      ...r
    ])
  };
}
function l6(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Zf({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Yf(r) : an(r.map(({ encoded: i }) => i))
  };
}
function Ed(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function cu(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(cu);
  const n = Ed(t);
  return n ? cu({ ...e, type: n[1] }) : !1;
}
const u6 = (e) => qf(J5(e), 0, 4);
class uy extends ce {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class f6 extends ce {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class p6 extends ce {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const h6 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new p6({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new f6({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new uy({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new uy({ offset: e });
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
function Xf(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(h6);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function y6(e, t = {}) {
  typeof t.size < "u" && $n(e, { size: t.size });
  const n = Et(e, t);
  return h0(n, t);
}
function w6(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && ($n(n, { size: t.size }), n = zs(n)), n.length > 1 || n[0] > 1)
    throw new b5(n);
  return !!n[0];
}
function er(e, t = {}) {
  typeof t.size < "u" && $n(e, { size: t.size });
  const n = Et(e, t);
  return Ff(n, t);
}
function g6(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && ($n(n, { size: t.size }), n = zs(n, { dir: "right" })), new TextDecoder().decode(n);
}
function m6(e, t) {
  const n = typeof t == "string" ? Yr(t) : t, r = Xf(n);
  if (qe(n) === 0 && e.length > 0)
    throw new l5();
  if (qe(t) && qe(t) < 32)
    throw new d5({
      data: typeof t == "string" ? t : Et(t),
      params: e,
      size: qe(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = lo(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function lo(e, t, { staticPosition: n }) {
  const r = Ed(t.type);
  if (r) {
    const [i, o] = r;
    return v6(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return _6(e, t, { staticPosition: n });
  if (t.type === "address")
    return b6(e);
  if (t.type === "bool")
    return x6(e);
  if (t.type.startsWith("bytes"))
    return k6(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return S6(e, t);
  if (t.type === "string")
    return A6(e, { staticPosition: n });
  throw new w5(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const fy = 32, du = 32;
function b6(e) {
  const t = e.readBytes(32);
  return [E0(Et(T0(t, -20))), 32];
}
function v6(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = er(e.readBytes(du)), a = r + s, c = a + fy;
    e.setPosition(a);
    const d = er(e.readBytes(fy)), l = Ks(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, w] = lo(e, t, {
        staticPosition: c
      });
      u += w, f.push(h), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (Ks(t)) {
    const s = er(e.readBytes(du)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = lo(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = lo(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function x6(e) {
  return [w6(e.readBytes(32), { size: 32 }), 32];
}
function k6(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = er(e.readBytes(32));
    e.setPosition(n + s);
    const a = er(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [Et(c), 32];
  }
  return [Et(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function S6(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? y6(i, { signed: n }) : er(i, { signed: n }),
    32
  ];
}
function _6(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (Ks(t)) {
    const s = er(e.readBytes(du)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = lo(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = lo(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function A6(e, { staticPosition: t }) {
  const n = er(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = er(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = g6(zs(o));
  return e.setPosition(t + 32), [s, 32];
}
function Ks(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(Ks);
  const n = Ed(e.type);
  return !!(n && Ks({ ...e, type: n[1] }));
}
const E6 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), I6 = {
  ether: -9,
  wei: 9
};
function P6(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function lu(e, t = "wei") {
  return P6(e, I6[t]);
}
function T6(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class O6 extends ce {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        T6(t),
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
class R6 extends ce {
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
class B6 extends ce {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function Io(e, t = "hex") {
  const n = B0(e), r = Xf(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Et(r.bytes) : r.bytes;
}
function B0(e) {
  return Array.isArray(e) ? C6(e.map((t) => B0(t))) : $6(e);
}
function C6(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = C0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function $6(e) {
  const t = typeof e == "string" ? Yr(e) : e, n = C0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function C0(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ce("Length is too large.");
}
class Id extends ce {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${lu(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(Id, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class $0 extends ce {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${lu(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${lu(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty($0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Jf = 2n ** 256n - 1n;
function U0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => Yr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Et(o));
}
function H0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => Yr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => Yr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => Et(s));
}
function U6(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function H6(e, t, n) {
  return e & t ^ ~e & n;
}
function L6(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class z6 extends b0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = al(this.buffer);
  }
  update(t) {
    qc(this), t = Vf(t), Ms(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = al(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    qc(this), m0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ds(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    U6(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = al(t), c = this.outputLen;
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
const Tr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), N6 = /* @__PURE__ */ Uint32Array.from([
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
]), Or = /* @__PURE__ */ new Uint32Array(64);
class M6 extends z6 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Tr[0] | 0, this.B = Tr[1] | 0, this.C = Tr[2] | 0, this.D = Tr[3] | 0, this.E = Tr[4] | 0, this.F = Tr[5] | 0, this.G = Tr[6] | 0, this.H = Tr[7] | 0;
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
      Or[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Or[u - 15], p = Or[u - 2], h = yn(f, 7) ^ yn(f, 18) ^ f >>> 3, w = yn(p, 17) ^ yn(p, 19) ^ p >>> 10;
      Or[u] = w + Or[u - 7] + h + Or[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = yn(a, 6) ^ yn(a, 11) ^ yn(a, 25), p = l + f + H6(a, c, d) + N6[u] + Or[u] | 0, w = (yn(r, 2) ^ yn(r, 13) ^ yn(r, 22)) + L6(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Ds(Or);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ds(this.buffer);
  }
}
const D6 = /* @__PURE__ */ v0(() => new M6()), K6 = D6;
function F6(e, t) {
  return K6(na(e, { strict: !1 }) ? jf(e) : e);
}
function j6(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = F6(t);
  return i.set([n], 0), r === "bytes" ? i : Et(i);
}
function V6(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(j6({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const py = 6, L0 = 32, Qf = 4096, z0 = L0 * Qf, hy = z0 * py - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Qf * py, N0 = 1;
class W6 extends ce {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class M0 extends ce {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class q6 extends ce {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class G6 extends ce {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${N0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function Z6(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? Yr(e.data) : e.data, r = qe(n);
  if (!r)
    throw new M0();
  if (r > hy)
    throw new W6({
      maxSize: hy,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = Xf(new Uint8Array(z0));
    let c = 0;
    for (; c < Qf; ) {
      const d = n.slice(s, s + (L0 - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => Et(a.bytes));
}
function Y6(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? Z6({ data: t, to: r }), o = e.commitments ?? U0({ blobs: i, kzg: n, to: r }), s = e.proofs ?? H0({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function X6(e) {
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
  throw new O6({ transaction: e });
}
class Pd extends ce {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function J6(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Ui(i))
        throw new $i({ address: i });
      if (r < 0)
        throw new Pd({ chainId: r });
    }
  ep(e);
}
function Q6(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new M0();
    for (const n of t) {
      const r = qe(n), i = Ff(qf(n, 0, 1));
      if (r !== 32)
        throw new q6({ hash: n, size: r });
      if (i !== N0)
        throw new G6({
          hash: n,
          version: i
        });
    }
  }
  ep(e);
}
function ep(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new Pd({ chainId: t });
  if (i && !Ui(i))
    throw new $i({ address: i });
  if (r && r > Jf)
    throw new Id({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new $0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function e3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Pd({ chainId: t });
  if (o && !Ui(o))
    throw new $i({ address: o });
  if (n || i)
    throw new ce("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Jf)
    throw new Id({ maxFeePerGas: r });
}
function t3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Ui(o))
    throw new $i({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Pd({ chainId: t });
  if (n || i)
    throw new ce("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Jf)
    throw new Id({ maxFeePerGas: r });
}
function Td(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new B6({ storageKey: i[o] });
    if (!Ui(r, { strict: !1 }))
      throw new $i({ address: r });
    t.push([r, i]);
  }
  return t;
}
function n3(e, t) {
  const n = X6(e);
  return n === "eip1559" ? o3(e, t) : n === "eip2930" ? s3(e, t) : n === "eip4844" ? i3(e, t) : n === "eip7702" ? r3(e, t) : a3(e);
}
function r3(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  J6(e);
  const f = Td(l), p = c3(n);
  return an([
    "0x04",
    Io([
      ae(r),
      o ? ae(o) : "0x",
      d ? ae(d) : "0x",
      c ? ae(c) : "0x",
      i ? ae(i) : "0x",
      s ?? "0x",
      a ? ae(a) : "0x",
      u ?? "0x",
      f,
      p,
      ...ra(e, t)
    ])
  ]);
}
function i3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  Q6(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const k = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map(($) => Et($)), x = e.kzg, A = U0({
      blobs: k,
      kzg: x
    });
    if (typeof f > "u" && (f = V6({
      commitments: A
    })), typeof p > "u") {
      const $ = H0({ blobs: k, commitments: A, kzg: x });
      p = Y6({ blobs: k, commitments: A, proofs: $ });
    }
  }
  const h = Td(l), w = [
    ae(n),
    i ? ae(i) : "0x",
    d ? ae(d) : "0x",
    c ? ae(c) : "0x",
    r ? ae(r) : "0x",
    o ?? "0x",
    s ? ae(s) : "0x",
    u ?? "0x",
    h,
    a ? ae(a) : "0x",
    f ?? [],
    ...ra(e, t)
  ], y = [], m = [], v = [];
  if (p)
    for (let k = 0; k < p.length; k++) {
      const { blob: x, commitment: A, proof: $ } = p[k];
      y.push(x), m.push(A), v.push($);
    }
  return an([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    Io(p ? [w, y, m, v] : w)
  ]);
}
function o3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  ep(e);
  const u = Td(d), f = [
    ae(n),
    i ? ae(i) : "0x",
    c ? ae(c) : "0x",
    a ? ae(a) : "0x",
    r ? ae(r) : "0x",
    o ?? "0x",
    s ? ae(s) : "0x",
    l ?? "0x",
    u,
    ...ra(e, t)
  ];
  return an([
    "0x02",
    Io(f)
  ]);
}
function s3(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  e3(e);
  const l = Td(c), u = [
    ae(n),
    o ? ae(o) : "0x",
    d ? ae(d) : "0x",
    r ? ae(r) : "0x",
    s ?? "0x",
    a ? ae(a) : "0x",
    i ?? "0x",
    l,
    ...ra(e, t)
  ];
  return an([
    "0x01",
    Io(u)
  ]);
}
function a3(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  t3(e);
  let d = [
    o ? ae(o) : "0x",
    c ? ae(c) : "0x",
    r ? ae(r) : "0x",
    s ?? "0x",
    a ? ae(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    ae(n),
    "0x",
    "0x"
  ]), Io(d);
}
function ra(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = zs(n.r), s = zs(n.s);
  return [typeof i == "number" ? i ? ae(1) : "0x" : r === 0n ? "0x" : r === 1n ? ae(1) : r === 27n ? "0x" : ae(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function c3(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? Ns(r) : "0x",
      s,
      i ? Ns(i) : "0x",
      ...ra({}, o)
    ]);
  }
  return t;
}
class d3 extends ce {
  constructor({ domain: t }) {
    super(`Invalid domain "${E6(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class l3 extends ce {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class u3 extends ce {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function f3(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(R0);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, y, m] = f;
        ae(u, {
          signed: y === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Ui(u))
        throw new $i({ address: u });
      const p = l.match(n6);
      if (p) {
        const [w, y] = p;
        if (y && qe(u) !== Number.parseInt(y, 10))
          throw new h5({
            expectedSize: Number.parseInt(y, 10),
            givenSize: qe(u)
          });
      }
      const h = i[l];
      h && (p3(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new d3({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new l3({ primaryType: r, types: i });
}
function D0({ domain: e }) {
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
function p3(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new u3({ type: e });
}
function h3(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: D0({ domain: t }),
    ...e.types
  };
  f3({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(y3({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(K0({
    data: n,
    primaryType: r,
    types: i
  })), kn(e6(o));
}
function y3({ domain: e, types: t }) {
  return K0({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function K0({ data: e, primaryType: t, types: n }) {
  const r = F0({
    data: e,
    primaryType: t,
    types: n
  });
  return kn(r);
}
function F0({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [w3({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = V0({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return Gf(r, i);
}
function w3({ primaryType: e, types: t }) {
  const n = Ns(g3({ primaryType: e, types: t }));
  return kn(n);
}
function g3({ primaryType: e, types: t }) {
  let n = "";
  const r = j0({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function j0({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    j0({ primaryType: o.type, types: t }, n);
  return n;
}
function V0({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      kn(F0({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, kn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, kn(Ns(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => V0({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      kn(Gf(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function m3(e) {
  const t = O0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Ff(t) >= 192)
    return "legacy";
  throw new R6({ serializedType: t });
}
const yy = "bitcoin-taproot-keypath-v1", wy = "bip341-sighash-default-keypath", W0 = ["bitcoin", "testnet", "signet", "regtest"], Po = 21000000n * 100000000n, q0 = 137, G0 = /^[0-9a-f]+$/, b3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", v3 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", x3 = 734539939, k3 = 1;
function he(e) {
  throw new g("invalid_payload", e);
}
function gy(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && he(`${t} must be an object`), e;
}
function my(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && he(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && he(`${n} is missing required fields: ${i.join(", ")}`);
}
function nc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !G0.test(e)) && he(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function S3(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && he(`${t} must be an integer in ${n}..${r}`), e;
}
function Be(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function qi(e, t, n, r) {
  return t + n > e.length && he(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Ma(e, t, n) {
  t >= e.length && he(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && he(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function ll(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function _3(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function pt(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Gc(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function Z0(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  he("transaction output uses an unsupported script template");
}
function Y0(e) {
  (e.length === 0 || e.length % 2 || e.length > q0 * 2 || !G0.test(e)) && he("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && he("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Ma(t, n, "input count");
  n = i, r !== 1 && he("transaction must contain exactly one input");
  const [o, s] = qi(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && he("outpoint hash must not be null");
  const [a, c] = qi(t, n, 4, "outpoint index");
  n = c;
  const d = ll(a), [l, u] = Ma(t, n, "scriptSig length");
  n = u, l !== 0 && he("scriptSig must be empty");
  const [f, p] = qi(t, n, 4, "sequence");
  n = p;
  const h = ll(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && he("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, y] = Ma(t, n, "output count");
  n = y, w !== 1 && w !== 2 && he("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < w; H += 1) {
    const [L, R] = qi(t, n, 8, `output ${H} amount`);
    n = R;
    const z = _3(L);
    (z < 1n || z > Po) && he(`output ${H} amount is outside the Bitcoin money range`);
    const [K, E] = Ma(t, n, `output ${H} script length`);
    n = E;
    const [I, S] = qi(t, n, K, `output ${H} script`);
    n = S;
    const b = Z0(I);
    K !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[b] && he(`output ${H} script length is not canonical for ${b}`), z < v[b] && he(`output ${H} is below the V1 ${b} dust floor`), m.push({ amountSats: z, scriptPubKey: I, kind: b });
  }
  const [k, x] = qi(t, n, 4, "locktime");
  n = x;
  const A = ll(k);
  A !== 0 && he("locktime must be exactly zero"), n !== t.length && he("transaction has trailing bytes");
  const $ = m.reduce((H, L) => H + L.amountSats, 0n);
  return ($ < 1n || $ > Po) && he("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: A };
}
function A3(e, t) {
  const n = oe(new TextEncoder().encode(e));
  return oe(Be(n, n, t));
}
function E3(e, t, n) {
  const r = Be(e.prevoutHashLe, pt(e.prevoutIndex)), i = Be(new Uint8Array([n.length]), n), o = e.outputs.map((a) => Be(Gc(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = Be(
    new Uint8Array([0, 0]),
    pt(2),
    pt(e.locktime),
    oe(r),
    oe(Gc(t)),
    oe(i),
    oe(pt(e.sequence)),
    oe(Be(...o)),
    new Uint8Array([0]),
    pt(0)
  );
  return A3("TapSighash", s);
}
function I3(e) {
  return BigInt(`0x${G(e)}`);
}
function uu(e) {
  return Ku(oe(e));
}
function by(e, t) {
  const n = Be(new Uint8Array([e]), t), r = oe(oe(n)).slice(0, 4), i = Be(n, r);
  let o = I3(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = b3[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function P3(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function T3(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function ul(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...P3(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? k3 : x3, a = T3(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => v3[d]).join("")}`;
}
function Fs(e, t) {
  const n = Z0(t), r = e === "bitcoin";
  return n === "p2pkh" ? by(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? by(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ul(e, 0, t.slice(2)) : ul(e, 1, t.slice(2));
}
function O3(e) {
  const t = uu(e), n = Be(new Uint8Array([0, 20]), t);
  return [
    Be(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Be(new Uint8Array([169, 20]), uu(n), new Uint8Array([135]))
  ];
}
function uo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function Da(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function X0(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function J0(e) {
  return G(oe(oe(e.raw)).slice().reverse());
}
function R3(e, t) {
  const n = t.transaction, r = ee("bitcoin.network", { network: e.network }), i = [
    ee("bitcoin.title"),
    ...t.highFeeWarning ? [ee("bitcoin.highFeeWarning"), ""] : [],
    r,
    ee("bitcoin.networkWarning"),
    ee("bitcoin.input", { txid: G(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ee("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: Da(BigInt(e.prevout.amountSats)) }),
    ee("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(ee("bitcoin.output", {
      index: s + 1,
      address: Fs(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: Da(o.amountSats),
      role: ee(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ee("bitcoin.fee", { sats: t.feeSats.toString(), btc: Da(t.feeSats), rate: X0(t.feeSats, t.signedVsize) }),
    ee("bitcoin.vsize", { vsize: t.signedVsize }),
    ee(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ee("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: Da(t.netLeavingSats) }),
    ee("bitcoin.unsignedTxid", { txid: J0(n) }),
    ee("bitcoin.outputKey", { key: G(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function B3(e, t) {
  const n = gy(e, "signingContext");
  my(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== yy && he("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !W0.includes(n.network)) && he("bitcoin signing_context network is invalid");
  const r = nc(n.unsignedTransaction, "unsignedTransaction");
  r.length > q0 * 2 && he("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = gy(n.prevout, "signingContext.prevout");
  my(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = S3(i.amountSats, "prevout.amountSats", 1, Number(Po)), s = nc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || he("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== wy && he("unsupported Bitcoin digest algorithm");
  const a = nc(n.digest, "signingContext.digest", 64);
  return a !== t && he("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: yy,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: wy,
    digest: a
  };
}
function Q0(e, t, n) {
  const r = B3(e, t), i = Y0(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = nc(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (k) => Number.parseInt(k, 16)), a[0] !== 2 && a[0] !== 3 && he("signing public key must be compressed secp256k1");
    const v = Qm(m);
    uo(s, v) || he("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      O3(a).some((v) => uo(v, m.scriptPubKey)) && he("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => uo(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && he("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && he("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && he("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = G(E3(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && he("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, y = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: R3(r, {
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
      spendingAddress: Fs(r.network, o),
      inputTxid: G(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: Fs(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: X0(l, f),
      signedVsize: f,
      netLeavingSats: y,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: J0(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: G(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const vy = `avault-agent-operation:v1
`;
function Gi(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function xy(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function fl(e, t) {
  const n = xy(e), r = xy(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function rc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : fo(e);
}
function fo(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(fo).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${fo(t[n])}`).join(",")}}`;
}
const C3 = a5([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), $3 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, U3 = new Map(
  C3.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [u6(e), { call: t, item: e }];
  })
);
function H3(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function L3(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const z3 = /* @__PURE__ */ new Set([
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
]), N3 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function pl(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function ev(e) {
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
function M3(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function D3(e) {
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
function K3(e) {
  if (e.length < 10) return null;
  const t = U3.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = m6(t.item.inputs, `0x${e.slice(10)}`), Gf(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: H3(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: rc(n[i])
    }))
  };
}
function F3(e, t, n) {
  const r = ev(e), i = L3(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : K3(i);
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
function j3(e) {
  const t = [ee("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ee("sign.blindNotice")), t.push(
    ee("evm.type", { type: e.type }),
    e.to === null ? ee("evm.contractCreation") : ee("evm.to", { to: e.to }),
    ee("evm.value", { value: e.value }),
    ee("evm.nonce", { value: e.nonce }),
    ee("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ee("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ee("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ee("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ee("evm.call", { call: `${$3[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ee("evm.selectorNone") : ee("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ee("evm.calldataNone") : ee("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function V3(e) {
  jt(e);
  const t = Gi(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (pl(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Gi(e.unsignedTransaction);
      pl(i, z3, "EVM transaction"), M3(e, i), ev(i);
      const o = D3(i), s = n3(o), a = fl(e.digest, kn(s)), c = F3(i, o, s);
      if (m3(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: zt(a),
        display: j3(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Gi(e.typedData);
      pl(i, N3, "EIP-712 typed data");
      const o = Gi(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = fl(e.digest, h3(i));
      return {
        digest: s,
        challenge: zt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${rc(o.chainId)}`,
          `domain.verifyingContract: ${rc(o.verifyingContract)}`,
          `domain: ${fo(o)}`,
          `types: ${fo(Gi(i.types))}`,
          `primaryType: ${rc(i.primaryType)}`,
          `message: ${fo(Gi(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(vy) || e.canonicalPreimage.slice(vy.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = fl(e.digest, j_(oe(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: zt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = Q0(e, e.digest);
      return {
        digest: i.digest,
        challenge: zt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function ic(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Pg(t);
    } catch {
      throw new g("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Od(e) {
  if (ic(e), jt(e), !e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new g("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function W3(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = ar(n.curve);
  if (e === Ts || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Ts || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new g("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Od(t);
  }
}
const ia = 1048576, q3 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function wt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new g("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new g("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const ky = 524288, G3 = 4718592, Z3 = 2162688;
function Me(e) {
  throw new g("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Se(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Zc(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function Y3(e) {
  return q3.includes(Se(e, "kind")) || Zc(Se(e, "prevout"), "parentTransaction");
}
function tv(e, t) {
  if (!e || typeof e != "object") return;
  const n = Se(e, "prevout");
  Zc(n, "parentTransaction") && (wt(Se(n, "parentTransaction"), ia, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Se(e, "unsignedTransaction");
  r !== void 0 && wt(r, 137, "unsignedTransaction");
  const i = Se(e, "digest");
  i !== void 0 && wt(i, 32, "digest", 32);
  const o = Se(n, "txid");
  o !== void 0 && wt(o, 32, "parent txid", 32);
  const s = Se(n, "scriptPubKey");
  s !== void 0 && wt(s, 25, "prevout script");
}
function tp(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > ky) && Me("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? ia * 2 : ky) && Me("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const y = p.charCodeAt(w);
      let m;
      if (y === 34 || y === 92 || y === 8 || y === 9 || y === 10 || y === 12 || y === 13) m = 2;
      else if (y < 32) m = 6;
      else if (y < 128) m = 1;
      else if (y < 2048) m = 2;
      else if (y >= 55296 && y <= 56319) {
        const v = p.charCodeAt(++w);
        v >= 56320 && v <= 57343 || Me("unpaired Unicode surrogate"), m = 4;
      } else
        y >= 56320 && y <= 57343 && Me("unpaired Unicode surrogate"), m = 3;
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
    (++s > 4096 || p.depth > 16) && Me("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || Me("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && Me("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Me("only JSON values are permitted"), d.has(h) && Me("cyclic structure");
    const w = Array.isArray(h);
    !w && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Me("only plain JSON objects are permitted"), w && h.length > 2048 && Me("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const y = Reflect.ownKeys(h);
    if (w) {
      y.length !== h.length + 1 && Me("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(h, String(m));
        (!v || !("value" in v) || !v.enumerable) && Me("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      y.length > 128 && Me("object field budget exceeded");
      const m = [];
      for (const v of y) {
        typeof v != "string" && Me("symbol fields are not JSON");
        const k = Object.getOwnPropertyDescriptor(h, v);
        (!("value" in k) || !k.enumerable) && Me("accessor/nonenumerable fields are not JSON"), m.push([v, k.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, k] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(h) !== v && Me("additional embedded proof copy");
        const x = t.get(h) === v;
        x && typeof k != "string" && Me("proof must be a string"), f.push({ value: k, depth: p.depth + 1, proof: x });
      }
    }
  }
}
function nv(e) {
  const t = /* @__PURE__ */ new Map();
  tv(e, t), tp(e, t, Se(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : Z3);
}
function X3(e) {
  const t = Se(Se(e, "context"), "release"), n = Se(e, "delivery"), r = Se(Se(n, "operation_context"), "release"), i = [Se(e, "signingContext"), Se(e, "signing_context"), Se(t, "signingContext"), Se(n, "signing_context"), Se(r, "signingContext")];
  if (!i.some(Y3)) return;
  Zc(e, "signingContext") && Zc(e, "signing_context") && Me("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) tv(a, o);
  const s = Se(Se(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Me("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Me("material envelope string exceeded");
    }
  }
  tp(e, o, G3);
  for (const a of i) a !== void 0 && nv(a);
}
const J3 = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], Q3 = 2621440;
function rv(e) {
  const t = Se(e, "review");
  if (!J3.includes(Se(t, "kind"))) return;
  const n = Se(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Se(Se(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = Se(o, String(s));
          Se(a, "label") === "review.field.parentTransaction" && (wt(Se(a, "value"), ia, "parentTransaction"), r.set(a, "value"));
        }
    }
  tp(e, r, Q3, 1);
}
function Xr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function xe(e) {
  throw new g("invalid_payload", e);
}
function Sy(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && xe(`${t} must be an object`), e;
}
function _y(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && xe(`${n} has unsupported or missing fields`);
}
function Ay(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && xe(`${r} is outside its integer range`), e;
}
function to(e) {
  return oe(oe(e));
}
function fu(e) {
  return G(to(e).reverse());
}
function np(e) {
  wt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || xe("selected public key must be compressed secp256k1");
  const t = Le(e);
  try {
    be.Point.fromBytes(t).assertValidity();
  } catch {
    xe("selected public key is not a secp256k1 point");
  }
  return t;
}
function Ka(e) {
  const t = uu(np(e));
  return {
    p2pkh: Be(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Be(new Uint8Array([0, 20]), t),
    p2tr: Be(new Uint8Array([81, 32]), Qm(e))
  };
}
function eP(e) {
  const t = wt(e, ia, "parentTransaction"), n = Le(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && xe("funding transaction is truncated");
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
    return (h === 253 && w < 253n || h === 254 && w < 65536n || h === 255 && w < 4294967296n) && xe(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && xe(`funding ${p} exceeds its bound`), Number(w);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && xe("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && xe("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > Po || l > Po) && xe("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && xe("funding transaction has trailing bytes or witnesses");
  const u = to(n);
  return { raw: n, outputs: d, hash: u, txid: G(u.slice().reverse()) };
}
function tP(e, t) {
  nv(e);
  const n = Sy(e, "Bitcoin signingContext"), r = Sy(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && wt(r.parentTransaction, ia, "parentTransaction"), _y(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && xe("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), W0.includes(n.network) || xe("Bitcoin network is invalid"), wt(n.unsignedTransaction, 137, "unsignedTransaction"), wt(n.digest, 32, "digest", 32), n.digest !== t && xe("Bitcoin context digest differs from request digest"), _y(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Ay(r.amountSats, 1, Number(Po), "prevout amount"), wt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (wt(r.txid, 32, "parent txid", 32), Ay(r.vout, 0, 4294967295, "prevout vout")), n;
}
function nP(e) {
  return Be(...e.outputs.map((t) => Be(Gc(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function rP(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && xe("unsupported ECDSA Bitcoin type");
  const i = Be(e.prevoutHashLe, pt(e.prevoutIndex)), o = Be(new Uint8Array([r.length]), r), s = nP(e), a = t === "p2pkh" ? Be(pt(2), new Uint8Array([1]), i, o, pt(e.sequence), new Uint8Array([e.outputs.length]), s, pt(e.locktime), pt(1)) : Be(pt(2), to(i), to(pt(e.sequence)), i, o, Gc(n), pt(e.sequence), to(s), pt(e.locktime), pt(1));
  return G(to(a));
}
function iP(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function iv(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function ov(e, t, n) {
  return e <= 0n && xe("transaction fee must be positive"), e > 10000n * BigInt(n) && xe("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function sv(e, t, n, r) {
  const i = tP(e, t), o = Y0(i.unsignedTransaction), s = Ka(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = eP(v.parentTransaction), (!uo(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && xe("Legacy parent txid/outpoint/vout mismatch");
    const k = c.outputs[v.vout];
    (k.amountSats <= 0n || k.amountSats !== BigInt(v.amountSats) || G(k.scriptPubKey) !== v.scriptPubKey) && xe("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== G(a) && xe("prevout script does not match the selected key/type");
  const d = rP(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && xe("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && xe("selected BTC purpose point differs from selected key");
  const u = r ? [Ka(l.p2pkh).p2pkh, Ka(l.p2wpkh).p2wpkh, Ka(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((v, k) => u.some((x) => uo(x, v.scriptPubKey)) ? [k] : []);
  f.length > 1 && xe("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, k) => v + k.amountSats, 0n), w = iP(i.addressType, o.raw.length), y = ov(h, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Fs(i.network, a),
      inputTxid: G(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: G(s.p2pkh),
      serializedScriptCode: `19${G(s.p2pkh)}`,
      outputs: o.outputs.map((v, k) => ({ index: k, address: Fs(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: G(v.scriptPubKey), returned: f.includes(k) })),
      feeSats: h,
      vsize: w,
      rate: iv(h, w.min, w.max),
      highFeeWarning: y,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: fu(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function oP(e, t, n) {
  const r = wt(e, 71, "DER signature");
  r.length < 16 && xe("DER signature must be 8..71 bytes"), wt(t, 32, "digest", 32);
  const i = np(n), o = Le(r);
  try {
    const s = be.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !uo(s.toBytes("der"), o) || !be.verify(o, Le(t), i, { prehash: !1, lowS: !0, format: "der" })) && xe("invalid strict low-S DER signature for selected point/digest");
  } catch {
    xe("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function sP(e, t, n, r, i) {
  const o = sv(e, t, n, i), s = oP(r, o.digest, n), a = o.transaction, c = np(n), d = Be(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = Be(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = Be(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && xe("Legacy signed size closure failed");
  } else {
    const h = Be(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = Be(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && xe("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && xe("signed vsize is outside its conservative range");
  const p = ov(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: G(s),
    signedTransaction: G(l),
    weight: u,
    vsize: f,
    txid: fu(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: fu(l),
    feeSats: o.facts.feeSats,
    rate: iv(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const oc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function aP(e = oc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const av = "11111111111111111111111111111111", cv = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", cP = "SysvarRecentB1ockHashes11111111111111111111", dP = 2, lP = 4, uP = 3, fP = 12;
function tr(e) {
  return { decoded: null, undecodedReason: e };
}
function dv(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function rp(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function pP(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === dP && t.length === 12 ? hP(e, t) : n === lP && t.length === 4 ? yP(e) : tr("unsupported_instruction");
}
function hP(e, t) {
  if (e.length !== 2) return tr("unsupported_instruction");
  const n = rp(e);
  if (!n) return tr("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: dv(t, 4) }, undecodedReason: null };
}
function yP(e) {
  if (e.length !== 3) return tr("unsupported_instruction");
  const t = rp(e);
  if (!t) return tr("unresolved_account");
  const [n, r, i] = t;
  return r !== cP ? tr("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function wP(e, t) {
  const n = t.length === 9 && t[0] === uP && e.length === 3, r = t.length === 10 && t[0] === fP && e.length === 4;
  if (!n && !r) return tr("unsupported_instruction");
  const i = rp(e);
  if (!i) return tr("unresolved_account");
  const o = dv(t, 1);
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
function gP(e, t, n) {
  return e === av ? pP(t, n) : e === cv ? wP(t, n) : tr("unsupported_program");
}
const mP = 32, hl = 512, Zo = 256, Ey = 8, lv = 3, uv = /* @__PURE__ */ new Map([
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
]), fv = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function pv(e) {
  return uv.has(e) ? [] : ["review.note.unknownChain"];
}
function hv(e) {
  const t = uv.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Yc(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function yv(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Fr(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = yv(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Iy extends Error {
}
function Xc(e, t, n, r, i, o) {
  if (i > mP) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new Iy(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) Xc(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Iy(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Xc(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Fr(t, n) });
}
function bP(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const wv = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], gv = [["token", "address"], ["amount", "uint256"]], vP = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, xP = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: wv } }, kP = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: wv } }, SP = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: gv }
}, _P = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: gv }
};
function Yo(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = bP(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const Py = (1n << 256n) - 1n, AP = (1n << 160n) - 1n;
function yl(e, t, n, r, i) {
  const o = yv(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Fr("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function ri(e) {
  return typeof e == "string" ? e : Fr("string", e);
}
function wl(e, t, n) {
  return { label: e, value: Fr("uint256", t), time: "unix-seconds", notes: [n] };
}
function Ty(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, lv - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Oy(e, t, n, r) {
  return t.maxima <= lv ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function EP(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (Yo(e, t, vP)) {
    const s = yl("review.field.permitAmount", n.value, Py, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        s.field,
        wl("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ri(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Fr("uint256", n.nonce) }
      ]
    };
  }
  const i = Yo(e, t, xP);
  if (i || Yo(e, t, kP)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = Ty(s.map((c, d) => {
      const l = Yc(c) ? c : {}, u = yl("review.field.permitTokenAmount", l.amount, AP, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: ri(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: Fr("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Oy(
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        a,
        s.length,
        wl("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = Yo(e, t, SP);
  if (o || Yo(e, t, _P)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = Ty(s.map((c, d) => {
      const l = Yc(c) ? c : {}, u = yl("review.field.permitTokenAmount", l.amount, Py, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: ri(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Oy(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        a,
        s.length,
        wl("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Fr("uint256", n.nonce) }]
    };
  }
  return null;
}
function mv(e) {
  return e.length <= hl ? { name: e } : { name: `${e.slice(0, hl / 2)} … ${e.slice(-hl / 4)}`, notes: ["review.note.pathShortened"] };
}
function gl(e) {
  const { name: t, notes: n } = mv(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function IP(e, t) {
  const n = e, r = Yc(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: D0({ domain: r }),
    ...i
  }, s = Dr(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Xc(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const R = l.has(H), z = o.EIP712Domain.find((E) => E.name === H), K = R && z ? Fr(z.type, r[H]) : ri(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? hv(K) : K,
      notes: [...H === "chainId" ? pv(K) : [], ...R ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Yc(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Xc(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const w = h.covered, y = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? EP(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = w.slice(0, Ey).map((H) => H.type === "address" ? { ...gl(H), elide: !0 } : gl(H)), k = Math.max(0, w.length - Ey) + y;
  k > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: k }] });
  const x = (H, L = 0) => {
    const R = Math.max(0, H.length - Zo) + L;
    return [
      ...H.slice(0, Zo).map(gl),
      ...R > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: R }] }] : []
    ];
  }, A = JSON.stringify(n, null, 2), $ = [
    { title: "review.group.typedDomain", fields: x(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: x(w, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, Zo).map((H) => {
          const L = mv(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > Zo ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - Zo }] }] : []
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
        { label: "review.field.typedData", value: A, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(A).length }], raw: !0 }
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
const Ry = 3, By = 3, PP = 3;
function bv(e) {
  return e === av ? ["review.note.systemProgram"] : e === cv ? ["review.note.tokenProgram"] : [];
}
function oa(e) {
  return e.length / 2;
}
function vv(e) {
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
function TP(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Cy(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: oa(e.dataHex) }, "review.note.notDecoded"]
  };
}
function OP(e, t) {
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
function $y(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function RP(e) {
  const t = vv(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Jc = (e) => e.kind !== "system-advance-nonce";
function BP(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Jc(s.decoded) ? RP(s.decoded) : $y(1) : [{ ...Cy(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Jc(a) ? (t += 1, t <= Ry ? OP(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= By ? [{ ...Cy(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, Ry),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, By),
    ...$y(n)
  ];
}
function CP(e) {
  return Jc(e) ? [
    { label: "review.field.instruction", value: TP(e) },
    ...vv(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function $P(e) {
  return e.map((t) => t.index).join(", ");
}
function UP(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: oa(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: bv(e.programId) },
      ...t ? CP(t) : [],
      { label: "review.field.accountIndexes", value: $P(e.accounts) },
      n
    ]
  };
}
function HP(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Jc(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: BP(e),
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
            ...bv(n.address)
          ]
        }))
      },
      ...e.instructions.map(UP),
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
function pu(e) {
  return fv.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function xv(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function kv(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function LP(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = kv(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= PP ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Uy = ((1n << 256n) - 1n).toString();
function zP(e) {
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
    const i = r.value === Uy;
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
    const i = r.value === Uy;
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
function NP(e) {
  const t = { label: "review.field.chainId", value: hv(e.chainId), notes: pv(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [fv.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = zP(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, pu(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...xv(e), elide: !0 }, pu(e), ...LP(e), t] };
}
function MP(e, t) {
  const n = Dr(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = NP(e);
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
          xv(e),
          pu(e),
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
          ...kv(e)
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
            notes: [{ key: "review.note.bytes", count: oa(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function Sv(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function DP(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = Sv(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: oa(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Hy = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function KP(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = Sv(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Hy[e.addressType]] },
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
              notes: [Hy[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: oa(e.unsignedTransaction) }],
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
const FP = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function rs(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = FP[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class _v extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Fa = 1232, Ly = 64, Xo = 32, jP = 32, zy = 128, Ny = 256;
function Ze(e, t) {
  throw new _v(e, t);
}
function My(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function VP(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function WP(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Ze("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Ze("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Ze("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Ze("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class qP {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && Ze("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && Ze("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = WP(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Av(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Av(t);
    Object.freeze(e);
  }
  return e;
}
function GP(e, t) {
  e instanceof Uint8Array || Ze("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== Xo) && Ze("invalid_input", "expected public key must be 32 bytes"), e.length > Fa - 1 - Ly && Ze("packet_too_large", `message of ${e.length} bytes cannot fit a ${Fa}-byte transaction`);
  const n = new Uint8Array(e), r = rs(new Uint8Array(t)), i = new qP(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & zy) !== 0) {
    const R = o & ~zy;
    R !== 0 && Ze("unsupported_version", `Solana message version ${R} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * Xo, "account keys"), f = Array.from({ length: l }, (R, z) => rs(u.subarray(z * Xo, (z + 1) * Xo))), p = rs(i.take(jP, "recent blockhash")), h = [];
  for (let R = i.compactU16("instruction count"); R > 0; R -= 1) {
    const z = i.u8("instruction program id index"), K = i.take(i.compactU16("instruction account count"), "instruction account indexes"), E = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: z, accountIndexes: K, data: E });
  }
  const w = [];
  if (s === "v0")
    for (let R = i.compactU16("address table lookup count"); R > 0; R -= 1) {
      const z = i.take(Xo, "address table key"), K = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), E = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: z, writableIndexes: K, readonlyIndexes: E });
    }
  i.remaining !== 0 && Ze("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && Ze("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Ze("invalid_header", "header leaves no writable signer to pay the fee");
  let y = 0, m = 0;
  for (const R of w)
    R.writableIndexes.length + R.readonlyIndexes.length === 0 && Ze("invalid_address_table_lookup", "an address table lookup loads no account"), y += R.writableIndexes.length, m += R.readonlyIndexes.length;
  const v = l + y + m;
  v > Ny && Ze("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${Ny}`);
  for (const R of h) {
    (R.programIdIndex === 0 || R.programIdIndex >= l) && Ze("invalid_program_id_index", `instruction program id index ${R.programIdIndex} is not a static non-payer key`);
    for (const z of R.accountIndexes)
      z >= v && Ze("invalid_account_index", `instruction account index ${z} is outside the message's ${v} accounts`);
  }
  const k = VP(a) + a * Ly + n.length;
  k > Fa && Ze("packet_too_large", `signed transaction would be ${k} bytes; the limit is ${Fa}`);
  const x = f.indexOf(r);
  (x === -1 || x >= a) && Ze("signer_not_required", "the expected key is not a required signer of this message");
  const A = f.map((R, z) => ({
    index: z,
    address: R,
    signer: z < a,
    writable: z < a ? z < a - c : z < l - d
  })), $ = w.map((R) => ({
    accountKey: rs(R.accountKey),
    writableIndexes: Array.from(R.writableIndexes),
    readonlyIndexes: Array.from(R.readonlyIndexes)
  })), H = (R) => {
    if (R < l) return { source: "static", ...A[R] };
    const z = R - l < y;
    let K = R - l - (z ? 0 : y);
    for (const [E, I] of $.entries()) {
      const S = z ? I.writableIndexes : I.readonlyIndexes;
      if (K < S.length)
        return { source: "lookup", index: R, lookupIndex: E, accountKey: I.accountKey, tableIndex: S[K], writable: z };
      K -= S.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((R, z) => {
    const K = f[R.programIdIndex], E = Array.from(R.accountIndexes, H);
    return {
      index: z,
      programIdIndex: R.programIdIndex,
      programId: K,
      accounts: E,
      dataHex: My(R.data),
      ...gP(K, E, R.data)
    };
  });
  return Av({
    version: s,
    messageHex: My(n),
    messageLength: n.length,
    transactionLength: k,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: x, address: r, isFeePayer: x === 0 },
    staticAccountKeys: A,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: $,
    hasUndecodedContent: $.length > 0 || L.some((R) => R.decoded === null)
  });
}
function Br(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function ja(e, t) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function wi(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new g("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function ip(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) ip(t);
    Object.freeze(e);
  }
  return e;
}
function op(e, t) {
  if (ic(e), t && typeof t == "object") {
    const n = t.release;
    ic(n), n && typeof n == "object" && ic(n.signingContext);
  }
}
function Ev(e) {
  const t = Br(e, "sign request");
  X3(t), op(t.signingContext, t.context), jt(t);
  const n = Br(structuredClone(t), "sign request");
  wi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Br(n.material, "material");
  wi(r, ["name", "envelope"], "material");
  const i = Br(r.envelope, "envelope");
  wi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = Rf(n.context);
  wi(Br(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = cf(n.scheme);
  } catch {
    throw new g("invalid_payload", "unsupported signing scheme");
  }
  const a = Br(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Od(a), ip({
    material: {
      name: ja(r.name, "material.name"),
      envelope: {
        ciphertext: ja(i.ciphertext, "envelope.ciphertext"),
        nonce: ja(i.nonce, "envelope.nonce"),
        wrap_meta: ja(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function ct() {
  throw new g("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function hu(e, t, n) {
  op(e.signingContext, e.context), Bf({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && ct();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && ct();
  const o = bt(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? Lf(e, o) : void 0;
  s && s.publicKey !== n && ct();
  const a = Xr(e.signingContext);
  if (wi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Xr(e.signingContext)) {
    const c = s ? oc.hdInputTypes : oc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && oc.ecdsaReturnTypes.includes(f)) || ct();
    const d = Br(r.signingKey, "sign context.release.signingKey");
    wi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Br(r.sandboxCohort, "sign context.release.sandboxCohort");
    wi(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== of(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== Re.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && ct();
    const u = l.manifestHash.slice(7);
    J(V(u)) !== u && ct(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && ct();
  }
  if (i) {
    const c = Od(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && ct();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && ct();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || re(r.signingContext) !== re(e.signingContext)) && ct();
}
function ZP(e) {
  return op(e.signingContext, e.context), oe(new TextEncoder().encode(Sd(e.context)));
}
function Dy(e, t) {
  if (cf(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === af ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === Os ? ee("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === gd ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function YP(e, t) {
  const n = Od(e.signingContext);
  hu(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = GP(Fu(n.messageHex), zt(t));
  } catch (i) {
    throw i instanceof _v ? new g("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && ct(), { payload: { kind: "message", messageHex: r.messageHex }, review: HP(r) };
}
function XP(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && ct(), Xr(r)) {
    if (e.scheme !== Oc) throw new g("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = sv(r, r.digest, t, n?.bitcoinReturnKeys);
    return hu(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: Dy(e.scheme, t),
      review: KP(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = V3(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== Os)
      throw new g("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === Os)
      throw new g("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== gd && e.scheme !== Oc)
      throw new g("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = Q0(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return hu(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Dy(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: MP(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: DP(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...JP(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function JP(e, t) {
  if (e === void 0) return {};
  try {
    const n = IP(e, t);
    return Ib(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function Iv(e) {
  const t = bt(e.material.envelope), n = ln(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Lf(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  W3(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? YP(e, o) : XP(e, o, r);
  if (r && !Xr(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Dr(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && ct(), s.display = `${ee("review.field.walletAccount")}: ${a}
${ee("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function QP(e) {
  const t = Ev(e), { unpacked: n, recordContext: r, content: i } = Iv(t), o = ZP(t);
  return ip({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Lf(t, n.recordMetadata) } : {} });
}
async function Pv(e, t, n, r = !0) {
  const i = Ev(e.request), o = Iv(i);
  (!e.verified || re(e.verified.payload) !== re(o.content.payload)) && ct();
  const s = await Jn(n, t);
  return Fc({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), _o([i.context]), r && (o.hd ? await _d({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Xr(i.signingContext) && await Tv(o, t, () => {
  })), { request: i, ...o };
}
async function Ky(e, t, n) {
  return (await Pv(e, t, n)).content;
}
async function Tv(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && ct();
  const i = await Mt(e.unpacked.sealed, t, r);
  try {
    return G(be.getPublicKey(i, !0)) !== r.publicKey && ct(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Fy(e, t, n, r) {
  const i = await Pv(e, t, n, !Xr(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (Xr(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new g("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), _o([o.context]);
      const h = Cs(p, u, o.scheme);
      return sP(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? _d({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : Tv(i, t, f);
  }
  return d ? RE({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? wA(a.sealed, t, c, s.payload.messageHex) : yA(a.sealed, t, c, s.payload.digest, o.scheme);
}
function Ov(e, t = e.label) {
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
function eT(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function yu(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function gi(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return He(n.text);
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
function tT(e) {
  const t = yu(e, "details");
  if (!Array.isArray(t.rows)) throw new g("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = yu(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new g("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = gi(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new g("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new g("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => gi(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: gi(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function nT(e) {
  try {
    return Ib(e);
  } catch (t) {
    throw new g("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function rT(e) {
  const t = yu(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new g("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new g("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : V(t.challenge);
  return {
    title: gi(t.title, "prompt.title"),
    subtitle: gi(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: gi(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: tT(t.details) } : {},
    ...t.review !== void 0 ? { review: nT(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: gi(t.label, "prompt.label")
  };
}
const jy = 320, Vy = 220, iT = 6e4, oT = 1e3;
function sT(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < jy || e.frameHeight < Vy)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > iT && n.push("parent frame visibility is stale"), (r.frameWidth < jy || r.frameHeight < Vy) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Wy(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function ii(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Zi(e) {
  const t = ii(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function ml(e) {
  return typeof e == "boolean" ? e : void 0;
}
function aT(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function cT(e) {
  if (!e) return;
  const t = Wy(e.value);
  if (!t) return;
  const n = Wy(t.frame) ?? t, r = ii(n.frameWidth) ?? ii(n.width), i = ii(n.frameHeight) ?? ii(n.height), o = ii(n.intersectionRatio), s = ml(n.visibleByIntersectionObserver) ?? ml(n.isVisible) ?? ml(n.visible), a = ii(n.opacity), c = aT(n.pointerEvents), d = Zi(t.sampledAt) ?? Zi(t.measuredAt) ?? Zi(t.timestamp) ?? Zi(n.sampledAt) ?? Zi(n.measuredAt) ?? Zi(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + oT))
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
function lt(e) {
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
    parent: cT(e.parentSurface?.())
  }), c = (h) => {
    const w = a(), y = sT(w, { requireFocus: h });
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
function Rv(e) {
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
async function dT(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await vi(t, e.vmk, n);
    return { envelope: xi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function lT(e) {
  const t = ar(e.curve), n = hA(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await vi(r, e.vmk, i);
    return {
      envelope: xi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: $c(n.publicKey) } : Dr(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function sp(e) {
  return (e?.kind ?? "static") === "static";
}
function uT(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: Rf(n.context)
  };
}
function Bv(e) {
  const t = e[0]?.context.display;
  if (!t) throw new g("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = Jh(e[0].context), r = qy(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new g("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (Jh(s.context) !== n)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (qy(s.context) !== r)
      throw new g("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = bt(s.material.envelope), c = a?.kind ?? "static";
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
function qy(e) {
  if (!e.grantId) throw new g("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new g("invalid_context", "agent delivery context is missing agent key");
  return re({ agent: e.agent, grantId: e.grantId });
}
async function fT(e) {
  if (e.items.length === 0) throw new g("invalid_payload", "approveRelease requires at least one item");
  const t = Bv(e.items), n = await Jn(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    Fc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  _o(r, e.now);
  const i = await OE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    Fc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), _o(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = bt(a.material.envelope);
    if (!sp(d)) throw new g("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await pA(
        c,
        e.vmk,
        TE(a.context),
        ln(a.material.name, d),
        await PE(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await Hs(r, o), { blindBoxes: s };
}
const Gy = "vault-signing-policy-downgrade", pT = `avibe:vault:signing-policy-downgrade:v1
`, no = 65536, hT = /^[A-Za-z0-9_-]{1,80}$/, Zy = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function le(e) {
  throw new g("policy_context_invalid", e);
}
function oi(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && le(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && le(`${n} has missing or unknown fields`), r;
}
function wu(e, t) {
  return (typeof e != "string" || e.length === 0) && le(`${t} must be a nonempty string`), e;
}
function bl(e, t) {
  return (typeof e != "string" || !hT.test(e)) && le(`${t} is not a valid ID`), e;
}
function Hr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && le("noncanonical policy base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && le("policy base64 length or padding is invalid"), r;
}
const yT = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function wT(e) {
  let t = 0n;
  for (const i of e) {
    const o = yT.indexOf(i);
    o < 0 && le("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Yy = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function Xy(e, t, n) {
  (!e.startsWith(`bc1${Yy[t]}`) || e.length !== (n === 20 ? 42 : 62)) && le("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Yy.indexOf(c);
    return d < 0 && le("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && le("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return ql("bc", t, a) !== e && le("invalid witness address checksum"), a;
}
function gT(e, t) {
  if (e === null) return null;
  const n = wu(e, `addresses.${t}`);
  if (n.length > 128 && le("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Jm(n.slice(2))}` !== n) && le("noncanonical EIP-55 address");
  else if (t === "btc_segwit") Xy(n, 0, 20);
  else if (t === "btc_taproot") Xy(n, 1, 32);
  else {
    const r = wT(n);
    t === "solana" ? (r.length !== 32 || rs(r) !== n) && le("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Ym(r.slice(0, 21)) !== n) && le("invalid mainnet P2PKH address");
  }
  return n;
}
function mT(e) {
  return pT + re(e);
}
function Cv(e) {
  return oe(new TextEncoder().encode(mT(e)));
}
function jr(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || le("invalid policy expiry"), n <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new g("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function $v(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > no) && le("policy context exceeds its size bound"), jt(e);
    const o = oi(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Gy) && le("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && le("policy origin or RP does not match this sandbox");
    const s = wu(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && le("policy expiry must be an exact UTC millisecond date"), Hr(o.nonce, 32, 32);
    const c = oi(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && le("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && le("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && le("invalid identity digest");
    const d = oi(c.addresses, Zy, "addresses"), l = Object.fromEntries(Zy.map((y) => [y, gT(d[y], y)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && le("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && le("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && le("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && le("ordinary keys cannot carry an HD account");
      const y = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !y && !m && le("invalid ordinary key address set"), y && c.protection === "protected" && !aP(r) && le("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = oi(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && le("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && le("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((y) => {
      const m = oi(y, ["factorId", "credentialId"], "factor"), v = bl(m.factorId, "factorId");
      Hr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && le("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: Gy,
      challengeId: bl(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: bl(c.secretId, "secretId"),
        name: wu(c.name, "name"),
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
    return new TextEncoder().encode(re(w)).length > no && le("policy context exceeds its UTF-8 size bound"), jr(w, n), w;
  } catch (i) {
    if (i instanceof g) throw i;
    le("policy context is not canonical JSON");
  }
}
function bT(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && le("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && le("payload has missing or unknown fields");
  const s = $v(n.context, t);
  if (!i) return { context: s };
  const a = Lc(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function vT(e, t) {
  const n = jr(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new g("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Cv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(Hr(o.credentialId, 1, 1023)).buffer }))
  };
}
function Jy(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function gu(e, t) {
  try {
    const n = oi(e, ["id", "rawId", "type", "response"], "assertion"), r = Hr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Jy(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && le("assertion does not identify a frozen factor");
    const i = oi(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Hr(i.clientDataJSON, 1, no), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Jy(Cv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && le("assertion client data does not bind this policy context");
    const a = Hr(i.authenticatorData, 37, no), c = oe(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && le("assertion RP or UP/UV flags are invalid"), Hr(i.signature, 1, no), i.userHandle !== null && Hr(i.userHandle, 0, no), jr(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "policy_context_invalid" ? n : new g("authorization_result_invalid", "invalid policy assertion");
  }
}
async function xT(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? bb(n) : void 0;
  try {
    const i = vT(e);
    r && (i.extensions = lf(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = Lo(o);
    let a;
    return n && r && (a = vb(o, s, n, r)), { assertion: gu(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const Qy = "vault-standard-reveal", kT = `avibe:vault:standard-reveal:v1
`, ro = 65536, ST = 128, _T = /^[A-Za-z0-9_-]{1,80}$/, AT = /^[0-9a-f]{64}$/, ET = /[\u0000-\u001f\u007f]/;
function Ce(e) {
  throw new g("standard_reveal_context_invalid", e);
}
function bs(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ce(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ce(`${n} has missing or unknown fields`), r;
}
function vl(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || ET.test(e)) && Ce(`${t} must be a valid nonempty label`), e;
}
function xl(e, t) {
  return (typeof e != "string" || !_T.test(e)) && Ce(`${t} is not a valid ID`), e;
}
function Lr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ce("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ce("base64 length or padding is invalid"), r;
}
function IT(e) {
  return kT + re(e);
}
function Uv(e) {
  return oe(new TextEncoder().encode(IT(e)));
}
function En(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ce("invalid reveal expiry"), n <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new g("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Hv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ro) && Ce("reveal context exceeds its size bound"), jt(e);
    const i = bs(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Qy) && Ce("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ce("reveal origin or RP does not match this sandbox");
    const o = vl(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Ce("reveal expiry must be an exact UTC millisecond date"), Lr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !AT.test(i.recipientPublicKeySha256)) && Ce("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = bs(i.target, ["secretId", "name", "fields"], "target"), c = xl(a.secretId, "target.secretId"), d = vl(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > ST) && Ce("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = vl(y, `target.fields[${m}]`, 128);
      return v <= l && Ce("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ce("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = bs(y, ["factorId", "credentialId"], "factor"), v = xl(m.factorId, "factorId");
      Lr(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Ce("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: Qy,
      challengeId: xl(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > ro && Ce("reveal context exceeds its UTF-8 size bound"), En(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Ce("reveal context is not canonical JSON");
  }
}
function PT(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ce("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && Ce("payload has missing or unknown fields");
  const s = Hv(n.context, t);
  if (!i) return { context: s };
  const a = Lc(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function TT(e, t) {
  const n = En(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new g("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Uv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(Lr(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function ew(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function mu(e, t) {
  try {
    const n = bs(e, ["id", "rawId", "type", "response"], "assertion"), r = Lr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== ew(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ce("assertion does not identify a frozen factor");
    const i = bs(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Lr(i.clientDataJSON, 1, ro), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== ew(Uv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Ce("assertion client data does not bind this reveal context");
    const a = Lr(i.authenticatorData, 37, ro), c = oe(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Ce("assertion RP or UP/UV flags are invalid"), Lr(i.signature, 1, ro), i.userHandle !== null && Lr(i.userHandle, 0, ro), En(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_reveal_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function OT(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? bb(n) : void 0;
  try {
    const i = TT(e);
    r && (i.extensions = lf(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = Lo(o);
    let a;
    return n && r && (a = vb(o, s, n, r)), { assertion: mu(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const tw = "vault-standard-upgrade", RT = `avibe:vault:standard-upgrade:v1
`, io = 65536, Lv = 128, BT = 300 * 1e3, CT = /^[A-Za-z0-9_-]{1,80}$/, $T = /^[0-9a-f]{64}$/, UT = /[\u0000-\u001f\u007f]/, HT = /^[A-Za-z_][A-Za-z0-9_]*$/, zv = /^[a-z][a-z0-9_]{0,63}$/;
let We = null;
const To = /* @__PURE__ */ new Map();
let Jr = 0;
function Yi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof g ? t : new g("authorization_cancelled", "upgrade session cancelled", !0);
}
function nr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new g("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    We === e && (We = null), To.get(e.id) === e && To.delete(e.id);
  }
}
function ap(e = "upgrade session cancelled") {
  for (const t of [...To.values()])
    nr(t, e);
}
vd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    We && (We.unlockingWrapMeta === null || !Gr(We.unlockingWrapMeta, e.wrapMeta)) && (n = !0, nr(We, "vault root changed"));
    for (const r of [...To.values()])
      (!r.authorized || !Gr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, nr(r, "vault root changed"));
    n && (Jr += 1);
    return;
  }
  Jr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  We && nr(We, t), ap(t);
});
function Ae(e) {
  throw new g("standard_upgrade_context_invalid", e);
}
function In(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ae(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ae(`${n} has missing or unknown fields`), r;
}
function vs(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || UT.test(e)) && Ae(`${t} must be a valid nonempty label`), e;
}
function Si(e, t) {
  return (typeof e != "string" || !CT.test(e)) && Ae(`${t} is not a valid ID`), e;
}
function St(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ae("noncanonical base64");
  const r = V(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ae("base64 length or padding is invalid"), r;
}
function LT(e) {
  return RT + re(e);
}
function cp(e) {
  return oe(new TextEncoder().encode(LT(e)));
}
function on(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ae("invalid upgrade expiry"), n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new g("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Nv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > io) && Ae("upgrade context exceeds its size bound"), jt(e);
    const i = In(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== tw) && Ae("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ae("upgrade origin or RP does not match this sandbox");
    const o = vs(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Ae("upgrade expiry must be an exact UTC millisecond date"), St(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !$T.test(i.recipientPublicKeySha256)) && Ae("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = In(i.target, ["secretId", "name", "fields"], "target"), c = Si(a.secretId, "target.secretId"), d = vs(a.name, "target.name", 256);
    HT.test(d) || Ae("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > Lv) && Ae("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((y, m) => {
      const v = vs(y, `target.fields[${m}]`, 64);
      return zv.test(v) || Ae(`target.fields[${m}] is not a valid field name`), v <= l && Ae("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ae("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = In(y, ["factorId", "credentialId"], "factor"), v = Si(m.factorId, "factorId");
      St(m.credentialId, 1, 1023);
      const k = m.credentialId;
      return (v <= p || f.has(k)) && Ae("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(k), { factorId: v, credentialId: k };
    }), w = {
      v: 1,
      purpose: tw,
      challengeId: Si(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > io && Ae("upgrade context exceeds its UTF-8 size bound"), on(w, n), w;
  } catch (r) {
    if (r instanceof g) throw r;
    Ae("upgrade context is not canonical JSON");
  }
}
function zT(e, t, n = Date.now()) {
  const r = In(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Si(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Nv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function NT(e) {
  const t = In(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Si(t.upgradeSessionId, "upgradeSessionId"), r = Si(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new g("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Lv)
    throw new g("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = In(o, ["field", "name", "blindBox"], `items[${s}]`), c = vs(a.field, `items[${s}].field`, 64);
    zv.test(c) || Ae(`items[${s}].field is invalid`);
    const d = vs(a.name, `items[${s}].name`, 320), l = In(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== bo)
      throw new g("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return St(l.enc, 32, 32), St(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: bo,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function MT(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new g("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new g("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Si(t.upgradeSessionId, "upgradeSessionId") };
}
function nw(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ae("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = In(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  St(r.credentialId, 1, 1023), St(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Ae("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((s) => {
      St(s, 1, 1023);
      const a = s;
      return o.has(a) && Ae("duplicate credentialId in prfUnlock.credentialIds"), o.add(a), a;
    }), o.has(r.credentialId) || Ae("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function bu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function DT(e) {
  const t = on(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(cp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(St(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function xs(e, t) {
  try {
    const n = In(e, ["id", "rawId", "type", "response"], "assertion"), r = St(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== bu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ae("assertion does not identify a frozen factor");
    const i = In(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = St(i.clientDataJSON, 1, io), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== bu(cp(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Ae("assertion client data does not bind this upgrade context");
    const a = St(i.authenticatorData, 37, io), c = oe(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Ae("assertion RP or UP/UV flags are invalid"), St(i.signature, 1, io), i.userHandle !== null && St(i.userHandle, 0, io), on(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof g && n.code !== "standard_upgrade_context_invalid" ? n : new g("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function KT(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: DT(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: xs(Lo(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = on(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = St(n.prfSalt, 16, 128), a = await zc(
    r.map((c) => ({ credentialId: c, prfSalt: s })),
    e.rpId,
    cp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: xs(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function FT(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function jT(e) {
  const t = { name: e.name, kind: "static" }, n = await vi(e.plaintext, e.vmk, t), r = xi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = bt(i);
    if (o = await Mt(
      s.sealed,
      e.vmk,
      ln(e.name, s.recordMetadata)
    ), !FT(o, e.plaintext))
      throw new g("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof g && s.code === "upgrade_self_verify_failed" ? s : new g("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function VT() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${bu(e)}`;
}
function Qc(e = "upgrade session cancelled") {
  We && nr(We, e);
}
function sa() {
  Jr += 1, Qc("vault locked"), ap("vault locked");
}
async function WT(e = Date.now()) {
  const t = ++Jr;
  Qc("upgrade session superseded");
  const n = await Vm();
  if (Jr !== t)
    throw n.destroy(), new g("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Qc("upgrade session superseded");
  const r = VT();
  return We = {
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
function aa(e, t = Date.now()) {
  if (!We || We.id !== e)
    throw new g("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - We.createdAt > BT)
    throw Jr += 1, nr(We, "upgrade session expired"), new g("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return We;
}
function qT(e, t = Date.now()) {
  return aa(e, t).controller.signal;
}
async function GT(e, t, n, r = Date.now()) {
  const i = aa(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Va(e, t, n = Date.now()) {
  const r = aa(e, n);
  if (r.authorized !== null)
    throw new g("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new g(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function ZT(e, t, n, r = Date.now()) {
  const i = aa(e, r);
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
async function YT(e) {
  const t = aa(e.upgradeSessionId, e.now);
  We = null, To.set(t.id, t);
  try {
    Yi(t);
    const n = t.authorized;
    if (!n)
      throw new g("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!Gr(e.wrapMeta, n.wrapMeta))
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
      Yi(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw Yi(t), u;
        }
        Yi(t);
        const l = await jT({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        Yi(t), a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return Yi(t), { envelopes: a };
  } finally {
    nr(t, "upgrade session completed");
  }
}
function Mv(e) {
  if (e === void 0) {
    Jr += 1, Qc("upgrade session cancelled"), ap("upgrade session cancelled");
    return;
  }
  const t = We && We.id === e ? We : null, n = To.get(e) ?? null;
  !t && !n || (Jr += 1, t && nr(t, "upgrade session cancelled"), n && n !== t && nr(n, "upgrade session cancelled"));
}
const XT = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "keepassxc",
  "google_password_manager",
  "chrome_mac",
  "security_key",
  "unknown"
]);
function JT(e) {
  return typeof e == "string" && XT.has(e);
}
const QT = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, eO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), tO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), nO = 16, rO = 128 * 1024, iO = new TextDecoder("utf-8", { fatal: !0 });
function sc(e, t) {
  if (t >= e.length) throw new Error("truncated CBOR item");
  const n = e[t], r = n >>> 5, i = n & 31;
  let o = t + 1;
  if (i < 24) return { major: r, ai: i, arg: i, next: o };
  if (i === 24) {
    if (o + 1 > e.length) throw new Error("truncated CBOR uint8");
    return { major: r, ai: i, arg: e[o], next: o + 1 };
  }
  if (i === 25) {
    if (o + 2 > e.length) throw new Error("truncated CBOR uint16");
    return { major: r, ai: i, arg: e[o] << 8 | e[o + 1], next: o + 2 };
  }
  if (i === 26) {
    if (o + 4 > e.length) throw new Error("truncated CBOR uint32");
    const s = (e[o] << 24 >>> 0) + (e[o + 1] << 16) + (e[o + 2] << 8) + e[o + 3];
    return { major: r, ai: i, arg: s, next: o + 4 };
  }
  if (i === 27) {
    if (o + 8 > e.length) throw new Error("truncated CBOR uint64");
    const s = (e[o] << 24 >>> 0) + (e[o + 1] << 16) + (e[o + 2] << 8) + e[o + 3], a = (e[o + 4] << 24 >>> 0) + (e[o + 5] << 16) + (e[o + 6] << 8) + e[o + 7];
    if (s > 2097151) throw new Error("CBOR integer exceeds safe range");
    return { major: r, ai: i, arg: s * 4294967296 + a, next: o + 8 };
  }
  throw new Error("indefinite-length or unsupported CBOR additional info");
}
function is(e, t, n) {
  if (n > nO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = sc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let s = o;
    for (let a = 0; a < i; a++) s = is(e, s, n + 1);
    return s;
  }
  if (r === 5) {
    let s = o;
    for (let a = 0; a < i; a++)
      s = is(e, s, n + 1), s = is(e, s, n + 1);
    return s;
  }
  if (r === 6)
    return is(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function oO(e) {
  const t = typeof e == "string" ? V(e) : Ys(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > rO)
    throw new Error("attestationObject length out of bounds");
  const n = sc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.arg; s++) {
    const a = sc(t, r);
    if (a.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (a.next + a.arg > t.length) throw new Error("truncated CBOR map key");
    const c = iO.decode(t.subarray(a.next, a.next + a.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = a.next + a.arg, c === "authData") {
      const d = sc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = is(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function sO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function aO(e) {
  if (e.byteLength < 37) throw new Error("authenticatorData is shorter than 37 bytes");
  const t = e[32], n = {
    up: (t & 1) !== 0,
    uv: (t & 4) !== 0,
    be: (t & 8) !== 0,
    bs: (t & 16) !== 0,
    at: (t & 64) !== 0
  };
  if (!n.at) throw new Error("attestation authenticatorData missing AT flag");
  if (e.byteLength < 53) throw new Error("attested credential data is truncated");
  return { aaguid: sO(e.subarray(37, 53)), authFlags: n };
}
function cO(e) {
  const t = oO(e);
  return aO(t);
}
function dO(e) {
  const t = e.aaguid.toLowerCase(), n = QT[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((s) => String(s).toLowerCase()), i = r.some((s) => tO.has(s)), o = r.includes("internal");
  return !e.be && i && !o ? {
    aaguid: t,
    providerId: "security_key",
    independence: "verified",
    synced: !1
  } : {
    aaguid: t,
    providerId: "unknown",
    independence: "unverified",
    synced: !1
  };
}
function lO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new g("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((s) => typeof s == "string") : [];
  let i;
  try {
    i = cO(n);
  } catch {
    throw new g("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...dO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function uO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return lO(t);
}
function rw(e, t, n) {
  if (e === "apple_passwords" && t.providerId === "apple_passwords")
    throw new g(
      "passkey_same_store_apple",
      "second passkey cannot be stored in Apple Passwords alongside an existing Apple Passwords passkey"
    );
  if (e == null && t.providerId === "apple_passwords" && n?.allowLegacyAppleConfirm !== !0)
    throw new g(
      "passkey_legacy_apple_unconfirmed",
      "cannot store second passkey in Apple Passwords without confirming the legacy passkey is stored elsewhere"
    );
  if (e && eO.has(e) && e === t.providerId)
    throw new g(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const ed = "vault-passkey-rotate-authorize", fO = `avibe:vault:passkey-rotate:v1
`, Dv = "vault-passkey-rotate-verify", pO = `avibe:vault:passkey-rotate-verify:v1
`, hO = `avibe:vault:passkey-rotate-context:v1
`, yO = "avibe:vault:passkey-rotate-proof:v1", wO = "avibe:vault:passkey-rotate-proof:v2", gO = "avibe:vault:passkey-rotate-proof-key:v1", Kv = 300 * 1e3, Fv = 30 * 1e3, jv = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", Rn = new TextEncoder(), At = 65536, mO = 4096, Vv = 4 * 1024 * 1024, ac = /^[0-9a-f]{64}$/, _i = /^[A-Za-z0-9_-]{16,128}$/, iw = /^[A-Za-z0-9_-]{1,128}$/, bO = /^[A-Za-z_][A-Za-z0-9_]*$/, js = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Wv = /^[a-z][a-z0-9_]{0,63}$/, vu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function D(e) {
  throw new g("invalid_payload", e);
}
function dr(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof g) throw t;
    D("invalid passkey rotation payload");
  }
}
function ie(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || vu.test(e) || n && !n.test(e)) && D("invalid passkey rotation field"), e;
}
function Ai(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && D("expected a plain object"), e;
}
function tt(e, t, n = []) {
  const r = Ai(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && D("missing or unexpected rotation fields"), r;
}
function Qr(e, t = At) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && D("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || vu.test(o)) && D("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && D("invalid rotation array") : Ai(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (vu.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && D("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), jt(e);
  const i = JSON.stringify(e);
  return Rn.encode(i).length > t && D("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Oo(e) {
  (e.length > At || Rn.encode(e).length > At) && D("rotation JSON exceeds byte limit");
  const t = Ai(Qr(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && D("duplicate rotation field"), t;
}
function $e(e, t, n = t) {
  const r = ie(e, Math.ceil(n / 3) * 4), i = V(r);
  return (i.length < t || i.length > n || J(i) !== r) && D("invalid base64 field"), i;
}
function ow(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function qv(e, t) {
  try {
    const n = V(e), r = V(t);
    return n.length > 0 && se(n, r);
  } catch {
    return !1;
  }
}
function dp(e) {
  const t = ie(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && D("mixed user handle alphabets");
  const n = V(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && D("invalid user handle"), n;
}
function Gv(e) {
  return e == null || JT(e) || D("invalid existingProviderId"), e;
}
function vO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    D("invalid rotation mode");
  }
}
function xO(e) {
  const t = tt(Qr(e), ["daemon"]), { verificationKeys: n } = tt(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && D("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = tt(i, ["alg", "keyId", "publicKey"]), s = ie(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(s)) && D("invalid daemon key"), r.add(s);
    const a = ie(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(a) ? Le(a.replace(/^0x/, "")) : $e(a, 32), d = gt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && D("invalid daemon key point");
  }
  return t;
}
function td(e, t, n = {}) {
  const r = Je(Oo(e));
  tt(r, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), r.scheme !== void 0 && r.scheme !== Ps && D("unexpected wrap scheme");
  const i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  (r.copies.length < i || r.copies.length > o) && D(`rotation requires ${i === o ? i : `${i}-${o}`} VMK copies`);
  let s;
  const a = [], c = [];
  for (const d of r.copies) {
    const l = tt(d, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
    (l.kind !== "passkey" || l.kdf !== "webauthn-prf-hkdf-sha256") && D("unexpected VMK copy");
    const u = $e(l.credential_id, 1, 1023), f = $e(l.nonce, 12);
    $e(l.wrapped, 48);
    const p = $e(l.prf_salt, 32);
    s ? se(p, s) || D("mismatched passkey PRF salt across copies") : s = p, a.some((h) => se(h, u)) && D("duplicate credential_id in rotation root"), c.some((h) => se(h, f)) && D("duplicate nonce in rotation root"), a.push(u), c.push(f);
  }
  if (r.rp_id !== void 0 && ie(r.rp_id, 253), r.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? dp(r.vault_user_handle) : ie(r.vault_user_handle, 256)), r.root_meta !== void 0) {
    const d = tt(r.root_meta, ["v", "nonce", "ciphertext"]);
    d.v !== 1 && D("invalid root metadata box"), $e(d.nonce, 12), $e(d.ciphertext, 16, At);
  }
  return r;
}
function nd(e, t) {
  if (t === null)
    return ie(e, 321, js);
  if (ie(t, 64, Wv), e.includes(".")) {
    const r = ie(e, 321, js);
    return r.endsWith(`.${t}`) || D("record field does not match dotted record name"), r;
  }
  return `${ie(e, 256, bO)}.${t}`;
}
function lp(e) {
  (!Array.isArray(e) || e.length > mO) && D("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = tt(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = ie(i.record_key, 256);
    t.has(o) && D("duplicate record_key in rotation records"), t.add(o);
    const s = i.field === null ? null : ie(i.field, 64, Wv), a = ie(i.name, 321, js), c = nd(a, s);
    $e(i.dek_nonce, 12), $e(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = Qr(i.record_meta, At);
      ln(c, l), d = l;
    }
    n.push({
      record_key: o,
      name: a,
      field: s,
      dek_nonce: i.dek_nonce,
      wrapped_dek: i.wrapped_dek,
      ...d !== void 0 ? { record_meta: d } : {}
    });
  }
  return n;
}
function Zv(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function kO(e) {
  const t = Zv(e);
  return G(oe(Rn.encode(re(t))));
}
function tn(e) {
  return dr(() => {
    const t = Je(Oo(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return G(oe(Rn.encode(re(t))));
  });
}
function up(e) {
  const { daemonSignature: t, ...n } = e;
  return re(n);
}
function Yv(e) {
  return oe(Rn.encode(fO + up(e)));
}
function Xv(e) {
  return oe(Rn.encode(pO + up(e)));
}
async function cc(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && D("invalid VMK length");
  const s = dr(() => {
    Oo(r);
    const l = uf(r), u = Je(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, h = i === void 0 || i === "replace" && u.copies.length === 1;
    return td(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: h });
  });
  let a;
  i === "replace" ? (ie(o, 64, ac), a = re({
    domain: wO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s,
    rewrappedDigest: o
  })) : (o !== void 0 && D("rewrappedDigest is only valid for replace mode"), a = re({
    domain: yO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: Rn.encode(gO) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return G(new Uint8Array(await crypto.subtle.sign("HMAC", d, Rn.encode(a))));
}
function fp(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new g("context_expired", "passkey rotation expired", !0);
}
function Nt(e, t = Date.now(), n = Kv) {
  const r = Date.parse(e);
  return fp(r, t), Math.min(n, r - t);
}
function Jv(e, t, n, r) {
  const i = tt(Qr(e), [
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
    ...n === ed ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === Dv ? ["rewrappedDigest"] : []
  ]), o = vO(i.mode);
  (i.v !== 1 || i.purpose !== n || ie(i.rpId, 253) !== t.hostname || ie(i.origin, 512) !== t.origin) && D("rotation purpose, version, origin or RP mismatch"), ie(i.vaultHost, 256), ie(i.rotationId, 128, _i), ie(i.challengeId, 128, iw), _i.test(ie(i.nonce, 128)) || $e(i.nonce, 32);
  const s = Date.parse(ie(i.expiresAt, 32));
  (!Number.isFinite(s) || new Date(s).toISOString() !== i.expiresAt) && D("invalid rotation expiry"), fp(s, r);
  const a = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < a) && D("invalid rotation protectedCount"), ie(i.oldRootSha256, 64, ac), i.daemonSignature !== void 0) {
    const d = tt(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && D("invalid daemon signature algorithm"), ie(d.keyId, 256), ie(d.value, 130);
  }
  function c(d) {
    const l = tt(d, ["factorId", "credentialId"]);
    return ie(l.factorId, 128, iw), $e(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === ed ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && D("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && D("duplicate rotation factor")) : (c(i.factor), ie(i.serverNonce, 128, _i), ie(i.newRootSha256, 64, ac) === i.oldRootSha256 && D("rotation requires a different root"), o === "replace" ? (ie(i.rewrappedDigest, 64, ac), i.protectedCount === 0 && i.rewrappedDigest !== jv && D("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && D("rewrappedDigest is only valid in replace mode")), i;
}
function SO(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: ie(t.name, 321, js),
    ciphertext: ie(t.ciphertext, 15e5),
    nonce: ie(t.nonce, 16),
    wrap_meta: ie(t.wrap_meta, At)
  };
  return $e(n.nonce, 12), $e(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function _O(e) {
  const t = tt(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: ie(t.name, 321, js),
    ciphertext: ie(t.ciphertext, 15e5),
    nonce: ie(t.nonce, 16),
    wrap_meta: ie(t.wrap_meta, At),
    ...t.record_key !== void 0 ? { record_key: ie(t.record_key, 256) } : {}
  };
  return $e(n.nonce, 12), $e(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function pp(e, t, n = Date.now()) {
  return dr(() => {
    const r = tt(e, ["context", "wrapMeta"], ["existingProviderId"]), i = Jv(r.context, t, ed, n);
    i.mode === void 0 && Object.hasOwn(r, "existingProviderId") && D("existingProviderId is not valid on legacy rotation");
    const o = Gv(r.existingProviderId), s = ie(r.wrapMeta, At), a = i.mode === "replace" ? 2 : 1, c = td(s, !1, { minCopies: 1, maxCopies: a });
    if ((c.rp_id !== void 0 && c.rp_id !== t.hostname || tn(s) !== i.oldRootSha256) && D("old rotation root mismatch"), i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && D("2-key replace requires exactly one authorizing surviving factor");
      const d = i.factors[0].credentialId;
      c.copies.some((l) => l.credential_id === d) || D("authorizing factor does not match any copy in 2-key root");
    } else i.factors.some((d) => d.credentialId === c.copies[0].credential_id) || D("old rotation root mismatch");
    return {
      context: i,
      wrapMeta: s,
      ...o !== void 0 ? { existingProviderId: o } : {}
    };
  });
}
function Qv(e) {
  return dr(() => {
    const t = tt(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "allowLegacyAppleConfirm"]
    ), n = ie(t.rotationId, 128, _i), r = ie(t.serverNonce, 128, _i), i = ie(t.vaultUserHandle, 88);
    dp(i);
    const o = Ai(Qr(t.authzRegistrationOptions, At)), s = Gv(t.existingProviderId);
    t.allowLegacyAppleConfirm !== void 0 && typeof t.allowLegacyAppleConfirm != "boolean" && D("allowLegacyAppleConfirm must be a boolean");
    const a = t.allowLegacyAppleConfirm, c = t.records !== void 0 ? lp(Qr(t.records, Vv)) : void 0;
    return {
      rotationId: n,
      serverNonce: r,
      vaultUserHandle: i,
      authzRegistrationOptions: o,
      ...c !== void 0 ? { records: c } : {},
      ...s !== void 0 ? { existingProviderId: s } : {},
      ...a !== void 0 ? { allowLegacyAppleConfirm: a } : {}
    };
  });
}
function hp(e, t, n = Date.now()) {
  return dr(() => {
    const r = tt(e, ["context", "stagedNewWrapMeta", "sampleRecord"]), i = Jv(r.context, t, Dv, n), o = i.mode, s = ie(r.stagedNewWrapMeta, At), a = o === "add" ? 2 : 1, c = o === void 0 ? 1 : 2, d = Je(Oo(s)), l = o === void 0 || o === "replace" && d.copies.length === 1, u = td(s, !0, { minCopies: a, maxCopies: c, requireEncodedHandle: l });
    if ((u.rp_id !== t.hostname || tn(s) !== i.newRootSha256) && D("staged rotation root mismatch"), o === "add" ? u.copies[1].credential_id !== i.factor.credentialId && D("staged add root second copy does not match verification factor") : o === "replace" ? u.copies.some((m) => m.credential_id === i.factor.credentialId) || D("staged replace root does not contain verification factor") : u.copies[0].credential_id !== i.factor.credentialId && D("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && D("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: s, sampleRecord: null };
    r.sampleRecord === null && D("sampleRecord is required when protectedCount > 0");
    const f = SO(r.sampleRecord), p = Oo(f.wrap_meta), h = bt(f);
    $e(h.sealed.dek_nonce, 12), $e(h.sealed.wrapped_dek, 48);
    const w = tn(h.vmkWrapMeta), y = td(h.vmkWrapMeta, !1, { minCopies: 1, maxCopies: o === void 0 ? 1 : 2 });
    return o === "replace" ? (w !== i.newRootSha256 && w !== i.oldRootSha256 || w === i.oldRootSha256 && y.copies.some((m) => m.credential_id === i.factor.credentialId) || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid replace rotation sample or root transition") : o === "add" ? (w !== i.oldRootSha256 || y.copies.length !== 1 || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || y.copies[0].credential_id !== u.copies[0].credential_id || y.copies[0].credential_id === i.factor.credentialId || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid add rotation sample or root transition") : (w !== i.oldRootSha256 || y.rp_id && y.rp_id !== t.hostname || y.root_meta && !u.root_meta || y.copies[0].credential_id === i.factor.credentialId || re(p.record_meta) !== re(h.recordMetadata)) && D("invalid rotation sample or root transition"), { context: i, stagedNewWrapMeta: s, sampleRecord: f };
  });
}
function ex(e) {
  return dr(() => {
    const t = tt(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = ie(t.rotationId, 128, _i), r = lp(Qr(t.records, Vv)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : _O(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? ie(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function tx(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function nx(e, t, n) {
  try {
    const r = Qr(e, At * 4);
    tt(r, ["type", "id", "rawId", "response"]);
    const i = tt(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Oo(new TextDecoder("utf-8", { fatal: !0 }).decode($e(i.clientDataJSON, 1, At))), s = t.purpose === ed ? Yv(t) : Xv(t), a = $e(i.authenticatorData, 37, At);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== ow($e(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== ow(s) || (a[32] & 5) !== 5 || !se(a.subarray(0, 32), oe(Rn.encode(t.rpId)))) && D("rotation assertion binding mismatch"), $e(i.signature, 1, At), i.userHandle !== null && $e(i.userHandle, 1, 64), r;
  } catch {
    throw new g("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function rx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Jn(t, n);
    if (!i && !r) return null;
    if (i && r && Gm({
      rootMetadata: xO(i),
      keyId: r.keyId,
      signature: r.value,
      message: hO + up(e)
    })) return i;
  } catch {
  }
  throw new g("context_signature_invalid", "rotation daemon signature is invalid");
}
let Ot = null, Ro = 0;
function AO() {
  return Ro;
}
function Ei(e, t) {
  Ot === e && (Ot = null), clearTimeout(e.timer), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null, e.controller.abort(new g("authorization_cancelled", t, !0));
}
function yp(e = "passkey rotation cancelled") {
  ++Ro, Ot && Ei(Ot, e);
}
vd(() => yp("vault lifecycle reset"));
function ix() {
  return Ot !== null;
}
function ke(e, t = Date.now()) {
  if (Ot !== e || e.controller.signal.aborted)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw Ei(e, "passkey rotation expired"), new g("context_expired", "passkey rotation expired", !0);
}
function Hi(e, t) {
  const n = Ot;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new g("rotation_session_invalid", "no matching authorized rotation", !0);
  return ke(n, t), n;
}
function wp(e) {
  return Hi(e).controller.signal;
}
function EO(e, t) {
  return Hi(e, t).vaultHost;
}
function IO(e, t = Date.now()) {
  const n = Hi(e, t);
  return Math.max(1, n.expiresAtMs - t);
}
function PO(e, t) {
  const n = Hi(e, t);
  if ((n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) && n.oldPrfSalt)
    return J(n.oldPrfSalt);
}
function mi(e, t) {
  const n = dr(() => dp(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = V(r);
    } catch {
    }
  if (r && (r === t || se(Rn.encode(r), n)) || i && se(i, n) || e.oldUserId && se(V(e.oldUserId), n))
    throw new g("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function TO(e) {
  const t = ie(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && D("mixed excludeCredentials id alphabets");
  const n = V(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && D("invalid excludeCredentials id encoding"), n;
}
function kl(e, t) {
  const n = Hi(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0 || e.allowLegacyAppleConfirm !== void 0) && D("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm"), n.mode !== "replace" && e.records !== void 0 && D("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && D("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) && n.oldVaultUserHandle || mi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Ai(i.webauthn) : i;
  if (mi(n, ie(Ai(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopies.length === 2) {
    const s = o.excludeCredentials;
    (!Array.isArray(s) || s.length !== 1) && D("excludeCredentials must contain strictly the single surviving/existing credential");
    const a = Ai(s[0]);
    a.type !== "public-key" && D("excludeCredentials entry must have type public-key");
    const c = dr(() => TO(a.id)), d = V(n.oldCredentialId);
    se(c, d) || D("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopies.length === 1) {
    const s = o.excludeCredentials;
    s !== void 0 && (!Array.isArray(s) || s.length !== 0) && D("1-key replace must not exclude existing credentials");
  }
}
async function OO(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== Ro)
    throw new g("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = pp(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    tx(e.context),
    t
  ), o = Je(r);
  let s = 0;
  if (n.mode === "replace" && o.copies.length === 2) {
    const h = n.factors[0].credentialId;
    s = o.copies.findIndex((w) => w.credential_id === h), s < 0 && D("authorizing factor not found in 2-key root");
  }
  const a = o.copies[s], c = a.credential_id, d = nx(e.assertion, n, c), l = n.mode === "add" || n.mode === "replace" && o.copies.length === 2, u = {
    rotationId: n.rotationId,
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    rpId: n.rpId,
    vaultHost: n.vaultHost,
    oldWrapMeta: r,
    oldCopies: o.copies.map((h) => ({ ...h })),
    oldCredentialId: c,
    authorizingCopyIndex: s,
    authorizingCopyNonce: a.nonce,
    oldPrfSalt: l ? V(a.prf_salt) : null,
    authorizingPrfOutput: l ? new Uint8Array(e.prfOutput) : null,
    existingProviderId: i ?? null,
    oldVaultUserHandle: o.vault_user_handle,
    oldUserId: d.response.userHandle,
    oldVmk: null,
    existingRootMeta: null,
    protectedCount: n.protectedCount,
    phase: "authorizing",
    controller: new AbortController(),
    expiresAtMs: Math.min(t + Kv, Date.parse(n.expiresAt))
  }, f = new Uint8Array(e.prfOutput), p = Ot;
  ++Ro, Ot = u, p && Ei(p, "rotation superseded");
  try {
    ke(u, e.now), u.timer = setTimeout(() => Ei(u, "passkey rotation expired"), u.expiresAtMs - (e.now ?? Date.now()));
    const h = await Gn(r, { kind: "passkey", prfOutput: f, prfSalt: e.prfSalt, ...zo(d) });
    return u.oldVmk = h, ke(u, e.now), u.existingRootMeta = await rx(n, r, h), ke(u, e.now), u.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: d };
  } catch (h) {
    throw Ei(u, "rotation authorization failed"), h;
  } finally {
    f.fill(0);
  }
}
async function ox(e, t, n, r, i) {
  if (r.protectedCount === 0)
    return e.length !== 0 && D("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: jv };
  e.length < r.protectedCount && D("rotation records count is smaller than protectedCount");
  const o = [];
  for (const c of e) {
    const d = nd(c.name, c.field), l = ln(d, c.record_meta ?? void 0), u = await Y_(
      { dek_nonce: c.dek_nonce, wrapped_dek: c.wrapped_dek },
      t,
      n,
      l
    );
    ke(r, i), o.push({
      record_key: c.record_key,
      name: c.name,
      field: c.field,
      dek_nonce: u.dek_nonce,
      wrapped_dek: u.wrapped_dek
    });
  }
  const s = Zv(o), a = kO(s);
  return { rewrappedRecords: s, rewrappedDigest: a };
}
function Sl(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !qv(n.rawId, t))
    throw new g("authorization_result_invalid", "registration rawId does not match created credentialId");
  return uO(e);
}
async function RO(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = Ot?.phase === "authorized" ? Ot : null;
  let d, l, u;
  try {
    const f = Hi(t, a);
    f.phase = "creating";
    const p = f.oldVmk;
    ie(n, 128, _i);
    const h = e.createdCredential.credentialId;
    dr(() => $e(h, 1, 1023)), i !== f.rpId && D("replacement RP mismatch"), f.oldCopies.some((R) => R.credential_id !== void 0 && qv(R.credential_id, h)) && D("replacement credential matches an existing credential"), f.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== f.existingProviderId && D("existingProviderId mismatch between authorize and create");
    const w = e.existingProviderId ?? f.existingProviderId;
    if (f.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0 || e.allowLegacyAppleConfirm !== void 0) && D("legacy rotation does not accept records, existingProviderId, or allowLegacyAppleConfirm"), mi(f, r);
      const R = f.existingRootMeta, z = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: h }, K = await Vl(p, [z]);
      ke(f, a);
      let E = us(K, { rpId: i, vaultUserHandle: r });
      if (R) {
        const S = await fs(p, R, E);
        ke(f, a), E = ps(E, S);
        const b = await Jn(E, p);
        ke(f, a), re(b) !== re(R) && D("replacement metadata did not authenticate");
      }
      d = await Gn(E, z), ke(f, a), se(d, p) || D("replacement VMK did not authenticate"), d.fill(0), d = void 0;
      const I = await cc(p, { rotationId: t, serverNonce: n, newWrapMeta: E });
      return ke(f, a), { rotationId: t, newWrapMeta: E, tag1: I };
    }
    if (f.mode === "add") {
      if (e.records !== void 0 && D("add mode does not accept records"), (!f.oldPrfSalt || !f.authorizingPrfOutput || f.oldCopies.length !== 1) && D("add session state is incomplete"), (s.length !== 32 || !se(s, f.oldPrfSalt)) && D("add passkey must use the existing shared prf_salt"), se(o, f.authorizingPrfOutput))
        throw new g("passkey_same_store", "second passkey returned identical PRF output");
      let R;
      e.createdRegistration && (R = rw(
        w,
        Sl(e.createdRegistration, h),
        { allowLegacyAppleConfirm: e.allowLegacyAppleConfirm === !0 }
      ));
      const z = { ...f.oldCopies[0] }, K = V(z.nonce), E = await ls(
        p,
        { kind: "passkey", prfOutput: o, prfSalt: f.oldPrfSalt, credentialId: h },
        { forbiddenNonces: [K] }
      );
      ke(f, a);
      const I = JSON.stringify({ v: 1, copies: [z, E] }), S = f.oldVaultUserHandle ?? r;
      f.oldVaultUserHandle || mi(f, S);
      let b = us(I, { rpId: i, vaultUserHandle: S });
      if (f.existingRootMeta) {
        const T = await fs(p, f.existingRootMeta, b);
        ke(f, a), b = ps(b, T);
        const _ = await Jn(b, p);
        ke(f, a), re(_) !== re(f.existingRootMeta) && D("add metadata did not authenticate");
      }
      d = await Gn(b, {
        kind: "passkey",
        prfOutput: f.authorizingPrfOutput,
        prfSalt: f.oldPrfSalt,
        credentialId: z.credential_id
      }), ke(f, a), se(d, p) || D("existing copy VMK self-test failed"), d.fill(0), d = void 0, l = await Gn(b, {
        kind: "passkey",
        prfOutput: o,
        prfSalt: f.oldPrfSalt,
        credentialId: h
      }), ke(f, a), se(l, p) || D("new copy VMK self-test failed"), l.fill(0), l = void 0, tn(b) === tn(f.oldWrapMeta) && D("add rotation did not produce a new root");
      const P = await cc(p, { rotationId: t, serverNonce: n, newWrapMeta: b, mode: "add" });
      return ke(f, a), {
        rotationId: t,
        newWrapMeta: b,
        tag1: P,
        ...R ? { provider: R } : {}
      };
    }
    const y = e.records !== void 0 ? lp(e.records) : [];
    u = Bs(), se(u, p) && (u.fill(0), u = Bs()), se(u, p) && D("fresh VMK collided with old VMK");
    const m = f.oldCopies.length === 2;
    let v, k, x;
    if (m) {
      if ((!f.oldPrfSalt || !f.authorizingPrfOutput) && D("2-key replace session state is incomplete"), (s.length !== 32 || !se(s, f.oldPrfSalt)) && D("2-key replace must keep the existing shared prf_salt"), se(o, f.authorizingPrfOutput))
        throw new g("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      e.createdRegistration && (v = rw(
        w,
        Sl(e.createdRegistration, h),
        { allowLegacyAppleConfirm: e.allowLegacyAppleConfirm === !0 }
      ));
      const R = V(f.authorizingCopyNonce), z = await ls(
        u,
        {
          kind: "passkey",
          prfOutput: f.authorizingPrfOutput,
          prfSalt: f.oldPrfSalt,
          credentialId: f.oldCredentialId
        },
        { forbiddenNonces: [R] }
      );
      ke(f, a);
      const K = V(z.nonce);
      se(K, R) && D("surviving copy nonce did not change during VMK renewal");
      const E = await ls(
        u,
        { kind: "passkey", prfOutput: o, prfSalt: f.oldPrfSalt, credentialId: h },
        { forbiddenNonces: [R, K] }
      );
      ke(f, a), k = JSON.stringify({ v: 1, copies: [z, E] }), x = f.oldVaultUserHandle ?? r, f.oldVaultUserHandle || mi(f, x);
    } else {
      mi(f, r);
      const R = V(f.oldCopies[0].prf_salt);
      (s.length !== 32 || se(s, R)) && D("1-key replace requires a fresh 32-byte prf_salt"), e.createdRegistration && (v = Sl(e.createdRegistration, h)), k = await Vl(u, [{ kind: "passkey", prfOutput: o, prfSalt: s, credentialId: h }]), ke(f, a), x = r;
    }
    let A = us(k, { rpId: i, vaultUserHandle: x });
    if (f.existingRootMeta) {
      const R = await fs(u, f.existingRootMeta, A);
      ke(f, a), A = ps(A, R);
      const z = await Jn(A, u);
      ke(f, a), re(z) !== re(f.existingRootMeta) && D("replacement metadata did not authenticate");
    }
    m && (d = await Gn(A, {
      kind: "passkey",
      prfOutput: f.authorizingPrfOutput,
      prfSalt: f.oldPrfSalt,
      credentialId: f.oldCredentialId
    }), ke(f, a), se(d, u) || D("surviving copy VMK_new self-test failed"), d.fill(0), d = void 0), l = await Gn(A, {
      kind: "passkey",
      prfOutput: o,
      prfSalt: m ? f.oldPrfSalt : s,
      credentialId: h
    }), ke(f, a), se(l, u) || D("new copy VMK_new self-test failed"), l.fill(0), l = void 0, tn(A) === tn(f.oldWrapMeta) && D("replace rotation did not produce a new root");
    const { rewrappedRecords: $, rewrappedDigest: H } = await ox(y, p, u, f, a), L = await cc(u, {
      rotationId: t,
      serverNonce: n,
      newWrapMeta: A,
      mode: "replace",
      rewrappedDigest: H
    });
    return ke(f, a), {
      rotationId: t,
      newWrapMeta: A,
      rewrappedRecords: $,
      rewrappedDigest: H,
      tag1: L,
      ...v ? { provider: v } : {}
    };
  } finally {
    c && Ei(c, "rotation creation finished"), u?.fill(0), d?.fill(0), l?.fill(0), o.fill(0);
  }
}
async function BO(e) {
  const t = Ot?.phase === "authorized" ? Ot : null;
  let n, r, i;
  try {
    const o = ex({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), s = Hi(o.rotationId, e.now);
    if (s.mode !== "replace" || s.oldCopies.length !== 2 || !s.authorizingPrfOutput || !s.oldPrfSalt)
      throw new g("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    s.phase = "revoking";
    const a = s.oldVmk;
    s.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && D("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || D("sampleRecord is required for revoke self-test when protectedCount > 0"), n = Bs(), se(n, a) && (n.fill(0), n = Bs()), se(n, a) && D("fresh VMK collided with old VMK");
    const c = V(s.authorizingCopyNonce), d = await ls(
      n,
      {
        kind: "passkey",
        prfOutput: s.authorizingPrfOutput,
        prfSalt: s.oldPrfSalt,
        credentialId: s.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    ke(s, e.now), se(V(d.nonce), c) && D("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = s.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? us(l, { rpId: s.rpId, vaultUserHandle: u }) : JSON.stringify({ ...Je(l), rp_id: s.rpId });
    if (s.existingRootMeta) {
      const w = await fs(n, s.existingRootMeta, f);
      ke(s, e.now), f = ps(f, w);
      const y = await Jn(f, n);
      ke(s, e.now), re(y) !== re(s.existingRootMeta) && D("revoke metadata did not authenticate");
    }
    r = await Gn(f, {
      kind: "passkey",
      prfOutput: s.authorizingPrfOutput,
      prfSalt: s.oldPrfSalt,
      credentialId: s.oldCredentialId
    }), ke(s, e.now), se(r, n) || D("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, tn(f) === tn(s.oldWrapMeta) && D("revoke did not produce a new root");
    const { rewrappedRecords: p, rewrappedDigest: h } = await ox(
      o.records,
      a,
      n,
      s,
      e.now
    );
    if (s.protectedCount > 0 && o.sampleRecord) {
      const w = o.sampleRecord, y = bt(w);
      tn(y.vmkWrapMeta) !== tn(s.oldWrapMeta) && D("revoke sampleRecord does not match old root");
      let m;
      w.record_key !== void 0 ? m = o.records.find((x) => x.record_key === w.record_key) : m = o.records.find(
        (x) => nd(x.name, x.field) === w.name && x.dek_nonce === y.sealed.dek_nonce && x.wrapped_dek === y.sealed.wrapped_dek
      ), m || D("revoke sampleRecord does not match any rewrapped record"), (m.dek_nonce !== y.sealed.dek_nonce || m.wrapped_dek !== y.sealed.wrapped_dek || nd(m.name, m.field) !== w.name) && D("revoke sampleRecord metadata mismatch");
      const v = p.find((x) => x.record_key === m.record_key);
      v || D("revoke rewrapped record missing for sampleRecord");
      const k = ln(w.name, y.recordMetadata);
      i = await Mt(
        {
          ciphertext: w.ciphertext,
          nonce: w.nonce,
          dek_nonce: v.dek_nonce,
          wrapped_dek: v.wrapped_dek
        },
        n,
        k
      ), ke(s, e.now), i.fill(0), i = void 0;
    }
    return {
      rotation_id: s.rotationId,
      new_wrap_meta: f,
      rewrapped_records: p,
      rewrapped_digest: h
    };
  } finally {
    t && Ei(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function CO(e) {
  if (ix())
    throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Ro, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = hp({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, tx(e.context), e.now), o = nx(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== Ro) throw new g("authorization_cancelled", "rotation verification cancelled", !0);
    fp(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await Gn(r, { kind: "passkey", prfOutput: a, prfSalt: e.prfSalt, ...zo(o) }), s(), await rx(n, r, c), s(), i !== null) {
      const y = bt(i), m = ln(i.name, y.recordMetadata);
      if (n.mode === "replace") {
        d = await Mt(y.sealed, c, m);
        try {
          s();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await pf(y.sealed, c, m);
        try {
          s();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: h } = n, w = await cc(c, {
      rotationId: l,
      serverNonce: f,
      newWrapMeta: r,
      ...p !== void 0 ? { mode: p } : {},
      ...h !== void 0 ? { rewrappedDigest: h } : {}
    });
    return s(), { rotationId: l, challengeId: u, assertion: o, tag2: w };
  } finally {
    d?.fill(0), c?.fill(0), a.fill(0);
  }
}
function dc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new g("invalid_payload", "reveal material must be an object");
  return e;
}
function Wa(e) {
  if (typeof e != "string" || e.length === 0) throw new g("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function rd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(rd), Object.freeze(e)), e;
}
function $O(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return jt(t), G(oe(new TextEncoder().encode(re(t))));
}
function sx(e) {
  Bf({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== $O(e.material.envelope))
    throw new g("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const UO = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), HO = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), LO = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function _l(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new g("invalid_payload", `${n} has unknown fields`);
}
function zO(e) {
  jt(e);
  const t = dc(structuredClone(e));
  _l(t, UO, "reveal request");
  const n = dc(t.material);
  if (_l(n, HO, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new g("invalid_payload", "reveal material kind must be static");
  const r = dc(n.envelope);
  _l(r, LO, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new g("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = rd({
    material: { name: Wa(n.name), envelope: {
      ciphertext: Wa(r.ciphertext),
      nonce: Wa(r.nonce),
      wrap_meta: Wa(r.wrap_meta)
    } },
    context: Rf(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return sx(o), o;
}
const xu = 128, NO = /^[A-Za-z_][A-Za-z0-9_]*$/, ax = /^[a-z][a-z0-9_]{0,63}$/;
function MO(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!NO.test(n) || r !== null && !ax.test(r))
    throw new g("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function DO(e) {
  jt(e);
  const t = dc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new g("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > xu)
    throw new g("invalid_payload", `reveal items must hold 1 to ${xu} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !ax.test(i)))
    throw new g("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = zO(c), l = MO(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new g("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new g("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), rd({ ...d, field: l.field });
  });
  return rd({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const sw = 30, aw = 6, cw = 300, KO = 512, FO = 4096;
function jO(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function VO(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function dw(e) {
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
      const u = VO(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > KO) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function WO(e) {
  if (e.length > FO) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? jO(d) : "SHA-1", u = a.get("digits");
    let f = aw;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = a.get("period");
    let h = sw;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > cw)
        throw new Error(`TOTP period must be between 1 and ${cw} seconds`);
      h = w;
    }
    return {
      secret: dw(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: dw(t),
    algorithm: "SHA-1",
    digits: aw,
    period: sw
  };
}
function qO(e) {
  e?.secret.fill(0);
}
function GO(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Al(e, t) {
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
const ZO = "••••••••";
function qa(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function YO(e) {
  return ft(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw qa(t);
      if (e.abortSignal?.aborted) throw qa(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), a = Eo(
        s ? "plaintext.totpTitle" : "plaintext.title",
        He(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = Vc();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ne(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, h = !1;
      const w = /* @__PURE__ */ new Set(), y = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const k = document.createElement("div");
        k.className = "secret-row";
        const x = v.label ?? ee("plaintext.valueLabel"), A = document.createElement("span");
        A.className = "secret-row-label", A.textContent = x;
        const $ = document.createElement("div");
        if ($.className = "secret-row-actions", v.fieldType === "totp") {
          const E = document.createElement("div");
          E.className = "secret-row-totp";
          let I = null;
          try {
            I = WO(y(v)), n.push(I);
          } catch {
            I = null;
          } finally {
            v.value.fill(0);
          }
          const S = Ht("plaintext.copy");
          if (S.classList.add("secondary", "secret-row-button"), S.setAttribute("aria-label", ee("plaintext.copyRow", { label: x })), I) {
            const b = I, P = document.createElement("span");
            P.className = "secret-row-totp-code";
            const T = document.createElement("span");
            T.className = "secret-row-totp-timer", E.append(P, T);
            let _ = null, O = null, B = null, C = null, U = "", M = -1;
            i.push(() => {
              _ = null, O = null, B = null, C = null;
            });
            const N = (j) => {
              const Y = Math.floor(j / b.period);
              return _ && _.counter === Y && j < _.expiresAtUnix ? _ : O && O.counter === Y && j < O.expiresAtUnix ? (_ = O, O = null, _) : null;
            }, F = (j, Y) => {
              if (p) return;
              j.code !== U && (U = j.code, P.textContent = GO(j.code));
              const X = Math.max(1, j.expiresAtUnix - Y);
              X !== M && (M = X, T.textContent = ee("plaintext.totpCountdown", { seconds: X }), X <= 5 ? T.classList.add("secret-row-totp-timer-urgent") : T.classList.remove("secret-row-totp-timer-urgent"));
              const pe = j.counter + 1;
              !O && C !== pe && (C = pe, Al(b, j.expiresAtUnix).then(
                (fe) => {
                  p || (O = { counter: pe, code: fe.code, expiresAtUnix: fe.expiresAtUnix });
                },
                () => {
                  C === pe && (C = null);
                }
              ));
            }, W = () => {
              if (p) return;
              const j = Math.floor(Date.now() / 1e3), Y = N(j);
              if (Y) {
                F(Y, j);
                return;
              }
              const X = Math.floor(j / b.period);
              B !== X && (B = X, Al(b, j).then((pe) => {
                p || (_ = { counter: X, code: pe.code, expiresAtUnix: pe.expiresAtUnix }, O = null, C = null, F(_, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (B === X && (B = null), P.textContent = "", T.textContent = ee("plaintext.totpInvalid"));
              }));
            };
            W(), r.push(setInterval(W, 500));
            let Z = !v.prepareCopy;
            f.push({ node: S, reset: () => {
              ne(S, "plaintext.copy"), S.setAttribute("aria-label", ee("plaintext.copyRow", { label: x }));
            } }), S.addEventListener("click", () => {
              if (p || h) return;
              h = !0, S.disabled = !0;
              const j = new AbortController();
              w.add(j);
              const Y = () => {
                if (!(j.signal.aborted || p)) {
                  v.prepareCopy && (Z = !1);
                  for (const pe of f) pe.reset();
                  ne(S, "plaintext.copied"), S.setAttribute("aria-label", ee("plaintext.copiedRow", { label: x })), l(null);
                }
              };
              let X;
              if (v.prepareCopy && !Z)
                X = v.prepareCopy(j.signal).then(() => {
                  j.signal.aborted || p || (Z = !0, l(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: x })));
                });
              else {
                const pe = N(Math.floor(Date.now() / 1e3));
                pe ? X = u(pe.code).then(Y) : X = Al(b, Math.floor(Date.now() / 1e3)).then((fe) => {
                  if (!(j.signal.aborted || p))
                    return u(fe.code);
                }).then(Y);
              }
              X.then(
                () => {
                },
                () => {
                  !j.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                w.delete(j), h = !1, p || (S.disabled = !1);
              });
            });
          } else {
            const b = document.createElement("span");
            b.className = "secret-row-totp-invalid", b.textContent = ee("plaintext.totpInvalid"), E.append(b), S.disabled = !0;
          }
          $.append(S), k.append(A, E, $), c.append(k);
          continue;
        }
        const H = document.createElement("pre");
        H.className = "secret-row-value plaintext";
        let L = o;
        const R = () => {
          if (H.textContent = "", L) {
            H.textContent = y(v), H.classList.remove("secret-row-hidden");
            return;
          }
          const E = document.createElement("span");
          E.setAttribute("aria-hidden", "true"), E.textContent = ZO;
          const I = document.createElement("span");
          I.className = "secret-row-spoken", I.textContent = ee("plaintext.hiddenValue"), H.append(E, I), H.classList.add("secret-row-hidden");
        };
        if (R(), !o) {
          const E = Ht("plaintext.show");
          E.classList.add("secondary", "secret-row-button"), E.setAttribute("aria-label", ee("plaintext.showRow", { label: x })), E.addEventListener("click", () => {
            p || (L = !L, R(), ne(E, L ? "plaintext.hide" : "plaintext.show"), E.setAttribute("aria-label", ee(L ? "plaintext.hideRow" : "plaintext.showRow", { label: x })));
          }), $.append(E);
        }
        const z = Ht("plaintext.copy");
        z.classList.add("secondary", "secret-row-button"), z.setAttribute("aria-label", ee("plaintext.copyRow", { label: x }));
        let K = !v.prepareCopy;
        f.push({ node: z, reset: () => {
          ne(z, "plaintext.copy"), z.setAttribute("aria-label", ee("plaintext.copyRow", { label: x }));
        } }), z.addEventListener("click", () => {
          if (p || h) return;
          h = !0, z.disabled = !0;
          const E = new AbortController();
          w.add(E), (v.prepareCopy && !K ? v.prepareCopy(E.signal).then(() => {
            E.signal.aborted || p || (K = !0, l(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: x })));
          }) : u(y(v)).then(() => {
            if (!(E.signal.aborted || p)) {
              v.prepareCopy && (K = !1);
              for (const S of f) S.reset();
              ne(z, "plaintext.copied"), z.setAttribute("aria-label", ee("plaintext.copiedRow", { label: x })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !E.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(E), h = !1, p || (z.disabled = !1);
          });
        }), $.append(z), k.append(A, H, $), c.append(k);
      }
      const m = Ht("common.done");
      de(a.card, c), de(a.card, d), de(a.card, m), await new Promise((v, k) => {
        const x = (H) => {
          if (!p) {
            p = !0;
            for (const L of w) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", A), e.abortSignal?.removeEventListener("abort", $), H();
          }
        }, A = () => x(() => k(qa(t))), $ = () => x(() => k(qa(e.abortSignal)));
        t.addEventListener("abort", A, { once: !0 }), e.abortSignal?.addEventListener("abort", $, { once: !0 }), m.addEventListener("click", () => x(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) qO(o);
      for (const o of e.rows) o.value.fill(0);
      Ad();
    }
  });
}
function cx(e) {
  const t = Tc(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = nn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    pi(r.prf_salt, [32]), pi(r.nonce, [12]), pi(r.wrapped, [48]);
  }
  return e;
}
function lw(e) {
  const t = Tc(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return re(t);
}
function dx(e, t, n) {
  const r = nn(e);
  Sn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = nn(r.envelope);
  if (Sn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = bt(o);
  if (s.recordMetadata?.kind !== "hd-seed" || lw(o.wrap_meta) !== lw(n)) throw new Error("protected HD result root mismatch");
  const a = Bi({ kind: "hd-seed", profile: mo, accounts: r.accounts });
  if (re(a) !== re(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = nn(r.expectedAccount0);
  Sn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = yd(a.accounts[0]);
  if (re(c) !== re(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function XO(e) {
  e.assertCurrent(), cx(e.wrapMeta);
  const t = Um(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = Is(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: mo, accounts: o }, a = ln(e.name, s);
    n = T_(t);
    const c = await vi(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: xi(c, e.wrapMeta, a), accounts: o, expectedAccount0: yd(o[0]) };
    r = await Mt(c, e.vmk, a), e.assertCurrent(), i = Bm(r);
    const u = (p, h) => p.length === h.length && p.every((w, y) => w === h[y]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || re(Is(i.seed)) !== re(o)) throw new Error("protected HD creation reopen mismatch");
    const f = dx(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), jl(i), jl(t);
  }
}
const lx = 21e5;
function ux(e) {
  try {
    const t = nn(e);
    if (Sn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: cx(t.wrapMeta) };
  } catch {
    throw new g("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Oi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > lx) throw new g("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function JO(e) {
  const t = nn(e);
  if (Sn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new g("invalid_payload", "invalid protected HD window request");
  const r = { ...ux({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Oi(r), Object.freeze(r);
}
function id(e, t) {
  try {
    const n = nn(e);
    if (Sn(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return Oi(t), { kind: "sealed-hd-wallet", ...dx({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof g ? n : new g("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function QO(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new g("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    Oi(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new g("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = Yn(e.wrapMeta);
      const w = await ko(h, Xe(), r.signal);
      u = w.prfOutput, f = w.prfSalt, s(), p = await Gn(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), s();
      const y = await XO({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), re(y.accounts) !== re(l.reviewedAccounts)) throw new g("authorization_result_invalid", "protected HD reviewed account table changed");
      a = id({ kind: "sealed-hd-wallet", ...y }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new g("authorization_result_invalid", "protected HD wallet was not sealed");
    return id(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const e8 = [12, 15, 18, 21, 24];
function ku(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const t8 = new Set(Uo);
function n8(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = Uo.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function uw(e) {
  const t = ku(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !t8.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: n8(t[n]) } : e8.includes(t.length) ? A_(t.join(" "), Uo) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function r8(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(Uo));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const fw = (e, t) => e.every((n) => t[n.position] === n.answer);
async function i8(e, t) {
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
function o8() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function s8(e, t = o8) {
  return r8(e, t);
}
function te(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function fx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const od = "http://www.w3.org/2000/svg", a8 = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], c8 = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function d8(e) {
  const t = document.createElementNS(od, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? c8 : a8) {
    const i = document.createElementNS(od, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function l8(e) {
  const t = document.createElementNS(od, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(od, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let u8 = 0;
function El(e) {
  const t = te("div", "hd-field"), n = `hd-passphrase-${++u8}`, r = te("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = te("div", "hd-secret-row"), o = fx("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = te("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), ne(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(d8(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function f8(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function Xi(e, ...t) {
  const n = te("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(te("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Il(e) {
  const t = te("ol", "hd-stepper");
  return px(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", ne(a, n), o.append(s, a), t.append(o);
  }), t;
}
function px(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function pw(e, t, n) {
  const r = te("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = te("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = te("span", "hd-fold-title", e), a = te("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = te("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(l8(n)), c.hidden = !n, a.hidden = n, ne(a, n ? He("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function hw(e, t = {}) {
  const n = te("ol", "hd-words");
  return px(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? ne(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function p8(e) {
  const t = yd(e), n = te("div", "hd-addresses"), r = [
    ["hd.reviewEvm", t.eth],
    ["hd.reviewBitcoin", t.btc_taproot],
    ["hd.reviewSolana", t.solana]
  ];
  for (const [i, o] of r) {
    const s = document.createElement("div");
    s.className = "hd-address";
    const a = document.createElement("span");
    a.className = "hd-address-label", ne(a, i);
    const c = document.createElement("span");
    c.className = "hd-address-value", c.textContent = o, s.append(a, c), n.append(s);
  }
  return n;
}
function yw(e, t) {
  const n = Um(e, t);
  try {
    return Is(n.seed);
  } finally {
    jl(n);
  }
}
const h8 = 250, y8 = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, w = 0;
  const y = () => {
    for (const _ of o.splice(0)) _();
  }, m = (_, O) => (y(), w += 1, Eo(_, O)), v = (_) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", k), y(), s = [], a = "", c = "", d = "";
      for (const O of l)
        O.answer = "", O.options.fill("");
      l = [], u = {}, f = [], Ad(), _();
    }
  }, k = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    k();
    return;
  }
  t.addEventListener("abort", k, { once: !0 });
  const x = "hd.title", A = He(e.name), $ = (_, O, B = !1, C = !1) => {
    const U = w;
    _.addEventListener("click", () => {
      if (!(p || U !== w || h && !C))
        try {
          O();
        } catch (M) {
          v(() => i(M));
        }
    }, { once: B });
  }, H = (_, O, B = "input") => {
    const C = w;
    _.addEventListener(B, (U) => {
      if (!(p || C !== w || h))
        try {
          O(U);
        } catch (M) {
          v(() => i(M));
        }
    });
  }, L = (_) => {
    const O = Ht(_);
    return O.classList.add("secondary"), O;
  }, R = () => {
    const _ = L("common.cancel");
    return $(_, () => v(() => i(new Error("operation-cancelled"))), !0, !0), _;
  }, z = (_) => {
    o.push(() => {
      _.value = "";
    });
  }, K = (_) => {
    o.push(() => {
      _.textContent = "";
    });
  }, E = (_, O, B, C) => {
    if (h) return;
    h = !0;
    for (const M of ["input", "textarea", "button"])
      _.querySelectorAll(M).forEach((N) => {
        N !== O && (N.disabled = !0);
      });
    ne(B, "hd.working"), n(C).then(() => v(r), (M) => v(() => i(M)));
  }, I = () => {
    const _ = () => !!(a || c);
    let O = !1;
    const B = () => f8(a, c, O), C = () => {
      const j = B();
      return j === "mismatch" ? "hd.passphraseMismatch" : j === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, U = pw("hd.passphraseTitle", () => a !== c ? C() : _() ? "hd.passphraseSet" : "hd.passphraseFolded", _()), M = El("hd.passphraseLabel"), N = El("hd.passphraseAgain");
    M.input.value = a, N.input.value = c;
    for (const j of [M, N])
      z(j.input), o.push(j.hide);
    const F = te("p", "hd-hint"), W = () => {
      c === "" && (O = !1);
      const j = B() === "mismatch";
      F.className = `hd-hint dynamic${j ? " hd-error" : B() === "match" ? " hd-ok" : ""}`, F.setAttribute("role", j ? "alert" : "status"), N.input.setAttribute("aria-invalid", String(j)), ne(F, C());
    }, Z = () => {
      O = !0, W();
    };
    return H(N.input, Z, "blur"), H(N.input, (j) => {
      j.key === "Enter" && Z();
    }, "keydown"), $(N.toggle, Z), H(N.input, () => {
      O = !1, W();
    }, "focus"), U.body.append(te("p", "hd-hint", "hd.passphraseBody"), M.wrap, N.wrap, F), { wrap: U.wrap, fields: [M, N], refresh: W };
  }, S = () => {
    const _ = m(x, A);
    de(_.card, Il(1)), de(_.card, te("p", "hd-hint", "hd.generateHint"));
    const O = I(), B = Ht("hd.generateCta"), C = () => {
      a = O.fields[0].input.value, c = O.fields[1].input.value, O.refresh(), B.disabled = a !== c;
    };
    O.fields.forEach((U) => H(U.input, C)), O.refresh(), B.disabled = a !== c, $(B, () => {
      if (a === c) {
        if (s.length === 0) {
          const U = new Uint8Array(16);
          try {
            crypto.getRandomValues(U), s = R_(U).split(" ");
          } finally {
            U.fill(0);
          }
        }
        l.length === 0 && (l = s8(s)), b();
      }
    }), de(_.card, O.wrap), de(_.card, B), de(_.card, R());
  }, b = () => {
    const _ = m(x, A);
    de(_.card, Il(2)), de(_.card, te("p", "hd-step-title", Ye("hd.backupTitle", { count: s.length }))), de(_.card, te("p", "hd-hint", "hd.backupBody"));
    const O = te("div", "hd-backup");
    K(O);
    let B = !1;
    const C = (N) => {
      O.textContent = "";
      const F = te("div", "hd-words-frame");
      if (F.append(hw(s, { hidden: N })), N) {
        const X = te("div", "hd-reveal-overlay"), pe = L(Ye("hd.backupShow", { count: s.length }));
        pe.classList.add("hd-inline"), $(pe, () => C(!1)), X.append(pe, te("span", "hd-reveal-note", "hd.backupScreen")), F.append(X), O.append(F);
        return;
      }
      const W = te("div", "hd-word-tools"), Z = L(B ? "hd.backupCopied" : "hd.backupCopy");
      Z.classList.add("hd-inline");
      const j = w;
      $(Z, () => {
        i8(s.join(" "), () => !p && j === w).then((X) => {
          !X || p || j !== w || (B = !0, ne(Z, "hd.backupCopied"));
        }, () => {
        });
      });
      const Y = L("hd.backupHide");
      Y.classList.add("hd-inline"), $(Y, () => C(!0)), W.append(Z, Y, te("span", "hd-hint", "hd.backupClipboard")), O.append(F, W);
    };
    C(!0), de(_.card, O), a && de(_.card, Xi("warning", "hd.passphraseBackupReminder")), de(_.card, Xi("note", "hd.backupAgentNote"));
    const U = L("hd.back");
    $(U, () => {
      u = {}, S();
    }, !0);
    const M = Ht("hd.backupDone");
    $(M, () => P(), !0), de(_.card, M), de(_.card, U), de(_.card, R());
  }, P = () => {
    const _ = m(x, A);
    f = yw(s.join(" "), a), de(_.card, Il(3)), de(_.card, te("p", "hd-step-title", "hd.checkTitle")), de(_.card, te("p", "hd-hint", "hd.checkBody"));
    const O = te("div", "hd-problem"), B = Ht("hd.createCta");
    B.classList.add("hd-gated");
    const C = () => {
      const F = l.find((W) => u[W.position] && u[W.position] !== W.answer);
      O.textContent = "", F && O.append(Xi("error", Ye("hd.checkWrong", { position: F.position }), Ye("hd.checkWrongHint", { position: F.position }))), B.disabled = h || !fw(l, u);
    };
    for (const F of l) {
      const W = te("div", "hd-quiz");
      W.setAttribute("role", "radiogroup");
      const Z = te("span", "hd-field-label", Ye("hd.checkWord", { position: F.position }));
      Z.id = `hd-quiz-${F.position}`, W.setAttribute("aria-labelledby", Z.id), W.append(Z);
      const j = F.options.map((Y) => {
        const X = document.createElement("button");
        return X.type = "button", X.className = "hd-option", X.setAttribute("role", "radio"), X.setAttribute("aria-checked", "false"), X.textContent = Y, $(X, () => {
          u = { ...u, [F.position]: Y }, j.forEach((pe) => {
            const fe = pe === X;
            pe.setAttribute("aria-checked", String(fe)), pe.classList.remove("selected", "wrong"), fe && pe.classList.add(Y === F.answer ? "selected" : "wrong");
          }), C();
        }), X;
      });
      W.append(...j), K(W), de(_.card, W);
    }
    C();
    const U = Vc(), M = L("hd.checkAgain"), N = R();
    $(M, () => {
      u = {}, f = [], b();
    }, !0), $(B, () => {
      B.disabled || !fw(l, u) || E(_.card, N, U, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), de(_.card, O), de(_.card, te("p", "hd-hint", "hd.passkeyNote")), de(_.card, U), de(_.card, B), de(_.card, M), de(_.card, N);
  }, T = () => {
    const _ = m(x, A);
    de(_.card, te("p", "hd-hint", "hd.importHint"));
    const O = te("label", "hd-field"), B = te("span", "hd-field-label", "hd.importLabel"), C = fx("textarea");
    C.rows = 3;
    const U = document.createElement("span");
    ne(U, "hd.importPlaceholder"), C.placeholder = U.textContent ?? "", C.value = d, z(C), O.append(B, C);
    const M = te("div", "hd-import-words"), N = te("div", "hd-import-verdict"), F = te("div", "hd-import-passphrase"), W = te("div", "hd-preview");
    for (const Fe of [M, N, W]) K(Fe);
    const Z = pw("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), j = El("hd.passphraseLabel");
    j.input.value = a, z(j.input), o.push(j.hide), Z.body.append(j.wrap, te("p", "hd-hint", "hd.importPassphraseHint")), F.append(Z.wrap);
    const Y = Vc(), X = Ht("hd.importCta"), pe = R();
    X.classList.add("hd-gated");
    let fe = uw(d), Ne = null, vt, lr = 0;
    o.push(() => {
      vt !== void 0 && clearTimeout(vt), vt = void 0, lr += 1, Ne = null;
    });
    const Li = () => fe.ok ? { words: $m(fe.words.join(" ")), passphrase: a } : null, Px = () => {
      N.textContent = "";
      const Fe = ku(d);
      if (M.textContent = "", Fe.length > 0 ? M.append(hw(Fe, { bad: !fe.ok && fe.reason === "unknown-word" ? fe.position - 1 : void 0 })) : M.append(te("p", "hd-hint", "hd.importLocal")), fe.ok)
        N.append(te("p", "hd-hint hd-ok", Ye("hd.importOk", { count: fe.words.length })));
      else if (fe.reason === "unknown-word") {
        const ur = Xi(
          "error",
          Ye("hd.importUnknown", { position: fe.position, word: fe.word }),
          ...fe.suggestions[0] ? [Ye("hd.importDidYouMean", { word: fe.suggestions[0] })] : []
        );
        if (fe.suggestions.length > 0) {
          const fr = te("div", "hd-suggestions"), Ko = fe.position;
          for (const _p of fe.suggestions) {
            const Hd = L(Ye("hd.importUse", { word: _p }));
            Hd.classList.add("hd-inline"), $(Hd, () => {
              d = ku(d).map((Tx, Ox) => Ox === Ko - 1 ? _p : Tx).join(" "), C.value = d, Ud();
            }), fr.append(Hd);
          }
          ur.append(fr);
        }
        N.append(ur);
      } else fe.reason === "checksum" ? N.append(Xi("error", Ye("hd.importChecksum", { count: Fe.length }), "hd.importChecksumHint")) : fe.reason === "count" && N.append(Xi("error", Ye("hd.importCount", { count: fe.count })));
      F.hidden = !fe.ok;
    }, kp = () => {
      W.textContent = "";
      const Fe = Li();
      if (X.disabled = h || !Ne || !Fe || Ne.words !== Fe.words || Ne.passphrase !== Fe.passphrase, !Ne || X.disabled) return;
      const ur = te("div", "hd-preview-box"), fr = te("p", "hd-preview-title");
      fr.append(te("span", "hd-account-index", Ye("hd.accountIndex", { account: 0 })), te("span", "", "hd.importPreviewTitle")), ur.append(fr, p8(Ne.accounts[0]), te("p", "hd-hint", "hd.btcTaprootInfo"), te("p", "hd-hint", "hd.importPreviewHint")), W.append(ur);
    }, Sp = () => {
      vt !== void 0 && clearTimeout(vt), vt = void 0, Ne = null, lr += 1, kp();
      const Fe = Li();
      if (!Fe) return;
      const ur = lr, fr = w;
      vt = setTimeout(() => {
        if (vt = void 0, !(p || fr !== w || ur !== lr))
          try {
            const Ko = yw(Fe.words, Fe.passphrase);
            if (p || fr !== w || ur !== lr) return;
            Ne = { ...Fe, accounts: Ko }, kp();
          } catch (Ko) {
            v(() => i(Ko));
          }
      }, h8);
    }, Ud = () => {
      fe = uw(d), Px(), Sp();
    };
    H(C, () => {
      d = C.value, Ud();
    }), H(j.input, () => {
      a = j.input.value, Sp();
    }), $(X, () => {
      const Fe = Li();
      X.disabled || !Fe || !Ne || Ne.words !== Fe.words || Ne.passphrase !== Fe.passphrase || E(_.card, pe, Y, { words: Fe.words, passphrase: Fe.passphrase, reviewedAccounts: Ne.accounts });
    }), Ud(), de(_.card, O), de(_.card, M), de(_.card, N), de(_.card, F), de(_.card, W), de(_.card, te("p", "hd-hint", "hd.passkeyNote")), de(_.card, Y), de(_.card, X), de(_.card, pe);
  };
  try {
    e.mode === "create" ? S() : T();
  } catch (_) {
    v(() => i(_));
  }
}), hx = `avibe-vault-setup:v1:${Re.buildHash}:`, w8 = `avibe-vault-setup-result:${Re.buildHash}:`, g8 = `avibe-vault-setup-error:${Re.buildHash}:`, m8 = 300 * 1e3, Fn = 300 * 1e3, ww = 30 * 1e3, b8 = 8 * 1e3, v8 = 5 * 1e3, x8 = 1500, me = new $x();
let gw = !1;
function k8(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function yx(e) {
  if (!k8(e))
    throw new g("invalid_payload", "appearance must include locale and theme");
  return e;
}
function S8(e) {
  return e == null ? null : yx(e);
}
function Rd(e) {
  const t = tE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && oE();
}
function wx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: nE(), theme: e };
}
function Bn(e) {
  if (typeof e != "object" || e === null)
    throw new g("invalid_payload", "request payload must be an object");
  return e;
}
function gx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new g("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function _e(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new g("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function gp(e, t) {
  if (typeof e != "object" || e === null) throw new g("invalid_payload", `${t} must be an object`);
  return e;
}
function _8(e) {
  const t = gp(e, "envelope");
  return {
    ciphertext: _e(t.ciphertext, "envelope.ciphertext"),
    nonce: _e(t.nonce, "envelope.nonce"),
    wrap_meta: _e(t.wrap_meta, "envelope.wrap_meta")
  };
}
function A8(e) {
  const t = gp(e, "material");
  return { name: _e(t.name, "material.name"), envelope: _8(t.envelope) };
}
function E8(e) {
  const t = e == null ? {} : Bn(e);
  return { wrapMeta: gx(t.wrapMeta, "wrapMeta") };
}
function mx(e) {
  const t = Bn(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new g("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new g("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: _e(t.vaultUserHandle, "vaultUserHandle"),
    displayName: _e(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: bf(t.policy) } : {}
  };
}
function I8(e) {
  const t = Bn(e);
  return {
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: bf(t.policy) } : {},
    ...t.preferredCredentialId !== void 0 ? { preferredCredentialId: _e(t.preferredCredentialId, "preferredCredentialId") } : {}
  };
}
function P8(e) {
  const t = Bn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new g("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => uT(n, A8)) };
}
function T8(e) {
  const t = Bn(e);
  if (t.operation !== "delete_secret") throw new g("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: _e(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: _e(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function bx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function mw(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function O8(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(ze(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function R8(e) {
  for (const t of e)
    if (t.aborted) return ze(t);
  return new Error("operation-superseded");
}
function Cn(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(ze(i));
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
async function bw(e) {
  const t = Cn(e.abortSignals);
  try {
    await Promise.race([
      GA(Yn(e.wrapMeta), Xe(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? R8(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => O8(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Bd(e) {
  await ft(async (t) => {
    const n = async (o, s) => {
      const a = Cn([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Ft(
          {
            prompt: vw(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await ta({
            wrapMeta: e.wrapMeta,
            currentRpId: Xe(),
            assertion: {
              prfOutput: V(c.prfOutput),
              prfSalt: V(c.prfSalt),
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
        if (!mp(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await je(Ov(vw(e), "common.continue"), t, void 0, n);
  });
}
function vw(e) {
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
function B8(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = eT(e.prompt);
  return rv(t), { ...e, prompt: t };
}
function C8(e) {
  const t = Bn(e);
  if (!t) throw new g("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return JO(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new g("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > xu)
      throw new g("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new g("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: _e(t.name, "name"),
      wrapMeta: _e(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = gp(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new g("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new g("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new g("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: _e(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: V(_e(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "policy authorization request has unknown fields");
    const i = $v(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Lc(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "standard reveal authorization request has unknown fields");
    const i = Hv(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: Lc(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: Nv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: nw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new g("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: Nb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: nw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new g("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = Mb(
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
    const i = pp(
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
    const r = Object.hasOwn(t, "prfSalt"), i = r ? ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs", "prfSalt"] : ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"];
    if (Object.keys(t).length !== i.length || !i.every((c) => Object.hasOwn(t, c)))
      throw new g("invalid_payload", "passkey rotate create request has unknown fields");
    const o = _e(t.vaultHost, "vaultHost");
    if (o.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(o))
      throw new g("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new g("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new g("context_expired", "passkey rotation expired", !0);
    let s;
    if (r) {
      s = _e(t.prfSalt, "prfSalt");
      let c;
      try {
        c = V(s);
      } catch {
        throw new g("invalid_payload", "prfSalt is invalid");
      }
      if (c.byteLength !== 32 || J(c) !== s)
        throw new g("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    const a = Qv({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions
    });
    try {
      _f({
        rpId: Xe(),
        vaultUserHandle: a.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: a.authzRegistrationOptions
      });
    } catch {
      throw new g("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: a.rotationId,
      vaultHost: o,
      vaultUserHandle: a.vaultUserHandle,
      authzRegistrationOptions: a.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs,
      ...s !== void 0 ? { prfSalt: s } : {}
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const r = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new g("invalid_payload", "passkey rotate verify request has unknown fields");
    const i = hp(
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
  return rv(t.prompt), {
    prompt: rT(t.prompt),
    wrapMeta: _e(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function $8(e) {
  return Aw("authorize", e, wx());
}
function xw(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((n) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags"].includes(n)))
    throw new g("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new g("authorization_result_invalid", "authorization result uv is invalid");
  const t = _w(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: _e(e.prfOutput, "result.prfOutput"),
    prfSalt: _e(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: _e(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...t ? { authFlags: t } : {}
  };
}
function U8(e, t) {
  const n = Bn(e);
  if (!n) throw new g("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return id(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new g("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (t.prfProbe) {
        if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfProbe") || Object.keys(n).length !== 3)
          throw new g("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "assertion",
          assertion: n.assertion,
          prfProbe: qA(n.prfProbe)
        };
      }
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
          prfOutput: _e(n.prfOutput, "result.prfOutput"),
          prfSalt: _e(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") return xw(n);
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: _e(n.prfOutput, "result.prfOutput"),
        prfSalt: _e(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new g("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-created",
        credentialId: _e(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: _e(n.prfOutput, "result.prfOutput"),
        prfSalt: _e(n.prfSalt, "result.prfSalt")
      };
    }
    throw new g("authorization_result_invalid", "authorization request kind is invalid");
  }
  return n.kind === "confirmed" ? { kind: "confirmed" } : xw(n);
}
function Ft(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  os(t);
  const a = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, u = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, p = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, h = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (c && Oi(c), d && En(d.context), l && on(l.context), u && et(u.context.expiresAt), f && et(f.context.expiresAt, Date.now(), 33e4), p && Nt(p.context.expiresAt), h && (!Number.isFinite(h.expiresAtMs) || h.expiresAtMs <= Date.now()))
    throw new g("context_expired", "passkey rotation expired", !0);
  w && Nt(w.context.expiresAt);
  const y = n ?? bx(), m = `avibe-vault-authorization-${y}`;
  return new Promise((v, k) => {
    let x = null, A = !1, $ = null, H = null, L = null, R = null;
    const z = () => b(() => k(ze(t))), K = () => b(() => k(new g("authorization_cancelled", "requesting sandbox was unloaded", !0))), E = () => new g("authorization_window_closed", "authorization window was closed", !0), I = (P) => {
      x = P, H = setInterval(() => {
        !P.closed || L || (L = setTimeout(() => b(() => k(E())), 2500));
      }, 500);
    }, S = (P) => {
      if (P.origin !== window.location.origin) return;
      const T = P.data;
      if (!(!T || T.id !== y || !Ji(T.build)) && (!x && n && T.type === "authorization-ready" && P.source && (R && clearTimeout(R), R = null, I(P.source)), P.source === x))
        if (T.type === "authorization-ready") {
          R && clearTimeout(R), R = null;
          try {
            const _ = a && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            x?.postMessage(
              {
                type: "authorization-request",
                build: Re,
                id: y,
                request: B8(_)
              },
              window.location.origin
            ), s?.();
          } catch (_) {
            b(() => k(_));
          }
        } else if (T.type === "authorization-approved")
          try {
            const _ = U8(T.result, e);
            if (a && i) {
              const O = x, B = {
                id: y,
                target: O,
                isOpen: () => !O.closed,
                dismiss: () => {
                  try {
                    O.closed || O.postMessage({ type: "authorization-dismiss", build: Re, id: y }, window.location.origin);
                  } catch {
                  }
                }
              };
              b(() => {
                i(B), v(_);
              }, !0);
            } else b(() => v(_));
          } catch (_) {
            b(() => k(_));
          }
        else T.type === "authorization-error" && b(() => k(new g(T.code, T.message, !!T.retryable, T.diagnostics)));
    }, b = (P, T = !1) => {
      if (!A) {
        A = !0, $ && clearTimeout($), H && clearInterval(H), L && clearTimeout(L), R && clearTimeout(R), window.removeEventListener("message", S), window.removeEventListener("pagehide", K), t?.removeEventListener("abort", z);
        try {
          !T && x && !x.closed && x.close();
        } catch {
        }
        P();
      }
    };
    if (window.addEventListener("message", S), window.addEventListener("pagehide", K, { once: !0 }), n && o) {
      if (o.closed) {
        b(() => k(E()));
        return;
      }
      I(o), R = setTimeout(() => b(() => k(E())), ww);
    } else if (n)
      R = setTimeout(() => b(() => k(E())), ww);
    else {
      const P = window.open($8(y), m, "popup,width=520,height=760");
      if (!P) {
        b(() => k(new g("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      P.focus(), I(P);
    }
    if ($ = setTimeout(
      () => b(() => k(new g("authorization_window_timeout", "authorization window timed out", !0))),
      c ? Oi(c) : d ? Math.min(Fn, En(d.context)) : l ? Math.min(Fn, on(l.context)) : u ? Math.min(Fn, et(u.context.expiresAt)) : f ? Math.min(Fn, et(f.context.expiresAt, Date.now(), 33e4)) : p ? Math.min(Fn, Nt(p.context.expiresAt)) : h ? Math.min(Fn, Math.max(1, h.expiresAtMs - Date.now())) : w ? Math.min(Fn, Nt(w.context.expiresAt)) : Fn
    ), t) {
      if (t.aborted) {
        z();
        return;
      }
      t.addEventListener("abort", z, { once: !0 });
    }
  });
}
function H8(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ye("context.minutes", { count: e / 60 }) : Ye("context.seconds", { count: e });
}
function Vs(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: He(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: He(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: He(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => He(`${ee(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => He(`${ee("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => He(`${ee("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: He(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: He(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: H8(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => He(`${o.name} · ${ee(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function mp(e) {
  return e instanceof g && e.code === "authorization_window_closed";
}
async function L8(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof g && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await ft(async (c) => {
    const d = Cn([c, n]);
    try {
      return await Ft(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !mp(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await ft(async (a) => {
        const c = Cn([a, n]);
        try {
          await je(
            { title: "reveal.openWindowTitle", subtitle: He(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Ft(e, c.signal, void 0, { onPosted: o });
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
function z8(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function N8(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function vx(e, t) {
  return z8(e) ? !0 : N8(e) && Kt(t).state === "locked";
}
async function M8(e, t = it(), n) {
  await Yb({ wrapMeta: e, currentRpId: Xe(), policy: t, abortSignal: n });
}
async function D8(e, t = it()) {
  await ft((n) => M8(e, t, n));
}
async function bp(e) {
  let t;
  try {
    await Bd({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : Kt(e.wrapMeta).state === "unlocked" && It({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function K8(e, t) {
  if (Kt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await D8(e);
  }
  return await Ci(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function xx(e) {
  const t = Kt(e.bindRoot ? void 0 : e.wrapMeta).state, n = it(), r = Rv({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Ho(e.wrapMeta) : void 0;
    try {
      await bp({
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
      const u = await Ci(
        async (f, p, h) => {
          const w = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await Bd({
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
      throw !e.bindRoot && i && !l && Kt().state === "unlocked" && It({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && vx(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Oe(e, t) {
  if (e instanceof g) return e;
  if (If(e)) return new g("passkey_cancelled", "passkey-cancelled", !0);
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
    case "passkey-prf-salt-mismatch":
      return new g("passkey_prf_salt_mismatch", n);
    case "passkey-preferred-credential-not-found":
      return new g("passkey_preferred_credential_not_found", n);
    case "vault-operation-aborted":
      return new g("vault_operation_aborted", n, !0);
    default:
      return new g(t, n);
  }
}
function F8(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function j8(e) {
  return mx(JSON.parse(new TextDecoder().decode(V(e))));
}
function V8(e, t) {
  return Aw("setup", e, wx(), { req: F8(t) });
}
function Pl(e) {
  const t = Bn(e);
  return {
    credentialId: _e(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Cd(e) {
  return `${w8}${e}`;
}
function $d(e) {
  return `${g8}${e}`;
}
function kw(e) {
  try {
    localStorage.removeItem(Cd(e)), localStorage.removeItem($d(e));
  } catch {
  }
}
function W8(e, t) {
  try {
    localStorage.setItem(Cd(e), JSON.stringify({ build: Re, result: t })), localStorage.removeItem($d(e));
  } catch {
  }
}
function q8(e, t) {
  try {
    localStorage.setItem(
      $d(e),
      JSON.stringify({ build: Re, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Cd(e));
  } catch {
  }
}
function kx(e) {
  if (window.self === window.top)
    return Pf({
      rpId: Xe(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = bx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${hx}${t}`);
  let r = null;
  return kw(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new g("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), kw(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, y = null;
      try {
        w = localStorage.getItem(Cd(t)), y = localStorage.getItem($d(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = Bn(JSON.parse(w));
          if (!Ji(m.build)) throw new g("sandbox_build_mismatch");
          const v = Pl(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new g("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (y) {
        try {
          const m = Bn(JSON.parse(y));
          if (!Ji(m.build)) throw new g("sandbox_build_mismatch");
          u(
            () => o(new g(_e(m.code, "code"), gx(m.message, "message"), !!m.retryable))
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
      !y || y.id !== t || !Ji(y.build) || (y.type === "setup-created" ? u(() => i(Pl(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new g("setup_window_timeout", "setup window timed out", !0)));
    }, m8), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new g("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const y = w.data;
      !y || y.id !== t || !Ji(y.build) || (y.type === "setup-created" ? u(() => i(Pl(y.result))) : y.type === "setup-error" && u(() => o(new g(y.code, y.message, !!y.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(V8(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new g("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function ze(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function os(e) {
  if (e?.aborted) throw ze(e);
}
function Sx() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Sw(e) {
  return Sx() && Sb(e);
}
async function _x(e, t, n, r, i = it()) {
  const o = Nm();
  let s, a;
  try {
    os(r), s = (await ko([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, os(r), a = Bs();
    const d = await Vl(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    os(r);
    let l = us(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = ps(l, await fs(a, e.rootMetadata, l)), os(r));
    const u = lb({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: CA(e.vaultUserHandle),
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
function G8(e, t, n) {
  return ft((r) => {
    const i = Eo(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = Ht("setup.createPasskey"), s = Vc("setup.ready");
    return de(i.card, o), de(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (A) => {
        d || (d = !0, r.removeEventListener("abort", y), Ad(), A());
      }, h = (A) => {
        p(() => c(A));
      }, w = (A) => {
        d || (l = "create", u = null, ne(o, "setup.createPasskey"), o.disabled = !1, ne(s, A));
      }, y = () => {
        h(ze(r));
      }, m = (A) => {
        if (A instanceof g && A.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        h(A);
      }, v = () => {
        f = !0, o.disabled = !0, ne(s, "setup.popupPrompt");
        let A;
        try {
          A = kx(e);
        } catch ($) {
          m($);
          return;
        }
        A.then(
          ($) => {
            d || (u = $, l = "finish", ne(o, "setup.finish"), o.disabled = !1, ne(s, "setup.createdFinish"));
          },
          ($) => {
            m($);
          }
        );
      }, k = (A) => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt"), _x(e, t, A, r, n).then(
          ($) => p(() => a($)),
          ($) => h($)
        );
      }, x = () => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt");
        let A;
        try {
          A = Pf({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch ($) {
          if (Sw($)) {
            v();
            return;
          }
          h($);
          return;
        }
        A.then(
          ($) => k($),
          ($) => {
            if (Sw($)) {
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
          x();
        }
      });
    });
  });
}
async function Z8(e) {
  const t = mx(e);
  try {
    const n = Xe(), r = t.policy ?? it(), i = window.self !== window.top ? await G8(t, n, r) : await _x(t, n, await kx(t), void 0, r), o = t.policy ? vf(r) : it();
    return { ...i, policy: o };
  } catch (n) {
    throw Oe(n, "setup_failed");
  }
}
async function Y8(e) {
  const t = I8(e);
  try {
    const n = Xe(), r = t.policy ?? it(), i = await ft(async (s) => {
      let a;
      if (await je(
        {
          title: "unlock.sessionTitle",
          subtitle: Ye("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await Yb({
            wrapMeta: t.wrapMeta,
            currentRpId: n,
            abortSignal: s,
            policy: r,
            ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
          });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? vf(r) : it();
    return { ...i, policy: o };
  } catch (n) {
    throw Oe(n, "unlock_failed");
  }
}
async function X8(e) {
  const t = mI(e);
  t.wrapMeta && Sf(t.wrapMeta);
  try {
    if (t.kind === "static" && !it().parentValueSealAllowed)
      throw new g("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await K8(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await dT({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await lT({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Xl() }));
  } catch (n) {
    throw Oe(n, "seal_failed");
  }
}
async function J8(e, t) {
  try {
    const n = ux(e), r = t.takeAuthorizationWindow();
    if (!r) throw new g("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Ho(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + lx };
    try {
      const a = await ft(async (c) => {
        const d = Cn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await Ft(s, d.signal, r);
          i.assertCurrent();
          const u = id(l, s);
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
    throw Oe(n, "seal_hd_failed");
  }
}
async function Q8(e, t) {
  const n = DO(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = bt(u.material.envelope);
      if (!sp(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return Bf({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== s)) throw new g("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return re(p);
    };
    if (a.some((u) => c(u) !== c(a[0])))
      throw new g("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        Fc({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), sx(f);
    };
    return await xx({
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
        subtitle: He(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Vs(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await Jn(f, u)), _o(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: He(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Vs(d),
        challenge: await mw(a.map((p) => Sd(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await Jn(f, u);
        p.assertCurrent(), l(h), _o(a);
        const w = [];
        try {
          for (const x of o)
            w.push(await Mt(x.sealed, u, ln(x.item.material.name, x.recordMetadata))), p.assertCurrent();
          l(h), await Hs(a), p.assertCurrent(), l(h);
          const y = r;
          r = void 0;
          const m = it().strictApprovals, v = [];
          for (const [x, A] of o.entries()) {
            const $ = A.item.field ?? n.defaultFieldLabel;
            v.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(w[x]),
              ...A.item.fieldType !== void 0 ? { fieldType: A.item.fieldType } : {},
              ...m ? { copyChallenge: await mw(`reveal-copy:${A.item.context.requestId}:${A.item.material.name}`) } : {}
            });
          }
          const k = Kt().expiresAt;
          await L8({ kind: "protected-display", name: n.secret, rows: v, wrapMeta: f, ...k !== void 0 ? { notAfter: k } : {} }, y, p.signal, () => {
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
    throw Oe(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function eR(e, t) {
  try {
    const n = QP(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new g("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: He(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: He(s.display ?? "") },
        details: Vs(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Xr(r.signingContext)) {
      const s = !it().strictApprovals;
      let a, c;
      try {
        if (Kt().state !== "unlocked") {
          const d = Ho(i);
          try {
            await bp({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: He(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: it(),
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
        return a?.assertCurrent(), await Ci(async (d, l, u) => {
          const f = await Ky(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await Bd({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), Fy(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => Hs([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await xx({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Ky(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Fy(n, s, a),
      beforeSuccess: () => Hs([r.context])
    });
  } catch (n) {
    throw Oe(n, "sign_failed");
  }
}
async function tR(e, t) {
  const n = P8(e);
  try {
    const i = bt(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = bt(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new g("invalid_payload", "approveRelease items must share one VMK context");
      if (!sp(p.recordMetadata)) throw new g("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Bv(n.items), s = Kt(i).state, a = it(), c = Rv({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await bp({
        title: "release.title",
        subtitle: Ye("release.subtitle", { count: n.items.length }),
        details: Vs(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, w;
      try {
        const y = await Ci(
          async (m, v, k) => {
            const x = await fT({
              items: n.items,
              vmk: m,
              wrapMeta: v,
              consumeReplayIds: !1,
              onApprovalAccepted: (A) => {
                w = A;
              },
              confirm: (A) => !c.confirm || p ? Promise.resolve() : Bd({
                title: "release.title",
                subtitle: Ye("release.subtitle", { count: n.items.length }),
                details: Vs(A.display, A.recipient),
                challenge: A.challenge,
                label: "release.confirm",
                wrapMeta: v,
                passkey: f,
                abortSignal: k.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return k.assertCurrent(), x;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => Hs(n.items.map((m) => m.context), w)
          }
        );
        return h = !0, y;
      } catch (y) {
        throw d && !h && Kt().state === "unlocked" && It({ broadcast: !0, reason: "manual-lock" }), y;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && vx(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Oe(r, "approve_release_failed");
  }
}
async function nR(e, t, n) {
  let r, i;
  if (await ft(async (o) => {
    jr(e);
    const s = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      jr(e);
      const u = await Ft(s, o, l);
      if (u.kind !== "assertion") throw new g("authorization_result_invalid", "policy assertion is missing");
      if (r = gu(u.assertion, e), n) {
        if (!u.prfProbe) throw new g("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    jr(e);
    const d = _b(e);
    await je(
      d,
      o,
      (l) => lt({
        uiShowPending: dt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => a()
    );
  }), !r) throw new g("authorization_result_invalid", "policy assertion is missing");
  return { assertion: gu(r, e), ...i ? { prfProbe: i } : {} };
}
async function rR(e, t) {
  try {
    const { context: n, prfProbe: r } = bT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await nR(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Oe(n, "policy_authorization_failed");
  }
}
async function iR(e, t, n) {
  let r, i;
  if (await ft(async (o) => {
    En(e);
    const s = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      En(e);
      const u = await Ft(s, o, l);
      if (u.kind !== "assertion") throw new g("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = mu(u.assertion, e), n) {
        if (!u.prfProbe) throw new g("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    En(e);
    const d = Pb(e);
    await je(
      d,
      o,
      (l) => lt({
        uiShowPending: dt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => a()
    );
  }), !r) throw new g("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: mu(r, e), ...i ? { prfProbe: i } : {} };
}
async function oR(e, t) {
  try {
    const { context: n, prfProbe: r } = PT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await iR(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Oe(n, "standard_reveal_authorization_failed");
  }
}
async function sR() {
  try {
    return await WT();
  } catch (e) {
    throw Oe(e, "standard_upgrade_begin_failed");
  }
}
async function aR(e, t, n, r) {
  Va(e, t);
  const i = qT(e), o = co(n);
  let s;
  if (!o) {
    const l = Yn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 2) throw new Error("passkey-multiple-not-supported");
    const u = l.map((f) => {
      if (!f.credentialId || !t.factors.some((p) => p.credentialId === f.credentialId))
        throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
      return f.credentialId;
    });
    s = {
      credentialId: u[0],
      ...u.length > 1 ? { credentialIds: u } : {},
      prfSalt: J(l[0].prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Ho(n);
  let d;
  try {
    if (await ft(async (u) => {
      const f = Cn([u, i, ...c ? [c.signal] : []]);
      try {
        on(t), Va(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          on(t), Va(e, t), c?.assertCurrent();
          const v = await Ft(p, f.signal, m);
          if (f.signal.aborted) throw ze(f.signal);
          if (Va(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const k = xs(v.assertion, t);
            if (await GT(e, n, async () => {
              await ta({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: V(v.prfOutput),
                  prfSalt: V(v.prfSalt),
                  ...zo(k)
                },
                abortSignal: f.signal,
                onCommitted: (x) => {
                  d = x;
                }
              });
            }), f.signal.aborted) throw ze(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (v.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!co(n)) throw new Error("vault-locked");
          a = xs(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        on(t);
        const y = Tb(t);
        await je(
          y,
          f.signal,
          (m) => lt({
            uiShowPending: dt,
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
    const l = xs(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !co(n)) throw new Error("vault-locked");
    return ZT(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function cR(e, t) {
  try {
    const n = zT(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await aR(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Oe(n, "standard_upgrade_authorization_failed");
  }
}
async function dR(e) {
  const t = NT(e);
  try {
    return await Ci(
      async (n, r) => YT({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Mv(t.upgradeSessionId), Oe(n, "standard_upgrade_complete_failed");
  }
}
function lR(e) {
  const t = MT(e);
  return Mv(t.upgradeSessionId), { cancelled: !0 };
}
async function uR() {
  try {
    return await ZE();
  } catch (e) {
    throw Oe(e, "standard_upgrade_begin_failed");
  }
}
async function fR(e, t, n, r) {
  Ha(e, t);
  const i = YE(e), o = co(n);
  let s;
  if (!o) {
    const l = Yn(n);
    if (l.length === 0) throw new Error("passkey-not-configured");
    if (l.length > 2) throw new Error("passkey-multiple-not-supported");
    const u = l.map((f) => {
      if (!f.credentialId || !t.factors.some((p) => p.credentialId === f.credentialId))
        throw new g("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
      return f.credentialId;
    });
    s = {
      credentialId: u[0],
      ...u.length > 1 ? { credentialIds: u } : {},
      prfSalt: J(l[0].prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Ho(n);
  let d;
  try {
    if (await ft(async (u) => {
      const f = Cn([u, i, ...c ? [c.signal] : []]);
      try {
        et(t.expiresAt), Ha(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          et(t.expiresAt), Ha(e, t), c?.assertCurrent();
          const v = await Ft(p, f.signal, m);
          if (f.signal.aborted) throw ze(f.signal);
          if (Ha(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new g("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const k = ms(v.assertion, t);
            if (await XE(e, n, async () => {
              await ta({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: V(v.prfOutput),
                  prfSalt: V(v.prfSalt),
                  ...zo(k)
                },
                abortSignal: f.signal,
                onCommitted: (x) => {
                  d = x;
                }
              });
            }), f.signal.aborted) throw ze(f.signal);
            d?.assertCurrent(), a = k;
            return;
          }
          if (v.kind !== "assertion")
            throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!co(n)) throw new Error("vault-locked");
          a = ms(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        et(t.expiresAt);
        const y = Kb(t);
        await je(
          y,
          f.signal,
          (m) => lt({
            uiShowPending: dt,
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
    const l = ms(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !co(n)) throw new Error("vault-locked");
    return JE(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function pR(e, t) {
  try {
    const n = FE(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await fR(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Oe(n, "standard_upgrade_authorization_failed");
  }
}
async function hR(e) {
  const t = jE(e);
  try {
    return await Ci(
      async (n, r) => QE({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Db(t.upgradeSessionId), Oe(n, "standard_upgrade_complete_failed");
  }
}
function yR(e) {
  const t = VE(e);
  return Db(t.upgradeSessionId), { cancelled: !0 };
}
async function wR(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = Mb(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), s = bt(i).vmkWrapMeta;
    return sa(), Qs(), It({ broadcast: !1, reason: "manual-lock" }), await ft(async (a) => {
      et(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        et(r.expiresAt, Date.now(), 33e4);
        const p = await Ft(c, a, f);
        if (a.aborted) throw ze(a);
        if (p.kind !== "unlock")
          throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await ta({
          wrapMeta: s,
          currentRpId: Xe(),
          assertion: {
            prfOutput: V(p.prfOutput),
            prfSalt: V(p.prfSalt),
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
      const u = Fb(r);
      await je(
        u,
        a,
        (f) => lt({
          uiShowPending: dt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await Ci(
      async (a, c) => tI({
        context: r,
        stagedEnvelope: i,
        vmk: a,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: s, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Oe(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Ws = null, rr = null, Su = null;
function Do() {
  const e = Su;
  Su = null, e?.();
}
function gR(e) {
  Do(), Su = RA(e);
}
function vp() {
  rr && rr.abort(new g("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return rr = e, e;
}
function xp(e) {
  rr === e && (rr = null);
}
function mR(e) {
  const t = rr;
  rr = null, t?.abort(new g("authorization_cancelled", e, !0));
}
function Vr(e = !0) {
  const t = Ws;
  if (Ws = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function cn(e = "passkey rotation cancelled") {
  mR(e), Vr(!0), Do(), yp(e);
}
function bR(e, t) {
  if (Vr(!0), !t.isOpen()) return;
  const n = wp(e), r = () => Vr(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Vr(!0), Do(), yp("passkey rotation handoff timed out");
  }, Fv);
  Ws = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function vR(e) {
  const t = Ws;
  if (t) {
    if (t.rotationId !== e) {
      Vr(!0);
      return;
    }
    return Ws = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Ax(e) {
  const t = me.getPinnedParentOrigin();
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
async function xR(e, t) {
  let n, r;
  try {
    const i = pp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Je(i.wrapMeta).root_meta === void 0 && Ax(i.context.vaultHost), cn("passkey rotation superseded"), sa(), Qs(), It({ broadcast: !0, reason: "manual-lock" });
    const o = AO();
    r = vp(), gR(kf(i.wrapMeta));
    const s = !Sx();
    let a;
    if (await ft(
      async (f) => {
        const p = Cn([f, r.signal]);
        try {
          Nt(i.context.expiresAt);
          const h = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta
          }, w = async (v) => {
            Nt(i.context.expiresAt);
            const k = await Ft(
              h,
              p.signal,
              v,
              s ? {
                onKeepOpen: (x) => {
                  n?.dismiss(), n = x;
                }
              } : {}
            );
            if (p.signal.aborted) throw ze(p.signal);
            if (k.kind !== "passkey-rotate-unlock")
              throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
            a = k;
          }, y = t.takeAuthorizationWindow();
          if (y) {
            await w(y);
            return;
          }
          const m = jb(i.context);
          await je(
            m,
            p.signal,
            (v) => lt({
              uiShowPending: dt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: v,
              requireParentSurface: !0
            }),
            () => w()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), r.signal.aborted) throw ze(r.signal);
    if (!a)
      throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = V(a.prfOutput), d = V(a.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw ze(r.signal);
      l = await OO({
        context: i.context,
        wrapMeta: i.wrapMeta,
        ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
        assertion: a.assertion,
        prfOutput: c,
        prfSalt: d,
        expectedGeneration: o
      });
    } finally {
      c.fill(0), d.fill(0);
    }
    if (r.signal.aborted) throw ze(r.signal);
    if (wp(i.context.rotationId).addEventListener("abort", () => Do(), { once: !0 }), n) {
      const f = n;
      n = void 0, bR(i.context.rotationId, f);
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
    throw r && rr === r && cn("passkey rotation authorize failed"), Oe(i, "passkey_rotate_authorize_failed");
  } finally {
    r && xp(r);
  }
}
async function kR(e, t) {
  let n, r, i, o, s, a, c = !1;
  try {
    n = Qv(e), kl(n), r = EO(n.rotationId), i = wp(n.rotationId), o = Date.now() + IO(n.rotationId), s = PO(n.rotationId), a = vR(n.rotationId);
  } catch (u) {
    throw cn("passkey rotation create validation failed"), Oe(u, "passkey_rotate_create_failed");
  }
  const d = vp();
  let l;
  try {
    if (await ft(
      async (p) => {
        const h = Cn([p, i, d.signal]);
        try {
          kl(n);
          const w = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            vaultHost: r,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: o,
            ...s !== void 0 ? { prfSalt: s } : {}
          }, y = async (k, x) => {
            kl(n);
            let A = !1;
            try {
              const $ = await Ft(w, h.signal, k, {
                knownTarget: x,
                onPosted: () => {
                  A = !0;
                }
              });
              if (h.signal.aborted) throw ze(h.signal);
              if ($.kind !== "passkey-rotate-created")
                throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
              l = $;
            } catch ($) {
              throw x && !A && mp($) ? new Error("waiting-window-gone") : $;
            }
          };
          if (a?.isOpen())
            try {
              await y(a.id, a.target);
              return;
            } catch (k) {
              if (!(k instanceof Error && k.message === "waiting-window-gone")) throw k;
            }
          const m = t.takeAuthorizationWindow();
          if (m) {
            await y(m);
            return;
          }
          const v = Vb(r);
          await je(
            v,
            h.signal,
            (k) => lt({
              uiShowPending: dt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: k,
              requireParentSurface: !0
            }),
            () => y()
          );
        } finally {
          h.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), d.signal.aborted) throw ze(d.signal);
    if (!l)
      throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
    const u = V(l.prfOutput), f = V(l.prfSalt);
    try {
      if (d.signal.aborted) throw ze(d.signal);
      const p = await RO({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Xe(),
        createdCredential: { credentialId: l.credentialId },
        createdRegistration: l.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        ...n.allowLegacyAppleConfirm !== void 0 ? { allowLegacyAppleConfirm: n.allowLegacyAppleConfirm } : {},
        prfOutput: u,
        prfSalt: f
      });
      return c = !0, {
        rotationId: p.rotationId,
        newWrapMeta: p.newWrapMeta,
        registration: l.registration,
        tag1: p.tag1,
        ...p.rewrappedRecords !== void 0 ? { rewrappedRecords: p.rewrappedRecords, rewrappedDigest: p.rewrappedDigest } : {},
        ...p.provider ? {
          aaguid: p.provider.aaguid,
          providerId: p.provider.providerId,
          independence: p.provider.independence
        } : {}
      };
    } finally {
      u.fill(0), f.fill(0);
    }
  } catch (u) {
    throw !c && rr === d && cn("passkey rotation create failed"), Oe(u, "passkey_rotate_create_failed");
  } finally {
    if (xp(d), a) {
      a.dismiss();
      try {
        a.target.closed || a.target.close();
      } catch {
      }
    }
    c && (Do(), Vr(!0));
  }
}
async function SR(e, t) {
  let n;
  try {
    if (ix())
      throw new g("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = hp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    Je(r.stagedNewWrapMeta).root_meta === void 0 && Ax(r.context.vaultHost), sa(), Qs(), It({ broadcast: !0, reason: "manual-lock" }), n = vp();
    let i;
    if (await ft(
      async (a) => {
        const c = Cn([a, n.signal]);
        try {
          Nt(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord
          }, l = async (p) => {
            Nt(r.context.expiresAt);
            const h = await Ft(d, c.signal, p);
            if (c.signal.aborted) throw ze(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = Wb(r.context);
          await je(
            f,
            c.signal,
            (p) => lt({
              uiShowPending: dt,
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
    ), n.signal.aborted) throw ze(n.signal);
    if (!i)
      throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = V(i.prfOutput), s = V(i.prfSalt);
    try {
      if (n.signal.aborted) throw ze(n.signal);
      return await CO({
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
    throw Oe(r, "passkey_rotate_verify_failed");
  } finally {
    n && xp(n);
  }
}
async function _R(e) {
  let t = !1;
  try {
    const n = ex(e);
    Vr(!0);
    const r = await BO(n);
    return t = !0, r;
  } catch (n) {
    throw cn("passkey rotation revoke failed"), Oe(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (Do(), Vr(!0));
  }
}
function AR() {
  return cn("passkey rotation cancelled"), { ok: !0 };
}
async function ER(e) {
  const t = T8(e);
  try {
    const n = await ZA(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Oe(n, "delete_authz_failed");
  }
}
function IR() {
  const e = _u();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Rd({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), ne(s, "setup.title"), ne(a, "setup.subtitle"), ne(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", ne(d, "setup.createPasskey");
  const l = document.createElement("p");
  l.className = "setup-status", ne(l, "setup.readyOnOrigin"), o.append(d, l);
  const u = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!u) {
    d.disabled = !0, ne(l, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = j8(u);
  } catch {
    d.disabled = !0, ne(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${hx}${r}`), h = (w) => {
    const y = Oe(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: Re,
      id: r,
      code: y.code,
      message: y.message,
      retryable: y.retryable
    };
    q8(r, y), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ne(l, He(y.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ne(l, "setup.passkeyPrompt");
    let w;
    try {
      w = Pf({
        rpId: Xe(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (y) {
      h(y);
      return;
    }
    w.then((y) => {
      const m = { type: "setup-created", build: Re, id: r, result: y };
      W8(r, y), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function PR() {
  const e = _u();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Rd({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), ne(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const x = window.opener;
    if (!x) return [];
    const A = [x];
    try {
      for (let $ = 0; $ < x.frames.length; $ += 1) A.push(x.frames[$]);
    } catch {
    }
    return A;
  };
  let c = null;
  const d = (x) => {
    try {
      c?.postMessage(x, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, h = null, w = null;
  const y = setTimeout(() => ne(s, "authorize.waitingLong"), b8), m = () => {
    if (!l)
      for (const x of u ? c ? [c] : [] : a())
        try {
          x.postMessage({ type: "authorization-ready", build: Re, id: r }, window.location.origin);
        } catch {
        }
  }, v = (x) => {
    if (l) return;
    l = !0, w && clearInterval(w), h && clearTimeout(h), clearTimeout(y), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const A = new AbortController(), $ = u;
    if (!(!$ || (f === "passkey-rotate" ? "kind" in x && x.kind === "passkey-rotate-create" && x.rotationId === p : "kind" in x ? x.kind === "protected-display" : x.passkey === "none" && !x.keepOpen))) {
      d({ type: "authorization-error", build: Re, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !$ && ("kind" in x && x.kind === "passkey-rotate-authorize" && x.keepOpen === !0 || !("kind" in x) && x.keepOpen === !0);
    L || window.removeEventListener("message", k);
    const R = (S) => {
      window.removeEventListener("message", k);
      const b = Oe(S, S instanceof Error && S.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: Re,
        id: r,
        ...b.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, z = (S, b) => {
      S.then(
        () => {
          try {
            d({ type: "authorization-approved", build: Re, id: r, result: b() }), L ? K() : setTimeout(() => window.close(), 250);
          } catch (P) {
            R(P);
          }
        },
        R
      );
    }, K = () => {
      const S = "kind" in x && x.kind === "passkey-rotate-authorize";
      if (u = !0, f = S ? "passkey-rotate" : "legacy", p = S ? x.context.rotationId : null, l = !1, S) {
        const b = oI(), P = Eo(b.title, b.subtitle);
        P.body.classList.add("waiting"), ne(P.body, b.status), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), P.body.classList.remove("waiting"), window.close();
        }, Fv);
      } else {
        const b = Eo("authorize.continuingTitle", "kind" in x ? He("") : x.prompt.subtitle);
        b.body.classList.add("waiting"), ne(b.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", k), b.body.classList.remove("waiting"), ne(b.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), x8);
        }, v8);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in x && x.kind === "protected-display") {
      const S = Math.min(Date.now() + Fn, x.notAfter ?? Number.POSITIVE_INFINITY);
      if (S <= Date.now()) {
        R(new g("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const b = () => A.abort(new g("authorization_window_timeout", "secure window display expired", !0)), P = () => {
        Date.now() >= S && b();
      }, T = () => A.abort(new g("authorization_window_closed", "secure window was closed", !0)), _ = setTimeout(b, Math.max(0, S - Date.now()));
      window.addEventListener("pagehide", T, { once: !0 });
      for (const B of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(B, P);
      const O = YO({
        name: x.name,
        abortSignal: A.signal,
        rows: x.rows.map((B) => {
          const C = B.copyChallenge;
          return {
            label: B.label,
            value: new TextEncoder().encode(B.value),
            ...B.fieldType !== void 0 ? { fieldType: B.fieldType } : {},
            ...C ? {
              prepareCopy: async (U) => {
                await bw({ wrapMeta: x.wrapMeta, challenge: C, abortSignals: [U, A.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(_), window.removeEventListener("pagehide", T);
        for (const B of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(B, P);
      });
      z(O, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in x) {
      if (x.kind === "protected-hd-wallet") {
        let T;
        const _ = () => A.abort(new g("authorization_cancelled", "protected HD window closed", !0)), O = setTimeout(() => A.abort(new g("authorization_window_timeout", "protected HD window expired", !0)), Oi(x));
        window.addEventListener("pagehide", _, { once: !0 });
        const B = QO(x, A.signal, y8).then((C) => {
          T = C;
        }).catch((C) => {
          throw If(C) || C instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(C.message) ? new g("authorization_cancelled", "protected HD operation cancelled", !0) : C;
        }).finally(() => {
          clearTimeout(O), window.removeEventListener("pagehide", _);
        });
        z(B, () => {
          if (A.signal.aborted) throw ze(A.signal);
          if (Oi(x), !T) throw new g("authorization_result_invalid", "protected HD result is missing");
          return T;
        });
        return;
      }
      if (x.kind === "standard-reveal") {
        let T;
        try {
          T = En(x.context);
        } catch (M) {
          R(M);
          return;
        }
        let _, O;
        const B = Pb(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), U = setTimeout(
          () => A.abort(new g("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            B,
            A.signal,
            (M) => lt({
              uiShowPending: dt,
              visibilityTarget: M,
              requireParentSurface: !0
            }),
            async () => {
              En(x.context);
              const M = await OT(x.context, A.signal, x.prfProbe);
              _ = M.assertion, O = M.prfProbe;
            }
          ).finally(() => {
            clearTimeout(U), window.removeEventListener("pagehide", C);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: _, ...O ? { prfProbe: O } : {} };
          }
        );
        return;
      }
      if (x.kind === "standard-upgrade") {
        let T;
        try {
          T = on(x.context);
        } catch (U) {
          R(U);
          return;
        }
        let _;
        const O = Tb(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              on(x.context), _ = await KT(x.context, A.signal, x.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "standard upgrade assertion is missing");
            return _;
          }
        );
        return;
      }
      if (x.kind === "standard-upgrade-key") {
        let T;
        try {
          T = et(x.context.expiresAt);
        } catch (U) {
          R(U);
          return;
        }
        let _;
        const O = Kb(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              et(x.context.expiresAt), _ = await qE(x.context, A.signal, x.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "standard upgrade key assertion is missing");
            return _;
          }
        );
        return;
      }
      if (x.kind === "standard-upgrade-key-verify") {
        let T, _;
        try {
          T = et(x.context.expiresAt, Date.now(), 33e4), _ = bt(x.stagedEnvelope).vmkWrapMeta;
        } catch (M) {
          R(M);
          return;
        }
        let O;
        const B = Fb(x.context, { hideCancel: window.self === window.top }), C = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), U = setTimeout(
          () => A.abort(new g("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          T
        );
        window.addEventListener("pagehide", C, { once: !0 }), z(
          je(
            B,
            A.signal,
            (M) => lt({
              uiShowPending: dt,
              visibilityTarget: M,
              requireParentSurface: !0
            }),
            async () => {
              et(x.context.expiresAt, Date.now(), 33e4);
              const M = Yn(_), N = await ko(M, Xe(), A.signal);
              try {
                O = {
                  kind: "unlock",
                  prfOutput: J(N.prfOutput),
                  prfSalt: J(N.prfSalt),
                  ...N.credentialId ? { credentialId: N.credentialId } : {},
                  ...N.uv !== void 0 ? { uv: N.uv } : {},
                  ...N.authFlags ? { authFlags: N.authFlags } : {}
                };
              } finally {
                N.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(U), window.removeEventListener("pagehide", C);
          }),
          () => {
            if (!O) throw new g("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return O;
          }
        );
        return;
      }
      if (x.kind === "passkey-rotate-authorize") {
        let T;
        try {
          T = Nt(x.context.expiresAt);
        } catch (U) {
          R(U);
          return;
        }
        let _;
        const O = jb(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Nt(x.context.expiresAt), M = Yn(x.wrapMeta), N = Yv(x.context), F = x.context.factors.length === 1 ? x.context.factors[0].credentialId : void 0, W = await zc(
                M,
                Xe(),
                N,
                A.signal,
                U,
                F
              );
              try {
                _ = {
                  kind: "passkey-rotate-unlock",
                  assertion: W.assertion,
                  prfOutput: J(W.prfOutput),
                  prfSalt: J(W.prfSalt)
                };
              } finally {
                W.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "passkey rotation unlock result is missing");
            return _;
          }
        );
        return;
      }
      if (x.kind === "passkey-rotate-create") {
        const T = x.expiresAtMs - Date.now();
        if (!Number.isFinite(T) || T <= 0) {
          R(new g("context_expired", "passkey rotation expired", !0));
          return;
        }
        let _;
        const O = Vb(x.vaultHost, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= x.expiresAtMs)
                throw new g("context_expired", "passkey rotation expired", !0);
              const U = x.prfSalt ? V(x.prfSalt) : Nm();
              try {
                const M = await QA({
                  rpId: Xe(),
                  vaultUserHandle: x.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: x.authzRegistrationOptions,
                  prfSalt: U,
                  abortSignal: A.signal
                });
                try {
                  _ = {
                    kind: "passkey-rotate-created",
                    credentialId: M.credentialId,
                    registration: M.authzRegistration,
                    prfOutput: J(M.prfOutput),
                    prfSalt: J(M.prfSalt)
                  };
                } finally {
                  M.prfOutput.fill(0);
                }
              } finally {
                U.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "passkey rotation creation result is missing");
            return _;
          }
        );
        return;
      }
      if (x.kind === "passkey-rotate-verify") {
        let T;
        try {
          T = Nt(x.context.expiresAt);
        } catch (U) {
          R(U);
          return;
        }
        let _;
        const O = Wb(x.context, { hideCancel: window.self === window.top }), B = () => A.abort(new g("authorization_window_closed", "authorization window closed", !0)), C = setTimeout(
          () => A.abort(new g("context_expired", "passkey rotation expired", !0)),
          T
        );
        window.addEventListener("pagehide", B, { once: !0 }), z(
          je(
            O,
            A.signal,
            (U) => lt({
              uiShowPending: dt,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Nt(x.context.expiresAt), M = Yn(x.stagedNewWrapMeta), N = Xv(x.context), F = await zc(
                M,
                Xe(),
                N,
                A.signal,
                U,
                x.context.factor.credentialId
              );
              try {
                _ = {
                  kind: "passkey-rotate-unlock",
                  assertion: F.assertion,
                  prfOutput: J(F.prfOutput),
                  prfSalt: J(F.prfSalt)
                };
              } finally {
                F.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(C), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!_) throw new g("authorization_result_invalid", "passkey rotation verification result is missing");
            return _;
          }
        );
        return;
      }
      if (x.kind !== "signing-policy-downgrade") {
        R(new g("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        jr(x.context);
      } catch (T) {
        R(T);
        return;
      }
      let S, b;
      const P = _b(x.context);
      z(
        je(
          P,
          A.signal,
          (T) => lt({
            uiShowPending: dt,
            visibilityTarget: T,
            requireParentSurface: !0
          }),
          async () => {
            jr(x.context);
            const T = await xT(x.context, A.signal, x.prfProbe);
            S = T.assertion, b = T.prfProbe;
          }
        ),
        () => {
          if (!S) throw new g("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: S, ...b ? { prfProbe: b } : {} };
        }
      );
      return;
    }
    let E = { kind: "confirmed" };
    const I = async () => {
      if (x.passkey === "none") return;
      if (x.passkey === "uv") {
        if (!x.prompt.challenge) throw new g("invalid_payload", "authorization challenge is missing");
        await bw({
          wrapMeta: x.wrapMeta,
          challenge: x.prompt.challenge,
          abortSignals: [A.signal]
        });
        return;
      }
      const S = await ko(Yn(x.wrapMeta), Xe(), A.signal);
      E = {
        kind: "unlock",
        prfOutput: J(S.prfOutput),
        prfSalt: J(S.prfSalt),
        ...S.credentialId ? { credentialId: S.credentialId } : {},
        ...S.uv !== void 0 ? { uv: S.uv } : {},
        ...S.authFlags ? { authFlags: S.authFlags } : {}
      }, S.prfOutput.fill(0);
    };
    z(je(Ov(x.prompt), A.signal, void 0, I), () => E);
  }, k = (x) => {
    if (x.origin !== window.location.origin) return;
    const A = x.data;
    if (!A || A.id !== r || !Ji(A.build)) return;
    if (A.type === "authorization-dismiss") {
      u && !l && x.source === c && (l = !0, w && clearInterval(w), h && clearTimeout(h), window.removeEventListener("message", k), window.close());
      return;
    }
    if (A.type !== "authorization-request" || l) return;
    const $ = u ? x.source === c ? c : void 0 : a().find((H) => H === x.source);
    if ($) {
      c = $;
      try {
        v(C8(A.request));
      } catch (H) {
        const L = Oe(H, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: Re,
          id: r,
          ...L.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", k), m(), w = setInterval(m, 500);
}
function TR() {
  if (window.self !== window.top || _u().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
me.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new g("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== Re.buildHash)
    throw new g("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = S8(t.appearance);
  r && Rd(r);
  const i = gw ? it() : vf(t.policy === void 0 ? void 0 : bf(t.policy));
  return gw = !0, {
    accepted: !0,
    channel: Cr,
    version: 2,
    sandboxOrigin: window.location.origin,
    build: Re,
    policy: i
  };
});
me.register("set-appearance", (e) => (Rd(yx(e)), { accepted: !0 }));
me.register("status", (e) => {
  const t = E8(e);
  try {
    t.wrapMeta && Kt(t.wrapMeta);
    const n = Kt(), r = it();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Oe(n, "invalid_wrap_meta");
  }
});
me.register("setup", Z8);
me.register("unlock", Y8);
me.register("lock", () => (sa(), Qs(), cn("vault locked"), { ...It({ broadcast: !0, reason: "manual-lock" }), policy: it() }));
me.register("seal", X8);
me.register("sealHdWallet", J8);
me.register("reveal", Q8);
me.register("sign", eR);
me.register("approveRelease", tR);
me.register("deleteAuthzAssertion", ER);
me.register("authorizeSigningPolicyDowngrade", rR);
me.register("authorizeStandardReveal", oR);
me.register("beginStandardUpgrade", sR);
me.register("authorizeStandardUpgrade", cR);
me.register("completeStandardUpgrade", dR);
me.register("cancelStandardUpgrade", lR);
me.register("beginStandardUpgradeKey", uR);
me.register("authorizeStandardUpgradeKey", pR);
me.register("completeStandardUpgradeKey", hR);
me.register("cancelStandardUpgradeKey", yR);
me.register("verifyStandardUpgradeKey", wR);
me.register("authorizePasskeyRotate", xR);
me.register("createReplacementPasskey", kR);
me.register("verifyReplacementPasskey", SR);
me.register("revokePasskeyRotate", _R);
me.register("cancelPasskeyRotate", AR);
vd(() => cn("vault lifecycle reset"));
pI((e) => {
  e.preservePasskeyRotateCustody || cn("superseded by another vault operation");
});
OA((e) => me.emit("vault.state", e));
aI((e) => me.emit(e));
await Ux();
me.start();
window.addEventListener("pagehide", () => {
  sa(), Qs(), cn("sandbox unloaded"), MA();
});
window.addEventListener("beforeunload", () => {
  cn("passkey rotation interrupted by unload");
});
IR();
PR();
TR();
window.self !== window.top && document.body.classList.add("embedded");
const Ex = globalThis.crypto, OR = { webcrypto: Ex }, Ix = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: OR,
  webcrypto: Ex
}, Symbol.toStringTag, { value: "Module" }));
export {
  C8 as decodeAuthorizationRequest,
  B8 as serializeAuthorizationRequest
};
